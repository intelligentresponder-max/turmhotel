# Hausmeister-Service Frankfurt — Webseite

Responsive Firmenwebseite für einen Hausmeister-Service / Facility Management in
Frankfurt am Main. Reines HTML/CSS/JS ohne Build-Schritt, läuft auf GitHub Pages
unter `…/turmhotel/hausmeister/`.

| Datei | Inhalt |
|---|---|
| `index.html` | Startseite: Leistungen, Ablauf, Board-Demo, Praxisbeispiel Hotel, Schaden melden, Einsatzgebiet, FAQ, Kontakt |
| `impressum.html`, `datenschutz.html` | Rechtstexte (Vorlagen mit Platzhaltern) |
| `assets/site.css` | Gestaltung, alle Farben als Tokens oben in `:root` (Hell- und Dunkelmodus) |
| `assets/site.js` | Menü, Board-Demo, Meldeassistent; **`CONFIG` oben = Telefon und E-Mail** |
| `assets/favicon.svg` | Logo/Favicon |

## Anbindung an das Technical Housekeeping Tool

- Der Meldeassistent lädt **`../kategorien.js`**, also denselben Katalog wie
  `housekeeping/housekeeping-v3.html` (Checkliste) und `facility.html` (Board).
  Neue Kategorie = nur dort eintragen, sie erscheint überall.
- Die Priorität wird wie im Board aus der Kategorie vorgeschlagen (z. B. Sanitär = hoch).
- Jede Meldung wird ein Ticket im **gleichen Format wie `/facility/tasks/<id>`**
  (`id, title, cat, prio, location, desc, status: 'offen', created`, dazu `quelle: 'Webseite'`).
  Die E-Mail enthält es am Ende als JSON-Zeile, damit es 1:1 ins Board übernommen werden kann.
- Bewusst **kein direktes Schreiben in die Firebase-Datenbank des Hotels**: eine
  öffentliche Seite könnte sonst von jedem genutzt werden, um das Hotel-Board zu
  füllen. Wenn gewünscht, nächster Schritt: eigener Pfad (z. B. `/facility/eingang`)
  mit eigener Regel + Spam-Schutz, den der Hausmeister im Board bestätigt.
- Das Team erreicht das echte Board über „Für Teams → Facility-Board öffnen“.
- QR-Codes im Objekt können direkt eine Kategorie vorwählen:
  `…/hausmeister/?kategorie=Sanitär#melden`

## Flyer Preungesheim (`flyer/`)

DIN A5, Vorder- und Rückseite, QR-Code führt direkt auf „Schaden melden“:
`…/hausmeister/?quelle=flyer-preungesheim#melden` (die `quelle` hilft später beim Zählen, woher Meldungen kommen).

| Datei | Wofür |
|---|---|
| `flyer-preungesheim.pdf` | Bürodrucker / digital versenden (148 × 210 mm) |
| `flyer-preungesheim-beschnitt.pdf` | Druckerei: 3 mm Beschnitt rundum (154 × 216 mm) |
| `flyer-preungesheim.html` | Quelle; ändern, dann neu als PDF speichern (Ränder „Keine“, Hintergrundgrafiken an, mit `?beschnitt=1` für die Druckerei-Version) |
| `qr-preungesheim.svg` | QR-Code als Vektor (Fehlerkorrektur Q, druckt auch bei kleinen Kratzern) |

**Vor dem Druck:** keine Platzhalter mehr. Nach Textänderungen in der HTML-Datei
beide PDFs neu erzeugen. Gelb ist Absicht, damit kein Platzhalter versehentlich gedruckt wird.
Empfehlung: 300 g/m² Bilderdruck matt, damit der QR-Code nicht spiegelt; Testdruck mit 2–3 Handys scannen.

## Rollen: Betreiber und Verwalter (seit 29.11.2026)

- **Betreiber** = der Hausmeister, der die Aufträge annimmt, ausführt und **direkt auf sein Konto** bezahlt wird.
  Er ist Vertragspartner der Kunden und steht deshalb in Impressum, Datenschutz und auf dem Flyer.
- **Verwalter** = ASGlobal / André Schwarz: erstellt und betreut die Webseite, ist **nicht** Vertragspartner
  (so auch im Impressum unter „Webseite“).

