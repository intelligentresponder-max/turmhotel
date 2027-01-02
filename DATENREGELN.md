# Datenregeln

> Grundlage fuer den Datenschutz-Agenten (`.claude/agents/datenschutz-waechter.md`).
> Fuer das Turmhotel angepasst (Abschnitt 4). Nicht loeschen.

## 1. Was niemals ins Repo darf

- `.env`, `.env.*`, `secrets.*`, `credentials.*`
- `*.pem`, `*.key`, `*.p12`, `*.pfx`
- `*.sqlite`, `*.sqlite3`, `*.db` (Live-Datenbanken)
- Exporte aus Kassen-, Hotel- oder Buchhaltungssystemen mit echten Daten

## 2. Was niemals in Tests, Beispiele oder Commits darf

- Echte Namen, Adressen, Telefonnummern, E-Mail-Adressen
- Kontodaten, IBAN, Kartennummern
- Buchungsnummern, Rechnungsnummern, echte Betraege
- Mitarbeiterdaten (Dienstplaene, Gehaelter, Krankmeldungen)
- Gesundheitsdaten (z. B. aus Sitzungen oder Klientenakten)

Stattdessen: erfundene Platzhalter, z. B. `Max Mustermann`,
`gast@example.com`, `RE-0000-TEST`.

## 3. Was nicht in den KI-Kontext gehoert

- Originaldokumente mit Personendaten ohne vorheriges Schwaerzen
- Screenshots mit sichtbaren Namen, Mails oder Nummern
- Zugangsdaten jeder Art, auch nicht "nur kurz zum Testen"

## 4. Projektspezifische Ergaenzungen (Turmhotel)

Gilt fuer Repo, Commits, Tests, Beispiele, Screenshots und den KI-Kontext.

- **Keine Zimmernummer zusammen mit einem Gastnamen.** Zimmernummern allein
  (Zimmerplan, Housekeeping) sind erlaubt, Gaestenamen nie.
- **Keine Tuer-PINs** und keine Schluessel-/Kartencodes, auch nicht als Foto.
- **Keine Mitarbeiternamen** im Code, in Seeds, Tests oder Doku. Stattdessen
  Rollen-Platzhalter wie `Hausdame 1`, `Zimmerservice 1`, `Technik 1`.
  Echte Namen kommen nur zur Laufzeit aus Firebase (`staff.json`).
  Auch Geburtstage im Schwarzen Brett (`content/schwarzes-brett.json`) nur mit
  Platzhalter wie `Kollegin A`: die Datei liegt im oeffentlichen Repo.
  `scripts/datenschutz-pruefung.py` warnt bei Personal-Eintraegen ohne Platzhalter.
- Keine Dienstplaene, Krankmeldungen, Urlaubs- oder Gehaltsangaben.
- Keine Alpha-Listen, Suite8-Exporte, Buchungs- oder Rechnungsnummern und
  keine Fotos davon. Fuer Tests nur erfundene Listen mit Fantasienamen.
- Firebase: beim Laden nur lesen/ergaenzen (PATCH), nie Bestaende
  ueberschreiben. Cloud-Daten vor der Anzeige escapen (`escHtml`).
  Keine Abfrage der Live-Datenbank durch Agenten.
- Fotonachweis im Housekeeping: nur das Zimmer, keine Personen, keine Gastsachen,
  keine Listen, keine PINs. Fotos nie ins Repo. Kennung nur Tag, Zimmer und Motiv.
  Das Kuerzel der Person steht nur im Dateinamen in Google Drive, nicht in der Datenbank.
  Nachsehen nur die Leitung und nur bei Beschwerden. Keine Auswertung oder Rangliste nach Personen.
- QR-Ausweise, Geheimnisse und Kuerzel-Liste des Google-Skripts nie ins Repo.
- Gästeseite (`zimmer.html`): nur Zimmer, feste Auswahl und Uhrzeit, nie ein Name,
  dazu eine freiwillige Nachricht bis 300 Zeichen (Wunsch von André, 1.1.2027) mit der Bitte,
  keine Namen und keine Gesundheitsangaben zu schreiben. Sie wird immer escapt angezeigt und
  steht im Facility-Ticket nur, bis es erledigt oder abgelehnt ist. Eine Allergie wird nie als Gesundheitsangabe gespeichert, nur die
  Anweisung „kein Raumspray verwenden“. Wünsche werden nach der Abreise
  oder am Folgetag gelöscht, Defektmeldungen und Rückmeldungen zum Aufenthalt
  am übernächsten Tag. Das erledigt das Gerät der Rezeption, sobald die App dort geöffnet wird. Rückmeldungen
  zeigt die App nur an der Rezeption, und niemand wertet sie nach Personen aus.
- Die oeffentliche Hausmeister-Seite (`hausmeister/`) schreibt nie in die
  Hotel-Firebase und verlinkt nicht auf interne Tools.
- Passwoerter (z. B. fuer `e-rechnung/leitung/`, spaeter das Team-Konto)
  nie ins Repo, in Commits oder in den Chat.
- Schriften nur lokal (`schriften/`), keine Einbindung von Google-Diensten.
- **Stimmaufnahmen** sind personenbezogen. Ins Repo nur fertige Wegbeschreibungen
  (`audio/wege/`) und Beiträge des Turm Magazins (`magazin/ton/`) von Personen, die der Veröffentlichung vorher zugestimmt haben.
  Keine Namen in Dateinamen oder Metadaten, keine Gäste, keine Gespräche.
  Auf Wunsch wird die Aufnahme von der Seite genommen. Rohaufnahmen nie ins Repo.

## 5. Im Zweifel

Nicht committen. Erst fragen.
