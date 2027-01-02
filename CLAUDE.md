# CLAUDE.md — Turmhotel Frankfurt · Digitale Werkzeuge

Projektwissen für Claude Code. Wird in jeder Sitzung automatisch gelesen.
Ausführlich: `README.md` (Werkzeuge + Versionsverlauf), `UEBERGABE_HSK777.md` (Einstieg, Stand, offene Punkte).

## Pflichtreferenzen (vor jeder Änderung lesen)
- `DATENREGELN.md` — was darf ins Repo und in den Kontext (Abschnitt 4: Hotel)
- `docs/LAYOUT.md` — Farben, Schriften, Logo (Prüfgrundlage für den Branding-Agenten)
- `STANDARDS.md`, `BEFEHLE.md` — Standards und Befehle aus dem Best-Practices-Paket
- `AGENTS.md`, `GEMINI.md`, `.github/copilot-instructions.md`, `.cursor/rules/` verweisen nur auf diese Datei.

## Arbeitsweise
- Neue Aufgabe: erst Plan zeigen, auf Andrés „ok“ warten, dann umsetzen.
- Zwei Schritte voraus: +1 was direkt betroffen ist, +2 was danach angepasst werden muss.
- Selbst prüfen vor der Abgabe (siehe „Prüfen vor dem Commit“) und Schwächen nennen.
- Abschluss mit `/deploy`: Branch + Draft-PR, **nie direkt auf `main`**, mergen erst nach Andrés „merge“.
- Kein Force-Push, nie Historie umschreiben, keine Dateien löschen, Ersetztes nach `archiv/`.

## Grundsätze
- Reine statische Webseiten (HTML/CSS/JS), **kein Build-Schritt, kein Framework, kein npm**.
  Einzige Ausnahme: `check.sh` holt Prettier/HTMLHint per `npx` als Prüfhilfe; auf den Seiten landet davon nichts.
  Gehostet über GitHub Pages aus `main`: `https://intelligentresponder-max.github.io/turmhotel/`
- Sprache von UI, Doku und Commit-Messages: **Deutsch**. Commit-Stil: kurzer deutscher Satz,
  bei Übergabe-Punkten mit Kennung davor (z. B. `A2: …`, `Fix F25: …`).
- Bestehende Muster übernehmen, kleinste sinnvolle Änderung statt Umbau.
- Wer pusht, aktualisiert „Stand“ und letzten Commit in `UEBERGABE_HSK777.md`, wenn das Housekeeping betroffen ist.

