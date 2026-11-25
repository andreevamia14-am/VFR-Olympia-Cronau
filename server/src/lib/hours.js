// Opening-hours helpers. All times are restaurant local time (Europe/Berlin).

const TZ = 'Europe/Berlin';

export function berlinNow(date = new Date()) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-CA', {
      timeZone: TZ,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      weekday: 'short',
      hour12: false,
    })
      .formatToParts(date)
      .map((p) => [p.type, p.value])
  );
  const weekday = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(parts.weekday);
  return {
    date: `${parts.year}-${parts.month}-${parts.day}`,
    minutes: (Number(parts.hour) % 24) * 60 + Number(parts.minute),
    weekday,
  };
}

export const toMinutes = (hhmm) => {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
};

export function weekdayOf(isoDate) {
  return new Date(`${isoDate}T12:00:00Z`).getUTCDay();
}

export function specialDayFor(settings, isoDate) {
  return (settings.specialDays || []).find((s) => s.from <= isoDate && isoDate <= (s.to || s.from));
}

export function hoursFor(settings, isoDate) {
  const special = specialDayFor(settings, isoDate);
  if (special?.closed) return { closed: true, special };
  const h = settings.hours.find((x) => x.day === weekdayOf(isoDate));
  if (!h || h.closed) return { closed: true };
  const hasBreak = Boolean(h.breakFrom && h.breakTo);
  return { closed: false, open: h.open, close: h.close, breakFrom: hasBreak ? h.breakFrom : '', breakTo: hasBreak ? h.breakTo : '', special };
}

// True if the time (minutes) falls into the midday break of that day.
export function inBreak(hours, minutes) {
  return Boolean(hours.breakFrom && hours.breakTo) && minutes >= toMinutes(hours.breakFrom) && minutes < toMinutes(hours.breakTo);
}

export function openStatus(settings) {
  const now = berlinNow();
  const today = hoursFor(settings, now.date);
  if (today.closed) return { openNow: false, today };
  const close = toMinutes(today.close) || 24 * 60;
  const openNow = now.minutes >= toMinutes(today.open) && now.minutes < close && !inBreak(today, now.minutes);
  // Before a midday break, orders are taken until shortly before the break starts.
  const until = today.breakFrom && now.minutes < toMinutes(today.breakFrom) ? toMinutes(today.breakFrom) : close;
  return { openNow, today, orderUntilMinutes: until - (settings.ordering?.lastOrderBeforeClose || 30), nowMinutes: now.minutes };
}
