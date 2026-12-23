# 🎨 LAYOUT — Erscheinungsbild Turmhotel digital

> Grundlage für den `branding-agent` (`.claude/agents/branding-agent.md`).
> Abgeleitet aus dem Bestand (Stand 21.12.2026). Neue Farben oder Schriften
> erst hier eintragen, dann verwenden.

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

- Turm-Symbol als Inline-SVG (Klasse `tower-icon`, `viewBox 0 0 100 150`):
  Linien in `#f4f0e8`, Querbalken in `#c9a227`. Nicht umfärben, nicht verzerren.
- Daneben Wortmarke **„Turm Hotel“** in Anton (Versalien, leicht gesperrt),
  Unterzeile „Frankfurt am Main“ klein, gesperrt, in `--brass`.
- Rein dekorativ eingebunden: `aria-hidden="true"`, der Name steht als Text daneben.
  Als Bild eingebunden immer mit Alt-Text „Turm Hotel Frankfurt, Logo“.
- **Variante für hellen Hintergrund** (Infoseiten, z. B. Fuß von `wegweiser.html`):
  Linien in Turm-Grün `#2e6b4f` statt `#f4f0e8`, Querbalken bleiben `#c9a227`.
  Andere Umfärbungen sind nicht erlaubt.

## 🧰 5. Hausmeister-Seite (`hausmeister/`)

Eigenes Erscheinungsbild (ASGlobal, nicht Turmhotel). Quelle der Wahrheit
sind die Tokens in `hausmeister/assets/site.css` (`--ink #13212c`,
`--paper #f6f3ec`, `--signal #d9600f`, `--teal #0e6b62` …) und die Schriften
Archivo / Source Sans 3 über `hausmeister/assets/schriften.css`.
Turmhotel-Farben dort **nicht** verwenden und umgekehrt.

## 🧾 5b. E-Rechnung (`e-rechnung/`)

Eigenes Erscheinungsbild der Schulung, Quelle ist das Repo `E-Rechnung`.
Bis 01.01.2027 nicht umbauen. Prüfgrundlage sind die Tokens in den Dateien
selbst (`--font-body: Inter …`), nicht diese Datei.

## 🖨️ 5c. Druckseiten (`docs/`)

Interne Druckvorlagen, aus denen PDFs erzeugt werden (z. B. `docs/uebergabe-it-2026-10-30.html`).
Systemschrift Helvetica/Arial (Drucker-sicher, wie der Druckbericht im Housekeeping), kein Webfont.

| Token | Wert | Verwendung |
|---|---|---|
| Text | `#1c1a16` | Fließtext |
| Nebentext | `#6b6358` | Meta-Zeilen, Fußnoten |
| Linie | `#e4dccb` | Tabellenlinien |
| Fläche | `#f4efe4` | Tabellenkopf, Code-Blöcke |
| Akzent | `#c9a227` (= `--gold`) | Linien unter Überschriften |

## ♿ 6. Regeln für alle Seiten

- Text-Kontrast mindestens 4,5 : 1 (WCAG AA), Touch-Ziele mindestens 44 px.
- Kein horizontales Scrollen bei 375 px und 1366 px.
- Jedes Bild mit beschreibendem Alt-Text.
- Mehrsprachig: Deutsch zuerst, weitere Sprachen über die Sprachwahl. Es wird
  immer eine Sprache zur Zeit gezeigt, daher **keine eigene Farbe für eine Zweitsprache**.
- Seitenaufbau: Kopf mit Logo, Hauptbereich, Fuß mit Impressum und Datenschutz
  (öffentliche Seiten).
