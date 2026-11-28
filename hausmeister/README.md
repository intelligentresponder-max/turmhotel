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

## Vor dem Livegang (Pflicht)

1. ✅ Firma **ASGlobal**, Telefon **01525 6044541**, E-Mail **intelligent.responder@gmail.com** eingetragen
   (zentral in `assets/site.js` → `CONFIG`, als Rückfall ohne JavaScript auch in `index.html`, dazu Flyer und Rechtstexte).
2. ✅ Anschrift Am Lausberg 8, 60435 Frankfurt am Main eingetragen. `impressum.html`: noch offen sind Rechtsform, Vertretungsberechtigte/r, ggf. USt-ID und Register – gelb markiert. Rechtlich prüfen lassen.
3. ✅ Flyer komplett (Anschrift in der Fußzeile), PDFs neu erzeugt.
4. Zusagen prüfen: „< 2 Std. Rückmeldung“, Notdienst „rund um die Uhr“, Einsatzgebiet – nur stehen lassen, was wirklich geleistet wird.
5. Praxisbeispiel Turmhotel: Freigabe des Hotels einholen, als Referenz genannt zu werden.
6. Erst dann in allen drei Seiten `<meta name="robots" content="noindex, follow">` entfernen
   und die Seite in `../sitemap.xml` aufnehmen.
7. Optional: Google Fonts lokal einbinden, dann entfällt der Abschnitt in der Datenschutzerklärung.

## UX-Grundsätze dieser Seite

- Mobile first: feste Aktionsleiste „Anrufen / Schaden melden“ am unteren Rand, Touch-Ziele ≥ 44 px.
- Notfall wird vor dem Formular abgefangen (Telefon statt Formular, 112 bei Gas/Feuer).
- Meldeassistent in 4 Schritten mit Fortschrittsanzeige, Fehlertexten direkt am Feld,
  Entwurf bleibt bei versehentlichem Schließen erhalten.
- Barrierefreiheit: Skip-Link, sichtbarer Fokus, ARIA-Live für Schrittwechsel, Tastatur-bedienbar, `prefers-reduced-motion`.
- Kein Tracking, keine Cookies, keine eingebettete Karte.
