# VfR Clubhaus Olympia – Website

Website des VfR Clubhaus Olympia im Sportzentrum Kronau (Im Sportzentrum 1, 76709 Kronau). Aufgebaut auf derselben Technik wie die Website der Gaststätte Bornumer Holz.

**Stack:** React 18 + Vite · Node.js + Express · MongoDB (Mongoose) · JWT-Login · DE / EN / MK

## Funktionen

**Website (öffentlich)**
- Startseite: Hero, Klassiker, Willkommen, Spezialitäten, Gästestimmen, Feiern & Catering, Öffnungszeiten (inkl. Mittagspause am Sonntag), Karte
- Feiern & Catering (`/feiern`): zwei Nebenzimmer bis 180 Personen, Biergarten, Anlässe, Angebot und Anfrageformular (landet im Admin unter Reservierungen)
- Speisekarte (`/speisekarte`) mit Nummern, Allergenen/Zusatzstoffen, Kategorien, vegetarisch-Kennzeichnung, „heute aus“ und PDF-Download
- QR-Tischkarte fürs Handy (`/karte`)
- Online-Reservierung (`/reservieren`) mit freien Zeiten pro Tag, Kapazitätsprüfung und E-Mail-Bestätigung
- Online-Bestellung (`/bestellen`) nur zur Abholung (keine Lieferung); Desserts und Getränke sind nicht bestellbar
- Galerie (`/galerie`) mit Filtern und Foto-Upload für Gäste (erscheint erst nach Freigabe)
- Drei Sprachen (Deutsch, Englisch, Mazedonisch), Sprachwahl wird gespeichert
- Google Maps erst nach Einwilligung (DSGVO), Impressum & Datenschutz

**Admin-Bereich (`/admin`)**
- Dashboard: heutige Reservierungen, Gäste-Fotos zur Prüfung, Bestellungen, Schnellaktionen
- Seiten & Texte: alle Texte der Startseite + Hinweis-Banner, automatische Übersetzung (DeepL)
- Speisekarte: Kategorien & Gerichte, Preise, „ausverkauft“, Reihenfolge, Fotos, PDF-Karte, Mittagstisch
- Galerie: Fotos hochladen, Gäste-Fotos freigeben/ablehnen
- Reservierungen: Wochenansicht, bestätigen/ablehnen (Gast bekommt E-Mail), Telefon-Buchungen eintragen
- Bestellungen: Status Neu → In Arbeit → Fertig → Abgeschlossen
- Team & Einstellungen: Benutzer (Inhaber / Admin / Service), Öffnungszeiten, Feiertage, Buchungsregeln, Lieferung, Links

## Schnellstart (Entwicklung)

Voraussetzung: **Node.js 20+**

```bash
npm install
npm run dev
```

- Website: http://localhost:5173
- Admin: http://localhost:5173/admin — Login `inhaber@vfr-olympia.de` / `olympia2026` (nur Entwicklung)
- API: http://localhost:5000/api

Ohne `server/.env` startet der Server automatisch eine **In-Memory-MongoDB** mit Beispieldaten
(beim ersten Start wird MongoDB einmalig heruntergeladen, ~600 MB). Die Daten gehen beim Neustart verloren.

### Mit echter MongoDB

```bash
docker compose up -d          # startet MongoDB auf Port 27017
cp server/.env.example server/.env
npm run seed                  # Beispielinhalte + erster Admin
npm run dev
```

