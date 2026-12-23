# Portal-Plan „Turmhotel digital“ (Paket 5 / W1)

Stand: 24.12.2026 · Nur Plan, kein Code. **André entscheidet**, danach folgen Umsetzungspakete.

## Auf einen Blick

- Es gibt **32 Seiten**. Alle laden fehlerfrei (Playwright, 375 und 1366 px, keine Konsolenfehler). **Keine toten internen Links.**
- Die Vorschau `vorschau/` ist schon fast das Portal: Sie hat Karten nach Zielgruppen (Gäste, Team, Leitung, Intern) und verlinkt alle Bereiche.
- **Vorschlag:** `index.html` bleibt die Gästeseite (sie ist bei Google gelistet und hängt an QR-Codes). Die Vorschau wird zur Portal-Startseite `portal/`. `vorschau/` bleibt als Weiterleitung stehen, damit der Geburtstagslink weiter geht.
- Größte Lücken: Team-Login (Paket 4), eine gemeinsame Kopfzeile für alle öffentlichen Seiten, die Gästemappe mit QR-Sprungmarken (W5) und eine Suche.

## 01 · Bestandsaufnahme

Zielgruppe: **G** = Gäste · **T** = Team · **L** = Leitung · **I** = intern (Werkzeug mit Daten) · **–** = Hilfsseite. „Google“: ja = in `sitemap.xml` und indexierbar.

| Seite | Zweck | Ziel | Sprachen | Google | Läuft |
|---|---|---|---|---|---|
| `index.html` | Gäste-Information: Ankunft, Zeiten, Lounge, drei Türen, Nachteingang, Frühstück, Kontakt, Gäste-Fragen | G | DE, EN, ES, FR, ZH | ja | ja |
| `spontanangebote.html` | Heute noch freie Zimmer, Anfrage per E-Mail | G | DE | ja | ja |
| `wegweiser.html` | Weg zum Zimmer, bebildert, mit Ton | G | DE, EN (+ Sprachdateien) | nein | ja |
| `q/gm/fruehstueck/` | QR-Weiche zum Kapitel Frühstück | G | DE | nein | ja |
| `vorschau/index.html` | Vorschau „Turmhotel digital“, Karten nach Zielgruppen, Saison-Automatik | G T L | DE | nein | ja |
| `vorschau/sicherheit.html` | Sicherheits-Stern für die Leitung | L | DE | nein | ja |
| `e-rechnung/app/` | Schulungs-App E-Rechnung, installierbar, offline | T | DE, HR | nein | ja |
| `e-rechnung/index.html` | Schulungsdossier, 7 Sprachen | T | 7 | nein | ja |
| `e-rechnung/leitung/` | Technischer Ablauf, verschlüsselt | L | DE, HR | nein | ja (Passwort nicht geprüft) |
| `handbuch.html` | Handbuch Housekeeping Manager | T | DE | nein | ja |
| `schwarzes-brett.html` | Schwarzes Brett | T | DE | nein | ja |
| `onboarding-checkliste.html` | Checkliste Firmen- und Gruppenbuchung | T | DE | nein | ja |
| `vorfuehrung.html` | Vorführung Housekeeping Manager | T | DE | nein | ja |
| `manager.html` | Manager-Plattform, Übersicht der Werkzeuge | L | DE | nein | ja |
| `links.html` | Alle Links | T | DE | nein | ja |
| `housekeeping/housekeeping-v3.html` | Housekeeping Manager (`bit.ly/turm7`) | I | DE | nein | ja |
| `housekeeping/housekeeping-anleitung.html` | Kurzanleitung Housekeeping | T | DE | nein | ja |
| `housekeeping/alpha-scan.html` | Alte Adresse, leitet weiter | – | DE | nein | ja |
| `facility.html` | Facility-Board (Technik-Tickets) | I | DE | nein | ja |
| `nachtdienst.html` | Nachtdienst-Liste mit Safe-PINs | I | DE | nein | ja |
| `content/editor.html`, `content/brett-editor.html`, `content/spontan-editor.html` | Editoren für Gäste-Info, Brett, Angebote | I | DE | nein | ja |
| `audio/wege/aufnahme.html` | Sprachaufnahmen für den Wegweiser | T | DE, HR | nein | ja |
| `docs/pdf-quellen/*.html`, `docs/uebergabe-it-2026-10-30.html` | Quellen für PDFs (A4) | – | mehrere | nein | ja |
| `hausmeister/*` | ASGlobal Hausmeister-Service | eigenes Angebot | DE | teils | ja → **nicht ins Portal** (zieht in eigenes Repo, Paket 3) |

