# Turmhotel Frankfurt — Digitale Werkzeuge

Eigenentwicklung für den Betrieb des Turmhotel Frankfurt (73 Zimmer).
Alle Werkzeuge laufen als reine Webseiten ohne Server-Backend, gehostet über
GitHub Pages. Entwicklung und Betrieb: André Schwarz, Rezeption.

| Werkzeug | Zweck | Link |
|---|---|---|
| Housekeeping Manager v3 | Gästeliste per Foto einlesen, Zimmerverteilung, Fertigmeldung, Übergabebericht, Verlauf | `bit.ly/turm7` |
| Nachtdienst-Liste | Fotos der Gästeliste + Schlüsselsafe-Tabelle einlesen, wer kommt noch/welches Safe/welcher PIN | im Repo (`nachtdienst.html`) |
| Gästeportal / Handbücher | Gästeinformation, Personalanweisungen | im Repo |
| Gäste-Info-Editor | FAQ, Öffnungszeiten, Kontakttexte (5 Sprachen) vom Handy bearbeiten, ohne GitHub-Kenntnisse | im Repo (`content/editor.html`) |
| Fragen-Seiten und Callcenter-Blatt | Alle FAQ, Zeiten und Kontakt als fertiges HTML in 5 Sprachen, dazu ein Auskunftsblatt Deutsch/Englisch; entstehen bei jedem Speichern im Editor | im Repo (`info/de/` … `info/zh/`, `info/callcenter/`) |
| Spontanangebote | Kurzfristig freie Zimmer eintragen (Rezeption) bzw. anzeigen (Gäste) | im Repo (`content/spontan-editor.html` / `spontanangebote.html`) |
| Schwarzes Brett | Geburtstage, Ankündigungen, Aktuelles fürs Team pflegen bzw. anzeigen | im Repo (`content/brett-editor.html` / `schwarzes-brett.html`) |
| Kühlschrank-Brücke (Probelauf) | Zeigt, wie eine Entnahme aus dem Lobby-Kühlschrank auf die Zimmerrechnung käme; alles simuliert | im Repo (`kuehlschrank/`, siehe `kuehlschrank/README.md`) |
| Hausmeister-Service (Webseite) | Öffentliche, responsive Firmenseite für Facility Management in Frankfurt; Schadensmeldung nutzt denselben Kategorienkatalog wie Housekeeping & Facility-Board | im Repo (`hausmeister/`, siehe `hausmeister/README.md`) |

Der Foto-Scan der Alpha-Liste (früher eigene Seite `alpha-scan.html` / `bit.ly/turmhsk`)
ist seit v3.9 ein Reiter im Housekeeping Manager selbst („Gästeliste" → „📷 Foto-Scan") —
eine Seite für den ganzen Ablauf, kein CSV-Download/-Import mehr nötig.
`alpha-scan.html` ist seit 25.09.2026 abgeschaltet: die Datei bleibt unter derselben
Adresse (`bit.ly/turmhsk`) erhalten, leitet aber automatisch auf den Housekeeping
Manager weiter, damit alte Lesezeichen nicht ins Leere laufen. Die eigenständige
OCR-Logik dort ist entfernt — zwei parallele Scan-Implementierungen hätten sonst
immer weiter auseinanderdriften können.

Einstiegspunkt für die Weiterarbeit: **`UEBERGABE_HSK777.md`**

Damit der Betrieb nicht an einer Person hängt:
- **`ANLEITUNG_UPDATES.md`** — kleine Text-/Inhaltsänderungen selbst
  veröffentlichen, ohne Entwickler
- **`KONTEN_UMZUG.md`** — GitHub-Repo, Firebase-Projekt und bit.ly-Links auf
  hoteleigene Konten umziehen

---

## Versionsverlauf

### Handbuch für die Inhaberin und Feedback im Zimmer — 2.1.2027
- `handbuch-inhaberin.html` und `Handbuch-Inhaberin.pdf`: alle Werkzeuge mit Zeichen für Zeit, Geld, Nerven und Arbeitsstunden, Beispielrechnung zum Ändern, Vergleich mit Quellen, offene Entscheidungen. Bilder nur mit erfundenen Daten.
- „Wie gefällt es Ihnen bei uns?“ auf `zimmer.html`: drei Gesichter und eine freiwillige Nachricht, 37 Sprachen. Nur das Gerät der Rezeption zeigt die Rückmeldung (mit Ton, Übersetzen und „Gesehen“). Gelöscht wird am übernächsten Tag.
- `scripts/sprachen-pruefung.js` findet jetzt auch stehen gebliebenes Deutsch und falsche Schriften.

