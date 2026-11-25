import { Link } from 'react-router-dom';
import { useI18n } from '../i18n/I18nProvider.jsx';
import { useSite } from '../lib/SiteProvider.jsx';
import { FULL_NAME } from '../components/Layout.jsx';

// TODO: the owner's full name is still missing (the old Jimdo site had no Impressum). Fill it in before going live.
const OWNER = '[Name des Inhabers]';

// Legal pages stay in German (as required for German businesses). Have them checked by a lawyer or a generator
// such as e-recht24 when the business details change.

export function Impressum() {
  const { site } = useSite();
  const c = site?.contact || {};
  return (
    <section className="section">
      <div className="container legal">
        <h1>Impressum</h1>
        <p>Angaben gemäß § 5 DDG</p>
        <p>
          {FULL_NAME}
          <br />
          Inhaber: {OWNER}
          <br />
          {c.street}
          <br />
          {c.zip} {c.city}
        </p>
        <h2>Kontakt</h2>
        <p>
          Telefon: {c.phone}
          <br />
          E-Mail: {c.email}
        </p>
        <h2>Verbraucherstreitbeilegung</h2>
        <p>Wir sind nicht bereit oder verpflichtet, an Streitbeilegungsverfahren vor einer Verbraucherschlichtungsstelle teilzunehmen.</p>
      </div>
    </section>
  );
}

export function Datenschutz() {
  const { site } = useSite();
  const c = site?.contact || {};
  return (
    <section className="section">
      <div className="container legal">
        <h1>Datenschutzerklärung</h1>
        <h2>1. Verantwortlicher</h2>
        <p>
          {FULL_NAME}, Inhaber {OWNER}, {c.street}, {c.zip} {c.city}, E-Mail: {c.email}
        </p>
        <h2>2. Hosting und Datenbank</h2>
        <p>
          Diese Website wird bei Render Services, Inc. (San Francisco, USA) auf Servern in Frankfurt am Main betrieben. Beim
          Aufruf werden technisch notwendige Daten (IP-Adresse, Datum und Uhrzeit, aufgerufene Seite, Browser) kurzzeitig in
          Server-Logdateien verarbeitet, um die Website sicher und stabil bereitzustellen (Art. 6 Abs. 1 lit. f DSGVO). Inhalte,
          Reservierungen und Bestellungen werden in einer Datenbank von MongoDB Atlas (MongoDB, Inc.) in Frankfurt am Main
          gespeichert. Mit beiden Anbietern bestehen Verträge zur Auftragsverarbeitung; soweit Daten in die USA übermittelt
          werden können, geschieht dies auf Grundlage geeigneter Garantien (EU-Standardvertragsklauseln).
        </p>
        <p>
          Bestätigungen zu Reservierungen und Bestellungen versenden wir per E-Mail über Brevo (Sendinblue SAS, Paris,
          Frankreich). Dafür werden Ihr Name, Ihre E-Mail-Adresse und die Angaben zur Reservierung bzw. Bestellung an Brevo
          übermittelt (Art. 6 Abs. 1 lit. b DSGVO). Mit Brevo besteht ein Vertrag zur Auftragsverarbeitung.
        </p>
        <h2>3. Schriftarten</h2>
        <p>
          Die verwendeten Schriftarten werden direkt von unserem Server geladen. Es findet dabei keine Verbindung zu Servern
          von Google oder anderen Anbietern statt.
        </p>
        <h2>4. Reservierungen, Anfragen und Bestellungen</h2>
        <p>
          Wenn Sie einen Tisch reservieren, eine Feier oder Catering anfragen oder online zur Abholung bestellen, verarbeiten
          wir Name, Telefonnummer, E-Mail-Adresse sowie Ihre Angaben zur Reservierung bzw. Bestellung ausschließlich zur Bearbeitung Ihrer Anfrage
          (Art. 6 Abs. 1 lit. b DSGVO). Die Daten werden nach Abschluss gelöscht, sofern keine gesetzlichen Aufbewahrungspflichten
          bestehen.
        </p>
        <h2>5. Foto-Uploads</h2>
        <p>
          Hochgeladene Fotos werden erst nach Prüfung veröffentlicht. Mit dem Upload bestätigen Sie, die Rechte an den Bildern
          zu besitzen. Sie können die Löschung jederzeit per E-Mail verlangen.
        </p>
        <h2>6. Google Maps</h2>
        <p>
          Die Karte von Google Maps (Google Ireland Limited) wird erst geladen, nachdem Sie dem ausdrücklich zugestimmt haben
          (Art. 6 Abs. 1 lit. a DSGVO). Ihre Auswahl können Sie jederzeit über „Cookie-Einstellungen“ im Fußbereich ändern.
        </p>
        <h2>7. Speicherung im Browser</h2>
        <p>
          Wir speichern Ihre Sprachauswahl, Ihren Warenkorb und Ihre Karten-Einwilligung lokal in Ihrem Browser. Es werden
          keine Tracking- oder Werbe-Cookies eingesetzt.
        </p>
        <h2>8. Ihre Rechte</h2>
        <p>
          Sie haben das Recht auf Auskunft, Berichtigung, Löschung, Einschränkung der Verarbeitung, Datenübertragbarkeit und
          Widerspruch sowie das Recht auf Beschwerde bei der Landesbeauftragten für den Datenschutz und die Informationsfreiheit Baden-Württemberg.
        </p>
      </div>
    </section>
  );
}

export function NotFound() {
  const { s } = useI18n();
  return (
    <section className="section">
      <div className="container" style={{ textAlign: 'center' }}>
        <h1>404</h1>
        <p className="muted">{s.notFound}</p>
        <Link to="/" className="btn btn-green">
          {s.backHome}
        </Link>
      </div>
    </section>
  );
}