## Aufbau
| Pfad | Zweck | Öffentlich? |
|---|---|---|
| `index.html`, `spontanangebote.html` | Gästeportal | ja (Sitemap) |
| `hausmeister/` | Webseite Hausmeister-Service / Facility Management Frankfurt (eigene `README.md`) | ja (Startseite in Sitemap; Impressum/Datenschutz/Flyer `noindex`) |
| `housekeeping/housekeeping-v3.html` | Housekeeping Manager (Hauptwerkzeug, `bit.ly/turm7`) | nein |
| `facility.html` | Facility-Board (Technik-Tickets, Beschwerden) | nein |
| `nachtdienst.html`, `manager.html`, `handbuch.html`, `schwarzes-brett.html` u. a. | Personal-Tools | nein |
| `website/` | Entwurf: Nachbau der Hauptseite turmhotel-frankfurt.de mit unseren Funktionen, 4 Sprachen (eigene `README.md`). Stecksystem: Funktionen in `website/module/`, Schalter in `website/einstellungen.js`. Prüfen: `node scripts/website-pruefung.js` | nein |
| `kuehlschrank/` | Kühlschrank-Brücke: Probelauf, alles simuliert (eigene `README.md`) | nein |
| `e-rechnung/` | Schulung E-Rechnung in 7 Sprachen (eine Datei), Merkzettel-PDF, QR-Code; `app/` = installierbare App (DE/HR, Bilder, Quiz, 89 Fragen mit Quellen, offline); `leitung/` = reine Information zum technischen Ablauf für die Leitung, Inhalt mit AES verschlüsselt (Passwort nie ins Repo). Quelle der Schulung ist dieser Ordner; im Repo `E-Rechnung` liegt unter `schulung/` nur eine Linkseite | nein |
| `content/*.json` + `content/*-editor.html` | Inhalte, die das Team ohne Git pflegt | — |
| `info/` | **Erzeugt** aus `content/gaeste-info.json` (`js/info-seiten.js`), nie von Hand ändern. Nach JSON-Änderung ohne Editor: `node scripts/info-seiten.js` | — |
| `kategorien.js` | **Gemeinsamer Technik-Katalog** für Housekeeping, Facility-Board und Hausmeister-Seite | — |
| `foto.js` | **Gemeinsame Foto-Funktion** (verkleinern, puffern, hochladen), bisher im Housekeeping | — |
| `dienst.js` + `google-skript/` | Google-Skript des Hotels: Fotos in Drive, QR-Ausweise, Push. Aus, solange in `dienst.js` die Platzhalter-Adresse steht | — |
| `js/zimmerservice.js` | **Gemeinsame Reinigungszeiten, Wünsche und Defekte** für `zimmer.html`, Housekeeping und Facility-Board; macht aus Gastmeldungen Tickets | — |
| `housekeeping/zettel.js`, `zettel.css`, `sw.js`, `qr-codes.html` | Lebender Zettel, Push-Empfang, Druckseite für QR-Codes | nein |
| `js/zimmer-texte.js`, `housekeeping/sprachen.js` | **Übersetzungen:** Gästeseite 37 Sprachen, Housekeeping-App 13 (Bengalisch wartet auf Freigabe durch Muttersprachler). Wer einen deutschen Text ändert, ändert ihn hier mit und startet `node scripts/sprachen-pruefung.js` | — |
| `zimmer.html` + `js/zimmer.js`, `css/zimmer.css` | Gästeseite zum QR-Code im Zimmer: Reinigungszeit, Wünsche, Defekte, Rückmeldung zum Aufenthalt, Abreise. Schreibt nur nach `/gastWunsch`, `/gastDauer`, `/gastDefekt`, `/gastFeedback` und `/gastCheckout` | ja, `noindex` |
| `handbuch-inhaberin.html` + `css/`, `js/handbuch-inhaberin.*`, `img/handbuch/` | Handbuch für die Inhaberin: alle Werkzeuge, Ersparnis als Beispielrechnung, Vergleich mit Quellen, offene Entscheidungen. PDF `Handbuch-Inhaberin.pdf` über `node scripts/pdfs-bauen.js`. Nach dem Livegang die Status-Schilder anpassen | nein |
| `js/saison.js` + `css/saison.css` | **Gemeinsame Saison-Logik** (Schnee, Baum, Gruß, 1.12. bis 6.1.) für Gästemappe, Schwarzes Brett und `vorschau/`; Prüfen mit `?datum=JJJJ-MM-TT` | — |
| `audio/wege/` | Sprachdateien für den Wegweiser, Aufnahmeseite `aufnahme.html` | Dateien ja, Aufnahmeseite nein |
| `docs/pdf-quellen/` | HTML-Quellen für Merkzettel und Gebrauchsanweisung (`node scripts/pdfs-bauen.js`) | nein |
| `scripts/` | Prüfungen (`*-pruefung.py`), `pdfs-bauen.js`, `sprachdateien-bauen.py`; der Rest sind alte Einmal-Patch-Skripte (nicht erneut ausführen) · `archiv/` alte Backups | — |

Personal-Seiten tragen `noindex` und stehen in `robots.txt`; neue Personal-Seiten dort ebenfalls eintragen.

## Daten & Sicherheit
- Cloud-Sync: Firebase Realtime DB per `fetch()` (kein SDK), anonyme Anmeldung.
  Pfade: `state.json`, `staff.json`, `/history/<Datum>.json`, `/facility/tasks/<id>`.
