import nodemailer from 'nodemailer';
import { config } from '../config.js';

const transport = config.smtp.host
  ? nodemailer.createTransport({
      host: config.smtp.host,
      port: config.smtp.port,
      secure: config.smtp.port === 465,
      auth: config.smtp.user ? { user: config.smtp.user, pass: config.smtp.pass } : undefined,
    })
  : null;

// "Name <address>" → { name, email }
function parseFrom(from) {
  const m = /^\s*(.*?)\s*<([^>]+)>\s*$/.exec(from);
  return m ? { name: m[1].replace(/^"|"$/g, ''), email: m[2] } : { email: from.trim() };
}

async function sendWithBrevo({ to, subject, text, replyTo }) {
  const res = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: { 'api-key': config.brevoKey, 'content-type': 'application/json', accept: 'application/json' },
    body: JSON.stringify({
      sender: parseFrom(config.smtp.from),
      to: [{ email: to }],
      subject,
      textContent: text,
      ...(replyTo && { replyTo: { email: replyTo } }),
    }),
  });
  if (!res.ok) throw new Error(`Brevo ${res.status}: ${await res.text()}`);
}

// Sends an email through Brevo or SMTP, or logs it when neither is configured (development).
export async function sendMail({ to, subject, text, replyTo }) {
  if (!to) return;
  try {
    if (config.brevoKey) await sendWithBrevo({ to, subject, text, replyTo });
    else if (transport) await transport.sendMail({ from: config.smtp.from, to, subject, text, replyTo });
    else console.log(`[mail] to=${to} subject="${subject}"\n${text}\n`);
  } catch (err) {
    console.error('Mail failed:', err.message);
  }
}

// Serbian, Croatian and Bosnian: 1 osoba, 2–4 osobe, 5+ osoba (but 12–14 osoba).
const slavicPersons = (n) => (n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? 'osobe' : 'osoba');

const reservationTexts = {
  de: {
    received: ['Ihre Reservierungsanfrage', 'vielen Dank für Ihre Anfrage. Wir melden uns in Kürze mit einer Bestätigung.'],
    confirmed: ['Ihre Reservierung ist bestätigt', 'wir freuen uns auf Ihren Besuch!'],
    declined: ['Ihre Reservierungsanfrage', 'leider können wir Ihre Anfrage zu diesem Zeitpunkt nicht bestätigen. Rufen Sie uns gern an.'],
    cancelled: ['Ihre Reservierung wurde storniert', 'Ihre Reservierung wurde leider storniert. Bei Fragen rufen Sie uns gern an.'],
    changed: ['Ihre Reservierung wurde geändert', 'Ihre Reservierung wurde geändert. Hier die neuen Angaben:'],
    hello: 'Guten Tag',
    guests: (n) => (n === 1 ? 'Person' : 'Personen'),
  },
  en: {
    received: ['Your booking request', 'thank you for your request. We will confirm it shortly.'],
    confirmed: ['Your booking is confirmed', 'we look forward to welcoming you!'],
    declined: ['Your booking request', 'unfortunately we cannot confirm your request for this time. Please give us a call.'],
    cancelled: ['Your booking has been cancelled', 'unfortunately your booking has been cancelled. If you have any questions, please give us a call.'],
    changed: ['Your booking has been changed', 'your booking has been changed. Here are the new details:'],
    hello: 'Hello',
    guests: (n) => (n === 1 ? 'guest' : 'guests'),
  },
  mk: {
    received: ['Вашето барање за резервација', 'Ви благодариме. Наскоро ќе Ви испратиме потврда.'],
    confirmed: ['Вашата резервација е потврдена', 'се радуваме на Вашата посета!'],
    declined: ['Вашето барање за резервација', 'за жал не можеме да ја потврдиме резервацијата за ова време. Ве молиме јавете ни се.'],
    cancelled: ['Вашата резервација е откажана', 'за жал Вашата резервација е откажана. За прашања јавете ни се.'],
    changed: ['Вашата резервација е изменета', 'Вашата резервација е изменета. Еве ги новите податоци:'],
    hello: 'Почитувани',
    guests: (n) => (n === 1 ? 'лице' : 'лица'),
  },
  sr: {
    received: ['Vaš upit za rezervaciju', 'hvala na upitu. Uskoro ćemo Vam poslati potvrdu.'],
    confirmed: ['Vaša rezervacija je potvrđena', 'radujemo se Vašoj poseti!'],
    declined: ['Vaš upit za rezervaciju', 'nažalost ne možemo da potvrdimo rezervaciju za to vreme. Molimo pozovite nas.'],
    cancelled: ['Vaša rezervacija je otkazana', 'nažalost, Vaša rezervacija je otkazana. Za pitanja nas pozovite.'],
    changed: ['Vaša rezervacija je izmenjena', 'Vaša rezervacija je izmenjena. Novi podaci:'],
    hello: 'Poštovani',
    guests: slavicPersons,
  },
  hr: {
    received: ['Vaš upit za rezervaciju', 'hvala na upitu. Uskoro ćemo Vam poslati potvrdu.'],
    confirmed: ['Vaša rezervacija je potvrđena', 'veselimo se Vašem posjetu!'],
    declined: ['Vaš upit za rezervaciju', 'nažalost ne možemo potvrditi rezervaciju za to vrijeme. Molimo nazovite nas.'],
    hello: 'Poštovani',
    cancelled: ['Vaša rezervacija je otkazana', 'nažalost, Vaša rezervacija je otkazana. Za pitanja nas nazovite.'],
    changed: ['Vaša rezervacija je promijenjena', 'Vaša rezervacija je promijenjena. Novi podaci:'],
    guests: slavicPersons,
  },
};