### Housekeeping: Lebender Zettel, QR-Ausweis, Gästewünsche — 1.1.2027
- Reiter „Zettel“: die Papierliste als Live-Plan (Rot Abreise, Grün Bleiber, VIP). Die Rezeption trägt Check-outs ein, das Housekeeping bekommt Hinweis und Ton, fragt per Knopf statt am Tresen und sieht freie Zimmer zuerst.
- `zimmer.html?z=204`: ein QR-Code je Zimmer für den ganzen Aufenthalt (37 Sprachen: die 36 des Wegweisers und Türkisch, das Handy bestimmt die erste). Der Gast wählt für heute oder morgen die Reinigungszeit (9–11, 11–13, 13–15 Uhr, jederzeit, keine), kleine Wünsche zum Ankreuzen, eine Abreisezeit oder „Ich bin jetzt abgereist“.
- Bleibezimmer zeigen jetzt die gewünschte Zeit statt nur „bleibt“, Hinweis zum Beginn der Zeit, Wünsche stehen auch in der Checkliste. Abreise und „keine Reinigung“ gelten erst, wenn die Rezeption sie übernimmt.
- Wünsche: Handtücher nicht tauschen, Verbrauchsmaterial nachfüllen, kein Raumspray verwenden (gilt bis zur Abreise), Sonderwunsch (Heizung, Fenster o. Ä.), den die Rezeption mit dem Gast klärt und als Notiz einträgt.
- „Etwas ist defekt“: TV, Kosmetikspiegel, Minibar (mit Hinweis, dass die Kühlung verzögert einsetzt, Meldung nach etwa 2 Stunden), Abfluss, Strom, Heizung, WLAN, anderes. Wird automatisch zum Ticket im Facility-Board; dem Gast wird gesagt, dass das der Hausmeister übernimmt, nicht das Reinigungsteam.
- Der Gast kann in seiner Sprache eine Nachricht schreiben (höchstens 300 Zeichen). Housekeeping und Facility-Board bieten „Übersetzen“ an (DeepL); mit eingerichtetem Skript und DeepL-Schlüssel übersetzt das Housekeeping von selbst.
- Housekeeping-App per Landesflagge in 13 Sprachen: Zimmerliste, Checkliste, Zettel und Meldungen (`housekeeping/sprachen.js`). Verwaltung (Personal, Übersicht, Gästeliste, Zimmerfenster) bleibt deutsch. Bengalisch ist vorbereitet, wird aber erst nach Freigabe durch einen Muttersprachler angeboten (`HK_OHNE_FREIGABE`).
- Nach der Prüfung durch das Agenten-Trio (2.1.2027): Nachrichten und Sonderwünsche sieht die Rezeption immer, auch bei fertigem Zimmer und schon am Vortag. „Stimmt nicht“ nimmt Abreise oder „keine Reinigung“ wirklich zurück. Ein zweiter Scan löscht nichts. Je Zimmer und Defekt gibt es nur ein offenes Ticket, 🔧 verschwindet nach der Reparatur. Alte Gastdaten werden auch nach langer Pause gelöscht.
- **Beim Livegang:** vor der Frühschicht umstellen und auf allen Geräten die App neu laden (Kontrolle: Reiter „Zettel“ ist da). Eine noch offene alte Version löscht sonst beim Speichern die neuen Angaben eines Zimmers.
- Checkliste bei Abreise und Anreise: Minibar öffnen, ob etwas vom vorigen Gast darin liegt. Die Minibar ist immer eingeschaltet.
- Vollständigkeit der Sprachen prüfen: `node scripts/sprachen-pruefung.js`. Offen: Muttersprachler gegenlesen lassen.
- Zeiten, Wünsche und Defekte stehen an einer Stelle: `js/zimmerservice.js`, die Gästetexte dazu in `js/zimmer-texte.js`. Die Liste ist beliebig erweiterbar.
- QR-Ausweis je Kürzel, Druckseite `housekeeping/qr-codes.html` (Ausweise und 73 Zimmer-Codes).
- Fotos gehen künftig über `google-skript/` nach Google Drive statt in Firebase Storage. Das Kürzel steht nur im Dateinamen in Drive.
- Push auch bei geschlossener App (`housekeeping/sw.js`), iPhone nur als App auf dem Home-Bildschirm.
- **Drive und Push noch aus:** In `dienst.js` steht eine Platzhalter-Adresse. Einrichtung siehe `google-skript/README.md`.

### Housekeeping: Fotonachweis, Lüften, Rote Karte — 1.1.2027
- Checkliste ab Betreten des Zimmers: 10 Minuten lüften, Pflichtfotos von Bett, Handtüchern und Fußmatte, Waschbecken (Seife, Kosmetiktücher) und Dusche (Seife);
  bei Anreise 2 Flaschen Wasser, November bis März Heizkörper auf 3. „Nicht möglich“ nur mit Grund. Häkchen und Fotos bleiben beim Schließen erhalten.
- „Gereinigt“ im Zimmerfenster führt bei Gästezimmern für alle zur Checkliste.
- Rote Karte: Türfoto, Erinnerung bis 14:00 Uhr, zweites Türfoto oder „Karte ist weg“. Im Übergabebericht stehen Rote Karten und Punkte ohne Foto.
- Anreisezimmer: alle Abreisen und der beim Scan markierte Leerstand; im Zimmerfenster umstellbar.
- `foto.js`: Fotos verkleinert (unter 200 KB, ohne Ortsdaten), auf dem Gerät gepuffert und beim nächsten Öffnen der App nach 7 Tagen gelöscht; ein ersetztes Foto sofort. **Cloud-Speicher noch aus** (Platzhalter in `dienst.js`): Bilder sind nur auf dem aufnehmenden Handy zu sehen.
- Einzelne Zimmer werden feldweise gespeichert und nach einem Funkloch oder Neuladen nachgesendet; fremde Änderungen an anderen Feldern bleiben.

### Saison-Gestaltung in Gästemappe und Schwarzem Brett — 26.12.2026
- Saison-Logik der Vorschau liegt jetzt gemeinsam in `js/saison.js` und `css/saison.css`: bis 26.12. Weihnachten, 27.–31.12. Jahreswechsel, 1.–6.1. Neujahr,
  sonst ist nichts sichtbar. Zum Prüfen `?datum=JJJJ-MM-TT` an die Adresse hängen. `vorschau/` sieht aus wie vorher.
- Gästemappe (`index.html`) und Schwarzes Brett: Schnee mit Pause-Knopf, Tannenbaum und Gruß. Bei „weniger Bewegung“ kein Schnee.
  Texte der Gästemappe in fünf Sprachen: `saison.*` in `content/gaeste-info.json`.
- `hausmeister/impressum.html`: Überschriften ohne Paragrafen.

### Wege zum Anhören, PDFs barrierefrei — 23.12.2026
- Wegweiser: Knopf „Anhören“ je Abschnitt in 36 Sprachen. Spielt eine eigene Aufnahme (`audio/wege/<sprache>/<teil>.mp3`, `audio/wege/manifest.json`), sonst eine auf dem Gerät
  installierte Stimme (nie eine Internet-Stimme). Gibt es beides nicht, bleibt der Knopf weg.
- `audio/wege/aufnahme.html`: Aufnahmeseite mit Ablesetext, Pegel und Speichern. `scripts/sprachdateien-bauen.py ORDNER` schneidet Stille ab, gleicht die Lautstärke an und trägt alles ein.
  Nach Textänderungen im Wegweiser die betroffene Aufnahme erneuern.
- Alle fünf PDFs mit Struktur für Vorleseprogramme (Tags, Sprache, Titel). Quellen: `docs/pdf-quellen/`, `docs/uebergabe-it-2026-10-30.html`, `hausmeister/flyer/`; neu erzeugen mit `node scripts/pdfs-bauen.js`.
- Effekte: Schnee (`vorschau/`) und Fließlinien (E-Rechnung-App) lassen sich anhalten; in Quiz und Test bleibt die Tastatur bei den Antworten.
- Onboarding-Checkliste: Rollen statt Kürzel bei der Kenntnisnahme.

### Barrierefreiheit (WCAG 2.2 AA) — 23.12.2026
- Gästeportal und Wegweiser: Sprunglink und Hauptbereich. Gästeportal: Fenster per Tastatur bedienbar, Bildbeschreibungen in fünf Sprachen (`alt.*`, `a11y.*` in
  `content/gaeste-info.json`; bei Bildtausch dort und in `index.html` ändern). Dazu Spontanangebote: sichtbarer Fokus, gewählte Sprache wird vorgelesen.