- Ticket-Format Facility: `{ id, title, cat, prio: hoch|mittel|niedrig, location, desc, status: offen|progress|done|abgelehnt, created, verlauf[] }`.
  Ablehnen nur mit Grund, nie stilles Löschen.
- Beim Laden aus der Cloud nur lesen/ergänzen (PATCH), nie Bestände überschreiben (F23/F25).
- Alle Cloud-Daten vor der Anzeige escapen (`escHtml`).
- Die **öffentliche** Hausmeister-Seite schreibt bewusst **nicht** in die Hotel-Firebase.
- Keine personenbezogenen Gästedaten ins Repo; Tür-PINs nie fotografieren/speichern.

## Agenten-Trio (`/trio`, vor jedem Commit mit inhaltlicher Änderung)
1. `datenschutz-waechter` (gegen `DATENREGELN.md` und Rechtstexte)
2. `branding-agent` (gegen `docs/LAYOUT.md`; bei reiner Doku/Technik „nicht anwendbar“)
3. `review-agent` (Inhalt, Links, Alt-Texte, zwei Schritte voraus)

Freigabenotiz am Ende der Commit-Message:
```
Agenten-Trio bestätigt:
- Datenschutz: OK
- Branding: OK
- Review: OK
Datum: JJJJ-MM-TT
Änderung: kurz beschreiben
```

## Agenten: immer einsetzen
- **`datenschutz-waechter`**: vor jedem Push, der eine Seite (HTML, CSS, JS) oder einen Rechtstext ändert. MUSS-Punkte vorher beheben oder André nennen.
- **`facility-helfer`**: bei Technik-Meldungen, Reparaturen, Übersetzungen für das Team und Wartung. Macht nur Vorschläge, schreibt nie in die Datenbank.
- Schriften nur über `schriften/schriften.css` (Hausmeister-Seite: `assets/schriften.css`), nie von Google. Eine Prüfung läuft auch bei jedem Push auf GitHub (`.github/workflows/datenschutz.yml`).

## Prüfen vor dem Commit
- `python3 scripts/datenschutz-pruefung.py` muss ohne Fehler enden (am Windows-PC: `python`).
- `bash check.sh` (Prettier + HTMLHint) prüft nur neue und geänderte Dateien; formatiert werden
  nur **neue** Dateien (auch der Format-Hook). Bestehende Seiten nie komplett umformatieren
  (riesige Diffs). Alte Hook-Fassungen: `archiv/best-practices-paket/`.
- Kein Testframework. Seiten im Browser prüfen; Playwright + Chromium sind in Cloud-Sitzungen
  vorinstalliert (`require('playwright')`), Seiten per `file://` öffnen.
- Mindestens 375 px und 1366 px Breite: kein horizontales Scrollen, keine Konsolenfehler.
- JSON in `content/` muss gültig bleiben (`python3 -m json.tool datei.json`).

## Hausmeister-Seite (`hausmeister/`)
- Kontaktdaten zentral in `assets/site.js` → `CONFIG`; Farben als Tokens in `assets/site.css`.
- Betreiber: ASGlobal (Inhaber André Schwarz), Am Lausberg 8, 60435 Frankfurt · 01525 6044541 · intelligent.responder@gmail.com.
- Flyer Preungesheim: `hausmeister/flyer/` (HTML-Quelle → PDFs neu erzeugen nach Textänderungen).
- Turmhotel als Referenz im Abschnitt „Hotel & Gewerbe“ freigegeben (28.11.2026).

## Lernschleife
Korrigiert André einen Fehler: beheben, eine Regel mit Datum unten eintragen,
André die Zeile zeigen, bevor sie bleibt. Alle paar Wochen aufräumen.

### Gelernte Regeln
- [2026-12-21] Prettier nie automatisch über große Einzeldatei-Seiten laufen lassen (riesige Diffs).
- [2026-12-23] `e-rechnung/` ist nicht mehr gesperrt und hat höchste Priorität (André). Design überall nach `docs/LAYOUT.md`, Abschnitt 0.
