# TURMHOTEL HOUSEKEEPING — ÜBERGABE (Trigger: HSK777)

Stand: **02.01.2027** · Branch `turm-magazin-hoeren`: Hör-Ausgabe, Einsprech-Seite und Sonderausgabe Kühlschränke. Davor: Branch `gaeste-info-sprachseiten`: fertige Fragen-Seiten in 5 Sprachen und Callcenter-Blatt unter `info/`, vom Editor mitgeschrieben. Davor: PR #77 gemergt: leerer `FIREBASE_API_KEY` in `nachtdienst.html` nachgetragen, „Anonymisiert übergeben“ lief sonst unauthentifiziert ins Leere. Davor: Auf Andrés Anweisung „inkl mergen“ live gestellt: #72, #74, #76, #75. Offen: Team und ggf. Betriebsrat persönlich informieren, Datenschutztext freigeben, Team-Konto. Häkchen speichern nur noch den Tag. · Branch `handbuch-inhaberin` (auf `lebender-zettel-2`): Feedback der Gäste, Handbuch für die Inhaberin. Davor · Basis: `42b4934` (Merge PR #71) · Branch `foto-nachweis-housekeeping`: Checkliste mit Pflichtfotos, 10 Minuten Lüften, Rote Karte bis 14:00, Wasser bei Anreise, Heizkörper im Winter. darauf aufbauend Branch `lebender-zettel`: Zettel mit Check-out, QR-Ausweis, Gästeseite mit Reinigungszeit, Wünschen und Abreise. Fotos bleiben bis zur Einrichtung des Google-Skripts auf dem Gerät (Platzhalter in `dienst.js`)
(Davor Saison-Gestaltung in Gästemappe und Schwarzem Brett. Davor Barrierefreiheit, Cloud-Daten maskiert. Davor neues Design nach turmhotel-frankfurt.de: nur Farben, Schriften, Logo; Logik und Statusfarben unverändert. Davor Phase 1, Paket 2b: Hinweis-Kasten „Neu: Dein Freigabe-Recht“ im Housekeeping Manager — oben für Personen
mit Rolle Freigabe, sonst im Tab Personal; „Verstanden“ blendet ihn per localStorage auf dem Gerät aus;
optionaler Gruß aus `#fuer=` nur im Browser. Davor Paket 2: Mitarbeiter- und Leitungsnamen durch Rollen ersetzt; HSK startet ohne
Personal-Seed und lädt das Personal nur aus der Cloud, „Team aus Dienstplan laden“ entfernt,
Rolle jetzt beim Hinzufügen wählbar, Anleitung „Team einmalig anlegen“ in
`housekeeping/housekeeping-anleitung.html`; Übergabe-PDF für die IT ohne Namen neu erzeugt
(Quelle `docs/uebergabe-it-2026-10-30.html`). Davor Paket 2a: echte Gastnamen in F19/F20 und im Kommentar von `nachtdienst.html`
durch „Gast A–D“ ersetzt; Code unverändert. Davor Paket 1: Best-Practices-Paket,
Agenten-Trio `/trio`, `/deploy`, `DATENREGELN.md`, `docs/LAYOUT.md`).
Aufgabenliste dieser Runde: `UEBERGABE_OPTIMIERUNG.md` (C1 Fotofunktion wartet auf das Google-Konto des Hotels).
Diese Datei ist der Einstiegspunkt — egal ob am PC (Git Bash) oder am Handy (Termux).
Bei „HSK777": diese Datei lesen, dann bei Abschnitt 3 weitermachen.

> **Pflicht:** Wer pusht, aktualisiert hier das Datum „Stand" und den letzten
> Commit. Zwischen 08.08. und 25.09. wurde das versäumt (siehe Abschnitt 5, F1).

## Wo alles liegt
- Repo: `github.com/intelligentresponder-max/turmhotel`
- Verteil-Tool (**Hauptwerkzeug**, enthält seit v3.9 auch den Foto-Scan):
  `https://bit.ly/turm7` → `housekeeping/housekeeping-v3.html`
- Scan-Tool (**abgeschaltet seit 25.09.2026**): `https://bit.ly/turmhsk` →
  `housekeeping/alpha-scan.html` leitet automatisch auf `housekeeping-v3.html`
  weiter (Link bleibt so gültig, OCR-Logik dort ist entfernt)
- Team-Anleitung: `Gebrauchsanweisung-Housekeeping-App.pdf` (DE/EN/HR/HU/AF)
- Vorführungs-/Demo-Seite: `vorfuehrung.html` — Klick-Anleitung, Neuerungen,
  Verlinkung der Unterlagen; verlinkt in `manager.html`
- Cloud-Sync: Firebase RTDB, `state.json` / `staff.json`, Archiv unter `/history/<Datum>.json`,
  Facility-Aufgaben unter `/facility/tasks/<id>` (seit 30.10.)
- Technik-Kategorien (HSK + Facility gemeinsam): `kategorien.js` im Repo-Root
- Konto-Umzug und Updates: `KONTEN_UMZUG.md`, `ANLEITUNG_UPDATES.md`
- Alte Patch-Skripte: `scripts/` · alte Backups: `archiv/`

## Hotel-Stammdaten
- Turmhotel Frankfurt, Eschersheimer Landstraße 20, 60322 Frankfurt
- Check-in 15:00 / Check-out 11:00 · Kontakt: rooms@turmhotel-frankfurt.de
- PMS: Oracle Suite8 (End-of-Life, Ablösung durch Mews war Thema für die Inhaberin)
- 73 vermietbare Zimmer: Vorderhaus 11–55 (zweistellig), Hinterhaus 102–510
  (101 = Massageraum, dazu zwei Tagungsräume)