- Personalseiten: Hauptbereich, sichtbarer Fokus, benannte Felder und Ansichten. Housekeeping: Zimmerkarten, Checkliste und Fenster per Tastatur bedienbar
  (Esc schließt, Fokus kehrt zur Karte zurück), Zimmernotizen werden vor der Anzeige maskiert. Facility-Board zeichnet nur bei Änderungen neu. Linkliste und Checkliste passen aufs Handy.
- E-Rechnung: Hauptbereich, benannter Fortschrittsbalken und Sprachknöpfe, größere Quellen-Links in der App.
- Hausmeister-Seite: dunkleres Orange (`--signal`), Schrift auf Orange im Dunkelmodus dunkel (`--on-signal`), Bereiche benannt.

### Hinweis: Gemälde im Gang zu verkaufen — 23.12.2026
- Satz unter dem Gang-Foto im Gästeportal, fünf Sprachen (`gallery.lounge.kauf`), Auskunft an der Rezeption.

### Vier neue Fotos in der Lounge-Galerie — 23.12.2026
- Lounge (Sitzecke), Hotelbar, Tische an der Bar, Blumen und Kunst: Bildunterschriften in fünf Sprachen, Alt-Texte, Dateien unter `img/hotel/`.
- Das bisherige Foto „Lounge“ (`lounge.jpg`) zeigt den Gang zum Hinterhaus und heißt jetzt so; es steht auch im Wegweiser.
- Wegweiser, 36 Sprachen: Weg ins Hinterhaus in zwei Schritten mit neuem Bild. Ab dem Automaten links zu Bar und Frühstücksraum; zum Hinterhaus
  etwa 20 Schritte bis zur Treppe, am Spiegel 5 Stufen hinunter, dann durch den 20 m langen Gang mit den Kinosesseln. Frühstücksraum: an der Lounge vorbei, bei der roten Kordel.
- Lageplan mit Eschersheimer Landstraße, drei Türen (Zeiten), Parkplatz und Weg vom Schlüsselsafe bis zum Aufzug im Hinterhaus, Schritte nummeriert. Zum Frühstücksraum geht es durch die Bar, kein direkter
  Zugang vom Schlüsselsafe.
- Weg ins Hinterhaus nach Angabe des Betreibers: geradeaus 5 Stufen hinab (nicht barrierefrei), 20 m Gang, 3 Stufen hinauf, rechts am Raum Barcelona vorbei,
  2 Stufen hinauf, Aufzug links vor der Glastür (Ausgang Querstraße, öffnet mit Zimmerkarte). Lageplan in Gehrichtung gedreht: Straße unten.
- Schrittzahlen ab dem Schlüsselsafe (3 + 15 bis zum Snackautomaten, 20 bis zur Treppe, 34 zur Bar), Gang mit den Kinosesseln 20 m statt 50 m.
- Vier Ziel-Knöpfe oben: Zimmer vorne, Zimmer hinten (~70 Schritte), Frühstück (~50), Toiletten.
- Toiletten: neuer Punkt in 36 Sprachen und im Lageplan (Untergeschoss Vorderhaus, Treppe neben dem Schlüsselsafe oder Aufzugtaste −1).

### Tür 3 und Tagungsraum Barcelona genauer — 23.12.2026
- Tür 3 (Frühstücksraum) nur von 6:40 bis 11:00 Uhr offen: Gästeportal (5 Sprachen) und Wegweiser (36 Sprachen).
- Tagungsraum Barcelona: Hinterhaus, Erdgeschoss; vom Parkplatz über 3 Stufen oder vorne durch den Gang mit den Kinosesseln.
- Frühstück Sa–So 7:00–11:00 Uhr gilt auch an hessischen Feiertagen (Gästeportal in 5 Sprachen, `llms.txt`).

### Wegweiser: Vorderhaus und Wege hinter Tür 1 — 23.12.2026
- Neuer Hinweis in 36 Sprachen: Haupt- und Nachteingang führen ins Vorderhaus, Treppe oder kleiner Aufzug zum Tagungsraum Mailand.
- Tür 1 ergänzt: von dort geht es zum Frühstücksraum, in die Lobby und zu den Zimmern 102–510.
- Beide Wege beginnen am Schlüsselsafe im Vorderhaus: Treppe und Aufzug direkt daneben (11–55), ins Hinterhaus durch die Glastür
  und **links** (vorher falsch „rechts“), Gang ca. 50 m. Zimmertafel hinten um 201, 301, 401 und 501 ergänzt.
- Zeichnungen nach Hausangaben: Treppenhaus (oben Zimmer, unten WCs), Schlüsselsafe, Aufzug, Glastür, Nachteingang; Gang nach der Treppe
  links; Kinosessel auf der rechten Seite des Gangs.
- Überall „Vorderhaus“ und „Hinterhaus“ statt Haupt-/Nebengebäude, Nachteingang mit Hinweis „von innen immer offen (Notausgang)“,
  Aufzug-Hinweis neu, Gästeportal (Late Check-in, 5 Sprachen) an den Weg angeglichen.
- Willkommensgruß und „Die ganze Welt unter einem Dach“ in 36 Sprachen, Sternenhimmel mit Weltkugel und Grüßen in der Empfangsszene,
  goldene Sterne in den Schrittbildern (ruhig bei „weniger Bewegung“). Auch Übersicht, Sprachwahl, Telefonzeile und Fußlinks wechseln mit.
- Frühstücksraum von der Rezeption aus links (vorher „rechts“). Tagungsraum Barcelona: unterhalb der Lobby, zwischen Vorder- und Hinterhaus,
  nicht barrierefrei. Tagungsraum Mailand: Vorderhaus, 1. Etage.
- Parkplatz: Zugang ins Hinterhaus mit Zimmerkarte über die Tür neben Barcelona (3 Stufen), nicht über die Bartür.
- Lounge: an der Rezeption vorbei, links hinter der Skulptur „Hammering Man“ (vorher „rechts von der Rezeption“).
- Neu: `scripts/wegweiser-pruefung.py` prüft alle Sprachen auf fehlende Texte, abweichende Zahlen und stehen gebliebenes Deutsch.

