# 🎨 LAYOUT — Erscheinungsbild Turmhotel digital

> Grundlage für den `branding-agent` (`.claude/agents/branding-agent.md`).
> Abgeleitet aus dem Bestand (Stand 21.12.2026). Neue Farben oder Schriften
> erst hier eintragen, dann verwenden.

## ⭐ 0. Marke seit 23.12.2026 (gilt vor allen älteren Werten)

Vorbild ist die Hauptseite turmhotel-frankfurt.de. Weichen Tabellen weiter unten ab, gilt dieser Abschnitt;
die genauen Tokens stehen im `:root` der jeweiligen Seite.

| Wert | Verwendung |
|---|---|
| `#124a31` | Hotelgrün: Karten, Flächen, Knöpfe auf hellen Seiten |
| `#c3941d` | Gold: Linien, Rahmen, Flächen. Nicht für kleinen Text |
| `#d4b468` | helles Gold für Text auf Grün und Schwarz (Kontrast über 4,5 : 1) |
| `#7d5c0e` | dunkles Gold für Text auf Weiß |
| `#000000` | Kopfzeile, Fußzeile, Seitengrund Gäste |
| `#0a2116` | Seitengrund der dunklen Team-Werkzeuge |
| Verlauf `#000` → `#3e0000` | Aktionsknopf mit Goldrand, eckig |

- **Schriften:** Bebas Neue (Überschriften), Manrope (Text), Nothing You Could Do (nur „Creative Moments“ und Grußtafel).
  Spline Sans Mono bleibt für Zahlen und Zimmernummern. Karten 5 px Eckenradius.
- **Logos** (Originale der Hauptseite, nicht nachzeichnen, nicht umfärben), Ordner `img/logo/`:
  `turmhotel-schriftzug.svg` (Kopfzeile, nur auf dunkel), `turm.svg` (auf dunkel), `turm-dunkel.svg` (auf hell),
  `krone.svg`, `turmhotel-hoch.svg`.
- **Statusfarben** im Housekeeping und Facility-Board bleiben (Abschnitt 2); als kleiner Text auf Grün die helleren
  Varianten `#5bb3e8` (Info) und `#4ecb82` (erledigt).
- Die Tabellen in den Abschnitten 1 bis 3 zeigen teils noch die Werte **vor** dem 23.12.2026.
- Fertige Fragen-Seiten (`info/`, `css/info-seiten.css`): hell, Text `#1b1b1b`, Faktenkasten `#e6eee9`, Fokusrahmen Hotelgrün.
  Das Callcenter-Blatt ist bewusst zweisprachig Deutsch/Englisch.
- Nicht betroffen: Hausmeister-Seite (ASGlobal, Abschnitt 5) und Druckseiten (Abschnitt 5c).

## 🏨 1. Gästeportal (`index.html`, `spontanangebote.html`)

Dunkles, edles Grün-Schwarz mit Messing.

| Token | Wert | Verwendung |
|---|---|---|
| `--ink` | `#f2ece1` | Haupttext (hell auf dunkel) |
| `--cream` | `#0a0d0a` | Seitenhintergrund |
| `--cream-2` | `#111b15` | Flächen, Abschnitte |
| `--white` | `#142720` | Karten |
| `--white-hard` | `#fdfaf3` | echtes Weiß, sparsam |
| `--brass` | `#d4af37` | Akzent, Unterzeilen, Linien |
| `--brass-deep` | `#b8901f` | Akzent dunkel, Hover |
| `--muted` | `#9db0a1` | Nebentext |
| `--maroon` | `#3a1414` | Hinweisflächen |
| `--green-call` | `#2f6b4c` | Anruf-/Aktionsknopf, „Hinweis der Redaktion“ |

## 📄 1b. Infoseiten hell (`wegweiser.html`, `onboarding-checkliste.html`)

Helle Seiten zum Lesen und Drucken. Jede Seite hat (Stand heute) eigene Tokens:

**`wegweiser.html`**