## Status Einführung
Tool inkl. Scan ist mit dem Team getestet und einsatzbereit. Die **offizielle
Einführung steht aus**, bis die Inhaberin wieder ansprechbar ist.

---

## 1. Der tägliche Ablauf (Stand v3.9)

1. Rezeption druckt am Ende der Spätschicht die **Alpha-Liste** („Gäste im Haus
   inkl. Anreisen"). Spätanreisen sind dann bereits erfasst.
2. `bit.ly/turm7` öffnen → **Zimmerstatus zurücksetzen** (archiviert den
   Vortag automatisch in den Verlauf).
3. Reiter „Gästeliste" → **Foto-Scan**: bis zu 3 Seiten fotografieren.
   Der **Housekeeping-Tag** wird aus dem Listenkopf gesetzt (Listendatum + 1),
   manuell überschreibbar.
4. Doppelcheck: **Anz.-Summe** der Alpha-Liste und **Anreisen Zimmer** aus der
   Suite8-Verfügbarkeit eintragen. Beide Badges müssen grün sein.
5. Leerstehende Anreisezimmer über die Chips antippen (siehe 2.1), jetzt nach
   Vorder-/Hinterhaus gruppiert. Ex-OOO-Rückläufer stehen separat, rot markiert
   (siehe 2.2).
6. **Auf Zimmer übertragen** → Vorschau prüfen → übertragen. Kein CSV mehr nötig.
7. Personal prüfen (**„heute nicht da"** statt löschen) → automatisch verteilen.
8. Zuteilung landet per Cloud-Sync auf den Handys („Meine Zimmer").

### Referenzwerte letzte geprüfte Liste (24.09. → HK-Tag 25.09.)
71 Zimmer · 80 Erwachsene · 0 Kinder · 38 Abreisen · 33 Overnight.
Summenzeile der Liste = Zeilenzahl → Scan-Grundlage stimmt.

**Gegenprobe mit Suite8 „Verfügbarkeit" (Screenshot der Rezeption, 24.09. abends):**
Alpha-Liste und PMS stimmen exakt überein — `Reservierungen`/`Def. Reservierungen`
für Do 24.09. = **71** (= Anz.-Summe der Liste), `Erwachsene im Haus` = **80**
(= Erw.-Summe), `Kinder im Haus` = **0** (= Kin.-Summe), `Abreisen Zimmer` für
Fr 25.09. (HK-Tag) = **38** (= gezählte Abreise-Zeilen). Damit ist die neue
Erw./Kin.-Erkennung aus 3.1/2.5 unabhängig gegen echte PMS-Zahlen bestätigt.

**Suite8-Verfügbarkeit die ganze Woche (24.09.–30.09., zum Vorausplanen):**

| Tag | Verfügbarkeit | Abreisen Zi. | Anreisen Zi. | Belegung | Kinder im Haus |
|---|---|---|---|---|---|
| Do 24.09. | 2 | 23 | 26 | 97,26 % | 0 |
| Fr 25.09. (HK-Tag) | 5 | 38 | 35 | 93,15 % | 0 |
| Sa 26.09. | 8 | 45 | 42 | 89,04 % | 0 |
| So 27.09. | 25 | 56 | 39 | 65,75 % | 1 |
| Mo 28.09. | 18 | 29 | 36 | 75,34 % | 2 |
| Di 29.09. | 8 | 28 | 38 | 89,04 % | 1 |
| Mi 30.09. | 6 | 20 | 22 | 91,78 % | 1 |

Ruhigster Tag der Woche: **So 27.09. mit 65,75 % Belegung** (25 freie Zimmer) —
für Personalplanung relevant. OOO/OOS laut PMS aktuell durchgehend 0.
Für das Doppelcheck-Feld „Anreisen Zimmer laut PMS" gilt die Zeile des
**HK-Tages**, nicht die des Listendatums (heute also 35, nicht 26).

---

## 2. Was man wissen muss

**2.1 Die Alpha-Liste kennt nur belegte Zimmer.**
Leerstehende Zimmer mit Anreise stehen dort strukturell nie drin. Sie ergeben
sich nur aus der Suite8-Zahl „Anreisen Zimmer". Dafür gibt es das Feld
„Anreisen Zimmer laut PMS" und die Leerstand-Chips.

**2.2 Zimmer aus dem Leerstand sind bereits sauber** — Ausnahme: Zimmer, die
auf **OOO** standen. Die kommen in den Verkauf zurück und sind *nicht*
automatisch sauber. **Seit `5467ab9` kennt das Tool sie:** Zimmer-Modal hat
einen Betriebsstatus-Toggle (Im Verkauf / Außer Betrieb), im Foto-Scan gibt
es eine eigene, rot markierte Chip-Gruppe „Ex-OOO-Rückläufer" unterhalb der
normalen Leerstand-Chips. Auswahl dort erzwingt beim Übertragen `checkout`
(= braucht Reinigung) statt `overnight` (= gilt als sauber) und löscht das
OOO-Flag automatisch.

**2.3 Doppelte Zimmerzeilen — zwei verschiedene Fälle.**
*Fall 1 (Datenfehler):* Zimmer im PMS über das Kontextmenü zusätzlich angelegt
und darauf gebucht — Gast doppelt gezählt (07.08., Zimmer 105).
*Fall 2 (Sharing):* Messe-/Geschäftskunden teilen sich ein Zimmer als
gleichwertige Mieter — korrekt.
Fürs Housekeeping beides: ein Zimmer, einmal reinigen (Tool dedupliziert).
**Seit `5467ab9` meldet der Doppelcheck das nicht mehr als Fehler:** die
Anz.-Summe wird gegen `erkannte Zimmer + entfernte Dubletten` geprüft statt
gegen `erkannte Zimmer` allein. Bewusst **keine statische Ausnahmeliste** mit
Zimmernummern gebaut — Sharing-Partner wechseln laufend, eine feste Liste
wäre in ein paar Wochen veraltet und müsste manuell gepflegt werden.

**2.4 Der Dienstplan ist ein Planungsstand, keine Ist-Zahl.**
Für Reinigungszahlen immer die **aktuelle Verfügbarkeit** heranziehen.
Notation im Plan: `K` = krank, `U` = Urlaub, `A` = frei.

**2.5 `occupied` und `guestType` gehören zusammen.**
Bug vom 12.08. (243d5d5): JSON- und manueller Import setzten nur `guestType`,
die Statusleiste zeigte „0 belegt". Behoben auf Schreib- *und* Leseseite.
Neue Importwege müssen beide Felder setzen.

---

## 3. Offene Punkte (Reihenfolge = Priorität)

### Offen nach Paket 2 (21.12.2026)
0. **Nach dem Merge, vor dem nächsten Verteilen:** Die Live-Liste `/staff` hat 4 alte Einträge ohne Rolle (gelten als „Reinigung“, keine Hausdame → Hinweisbalken, niemand darf freigeben). Hausdame legt das Team einmal mit Rollen an (Anleitung ★ in `housekeeping/housekeeping-anleitung.html`): Alt-Einträge mit × entfernen, neu anlegen. Entfernen löscht die Zimmerzuteilung der Person.
   HSK: „heute da“ und „×“ schreiben die Personalliste weiter per PUT auch vor dem ersten Cloud-Abruf (Altbestand; Sperre gibt es bisher nur beim Hinzufügen).
   Offen außerhalb von Paket 2: Impressum in `index.html` nennt noch einen Paragrafen (veraltet), Brett-Editor ohne Hinweis „öffentlich“, `links.html` bei 375 px zu breit.

### Offen nach der Runde vom 30.10.2026
1. **C1 Fotofunktion, QR-Ausweis, Push** — wartet auf das Google-Konto des Hotels (`google-skript/README.md`). Firebase Storage wird nicht mehr gebraucht.
   Vor dem Einsatz prüfen: Firebase-Regeln müssen `/gastCheckout`, `/gastWunsch`, `/gastDauer`, `/gastDefekt` und `/gastFeedback` zulassen (nicht geprüft), Datenschutztext für Gäste um die QR-Seite im Zimmer ergänzen (Nachricht des Gastes, Übersetzung durch Google), Push und Kamera am echten Handy.
2. **Abnahme am Handy** (Abschnitt 3 in `UEBERGABE_OPTIMIERUNG.md`): alles nur mit simulierter Cloud im Browser getestet, nicht mit echten Handys und echter Firebase.
3. **`nachtdienst.html` hat einen leeren `FIREBASE_API_KEY`** (Zeile 248). Mit Regeln `auth != null` dürfte die Übergabe „Späte Anreisen“ daher abgelehnt werden. Am Handy prüfen; wenn ja, Schlüssel wie in `housekeeping-v3.html` eintragen (öffentlicher Schlüssel, nicht geheim — F21).
4. **Facility:** Statusänderungen, die offline gemacht werden, gehen beim nächsten Abgleich verloren (Cloud gewinnt); nur neu angelegte Aufgaben werden nachgesendet. Erledigte/abgelehnte Aufgaben werden nicht mehr gelöscht — Liste wächst, später Ausblenden nach X Tagen.
5. **Facility:** Gast-Name bei Beschwerden liegt jetzt in der Cloud (vorher nur im Gerät). Jeder mit der Seite kann ihn lesen. Feld ist optional — im Team ansagen: nur wenn nötig.
6. **HSK:** Notizen (`rs.note`) werden in der Zimmerkarte ungeschützt als HTML angezeigt; neue Felder (Rückgabe-Grund, Verlauf) sind geschützt. Bei Gelegenheit gleich behandeln.
7. **Aus F23 weiter offen:** Rückfrage bei „Alles zurücksetzen“ mit Hinweis „gilt für alle Handys“; Test mit mehreren Personen.
8. **Vorder-/Hinterhaus-Beschriftung** mit dem Haus abgleichen (André vor Ort).

### Erledigt am 30.10.2026 (`11b74d3`–`73b3081`)
- ~~A1 Checkliste umgehbar~~ → „Meine Zimmer“ öffnet die Checkliste; zurücksetzen nur Hausdame (bzw. Rezeption im Zimmerfenster).
- ~~A2 Ticket immer Elektro/mittel~~ → Kategorie + Priorität aus gemeinsamem Katalog `kategorien.js`.
- ~~A3 Kopfzeile „lokal im Browser“~~ → „über die Cloud mit allen Geräten abgeglichen“ (de/en/hu).
- ~~B1 Freigabe Hausdame~~ → offen → gereinigt → freigegeben, Rückgabe mit Grund, Verlauf, Zähler.
- ~~B2 Facility nur lokal~~ → Cloud unter `/facility/tasks`, Ablehnen statt Löschen.
- ~~F25~~ Personal-Vorbelegung überschrieb beim Laden die Cloud (`ce46496`).

Alle fünf Punkte aus der letzten Übergabe sind mit `5467ab9` erledigt (Details
siehe 2.2/2.3 und Verlauf-Tabelle). Aktuell keine neuen offenen Punkte aus
dieser Runde — folgendes bleibt aus der alten Roadmap liegen:

- Alte Roadmap: Arbeitszeit-Tracking, Mängel-Report, Technik-Report Hausmeister.
- Bettenzahl/Kinder werden nur bei der zeilenweisen OCR-Erkennung (≥5 Zimmer
  pro Aufnahme) mitgelesen, nicht im „spaltenweise gelesen"-Fallback-Pfad bei
  schlechten Aufnahmen — dort bleiben Erw./Kin. leer und müssen von Hand
  nachgetragen werden (Tabelle ist dafür editierbar).
- **Mit echten Kamera-Fotos getestet (25.09., nach der Vorführung, F10):**
  Zimmer- und Abreise-Erkennung 71/71 fehlerfrei, inkl. aller 38 Abreisen zum
  HK-Tag. Erw./Kin. bei ca. 4 von 71 Zeilen (≈ 6 %) nicht lesbar, weil die
  Kamera-Texterkennung eine einzelne Ziffer als anderes Zeichen liest (z. B.
  „0" als „)"). Kein Bug, sondern OCR-Grenze — betroffene Zeilen sind in der
  Tabelle klar als „—" sichtbar und in Sekunden von Hand ergänzbar.

### Erledigt seit 08.08. (aus der alten Liste)
- ~~Housekeeping-Tag-Feld~~ → v3.8 / v3.9 (Datum aus Listenkopf, überschreibbar)
- ~~Dateiweg abschaffen~~ → v3.9, Scan direkt im Manager
- ~~Personal „heute nicht da"~~ → v3.7 Team-Dienstplan
- ~~Vergangene Tage weg nach Reset~~ → Verlauf-Tab mit Firebase-Archiv

### Erledigt seit 07.09. (diese Übergabe, `5467ab9`)
- ~~Bettenzahl mitführen~~ → Erw.-Spalte wird im Foto-Scan gelesen, Zimmertyp-
  Badge E/D/T wie beim JSON-Import, editierbar in der Zeilen-Tabelle.
- ~~Kinder erfassen~~ → Kin.-Spalte wird gelesen, „+Kind"-Badge am Zimmer.
- ~~OOO-Rückläufer sichtbar machen~~ → Betriebsstatus-Toggle im Zimmer-Modal +
  eigene „Ex-OOO"-Chip-Gruppe im Foto-Scan, erzwingt Reinigung.
- ~~Ausnahmeliste Sharing~~ → Doppelcheck rechnet entfernte Dubletten automatisch
  mit ein statt eine Ausnahmeliste zu pflegen (siehe 2.3).
- ~~Kleineres~~ → Verfügbarkeitszahlen im Übergabebericht, Leerstand-Chips nach
  Vorder-/Hinterhaus gruppiert, Handbuch Kapitel 1 umgeschrieben, `alpha-scan.html`
  als Fallback gekennzeichnet.

### Erledigt seit 25.09. (diese Übergabe)
- ~~Foto-Scan-Upload auf PDF erweitern (v3.12)~~ → Alpha-Liste kann jetzt als
  Text-PDF (Suite8 → „Microsoft Print to PDF") ohne OCR gelesen werden, dazu
  weiterhin als Foto (JPG/PNG/WEBP/HEIC) mit automatischer Ausrichtung je Seite,
  Blattzuschnitt und Kontrastaufhellung; Kamerazwang am Datei-Input entfernt
  (Galerie/Dateiauswahl wieder möglich); neuer Export „Als PDF speichern".
  Getestet mit echtem Chromium-Browser (Playwright) gegen die anonymisierte
  Alpha-Liste vom 25.09.: 70 Zimmer, 47 Abreise, 23 Overnight, Anz. 70, Erw. 96,
  Kin. 3, HK-Tag 26.09.2026 — alle Werte stimmen. PDF-Export liefert eine
  gültige A4-PDF (595×842 pt). **Noch nicht getestet:** echte Handyfotos/HEIC
  im Browser (kein Testgerät in dieser Sitzung verfügbar, siehe F14–F16).
- ~~`alpha-scan.html` abschalten~~ → eigenständige OCR-Logik entfernt, Datei
  leitet automatisch auf `housekeeping-v3.html` weiter, `bit.ly/turmhsk` bleibt
  dadurch gültig. Kachel aus `manager.html` entfernt.
- ~~Sync-Fehler unsichtbar~~ → rotes Banner + Last-Writer-wins bei Einzelzimmern
  entschärft (F12, `4d5435b`). **Weiterhin offen:** Firebase-Regeln selbst
  erneuern + Anonymous Auth einbauen — dafür fehlt der Web-API-Key aus der
  Firebase-Konsole (Project Settings → General), ohne den kann diese Session
  kein Sign-in-Request bauen. Sobald der Key da ist, siehe `CHECKLIST_HSK.md`
  Punkt 1.

### Worauf beim Import zu achten ist
- **Immer zuerst „Zimmerstatus zurücksetzen"**, sonst addiert sich der Vortag.
- **Beide Badges grün**, dann erst verteilen.
- **Der JSON-Import setzt jedes Zimmer auf `checkout`** — Overnight kommt darüber
  nicht ins Tool. Für den vollständigen Tag: Foto-Scan oder CSV.
- **Zimmernummern ohne führende Null.** `24`, nicht `024`. Scan und `parseCsv()`
  schneiden sie ab, fremde CSV-Dateien nicht unbedingt.

---

## 4. Verlauf der Arbeiten

| Datum | Commit | Inhalt |
|---|---|---|
| 08.08. | `d36486d`–`f957979` | Anreisen-Abgleich, Dubletten-Filter, Leerstand-Chips, Leerstand = Overnight |
| 08.08. | `a1977ca` | Kamera: bis zu 3 Seiten, Datum aus Listenkopf |
| 09.08. | `4eaf153` | v3.5 Prüfung + Ampel, v3.6 „Meine Zimmer" |
| 09.08. | `d6a8641` | v3.7 Ausrichtung, Seitenmodus, Team-Dienstplan |
| 09.08. | `75b0985` | v3.8 Jahr aus Listenkopf, Zeilenanfang repariert |
| 12.08. | `6871e33` | Update- und Konten-Umzugsanleitung, Firebase-URL konsolidiert |
| 12.08. | `babfcd2`, `f420595` | Scan: Anreisen/Abreisen-Formel, OCR-Trennzeichen-Toleranz |
| 12.08. | `243d5d5` | Fix „0 belegt" (occupied/guestType) |
| 12.08. | `f11d75a` | Verlauf-Tab, Archiv beim Reset |
| 12.08. | `526d1f8` | **v3.9** Foto-Scan direkt im Manager |
| 12.08. | `d614e01` | Team-Gebrauchsanweisung DE/EN/HR/HU/AF |
| 26.08. | `7120c6e`, `bfe730e`, `59b1cea` | Gästeportal: Revert WLAN-Leak, Late Check-in, Impressum |
| 07.09. | `1c9466c` | Merge PR #1 (Gebrauchsanweisung-PDF) |
| 25.09. | `5467ab9` | Aufräumen (Skripte → `scripts/`, Backup → `archiv/`, `main` gelöscht) + Bettenzahl/Kinder im Foto-Scan + OOO-Rückläufer-Chips + Doppelcheck-Fix für Sharing + Verfügbarkeit im Übergabebericht + Vorder-/Hinterhaus-Gruppierung + Handbuch v3.9 |
| 25.09. | `6c6118b` | Neue Seite `vorfuehrung.html` (Klick-Anleitung + PDF-Verlinkung + Testergebnis), in `manager.html` verlinkt, `housekeeping-anleitung.html` mit Hinweis-Banner, README aktualisiert |
| 25.09. | `0388e22` | `alpha-scan.html` abgeschaltet (Redirect-Stub statt eigenständiger OCR-Logik), Kachel aus `manager.html` entfernt |
| 25.09. | `6f3c12f` | Echte Suite8-Verfügbarkeit (Rezeption) als Gegenprobe + Wochenübersicht in Referenzwerte dokumentiert |
| 25.09. | `c27db12` | Suite8-Wochenübersicht zusätzlich sichtbar auf `vorfuehrung.html` ergänzt |
| 25.09. | `a271cef` | Erw./Kin.-Regex robuster gegen OCR-Fehlerkennungen (F10), mit echten Fotos von der Vorführung getestet |
| 25.09. | `53b6735` | Foto-Scan-Speicherverbrauch bei großen Fotos begrenzt — behebt Tab-Reload/Datenverlust nach dem Scan (F11) |
| 25.09. | `4d5435b` | Firebase-Sync-Fehler sichtbar gemacht (rotes Banner), stillen Datenverlust bei `Permission denied` behoben (F12), PATCH statt PUT für die vier Einzelzimmer-Aktionen (Last-Writer-wins entschärft) |
| 09.10. | `be3343d` | Fix F23: `seedNotes()` beim Laden ausgeschaltet |
| 30.10. | `0275a8a` | Übergabe Optimierung HSK v3 + Facility |
| 30.10. | `11b74d3` | A1 Fertigmeldung nur über Checkliste |
| 30.10. | `ce46496` | Fix F25: Personal-Vorbelegung nicht mehr in die Cloud |
| 30.10. | `814536e` | A2 Kategorie/Priorität, `kategorien.js` |
| 30.10. | `f3f4394` | A3 Kopfzeile |
| 30.10. | `52a9b77` | B1 Freigabe durch die Hausdame, Verlauf |
| 30.10. | `73b3081` | B2 Facility in der Cloud, Ablehnen statt Löschen |
| 02.01.2027 | `1c7bf48` (PR #77) | Fix: leerer `FIREBASE_API_KEY` in `nachtdienst.html` nachgetragen (derselbe öffentliche Key wie in `housekeeping-v3.html`) — ohne Key lief „Anonymisiert übergeben" unauthentifiziert gegen die Firebase-Regeln (`auth != null`) ins Leere |

---

## 5. Fehlerprotokoll (einmal gemachte Fehler — nicht wiederholen)

| # | Fehler | Folge | Gegenmaßnahme |
|---|---|---|---|
| F1 | UEBERGABE nach Sessions vom 09.08./12.08. nicht aktualisiert | HSK777 zeigte 6 Wochen alten Stand, erledigte Punkte als offen | Datum/Commit hier vor dem letzten Push prüfen (Pflicht, auch in DEPLOY-ROUTINE) |
| F2 | Escaped Backticks (`\``, `\${`) im Script | ganzes Script stirbt lautlos | Syntaxcheck vor jedem Push; Fix: `sed -i 's/\\`/`/g; s/\\${/${/g'` |
| F3 | `housekeeping-v3.backup.html` enthielt F2 | irreführende tote Kopie im Live-Ordner | Backups nie in `housekeeping/`, sondern `archiv/`; besser: Git-Historie statt Backup-Datei |
| F4 | CSV-Import addierte statt zu ersetzen (05.08.) | Vortagszimmer doppelt | Reset ist Pflichtschritt, Reset archiviert jetzt |
| F5 | `occupied`/`guestType` getrennt gesetzt (12.08.) | „0 belegt" trotz Zuteilung | siehe 2.5 |
| F6 | WLAN-Passwort öffentlich im Gästeportal (26.08.) | Sicherheitsleck | Revert; vor Push `grep -i "passw\|wlan" *.html` |
| F7 | Blindes `git reset --hard` (08.08.) | Label-Commit fast verloren | erst `git log`/`git show`, dann `pull --rebase` |
| F9 | Leere Datei `main` im Repo-Root (seit 12.07., vermutlich Tippfehler bei `git push … main` mit `>`) | Ballast, verwirrt | gelöscht 25.09.; vor `git add -A` immer `git status` lesen |
| F8 | Scan vor Mitternacht mit Gerätedatum | Abreise/Overnight vertauscht | HK-Tag aus Listenkopf (v3.8) |
| F10 | Erw./Kin.-Regex (25.09.) hatte `\b` am Zeilenende — bei OCR-Fehlerkennung klebt die Anz.-Ziffer oft ohne Leerzeichen an der nächsten Fehlerkennung (z.B. „1 0 14." statt „1 0 1 LGS") | Bei ca. 10 % der Zeilen (7 von 71 im Echttest) blieb Erw. leer, obwohl die Ziffer im Text stand | `\b` entfernt (25.09., zweiter Fix) → nur noch 4 von 71 Zeilen betroffen, siehe 3.1. Getestet mit `tesseract-ocr-deu` (Ubuntu-Paket) gegen die echten Fotos vom 25.09., nicht nur mit sauberem Text |
| F11 | `scanBildAufbereiten` verdoppelte jedes Foto mit Breite < 2000px ungedeckelt — ein normales Handyfoto einer vollen A4-Seite (z.B. 1475×2048) wurde zu einem 2950×4096-Graustufen-Canvas (~12 MP) samt eigener ImageData-Kopie und Tesseract-WASM-Speicher fürs selbe Bild | Handy lief nach korrekt eingelesenen Zimmer-/Abreisedaten in ein Speicherlimit, Tab lud neu, komplette Auswertung (noch nicht übertragen) war weg | Lange Kante nach Verdoppelung auf max. 3000px gedeckelt (25.09.). Mit den echten Fotos erneut getestet: Zimmer/Abreise weiter 71/71 bzw. 38/38 korrekt, Erw.-Erkennung minimal schwächer (6 statt 4 von 71 offen) — vertretbarer Tausch gegen die Speicherersparnis (~12 MP → ~6,5 MP beim großen Foto) |
| F12 | Firebase-Testregeln vom 06.08. nach 30 Tagen abgelaufen (25.09.) → DB liefert `Permission denied`. `fetch()` lehnt ein Promise nur bei echten Netzwerkfehlern ab, nicht bei HTTP-Fehlerstatus (401/403) — das `.catch()` in `saveState`/`syncFromCloud` griff also gar nicht. Zusätzlich: `syncFromCloud` prüfte nur `Object.keys(cloudState).length`, und `{error:"Permission denied"}` hat genau 1 Key → wurde als gültiger Zustand übernommen | Sync zwischen Handys lief seit 25.09. komplett ohne Fehlermeldung ins Leere; bei jedem Poll (alle 8 s) wäre zusätzlich der komplette lokale Zimmerstand durch das Firebase-Fehlerobjekt überschrieben worden, sobald der GET-Request eine Antwort bekam | `res.ok` explizit prüfen (`checkFirebaseResponse`), Fehlerobjekt in `syncFromCloud` erkennen und verwerfen statt übernehmen, rotes Banner „Offline – …" bei jedem fehlgeschlagenen Sync. Zusätzlich: die vier Einzelzimmer-Aktionen schreiben jetzt per `PATCH` nur das eine Zimmer statt den ganzen Stand per `PUT` zu ersetzen (Last-Writer-wins entschärft). Verifiziert mit einem Mock-Fetch-Test (kein echter Firebase-Zugriff aus dieser Sandbox möglich, siehe unten) — **noch nicht mit echten Handys getestet**. Firebase-Regeln selbst + Anonymous Auth bleiben offen, dafür fehlt der Web-API-Key aus der Konsole (`4d5435b`) |
| F13 | Handys synchronisieren nicht (25.09., gelöst 09.10.2026) | Firebase-Regeln abgelaufen (401), App fängt Fehler still ab (siehe F12) | Code-Seite erledigt (28.09.): Anonymous-Auth-Anbindung (`fbEnsureAuth`/`dbUrl`) in `housekeeping-v3.html` und `nachtdienst.html` eingespielt und mit simuliertem `fetch()` durchgetestet, siehe `KONTEN_UMZUG.md`. **Noch offen:** In der Firebase-Konsole (braucht Login des Konto-Inhabers, dazu habe ich keinen Zugang) Anonymous Auth aktivieren, Regeln auf `auth != null` setzen, Web API Key in beide `FIREBASE_API_KEY = ''`-Zeilen eintragen — danach synct es automatisch, ohne weitere Code-Änderung. Kein Grund mehr, die Regeln in Eigenregie offen (`true`) zu setzen. Gelöst 09.10.2026: Schlüssel eingetragen, Regeln auth != null, Zwei-Browser-Test ok, Schlüssel auf github.io beschränkt (403 aus Termux bestätigt). Nicht getestet: Betrieb mit mehreren Personen, Token-Erneuerung nach Stunden, Fehleranzeige bei ausgefallener Anmeldung. |
| F14 | Erste Zuschnitt-Version des Foto-Scan-Uploads (v3.12) hätte Kopfzeile und Zimmerspalte abgeschnitten | Schwelle trennte bei formatfüllenden Fotos nur Randschatten vom Papier, nicht den echten Blattrand | `scanPapierRahmen` schneidet nur noch bei echtem dunklem Hintergrund zu (Mittelwert dunkler Bereich < 80, Abstand hell/dunkel > 90) |
| F15 | v3.12-Patch wurde zunächst gegen den Stand vor v3.10/v3.11 vorbereitet | Anker hätten bei blindem Einspielen nicht mehr gepasst | Regel: vor jedem Patch `git pull`, alle Anker vor dem Einspielen per `grep -c` auf genau 1 Treffer prüfen |
| F16 | Ein Testfoto der Alpha-Liste enthielt zusätzlich die Safe-/Tür-PIN-Liste (zweites Blatt im Bild) | PINs wären im Klartext auf dem Handy/als Export gelandet | Hinweis direkt im Tool ergänzt („Nur die Gästeliste fotografieren — keine Schlüssel-/PIN-Listen im Bild"); betroffenes Foto löschen |
| F17 | Screenshot-Check der Vorführung (26.09.): `npm i playwright@latest` in der Sandbox zieht eine neuere Playwright-Version als die vorinstallierten Browser (`/opt/pw-browsers/chromium-1194`) | `browserType.launch: Executable doesn't exist` — kein Screenshot, Zeitverlust | Kein `playwright install`; stattdessen `chromium.launch({executablePath:'/opt/pw-browsers/chromium-1194/chrome-linux/chrome'})`. Neue Seitenteile immer bei 390px und 1200px prüfen (`scrollWidth` = Viewport-Breite → kein seitliches Scrollen) |
| F18 | `links.html` (25.09.) verlinkte eine private Zweitfassung der Vorführung außerhalb dieses Repos inkl. Hinweis auf deren Zweck | Private Inhalte wären für jeden im Haus sichtbar gewesen, der die Linkliste öffnet | Zeile entfernt (26.09.). Regel: in diesem Repo nur Links auf Seiten des Hotels bzw. dieses Repos; vor jedem Push `grep -rn "github.io/" *.html` und jede fremde Adresse bewusst prüfen. |
| F19 | `nachtdienst.html` (28.09.–02.10.) filterte "Nachteingang heute" und die Übergabe an den Housekeeping Manager über `guestRows.status === 'Anreise erwartet'`. Reales Beispiel vom 02.10.: Gast A/Zi.309, Gast B/Zi.210, Gast C/Zi.44 standen alle schon auf "Eingecheckt", hatten aber trotzdem einen zugewiesenen Safe in der unteren Tabelle | Die untere Safe-/PIN-Tabelle wurde zwar korrekt eingelesen (`parseSafeTable` lieferte alle 12 Zeilen), aber nirgends angezeigt oder übergeben — "Nachteingang heute" blieb leer, die Übergabe an den Housekeeping Manager hätte 0 Zimmer gemeldet | Filter umgedreht: Quelle ist jetzt direkt `safeRows` (jede Zeile mit Zimmernummer, auch "Reserve"-Slots; "5 X LEERE KARTEN" hat keine Zimmernummer und fällt automatisch raus), nicht mehr der Check-in-Status. Die Gästeliste wird nur noch benutzt, um Name/Anreisedatum zur jeweiligen Zimmernummer nachzuschlagen (`safeAssignedRooms()`/`matchGuestForSafe()`). Mit abgetipptem Text des 02.10.-Blatts gegengetestet: alle 3 benannten Safes + beide Reserve-Slots korrekt erkannt, Handoff-Payload weiterhin nur `{zimmer, anreise}` ohne Name/PIN. |
| F20 | Direkte Folge von F19: weil `anonymizedArrivals()` nach F19 über alle `safeAssignedRooms()` lief (auch "Reserve"-Slots), wären reine Reserve-Zimmer ohne Gast (Beispiel 08.10.: Safe-Zeilen "Reserve 301" und "Reserve 501", nur Zi. 34 hatte mit einem echten Gastnamen (hier ersetzt durch "Gast D")) mit an `housekeeping-v3.html` übergeben worden | Housekeeping hätte auf 301/501 fälschlich den 🌙-„Späte Anreise"-Badge gezeigt, obwohl das laut `scanReserveZimmer()` dort bereits korrekt als sauberes/freies Reserve-Zimmer ohne Gast geführte Zimmer gar keinen Gast hat — zwei unterschiedliche Mechanismen (Nachtdienst-Handoff vs. Foto-Scan-Reserve-Erkennung) hätten sich widersprochen | `anonymizedArrivals()` filtert jetzt zusätzlich `s.name` gegen `/reserve/i` raus, bevor übergeben wird — nur Safes mit echtem Gastnamen gelten als Spätanreise. Mit abgetipptem Text des 08.10.-Blatts (Zi. 34 „Gast D", Zi. 301/501 „Reserve") gegengetestet: Handoff enthält danach nur noch `{zimmer:'34', …}`, 301/501 werden ausgeschlossen. `renderArrivals()`/`renderSafeTable()` zeigen Reserve-Zeilen weiterhin zur Information an, nur der Handoff an Housekeeping ist betroffen. |
| F21 | 08.10.2026: Ablauf für den Firebase-Schlüssel geplant, ohne vorher git fetch zu machen und ohne den Code zu lesen. Den Web-API-Schlüssel suchen lassen und den falschen Fundort genannt. Nummer F18 aus altem Gedächtnis gewählt | Rund 25 Minuten Suche bei niedrigem Akku. Die Anmeldung (PR 26) war auf main längst eingebaut, der Handy-Stand war veraltet. Doppelte Nummer F18 nur durch den Push-Fehler aufgefallen. Widersprüchliche Aussage, ob der Schlüssel geheim ist (er ist es nicht, er steht im öffentlichen Seitencode) | Zuerst git fetch und git log HEAD..origin/main, dann Code lesen, dann erst Plan und Konsolenschritte. Neue F-Nummer immer aus der Datei auf origin/main ableiten, nie aus dem Chat. Fundorte in Konsolen nur als ungeprüft nennen. Zu Schlüsseln einmal klar sagen, ob sie geheim sind. |
| F22 | 09.10.2026: Beim Prüfen der Schlüsselzeile mit cut -c1-40 wurden 14 Zeichen des Web-API-Schlüssels sichtbar, obwohl ich zugesagt hatte, der Rest bleibe verdeckt | Falsche Zusage; 14 Zeichen eines ohnehin öffentlichen Web-Schlüssels im Chat, kein Sicherheitsproblem | Prüfen nur mit grep -c oder die Zeichenzahl vor dem Schlüssel nachrechnen, bevor Verdecken zugesagt wird. |
| F23 | 09.10.2026: `seedNotes()` lief bei jedem Laden der Seite und schrieb per PUT den ganzen Stand in die Cloud. Ein frischer Browser (Inkognito, neues Handy) ersetzte so den Cloud-Stand durch drei Startnotizen (404, 44, 54). Zusätzlich fragt `resetAll()` nicht, dass es für alle Handys gilt | Hochgeladene Listen und Belegung gingen nach Sekunden verloren, der erste Browser holte den kleinen Stand beim nächsten Sync zurück (8 s). Fund: Cloud enthielt nur 3 Zimmer | Aufruf in Zeile 2923 auskommentiert (be3343d), Cloud danach mit 78 Einträgen geprüft. Offen: Startnotizen nur noch per PATCH nach erstem Sync setzen, Rückfrage bei Reset mit Hinweis auf alle Handys, Test mit mehreren Personen. |
| F24 | 30.10.2026: Übergabe- und Audit-Dokument teils aus altem Gedächtnisstand geschrieben („keine Anmeldung“, „Alpha-Scan als eigene Datei“, „CSV-Weg“) | Programmierer hätte erledigte Arbeit erneut geplant | Vor jedem Planungsdokument Repo pullen und Code lesen; Commit im Kopf angeben |
| F25 | 30.10.2026, beim Test von A1 gefunden: Bei leerem Gerätespeicher (neues Handy, Inkognito) legte `housekeeping-v3.html` beim Laden 4 Standardnamen an und schrieb sie per `saveStaffData()` (PUT) nach `/staff.json` — gleiche Fehlerart wie F23, nur für die Personalliste | Personalliste aller Handys inkl. Rollen und „heute da“ durch 4 Namen ersetzt; „Meine Zimmer“ fand die eigene Person nicht mehr | Vorbelegung nur noch lokal (`ce46496`), mit simuliertem frischem Browser geprüft: beim Laden kein Schreibzugriff mehr. Regel: nach jeder Änderung einen Browser-Test „frisches Gerät öffnet Seite“ laufen lassen und prüfen, dass beim Laden **kein** PUT/PATCH rausgeht (Ausnahme: bewusstes Ergänzen per PATCH, z. B. Facility-Aufgaben nur auf dem Gerät). |

---

## 6. Arbeitsregeln

Vor **jedem** Push die Syntaxprüfung:

```bash
sed -n '/<script>/,/<\/script>/p' DATEI.html | grep -v '<script>\|</script>' > ~/hk.js
node --check ~/hk.js
```

Bei Desync **nicht blind** `git reset --hard origin/main`. Erst
`git log --oneline -3` und `git show HEAD` — in der Nacht zum 08.08. wäre so
beinahe der Label-Commit verlorengegangen. Erst prüfen, dann `git pull --rebase`.

Am Handy gibt es kein `~/downloads`; Downloads liegen unter
`~/storage/downloads` (= `/storage/emulated/0/Download`). Wenn eine Datei dort
nicht ankommt: Änderung stattdessen als Patch-Skript einfügen und ausführen.
Mehrere `cp`-Zeilen immer mit `&&` verketten, sonst läuft ein Commit auch
dann durch, wenn das Kopieren fehlgeschlagen ist.