reservationTexts.bs = {
  ...reservationTexts.hr,
  confirmed: ['Vaša rezervacija je potvrđena', 'radujemo se Vašoj posjeti!'],
  declined: ['Vaš upit za rezervaciju', 'nažalost ne možemo potvrditi rezervaciju za to vrijeme. Molimo pozovite nas.'],
  cancelled: ['Vaša rezervacija je otkazana', 'nažalost, Vaša rezervacija je otkazana. Za pitanja nas pozovite.'],
};

export function reservationMail(reservation, kind) {
  const l = reservationTexts[reservation.language] || reservationTexts.de;
  const [subject, body] = l[kind];
  const [y, m, d] = reservation.date.split('-');
  return sendMail({
    to: reservation.email,
    subject: `${subject} – VfR Clubhaus Olympia`,
    text: `${l.hello} ${reservation.name},\n\n${body}\n\n${d}.${m}.${y} · ${reservation.time} · ${reservation.guests} ${l.guests(reservation.guests)}\n\nVfR Clubhaus Olympia`,
  });
}

const orderTexts = {
  de: { subject: 'Ihre Bestellung Nr.', body: 'vielen Dank für Ihre Bestellung. Wir bereiten alles frisch für Sie zu.', pickup: 'Abholung', delivery: 'Lieferung', asap: 'so schnell wie möglich', total: 'Gesamt', paid: 'Bereits online bezahlt – vielen Dank.', cash: { pickup: 'Bezahlung bar bei Abholung.', delivery: 'Bezahlung bar bei Lieferung.' } },
  en: { subject: 'Your order no.', body: 'thank you for your order. We are preparing everything fresh for you.', pickup: 'Pickup', delivery: 'Delivery', asap: 'as soon as possible', total: 'Total', paid: 'Already paid online – thank you.', cash: { pickup: 'Payment in cash on pickup.', delivery: 'Payment in cash on delivery.' } },
  mk: { subject: 'Вашата нарачка бр.', body: 'Ви благодариме за нарачката. Сè подготвуваме свежо за Вас.', pickup: 'Подигнување', delivery: 'Достава', asap: 'што е можно побрзо', total: 'Вкупно', paid: 'Веќе платено онлајн – Ви благодариме.', cash: { pickup: 'Плаќање во готово при подигнување.', delivery: 'Плаќање во готово при достава.' } },
  sr: { subject: 'Vaša porudžbina br.', body: 'hvala na porudžbini. Sve pripremamo sveže za Vas.', pickup: 'Preuzimanje', delivery: 'Dostava', asap: 'što pre', total: 'Ukupno', paid: 'Već plaćeno onlajn – hvala.', cash: { pickup: 'Plaćanje gotovinom pri preuzimanju.', delivery: 'Plaćanje gotovinom pri dostavi.' } },
  hr: { subject: 'Vaša narudžba br.', body: 'hvala na narudžbi. Sve pripremamo svježe za Vas.', pickup: 'Preuzimanje', delivery: 'Dostava', asap: 'što prije', total: 'Ukupno', paid: 'Već plaćeno online – hvala.', cash: { pickup: 'Plaćanje gotovinom pri preuzimanju.', delivery: 'Plaćanje gotovinom pri dostavi.' } },
};
orderTexts.bs = orderTexts.hr;

const euro = (n) => `${n.toFixed(2).replace('.', ',')} €`;
const orderLines = (order) => order.items.map((i) => `${i.quantity} × ${i.name} – ${euro(i.price * i.quantity)}`).join('\n');