### Betreiber-Daten (Stand 29.11.2026)
- Lee Roy Sales, Einzelunternehmen, Kleinunternehmer (§ 19 UStG), c/o ASGlobal, Am Lausberg 8, 60435 Frankfurt am Main
- E-Mail für Meldungen: intelligent.responder@gmail.com (Postfach von ASGlobal, leitet weiter)
- ⚠ **Offen: Telefonnummer von Lee Roy Sales** – eintragen in `assets/site.js` (`CONFIG.telefon` + `telefonLink`),
  `index.html` (Rückfall `[Telefon]`), `impressum.html`, `flyer/flyer-preungesheim.html` (2×), dann Flyer-PDFs neu erzeugen.

## Kasse & Auftragsbuch (`team/`)

Internes Werkzeug für den Betreiber am Handy, **nicht verlinkt**, `noindex`, in `robots.txt` gesperrt.
Adresse: `…/hausmeister/team/` – am Handy „Zum Startbildschirm hinzufügen“.

- **Einstellungen (einmalig):** Kontoinhaber, IBAN (wird per Prüfziffer kontrolliert), optional BIC,
  Kleinunternehmer ja/nein, WhatsApp-Nummer von André (vorbelegt).
- **Kasse:** Leistung, Kunde/Objekt, Ticket-Nr. aus der Meldungs-E-Mail, Betrag → großer **GiroCode**
  (EPC-QR, Version 002, UTF-8). Der Kunde scannt ihn mit seiner Banking-App, Empfänger, IBAN, Betrag
  und Verwendungszweck „Auftrag <Ticket> <Leistung>“ sind vorausgefüllt. Kostenlos, kein Zahlungsanbieter.
- **Zähler für André:** je 10 bezahlte Aufträge = 1 Stunde Quality Time; „eingelöst“ wird mitgezählt.
  Stand per WhatsApp an André mit einem Tipp.
- **Auftragsbuch:** offen/bezahlt, Monatssumme, Beleg teilen (mit § 19-Hinweis bei Kleinunternehmer),
  CSV für die Steuer, Sicherung herunterladen/einspielen.
- **Datenschutz:** IBAN und Aufträge liegen nur im `localStorage` dieses Handys – nichts im Repo,
  kein Server, keine Hotel-Firebase. Darum regelmäßig „Sicherung herunterladen“.
- QR-Bibliothek: `team/vendor/qrcode.js` (qrcode-generator 1.4.4, Kazuhiko Arase, MIT), lokal im Repo.

## Livegang – Stand 28.11.2026

1. ✅ Firma **ASGlobal**, Telefon **01525 6044541**, E-Mail **intelligent.responder@gmail.com** eingetragen
   (zentral in `assets/site.js` → `CONFIG`, als Rückfall ohne JavaScript auch in `index.html`, dazu Flyer und Rechtstexte).
2. ✅ Impressum + Datenschutz vollständig (Einzelunternehmen, Inhaber André Schwarz, Am Lausberg 8, 60435 Frankfurt; Kleinunternehmer ohne USt-ID/Register). Rechtliche Prüfung empfohlen.
3. ✅ Flyer komplett (Anschrift in der Fußzeile), PDFs neu erzeugt.
4. ✅ Notdienst rund um die Uhr bestätigt (28.11.2026). Bei Änderungen prüfen: „< 2 Std. Rückmeldung“ und Einsatzgebiet – nur stehen lassen, was wirklich geleistet wird.
5. ✅ Praxisbeispiel Turmhotel: Nennung als Referenz freigegeben (28.11.2026).
6. ✅ Startseite auf `index, follow` und in `../sitemap.xml`; Impressum, Datenschutz und `flyer/` bleiben `noindex`.
7. Optional: Google Fonts lokal einbinden, dann entfällt der Abschnitt in der Datenschutzerklärung.

## UX-Grundsätze dieser Seite

- Mobile first: feste Aktionsleiste „Anrufen / Schaden melden“ am unteren Rand, Touch-Ziele ≥ 44 px.
- Notfall wird vor dem Formular abgefangen (Telefon statt Formular, 112 bei Gas/Feuer).
- Meldeassistent in 4 Schritten mit Fortschrittsanzeige, Fehlertexten direkt am Feld,
  Entwurf bleibt bei versehentlichem Schließen erhalten.
- Barrierefreiheit: Skip-Link, sichtbarer Fokus, ARIA-Live für Schrittwechsel, Tastatur-bedienbar, `prefers-reduced-motion`.
- Kein Tracking, keine Cookies, keine eingebettete Karte.