Alternativ eine kostenlose Datenbank bei [MongoDB Atlas](https://www.mongodb.com/atlas) anlegen und die
Verbindungs-URL in `MONGODB_URI` eintragen.

## Konfiguration (`server/.env`)

| Variable | Bedeutung |
|---|---|
| `MONGODB_URI` | MongoDB-Verbindung (leer = In-Memory, nur Entwicklung) |
| `JWT_SECRET` | Langer Zufallswert für die Admin-Anmeldung (**Pflicht in Produktion**) |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Erster Admin-Zugang, wird von `npm run seed` angelegt |
| `DEEPL_API_KEY` | Optional: automatische Übersetzung DE → EN/MK |
| `BREVO_API_KEY`, `MAIL_FROM` | E-Mail-Versand über Brevo (Render Free blockiert SMTP); ohne Schlüssel werden Mails nur im Log ausgegeben |
| `SMTP_*` | Alternative zu Brevo auf einem bezahlten Plan |
| `CLIENT_URL` | Erlaubte Herkunft für CORS in der Entwicklung |

## Produktion

```bash
npm install
npm run build                 # baut client/dist
NODE_ENV=production npm start # Express liefert API + Website auf PORT aus
```

Hochgeladene Bilder und PDFs werden in MongoDB (GridFS) gespeichert – kein persistenter Datenträger nötig,
und sie sind in jedem Datenbank-Backup enthalten.

### Render + MongoDB Atlas (kostenlos)

1. **MongoDB Atlas:** kostenlosen M0-Cluster anlegen (Region Frankfurt), Datenbank-Benutzer erstellen,
   unter *Network Access* `0.0.0.0/0` erlauben, Verbindungs-URL kopieren
   (`mongodb+srv://USER:PASS@cluster…/vfr-clubhaus-olympia?retryWrites=true&w=majority`).
2. **GitHub:** dieses Repository hochladen.
3. **Render:** *New → Blueprint* → Repository wählen. `render.yaml` legt den Dienst an; eintragen:
   `MONGODB_URI` (aus Schritt 1) und `ADMIN_PASSWORD` (mind. 10 Zeichen). `DEEPL_API_KEY` und die
   `SMTP_*`-Werte (E-Mail-Versand der Reservierungsbestätigungen) sind optional und können später folgen.
4. Nach dem ersten Deploy ist die Seite unter `https://vfr-clubhaus-olympia.onrender.com` erreichbar,
   der Admin unter `/admin`.

Hinweis zum kostenlosen Render-Tarif: Nach 15 Minuten ohne Besuch schläft der Dienst ein; der erste Aufruf
danach dauert ca. 30–60 Sekunden.

## Projektstruktur

```
vfr-clubhaus-olympia/
├── client/                 React-App (Vite)
│   └── src/
│       ├── components/     Layout, Header/Footer, Karte, Cookie-Hinweis
│       ├── pages/          Startseite, Speisekarte, Reservieren, Galerie, Bestellen, QR-Karte
│       │   └── admin/      Admin-Bereich
│       ├── i18n/           Oberflächentexte DE/EN/MK
│       └── styles/
├── server/                 Express-API
│   └── src/
│       ├── models/         Mongoose-Modelle
│       ├── routes/         public, auth, admin
│       ├── lib/            Übersetzung, Mail, Upload, Öffnungszeiten
│       └── seedData.js     Startinhalte aus dem Entwurf
└── docker-compose.yml      MongoDB für lokale Entwicklung
```

## Noch offen / vor dem Livegang

- E-Mail-Adresse der Gaststätte eintragen (Kontakt + Empfänger für Reservierungen)
- Echte Google-Bewertung und Bewertungen im Admin eintragen (aktuell ausgeblendet)
- Getränkekarte ergänzen, Kapazität des Saals, Anfahrt/Parken
- Impressum & Datenschutz rechtlich prüfen lassen (Inhaber, Rechtsform, Steuernummer)
- Online-Zahlung (PayPal / Karte): aktuell nur Barzahlung
- Zwei-Faktor-Anmeldung für den Admin-Bereich

Startinhalte (Speisekarte, Öffnungszeiten, Kontakt) stehen in `server/src/seedData.js`, die Fotos und die
PDF-Speisekarte in `server/seed-photos/`. Sie werden beim ersten Start in die leere Datenbank geladen.