| Token | Wert | Verwendung |
|---|---|---|
| `--green` / `--green-deep` / `--green-soft` | `#2e6b4f` / `#234f3a` / `#e4ede7` | Turm-Grün, Akzent, Flächen |
| `--ink` | `#2a2622` | Text |
| `--cream` / `--cream-2` | `#f6f2ea` / `#efe8db` | Hintergrund |
| `--white` | `#fffdf8` | Karten |
| `--line` | `#d6d0c2` | Linien |
| `--muted` | `#6f665b` | Nebentext |
| `--gold` | `#c8a24a` | Akzent |
| `--kino-rot` | `#c0392b` | nur die roten Kinosessel in den Zeichnungen, nie für Text |
| `#0b2a1c` | dunkler Innenring des Tastaturfokus auf Personalseiten, außen `#d4b468` | sichtbar auf hellem und dunklem Grund |

**`handbuch-inhaberin.html`** (Bildschirm und PDF A4): Markenfarben aus Abschnitt 0, dazu `--text #2a2622`,
`--leise #6f665b`, `--linie #d6d0c2`, `--papier #fffdf8`, `--gruen-zart #e4ede7` vom Wegweiser. Strichzeichen im SVG-Vorrat der Seite.

**`onboarding-checkliste.html`**

| Token | Wert | Verwendung |
|---|---|---|
| `--gruen` / `--gruen-hell` | `#1f3d2b` / `#eef3ef` | Überschriften, Flächen |
| `--messing` | `#b08d4c` | Akzent |
| `--tinte` | `#22261f` | Text |
| `--linie` | `#c9cec6` | Linien |
| `--markierung` | `#fdf6dc` | Markierung wie in der Excel-Vorlage |

Zeichnungen auf `wegweiser.html`: flaches Inline-SVG aus genau diesen Tokens, Pfeile in
`--green-deep` mit weißem Rand, Turm-Logo unverändert nach Abschnitt 4.

Neue helle Infoseiten übernehmen die Wegweiser-Tokens. Die Onboarding-Werte
bleiben als Bestand gültig.

## 🛠️ 2. Personal-Tools (`housekeeping/`, `facility.html` u. a.)

Arbeitsoberfläche, hoher Kontrast, Gold als Akzent. Werte aus `facility.html`;
`housekeeping-v3.html` nutzt dieselben Werte (`--ink`, `--ink-2`, `--paper`, `--gold`,
`--gold-bright`, `--muted`, `--clean`), die Statusfarben dort unter eigenem Namen (siehe unten):

| Token | Wert | Verwendung |
|---|---|---|
| `--ink` / `--ink-2` | `#0c0a08` / `#161310` | Hintergrund |
| `--paper` | `#f4ede0` | Text |
| `--gold` / `--gold-bright` | `#c9a227` / `#e8c14f` | Akzent |
| `--muted` | `#9b9085` | Nebentext |
| `--clean` | `#2a7a4b` | erledigt / sauber |
| `--warn` | `#e67e22` | in Arbeit / Warnung |
| `--danger` | `#c0392b` | Fehler / hohe Priorität |
| `--info` | `#1a6fa8` | Info |

Housekeeping-Namen für dieselben Statusfarben: `--occupied #c0392b` (= `--danger`),
`--free-col #1a6fa8` (= `--info`), `--checkout-col #e67e22` (= `--warn`),
dazu `--overnight-col #8e44ad` (= Facility `--purple`, Bleibe-Zimmer).
Der Druckbericht im Housekeeping nutzt bewusst Arial (Drucker-sicher).

Statusfarben haben immer zusätzlich Text oder Symbol (nie nur Farbe).

## 🔤 3. Schriften

**Nur lokal** über `schriften/schriften.css` einbinden, nie von Google
(automatische Prüfung: `scripts/datenschutz-pruefung.py`).

| Schrift | Rolle | Wo |
|---|---|---|
| Anton | Markenname, große Überschriften (Versalien) | Gästeportal |
| Jost | Fließtext | Gästeportal, Infoseiten |
| Cormorant Garamond | Überschriften der Infoseiten | `wegweiser.html`, `onboarding-checkliste.html`, `housekeeping/housekeeping-anleitung.html` |
| Alex Brush | Schmuckschrift, sehr sparsam | Gästeportal |
| Fraunces | Überschriften | Personal-Tools |
| Spline Sans / Spline Sans Mono | Text / Zahlen, Zimmernummern | Personal-Tools |
| Inter | Fließtext der Schulung | `e-rechnung/` (siehe Abschnitt 5b) |

## 🗼 4. Logo