// Confirmation to the guest (when they left an email) and a notification to the restaurant.
export function orderMails(order, notifyEmail) {
  const language = order.language;
  const l = orderTexts[language] || orderTexts.de;
  const when = order.time === 'asap' ? l.asap : order.time;
  sendMail({
    to: order.customer.email,
    subject: `${l.subject} ${order.number} – VfR Clubhaus Olympia`,
    text: `${(reservationTexts[language] || reservationTexts.de).hello} ${order.customer.name},\n\n${l.body}\n\n${orderLines(order)}\n${l.total}: ${euro(order.total)}\n\n${l[order.mode]}: ${when}\n${order.paymentStatus === 'paid' ? l.paid : l.cash[order.mode]}\n\nVfR Clubhaus Olympia`,
  });
  const c = order.customer;
  sendMail({
    to: notifyEmail,
    replyTo: c.email,
    subject: `Neue Bestellung Nr. ${order.number}${order.paymentStatus === 'paid' ? ' (bezahlt)' : ''}: ${order.mode === 'delivery' ? 'Lieferung' : 'Abholung'} ${order.time === 'asap' ? 'sofort' : order.time} – ${euro(order.total)}`,
    text: `${orderLines(order)}\nGesamt: ${euro(order.total)}\n${order.paymentStatus === 'paid' ? 'BEREITS ONLINE BEZAHLT' : 'Bezahlung bei Abholung'}\n\n${c.name}\n${c.phone}\n${c.email}${c.address ? `\n${c.address}` : ''}${order.notes ? `\n\nHinweis: ${order.notes}` : ''}`,
  });
}

const orderStatusTexts = {
  de: { ready: ['ist abholbereit', 'Ihre Bestellung ist fertig und kann bei uns abgeholt werden. Guten Appetit!'], cancelled: ['wurde storniert', 'Ihre Bestellung wurde leider storniert. Bei Fragen rufen Sie uns gern an.'] },
  en: { ready: ['is ready for pickup', 'your order is ready and can be picked up. Enjoy your meal!'], cancelled: ['has been cancelled', 'unfortunately your order has been cancelled. If you have any questions, please give us a call.'] },
  mk: { ready: ['е подготвена', 'Вашата нарачка е подготвена и може да ја подигнете. Пријатно!'], cancelled: ['е откажана', 'за жал Вашата нарачка е откажана. За прашања јавете ни се.'] },
  sr: { ready: ['je spremna', 'Vaša porudžbina je spremna i možete je preuzeti. Prijatno!'], cancelled: ['je otkazana', 'nažalost, Vaša porudžbina je otkazana. Za pitanja nas pozovite.'] },
  hr: { ready: ['je spremna', 'Vaša narudžba je spremna i možete je preuzeti. Dobar tek!'], cancelled: ['je otkazana', 'nažalost, Vaša narudžba je otkazana. Za pitanja nas nazovite.'] },
  bs: { ready: ['je spremna', 'Vaša narudžba je spremna i možete je preuzeti. Prijatno!'], cancelled: ['je otkazana', 'nažalost, Vaša narudžba je otkazana. Za pitanja nas pozovite.'] },
};

const refundTexts = {
  de: (sum) => `Den online bezahlten Betrag von ${sum} erstatten wir auf Ihr Zahlungsmittel zurück (je nach Bank 5–10 Tage).`,
  en: (sum) => `We are refunding the ${sum} you paid online to your payment method (5–10 days depending on your bank).`,
  mk: (sum) => `Платениот износ од ${sum} Ви го враќаме на картичката (5–10 дена, зависно од банката).`,
  sr: (sum) => `Plaćeni iznos od ${sum} vraćamo na Vaše sredstvo plaćanja (5–10 dana, zavisno od banke).`,
  hr: (sum) => `Plaćeni iznos od ${sum} vraćamo na Vaše sredstvo plaćanja (5–10 dana, ovisno o banci).`,
};
refundTexts.bs = refundTexts.sr;

// Tells the guest that the order is ready or cancelled.
export function orderStatusMail(order) {
  const [suffix, body] = (orderStatusTexts[order.language] || orderStatusTexts.de)[order.status];
  const l = orderTexts[order.language] || orderTexts.de;
  const hello = (reservationTexts[order.language] || reservationTexts.de).hello;
  const refunded = order.paymentStatus === 'refunded' ? `\n\n${(refundTexts[order.language] || refundTexts.de)(euro(order.total))}` : '';
  return sendMail({
    to: order.customer.email,
    subject: `${l.subject} ${order.number} ${suffix} – VfR Clubhaus Olympia`,
    text: `${hello} ${order.customer.name},\n\n${body}${refunded}\n\n${orderLines(order)}\n${l.total}: ${euro(order.total)}\n\nVfR Clubhaus Olympia`,
  });
}