### Wegweiser ab Hoteleingang, 36 Sprachen, alle Ziele im Haus — 23.12.2026
- `wegweiser.html`: beginnt jetzt vor dem Hotel (Haupt- und Nachteingang), Weg ins Hinterhaus nach Andrés
  Angaben neu (Spiegel, 5 Stufen, Gang, 7 Stufen, rechts), dazu Frühstück, Lounge, Bar, Automat, PCs,
  Tagungsräume, Parkplatz. 20 neue Sprachen, damit alle 34 des Gästehandbuchs plus Portugiesisch und Ukrainisch.
- „Aufzugtaste 1–5“ statt „1.–5. Etage“ (Etagen zählen je nach Land anders). Link mit `?lang=xx` öffnet direkt
  eine Sprache, unbekannte Browsersprachen bekommen Englisch.
- `content/gaeste-info.json`: Automat nur 6:45–22:00 Uhr nutzbar (5 Sprachen).
- Offen: Übersetzungen von Muttersprachlern gegenlesen lassen.

### Drei Türen vor dem Hotel — 23.12.2026
- Gästeportal: neuer Abschnitt „Drei Türen, ein Hotel“ in fünf Sprachen, mit Zeichnung und Foto vom Haupteingang.
- Tür 1 rechts = Haupteingang (6:45–22:00 Uhr), Tür 2 Mitte = Nachteingang mit Kartenleser, Tür 3 links = Frühstücksraum.
- Texte pflegbar im Editor (Gruppe „Drei Türen“). Tür 3 ist baugleich mit Tür 1, nur gespiegelt (Zeichnung und Text). Foto von Tür 2 folgt.

### Rezeption bis 22:00 Uhr — 23.12.2026
- Rezeptionszeit auf Andrés Angabe von 22:30 auf 22:00 Uhr geändert: Gästeportal (`content/gaeste-info.json`,
  5 Sprachen, `index.html`), `llms.txt` und Bildschirmfoto. Anreise nach 22:00 Uhr läuft über die Nachteingangstür.

### Neues Design und Original-Logos überall, Helfer-Onboarding — 23.12.2026
- Alle Hotel-Seiten in Farben, Schriften und Logos der Hauptseite turmhotel-frankfurt.de
  (Regeln: `docs/LAYOUT.md`, Abschnitt 0; Logos: `img/logo/`). Inhalte und Abläufe unverändert, Statusfarben bleiben.
- `e-rechnung/`: Schulung, App und Leitungsbereich im selben Design, neue App-Symbole, Offline-Speicher erneuert.
- **Neu** `hausmeister/helfer.html`: offenes Onboarding für Hausmeister-Helfer (6 Schritte, Kurztest,
  Interesse per E-Mail samt Wunsch zu Bezahlung, Zeiten und Vertrag, Glossar), ohne Login. Design bleibt ASGlobal.

### Wegweiser zum Zimmer durchgehend bebildert — 23.12.2026
- `wegweiser.html`: Zeichnung am Empfang, ein Bild zu jedem der 10 Schritte, Haus mit Etagen
  statt der Zimmer-Knöpfe, Bilder zur Sprachwahl und zum Abschluss. Alles als SVG im Code,
  keine neuen Dateien, gilt für alle 16 Sprachen. Texte, Farben und Turm-Logo unverändert.

### Datenschutztext im Gästeportal vollständig + grüne Redaktionshinweise — 23.12.2026
- `index.html`: Datenschutzerklärung in 5 Sprachen nach dem Aufbau der Hauptseite
  (turmhotel-frankfurt.de, Stand April 2026), angepasst an die Technik des Gästeportals:
  Hosting bei GitHub, Formular über das E-Mail-Programm, keine Cookies, eigener Abschnitt
  zum Widerspruchsrecht. Keine Paragrafen.
- Grüner „Hinweis der Redaktion“ mit Datum in Impressum und Datenschutz bei Gesetzesänderungen.

### Turmhotel digital startklar für den 1.1.2027 — 23.12.2026
- `vorschau/`: „Vorschau“ aus Titel, Kopf und Fuß entfernt, ebenso „Team-Login folgt“.
  Der Beispiel-Vorteilscode ist ausgeblendet (`hidden`), bis es einen echten gibt.
- Adresse und QR-Code bleiben gleich, die Seite bleibt `noindex` (Team-Links).

### Vorschau wechselt die Saison von selbst + Anbieterkennzeichnung — 23.12.2026
- `vorschau/index.html`: Begrüßung, Titel und Lounge-Tafel richten sich nach dem
  Datum: bis 26.12. Weihnachten, 27.–31.12. guter Rutsch, 1.–6.1. frohes neues Jahr,
  sonst neutral („Willkommen“). Baum und Schnee nur bis 6.1., Nikolausmütze nur
  zu Weihnachten. Prüfen mit `?datum=2027-01-01`. Der Gruß `#fuer=…` geht weiter vor.
- `index.html`: veralteter Gesetzesverweis im Impressum durch „Anbieterkennzeichnung“
  ersetzt (DE, EN, FR, ES, ZH), ohne Paragrafen und damit unabhängig von Gesetzesänderungen.

### Vorschau Weihnachtsedition + QR-Weiche `q/gm/` — 21.12.2026
- **Neu**: `vorschau/` zeigt die Weihnachtsedition auf einer Seite (Portal nach
  Zielgruppen, Sofort-Antwort Frühstück aus `content/gaeste-info.json`,
  QR-Weiche, E-Rechnung-Kachel, Teilen/Kopieren). `noindex`, nicht in der Sitemap.
  Persönlicher Gruß nur über den Link-Anker `#fuer=…`, nichts davon im Repo.
- **Neu**: Kurzadresse `q/gm/fruehstueck/` leitet auf `vorschau/#fruehstueck`
  (übernimmt `?lang=`), QR-Code als lokales SVG `vorschau/qr-fruehstueck.svg`.
  Später auf das echte Kapitel der Gästemappe umstellen; der QR-Code bleibt gültig.
- **Neu**: `vorschau/sicherheit.html` „Sicherheits-Stern“ für die Leitung:
  Stand der Schutzmaßnahmen in einfachen Worten (aktiv / geplant),
  `noindex`, verlinkt aus der Karte „Leitung“.
- **Neu**: Block „Für das Front Office“ mit Links auf die Editoren
  (Gäste-Info in 5 Sprachen, Spontanangebote, Schwarzes Brett) und die
  Vorführung, dazu eine Upselling-Demo (Beispiel-Code, nicht aktiv).
  NEU-Karte zeigt die Freigabe als Vertretung aus Paket 2.