Siehe Abschnitt 0. Das frühere, selbst gezeichnete Turm-Symbol (`viewBox 0 0 100 150`) wird nicht mehr verwendet.
Rein dekorativ eingebunden mit `alt=""`, sonst Alt-Text „Turm Hotel Frankfurt am Main“.

## 🎄 4b. Saison (`css/saison.css`, `js/saison.js`)

Nur vom 1.12. bis 6.1. sichtbar, Größe und Platz bestimmt die Seite.

| Wert | Verwendung |
|---|---|
| `#1f7a4a` / `#196b40` / `#145c36` | Tannenbaum, drei Stufen |
| `#c3941d` / `#e8c77a` / `#d9b85c` / `#f2d27e` | Kugeln, Girlande, Stern |
| `#6b4a2b` / `#e9efea` | Stamm, Schneefläche |
| `#ffffff` | Schneeflocken, immer hinter Text und Knöpfen |

Gruß in Bebas Neue, Gold `#d4b468` auf dunklem Grund. Schnee nie ohne Pause-Knopf.

## 🧰 5. Hausmeister-Seite (`hausmeister/`)

Eigenes Erscheinungsbild (ASGlobal, nicht Turmhotel). Quelle der Wahrheit
sind die Tokens in `hausmeister/assets/site.css` (`--ink #13212c`,
`--paper #f6f3ec`, `--signal #b04804` (dunkler seit 23.12.2026 für lesbaren Kontrast; auch im Flyer), `--teal #0e6b62` …) und die Schriften
Archivo / Source Sans 3 über `hausmeister/assets/schriften.css`.
Turmhotel-Farben dort **nicht** verwenden und umgekehrt.

## 🧾 5b. E-Rechnung (`e-rechnung/`)

Seit 23.12.2026 in der Marke aus Abschnitt 0 (Sperre durch André aufgehoben, höchste Priorität).
Die veröffentlichte Fassung hier ist weiter als das Repo `E-Rechnung`; Änderungen hier machen.

## 🖨️ 5c. Druckseiten (`docs/`)

Interne Druckvorlagen, aus denen PDFs erzeugt werden (z. B. `docs/uebergabe-it-2026-10-30.html`).
Ausnahme: `docs/pdf-quellen/` (Team-Merkblätter) folgt Abschnitt 0, Arabisch in Noto Sans Arabic (lokal).
Systemschrift Helvetica/Arial (Drucker-sicher, wie der Druckbericht im Housekeeping), kein Webfont.

| Token | Wert | Verwendung |
|---|---|---|
| Text | `#1c1a16` | Fließtext |
| Nebentext | `#6b6358` | Meta-Zeilen, Fußnoten |
| Linie | `#e4dccb` | Tabellenlinien |
| Fläche | `#f4efe4` | Tabellenkopf, Code-Blöcke |
| Akzent | `#c9a227` (= `--gold`) | Linien unter Überschriften |

## 📖 5d. Lobby-Magazin (`magazin/`)

Druckheft A5, Marke aus Abschnitt 0. Zusätzlich erlaubt: Text `#16241d`, Nebentext `#4a5a52`,
Linien `#b9c9bf` / `#dde6e0` / `#2c6a4c`, Fläche `#e6eee9`, eigene Farben in Zeichnungen und Aquarellen.
Ausnahme zu Abschnitt 6: Deutsch und Englisch stehen gleichzeitig auf der Seite (Druckheft ohne Sprachwahl),
Englisch darf farblich abgesetzt sein.

Online-Hefte (`magazin/hoeren/`, `magazin/kuehlschraenke/`, `magazin/heft.css`): hell, dieselben Farben, eine Sprache zur Zeit.
Gerade vorgelesener Satz: `#f1e3bd`.

## ♿ 6. Regeln für alle Seiten

- Text-Kontrast mindestens 4,5 : 1 (WCAG AA), Touch-Ziele mindestens 44 px.
- Kein horizontales Scrollen bei 375 px und 1366 px.
- Jedes Bild mit beschreibendem Alt-Text.
- Mehrsprachig: Deutsch zuerst, weitere Sprachen über die Sprachwahl. Es wird
  immer eine Sprache zur Zeit gezeigt, daher **keine eigene Farbe für eine Zweitsprache**.
- Seitenaufbau: Kopf mit Logo, Hauptbereich, Fuß mit Impressum und Datenschutz
  (öffentliche Seiten).