### Auffälligkeiten

- **Doppelte Inhalte:** E-Rechnung gibt es dreimal (App, 7-Sprachen-Dossier, Linkseite im Repo `E-Rechnung`). Nach dem 01.01.2027 eine Quelle festlegen (steht schon unter „Später“).
- `manager.html` und `links.html` sind beide Linksammlungen. Im Portal aufgehen lassen, alte Adressen weiterleiten.
- `guestportal/` ist bewusst leer (verworfener Entwurf, siehe dortige README). Nicht verlinken.
- `vorschau/` und `q/` stehen nicht in `robots.txt`. Sie haben `noindex`, das reicht. Beim Umzug auf `portal/` entscheiden, ob das Portal bei Google erscheinen soll.
- Interne Werkzeuge sind ohne Anmeldung erreichbar. Bis Paket 4 nur unauffällig verlinken.

## 02 · Navigation nach Zielgruppen

Höchstens zwei Klicks bis zu jeder Information.

| Gäste | Team | Leitung | Intern („Team-Login“) |
|---|---|---|---|
| Hotel-Infos (`index.html`) | **E-Rechnung-Schulung** (prominent bis 01.01.2027) | E-Rechnung Leitung (verschlüsselt) | Housekeeping |
| Anreise und drei Türen (`index.html#ankunft`, `#tueren`) | Handbuch | Übersicht Digitalisierung (`manager.html` → Portal) | Facility |
| Wegweiser zum Zimmer | Schwarzes Brett | Sicherheits-Stern | Nachtdienst |
| Frühstück, Lounge, Nachteingang (Kapitel der Gästemappe) | Onboarding-Checkliste | | Editoren |
| Spontanangebote | Vorführung, Kurzanleitung | | |
| Buchung (bestehender Buchungslink) | Sprachaufnahmen | | |

**Startseite `portal/`** (aus der Vorschau): Kopf mit Hotel-Logo und Saison-Gruß, vier Karten wie oben, darunter „Auf einen Blick“ für Gäste (Rezeptionszeiten, Check-in/-out, Kontakt aus `content/gaeste-info.json`), Fußzeile mit Impressum/Datenschutz und „Digitale Werkzeuge: ASG André Schwarz Global“.

**Gemeinsame Kopfzeile** für alle öffentlichen Seiten: Logo → Portal, vier Zielgruppen, Sprachwahl dort, wo es sie gibt. Als kleine gemeinsame Datei (`assets/portal.css`, `assets/portal.js`), ohne Build-Schritt.

## 03 · Lücken

| Lücke | Wichtig weil | Paket |
|---|---|---|
| Team-Login vor Housekeeping, Facility, Nachtdienst | Repo ist öffentlich, Daten sind nur durch anonyme Anmeldung geschützt | 4 |
| Gemeinsame Kopfzeile und Fußzeile | Heute hat jede Seite ihr eigenes Menü | W2 |
| Gästemappe mit festen Kapiteln und QR-Sprungmarken | Bisher nur `fruehstueck` | W5 |
| Suche über alle Portal-Seiten | Viele Seiten, viele Sprachen | W2, nach W4 |
| Strukturierte Daten (schema.org `Hotel`) und Open-Graph-Bild für `index.html` | Bessere Vorschau beim Teilen und bei Google | W2 |
| Englisch für Team-Seiten | Ein Teil des Teams spricht wenig Deutsch | später, nur geprüfte Übersetzungen |
| Eine Quelle für die E-Rechnung | Drei Fassungen laufen auseinander | nach 01.01.2027 |
| Link-Prüfung bei jedem Push | Tote Links früh sehen | W4 (Workflow erweitern) |

## 04 · Entscheidungen für André

1. Portal-Startseite als `portal/` aus der Vorschau bauen, `index.html` bleibt Gästeseite? **(Vorschlag: ja)**
2. Soll das Portal bei Google erscheinen (`index`) oder nur per Link/QR (`noindex`)?
3. `manager.html` und `links.html` ins Portal überführen und weiterleiten?
4. Reihenfolge danach: W5 (Gästemappe) → W2 (Kopfzeile, Startseite) → Paket 4 (Login) → Paket 3 (Hausmeister-Umzug)?