### Paket 2b: Hinweis „Neu: Dein Freigabe-Recht“ — 21.12.2026
- Kasten im Housekeeping Manager: bei bekannter Person („Meine Zimmer“) nur mit Rolle Freigabe oben, sonst im Tab Personal für alle.
- Link „Kurzanleitung“ auf `housekeeping-anleitung.html#team-anlegen`; „Verstanden“ blendet ihn auf dem Gerät dauerhaft aus (`hk_freigabe_info_ok`).
- Optional `#fuer=Vorname` im Link: Titel beginnt mit „Alles Gute, Vorname!“ (nur Buchstaben/Bindestrich, max. 30 Zeichen, `textContent`).
  Solche Links nicht über Kurzlink-Dienste (z. B. bit.ly) kürzen und nicht in Gruppen-Chats posten, nur direkt an die Person schicken.

### Paket 2: Mitarbeiternamen anonymisiert — 21.12.2026
- Keine echten Namen mehr im Repo: Personal kommt nur aus Firebase (`/staff.json`), kein Personal-Seed im Code.
- Knopf „Team aus Dienstplan laden“ entfernt; Rolle (Freigabe/Reinigung/Aushilfe) jetzt beim Hinzufügen wählbar, Einträge ohne Rolle gelten als „Reinigung“.
- Rolle „Hausdame“ heißt in der Anzeige jetzt „Freigabe (Hausdame / Vertretung)“ (gespeichert bleibt `Hausdame`).
- Hinweisbalken „Keine Freigabe (Hausdame / Vertretung) angelegt“; Hinzufügen erst nach erfolgreichem Cloud-Abruf.
- Leitung in Handbuch, Vorführung, Manager, Links nur noch als Rolle; Übergabe-PDF für die IT ohne Namen neu erzeugt (`docs/uebergabe-it-2026-10-30.html`).

### Nachtdienst-Übergabe in der Zimmerverteilung sichtbar + Stand-Reset — 03.10.2026
Die Übergabe „Nachtdienst-Liste → Housekeeping Manager" (`/spaeteAnreisen.json`,
seit `4228664`) war bisher eine Sackgasse: anonymisiert übergebene Zimmer
erschienen nur als eigene Chip-Liste im Tab „Gästeliste" — unsichtbar für alle,
die direkt im Tab „Zimmer" verteilen und reinigen.
- **Neu**: Zimmer mit offener später Anreise bekommen jetzt überall, wo sie
  ohnehin auftauchen, ein eigenes Badge „🌙 Späte Anreise" — auf der
  Zimmerkarte selbst und im Zimmer-Modal. Kein zweiter Tab mehr nötig, um zu
  sehen, welche Zimmer heute Nacht noch jemanden erwarten.
- **Fix (Datenleiche)**: `/spaeteAnreisen.json` wurde nie geleert — eine
  vergessene oder ausgefallene Nachtdienst-Übergabe hätte das Badge eines
  längst angereisten Gasts tagelang stehen lassen. „Zimmerstatus
  zurücksetzen" (ohnehin der erste Schritt in einen neuen Tag) löscht die
  Übergabe jetzt mit, zusätzlich zum bisherigen Verlauf-Archiv.
- Die Übergabe wird jetzt alle 8s im Hintergrund mitsynchronisiert
  (`syncFromCloud`) statt nur beim Öffnen des Gästeliste-Tabs — dafür den
  bisherigen „Lädt …"-Platzhalter entfernt, der sonst alle 8s kurz
  aufgeblitzt wäre.
- Keine Änderung an `nachtdienst.html` oder am Übergabe-Datenformat nötig —
  reine Housekeeping-Manager-Seite der bestehenden Übergabe.

### Zimmerstatistik-Fix + Reserve-Erkennung im Foto-Scan — 29.09.2026
- **Fix**: `updateStats()` zählte Tagungsraum Mailand und Tagungsraum Barcelona
  fälschlich in die Kopfzeilen-Statistik mit (75 statt der echten 73 Gästezimmer).
  Ausschluss jetzt konsistent mit `SCAN_ZIMMER` und dem `skip`-Array in
  `autoAssignStaff()` (`f9710eb`)
- **Neu**: Foto-Scan erkennt „Reserve"-Zeilen auf der Zimmerschlüssel-Safe-Liste
  automatisch mit (`scanReserveZimmer()`) — wird die Safe-Liste zusammen mit der
  Alpha-Liste fotografiert, trägt das Tool diese Zimmer selbständig als sauber/frei
  ein (Markierung „RESERVE" in der Ergebnistabelle), statt sie von Hand nachzutragen
- Hinweistext im Foto-Scan angepasst: Safe-Liste darf jetzt bewusst mit aufs Foto,
  der Tür-PIN-Kasten muss dabei aber weiterhin abgedeckt oder außerhalb des Fotos
  bleiben — die Erw./Kin.-Spalten-Auswertung und der Summenzeilen-Doppelcheck
  (Zeile „Erw. Kin. Anz." am Listenende) existierten dafür bereits seit v3.10

### Schwarzes Brett + repo-weiter QA-Durchgang — 29.09.2026
- **Neue Seite `schwarzes-brett.html`**: Pinnwand für Team-Neuigkeiten
  (Geburtstage, Ankündigungen, Sonstiges) — optisch als Kork-Pinnwand mit
  angepinnten Notizzetteln. Gepflegt über `content/brett-editor.html`
  (gleicher GitHub-Token wie die anderen Editoren). Zusätzlich eine
  kompakte Vorschau (neueste 3 Beiträge) oben auf der Manager Platform.
  Nicht öffentlich (noindex + robots.txt) — reines Team-Tool.
- **QA-Durchgang übers ganze Repo:** alle 15 HTML-Dateien Syntax-geprüft,
  alle JSON/XML validiert, alle internen Links gegengeprüft, jede Seite per
  Playwright auf Konsolenfehler getestet. Zwei echte Lücken gefunden und
  behoben: `housekeeping-anleitung.html` hatte kein robots-Meta;
  `robots.txt` disallowte drei noindex-Seiten nicht. Sonst: sauber.

### Spontanangebote, Spa-Klarstellung, SEO/KI-Lesbarkeit — 29.09.2026
- **Neue Seite `spontanangebote.html`** ("Heute noch frei"): zeigt kurzfristig
  frei gewordene Zimmer, direkt beim Hotel anfragbar per `mailto:`-Link (kein
  Server, kein Spam-Risiko). Gepflegt über `content/spontan-editor.html`
  (gleicher GitHub-Token wie der Gäste-Info-Editor). Bewusstes
  Anfrage-Modell statt Direktbuchung: kein Zahlungsrisiko, keine
  Doppelbuchungsgefahr mit Suite8 — passt zur bestehenden
  "Tool schlägt vor, Mensch entscheidet"-Linie aus `vorfuehrung.html`.
  In Sitemap/robots.txt/llms.txt eingetragen.
- **FAQ-Klarstellung Spa:** mehrere externe Buchungsportale bewerben einen
  "Wellnessbereich", den es im Haus nicht gibt. Neue FAQ verneint das ehrlich
  und nennt zwei echte Alternativen in der Nähe (ELEMENTS Eschenheimer Turm,
  THE SPA im Steigenberger Frankfurter Hof). Dazu eine zweite, sachliche FAQ:
  verbindlich sind nur die eigenen Angaben, externe Portale übernehmen Daten
  teils automatisiert und nicht immer korrekt.
- **SEO/KI-Lesbarkeit:** `llms.txt` neu (Basisdaten als Klartext für
  Sprachmodelle/Crawler ohne JS-Ausführung), FAQPage-Strukturdaten werden
  jetzt automatisch aus den 22 FAQ-Einträgen erzeugt.

### Echte Fotos + Original-Inhalte von turmhotel-frankfurt.de — 29.09.2026
Auf Basis dreier vom Betreiber hochgeladener HTML-Kopien der echten Seite
(offizielle Seite + 2 Aggregator-Seiten) plus 4 echter Hotelfotos: `img/hotel/`
mit Außenansicht, Lounge, Zimmern, Frühstück, Tagungsraum; neue Sektion
"Lounge & Zimmer" auf `index.html`; Zimmerkategorien/Distanzen-FAQ mit den
offiziellen, präzisen Zahlen aktualisiert; `robots.txt`, `og:image`,
`hreflang`, `sitemap.xml` (SEO-Lücken aus der vorherigen Analyse) geschlossen.

### Turm Magazin zum Hören und Sonderausgabe — 02.01.2027
- `magazin/hoeren/`: Probeausgabe (DE/EN) mit „Anhören“ und Mitlesen. `magazin/kuehlschraenke/`: Sonderausgabe zu den Getränkeschränken
  (Deutsch, Plan). Beide `noindex`, gemeinsam `magazin/heft.css` und `magazin/heft.js`. Erscheinungsweise: viermal im Jahr, Sonderausgaben bei Bedarf.
- Einsprechen: `audio/wege/aufnahme.html?heft=hoeren` oder `?heft=kuehlschraenke`, danach `scripts/sprachdateien-bauen.py ORDNER` (legt in `magazin/ton/` ab).
- Ohne Aufnahme liest die auf dem Gerät installierte Stimme. Nach der Freigabe der Texte: weitere Gästesprachen ergänzen.

### FAQ ohne JavaScript, eigene Sprach-Adressen, Callcenter-Blatt — 02.01.2027
- `js/info-seiten.js` macht aus `content/gaeste-info.json` sechs fertige Seiten unter `info/`. Der Editor schreibt sie bei
  jedem Speichern im **selben Commit** mit: alles oder nichts.
- Je Sprache eine Adresse mit gegenseitigem `hreflang`, in der Sitemap. FAQ-Strukturdaten stehen jetzt dort statt in `index.html`.
- `info/callcenter/`: Auskunftsblatt Deutsch/Englisch, `noindex`, Druck im Querformat.
- Wer die JSON ohne Editor ändert: danach `node scripts/info-seiten.js`. GitHub prüft mit `--pruefen`, ob die Seiten passen.
- Offen: Die frühere Callcenter-FAQ wurde im Repo nicht gefunden. Taucht sie auf, fehlende Fragen im Editor ergänzen.

### Gäste-Info als eigene Datei + mobiler Editor — 29.09.2026
`index.html` enthielt bislang alle FAQ-Antworten, Öffnungszeiten und
Kontakttexte (5 Sprachen) fest im Programmcode (`GUEST_FAQ`, `SITE_I18N`,
`UI_TEXT`) — genau der Teil, den die Inhaberin am ehesten ändern will, lag damit
laut `ANLEITUNG_UPDATES.md` im gesperrten `<script>`-Bereich.
- Diese drei Blöcke sind jetzt in **`content/gaeste-info.json`** ausgelagert.
  `index.html` lädt sie beim Öffnen per `fetch()` nach — inhaltlich exakt
  derselbe Text wie vorher (automatisiert aus dem bisherigen Code erzeugt,
  keine manuelle Abschrift), nur die Speicherform hat sich geändert.
- Neue Seite **`content/editor.html`**: Formular statt Rohtext, mobil
  bedienbar, meldet sich mit einem selbst erstellten, auf dieses eine Repo
  beschränkten GitHub-Token an und committet Änderungen direkt über die
  GitHub-API. Details und Sicherheitshinweise: `ANLEITUNG_UPDATES.md`, Weg A.
- Getestet (Playwright, Konsole fehlerfrei): `index.html` rendert nach dem
  Refactor identisch (alle 19 FAQ-Einträge, Sprachumschalter DE/EN/FR/ES/中文,
  Links in den Antworten); der Editor lädt/speichert korrekt (Konflikt- und
  Fehlerfälle wie abgelaufener Token oder gleichzeitige Änderung geprüft),
  auf einem Handy-Viewport (390×844) durchgeklickt.
- Rechtlich/gestalterisch **nicht** angefasst: Impressum/Datenschutz
  (`LEGAL_CONTENT`) bleiben bewusst im Code, keine Freitext-Bearbeitung ohne
  Rechtsprüfung.

### Firebase-Sync: Anonymous-Auth-Anbindung eingespielt — 28.09.2026
Code-Seite von F13 (`UEBERGABE_HSK777.md`) erledigt: `housekeeping-v3.html`
und `nachtdienst.html` melden sich jetzt automatisch bei Firebase an, sobald
ein Web API Key hinterlegt ist (`const FIREBASE_API_KEY = ''` direkt nach
`FIREBASE_URL`, in beiden Dateien). Ohne Key läuft alles unverändert wie
bisher — die Änderung selbst ändert also nichts am aktuellen Verhalten.
**Damit der Sync zwischen den Handys wieder live funktioniert, fehlt nur
noch ein Schritt in der Firebase-Konsole** (siehe `KONTEN_UMZUG.md`,
Abschnitt 2, Punkt 5) — braucht den Login des Konto-Inhabers, das kann ich
nicht selbst ausführen:
1. [console.firebase.google.com](https://console.firebase.google.com) → Projekt `turmhotel-hsk`
2. **Authentication → Sign-in method → Anonymous → aktivieren**
3. **Realtime Database → Regeln** → `{"rules":{".read":"auth != null",".write":"auth != null"}}` eintragen, veröffentlichen
4. **Project Settings → General → „Web API Key"** kopieren, in beide `FIREBASE_API_KEY = ''`-Zeilen eintragen, committen
Danach synct es automatisch — kein neues Google-Konto, kein neues Projekt
nötig, das ist unabhängig vom größeren Konten-Umzug.

### Neues Werkzeug: Nachtdienst-Liste — 28.09.2026
Eigenständige Seite `nachtdienst.html`, getrennt vom Housekeeping Manager.
Zwei Fotos ablegen (Suite8-Export „Gäste im Haus alph.", Seite 1 und Seite 2
inkl. Schlüsselsafe-Tabelle) → Texterkennung im Browser (Tesseract.js, wie im
Housekeeping Manager) → durchsuchbare Gästeliste plus automatisch mit der
Safe-/PIN-Tabelle abgeglichene Übersicht „Nachteingang heute" für Gäste mit
Status „Anreise erwartet".
- **Bewusst ohne Speicherung:** Tür-PIN, Safe-PINs und Gästenamen schreibt
  die Seite nirgends in `localStorage` oder Firebase — alles existiert nur
  im Speicher des offenen Tabs und ist nach Neuladen/Schließen weg (siehe
  aber die eine, bewusste Ausnahme unten). PINs werden zusätzlich erst nach
  Antippen ("🔒 PINs anzeigen") im Klartext gezeigt. Hintergrund: F16 (siehe
  `UEBERGABE_HSK777.md`) hatte schon einmal gezeigt, dass genau diese
  PIN-Liste versehentlich mitgescannt und dauerhaft gespeichert werden kann,
  wenn man nicht bewusst dagegen entwirft.
- Texterkennung liefert nicht immer fehlerfreie Ergebnisse — Namen, Zimmer
  und PINs im „Nachteingang heute"-Bereich sind direkt antippbar/korrigierbar,
  bevor sie an einen Gast weitergegeben werden.
- Die Schlüsselsafe-Tabelle auf Seite 2 ist optional — wer sie nicht
  fotografieren möchte, bekommt einfach nur die Gästeliste ohne den
  „Nachteingang heute"-Abschnitt.
- **Einzige Ausnahme von „nichts wird gespeichert":** Ein bewusster Klick auf
  „📤 Anonymisiert übergeben" schreibt eine **anonymisierte** Liste — nur
  Zimmernummer und Anreisedatum, **nie** Name, **nie** PIN — in dieselbe
  Firebase-Datenbank, die der Housekeeping Manager ohnehin täglich nutzt
  (`/spaeteAnreisen.json`). Der Housekeeping Manager zeigt das im Tab
  „Gästeliste" unter „Späte Anreisen heute" an (`loadSpaeteAnreisen()` in
  `housekeeping-v3.html`) — so kommt „wer kommt heute noch" auch in die
  täglich genutzte Oberfläche, ohne ein zweites Mal fotografiert werden zu
  müssen, und ohne dass PINs oder Namen das Nachtdienst-Tool verlassen.
  Solange die Firebase-Regeln laut F13 abgelaufen sind, schlägt die Übergabe
  mit einer sichtbaren Fehlermeldung fehl (kein stiller Datenverlust) — sie
  funktioniert automatisch, sobald die Regeln erneuert sind.
- Verlinkt in `manager.html` (Gruppe „Rezeption") und `links.html`.

### v3.12 — 25.09.2026 · Upload Foto oder PDF
- Gästeliste als PDF (Suite8 → „Microsoft Print to PDF") wird ohne Texterkennung exakt gelesen
- Fotos (JPG, PNG, WEBP, HEIC) aller Handys: Ausrichtung je Seite inkl. kopfüber,
  Blatt wird aus dunklem Hintergrund ausgeschnitten, Abendlicht aufgehellt
- Galerie- und Dateiauswahl am Handy wieder möglich (Kamerazwang entfernt)
- „Als PDF speichern": saubere A4-PDF aus Handyfotos

### v3.11 — 25.09.2026 · alpha-scan.html abgeschaltet
- Eigenständige OCR-Logik entfernt; die Datei leitet jetzt automatisch auf
  `housekeeping-v3.html` weiter (`bit.ly/turmhsk` bleibt dadurch gültig)
- Kachel aus `manager.html` entfernt

### v3.10 — 25.09.2026 · Betten, Kinder, OOO-Rückläufer (`5467ab9`, PR #3)
- Foto-Scan liest die Spalten `Erw.` und `Kin.` mit (Zimmertyp-Badge E/D/T,
  „+Kind"-Badge), editierbar in der Zeilen-Tabelle
- Betriebsstatus-Toggle im Zimmer-Modal (Im Verkauf / Außer Betrieb) + eigene
  „Ex-OOO-Rückläufer"-Chips im Foto-Scan, erzwingen Reinigung statt
  „automatisch sauber"
- Doppelcheck rechnet entfernte Sharing-Dubletten automatisch in die
  Anz.-Summe ein, statt eine Ausnahmeliste zu pflegen
- Übergabebericht zeigt Verfügbarkeitszahlen (Anreisen, Betten, Kinder);
  Leerstand-Chips nach Vorder-/Hinterhaus gruppiert
- Handbuch-Kapitel 1 auf den v3.9-Ablauf umgeschrieben, neue Seite
  `vorfuehrung.html` für Live-Vorführungen

### v3.7 — 09.08.2026 · Ausrichtung, Lesemodus, Team
Nachbesserungen aus dem ersten Nachtbetrieb.
- **Automatische Ausrichtung:** Das Werkzeug ermittelt an einer verkleinerten
  Kopie der ersten Seite, ob das Blatt quer fotografiert wurde, und dreht alle
  Seiten entsprechend. Im Test lieferte dieselbe Aufnahme ungedreht 23, gedreht
  63 verwertbare Zeilen.
- **Lesemodus der Texterkennung** auf einen zusammenhängenden Textblock
  festgelegt. Zuvor zerlegte die Erkennung die Tabelle selbständig in Spalten,
  wodurch Zimmernummer und Abreisedatum nie in derselben Zeile standen — die
  Hauptursache für fehlerhafte Zuordnungen.
- **Jahresprüfung verschärft:** Nur das Jahr der Liste und das Folgejahr sind
  zulässig. `2028` und `2022` sind häufige Fehllesungen von `2026`.
- **Summenzeile** wird auch erkannt, wenn Zeichenreste dahinterstehen.
- **Team-Dienstplan** im Housekeeping Manager hinterlegt, mit Häkchen
  „heute anwesend" statt Löschen und Neuanlegen bei Krankmeldungen.

### v3.6 — 09.08.2026 · Meine Zimmer
Eigene Ansicht pro Arbeitskraft, auf Wunsch des Housekeeping-Teams.
- Neuer Reiter **„Meine Zimmer"**: einmal den eigenen Namen antippen, das Gerät
  merkt ihn sich
- Nur die eigenen Zimmer, groß dargestellt, getrennt nach Abreisen
  (Vollreinigung) und Bleibern (auffrischen)
- Fertigmeldung durch einen einzigen Tipp auf das Zimmer, kein Suchen mehr im
  73er-Raster
- Zähler „x von y fertig"; Fortschritt erscheint unmittelbar in der Übersicht
  der Hausdame

### v3.5 — 08.08.2026 · Prüfung und Ampel im Scan-Tool
Erster Echtbetrieb hatte gezeigt, dass fehlerhafte Erkennung unbemerkt
durchlief. Seitdem lehnt das Werkzeug schlechte Aufnahmen aktiv ab.
- Bild wird vor der Texterkennung verdoppelt und in Graustufen gewandelt
  (Trefferquote im Test von 9 auf 40 erkannte Zimmernummern je Seite)
- Zeilenweiser Parser als Hauptweg; die alte spaltenweise Logik nur noch als
  Rückfall und dann mit ausdrücklicher Warnung
- Tolerante Datumserkennung mit Jahresreparatur aus dem Listenkopf — fängt
  Erkennungsfehler wie `09.08,202€`, `0708202`, `05.08:2026`
- Erkannte Zimmernummern werden gegen den echten Bestand von 73 Zimmern geprüft
- Anz.-Summe wird aus der Fußzeile gelesen und gegen die Zahl erkannter Zimmer
  gehalten
- **Ampel** über dem Export: bei Rot ist der CSV-Download gesperrt und die
  Meldung nennt den Grund

### v3.4 — 08.08.2026 · Mehrseitige Aufnahme (`a1977ca`)
- Bis zu drei Seiten nacheinander aufnehmen, als Miniaturen sichtbar, einzeln
  wieder entfernbar
- Gemeinsame Auswertung mit Fortschritt je Seite
- **Housekeeping-Tag** als eigenes Feld, automatisch aus dem Kopf der Liste
  gesetzt (Listendatum + 1 Tag). Behebt einen ernsten Fehler: Vor Mitternacht
  gescannte Listen hatten Abreisen und Bleiber vertauscht.

### v3.3 — 08.08.2026 · Leerstand und Abgleich (`945fdb7`, `d0944e9`, `f957979`)
- Feld **„Anreisen Zimmer laut PMS"**; das Werkzeug rechnet aus, wie viele
  leerstehende Anreisezimmer fehlen
- Auswahlliste aller Zimmer, die nicht auf der Gästeliste stehen — antippbar,
  bis die Rechnung aufgeht
- Leerstandszimmer werden als *Overnight* geführt, nicht als Vollreinigung:
  sie sind bereits sauber, sofern sie nicht auf OOO standen
- Dubletten-Filter beim Einlesen (dasselbe Zimmer kann im PMS doppelt
  erscheinen)
- CSV mit Status-Spalte, dadurch unabhängig von der Uhrzeit des Geräts
- Import in v3 gegen führende Nullen gehärtet (`024` gegen `24`)

### v3.2 — 08.08.2026 · Gebäudebezeichnungen (`d36486d`)
- Vertauschte Beschriftung Vorderhaus/Hinterhaus berichtigt

### v3.1 — 06.08.2026 · Alpha-Scan
- Eigenständiges Werkzeug zum Einlesen der Gästeliste per Foto
  (Texterkennung lokal im Browser, keine Daten verlassen das Gerät)
- Korrigierbare Tabelle, Doppelcheck gegen die PMS-Summe, CSV-Export

### v3.0 — 06.08.2026 · Cloud-Sync
- Zimmerstatus und Personal werden zwischen allen Geräten abgeglichen;
  jede Kraft sieht ihre Zuteilung auf dem eigenen Handy
- Oberfläche aufgeräumt, Übersetzungsschaltflächen entfernt

### v2 — 05.08.2026 · Verteilung und Übergabe
- Automatische, paritätische Verteilung: Abreise- und Bleiber-Zimmer getrennt
  reihum, damit jede Person eine vergleichbare Mischung erhält
- Druckbarer Übergabebericht für den Schichtwechsel
- Fehler behoben: CSV-Import addierte die Zimmer des Vortags, statt sie zu
  ersetzen. Seitdem ist „Zimmerstatus zurücksetzen" fester Bestandteil des
  Ablaufs.

### v1 — Juni/Juli 2026 · Grundlage
- Zimmerraster mit Status, Personalverwaltung, Notizen
- Handbücher für Rezeption und Housekeeping, digitales Gästeportal

---

## Als Nächstes

Die fünf Punkte der letzten Runde sind erledigt (`5467ab9`, PR #3 — Bettenzahl/
Kinder im Foto-Scan, OOO-Rückläufer-Chips, Sharing-Doppelcheck-Fix,
Verfügbarkeitszahlen im Übergabebericht, Vorder-/Hinterhaus-Gruppierung).
Details und Verlauf: `UEBERGABE_HSK777.md`. Aktuell offen:

1. Aus der älteren Planung offen: Arbeitszeit-Tracking, Mängel-Report,
   Technik-Report für den Hausmeister
2. `housekeeping/housekeeping-anleitung.html` (Stand Juli 2026) inhaltlich auf
   v3.9 aktualisieren oder durch `vorfuehrung.html`/`handbuch.html` ersetzen

---

## Arbeitsregeln

Vor jedem Push die Syntaxprüfung:

```bash
sed -n '/<script>/,/<\/script>/p' DATEI.html | grep -v '<script>\|</script>' > ~/hk.js
node --check ~/hk.js
```

Bei abweichenden Ständen zwischen den Geräten nicht blind zurücksetzen —
erst `git log --oneline -3` und `git show HEAD`, dann `git pull --rebase`.
