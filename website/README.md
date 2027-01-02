# Website-Entwurf

Nachbau von turmhotel-frankfurt.de mit unseren Funktionen. **Entwurf:** `noindex`, nicht verlinkt, nicht die offizielle Seite.

## Aufbau

| Datei                                     | Zweck                                                                                   |
| ----------------------------------------- | --------------------------------------------------------------------------------------- |
| `einstellungen.js`                        | **Hier ändern:** Preis, Zeiten, Telefon, Buchungslink, Sprachen, Funktionen an oder aus |
| `texte/*.js`                              | Texte je Sprache                                                                        |
| `aktuelles.json`                          | Hinweis-Streifen mit Start- und Enddatum                                                |
| `module/*.js`                             | Je Funktion eine Datei, jede einzeln abschaltbar                                        |
| `website.js`, `website.css`, `index.html` | Kern, Gestaltung, Grundgerüst                                                           |
| `sw.js`, `manifest.webmanifest`, `icons/` | App-Installation und Öffnen ohne Internet                                               |
| `img/`                                    | Hotelfotos in AVIF, WebP und JPG, ohne Metadaten                                        |

Aufbau und Gestaltung folgen dem Original: schwarze Balken mit Krone, große Fotos, schwebende Karten.

**Eine Website, eine App:** Das Willkommensbuch und die häufigen Fragen stehen direkt auf der Seite. Wegweiser, Magazin und Team-Werkzeuge öffnen innerhalb der Seite, nicht in einem neuen Fenster. Welche das sind, steht in `einstellungen.js` unter `WERKZEUGE`.

**QR-Codes fürs Team:** Druckseite `qr-team.html`. Die Codes zeigen auf `q/team/<name>/`, diese Adressen bleiben gleich. Beim ersten Mal fragt die Seite nach dem Zugangscode.

**Team-Zugang:** Housekeeping und die übrigen Team-Werkzeuge öffnen erst nach dem Zugangscode unten im Bereich „Digitaler Service“. Neuen Code und Ausweis mit QR-Code erzeugt `zugang.html`, der Prüfwert kommt in `einstellungen.js` bei `zugang`. Der Code selbst gehört nie ins Repo, in Mails oder in den Chat. Neuer Prüfwert = alle Geräte melden sich neu an.

**Grenze:** Der Code schützt den Bereich auf dieser Website. Eine Anmeldung in den Werkzeugen selbst ersetzt er nicht, siehe `docs/SICHERHEIT.md`.

**Gästebereich:** Radio, Memory, Quiz und Weltzeituhr, offen für alle. Radio: Streams der SRG, vor dem Livegang dort klären, ob der Einbau auf der Hotel-Website erlaubt ist.

Die häufigen Fragen kommen aus `content/gaeste-info.json`, also aus derselben Quelle wie die Gästemappe.

## Neue Funktion einbauen

1. `module/VORLAGE.js` kopieren und umbenennen.
2. In `einstellungen.js` unter `MODULE` eine Zeile ergänzen.
3. `node scripts/website-pruefung.js` starten.

Geht ein Modul kaputt oder fehlt es, läuft der Rest der Seite weiter. Entfernen: Zeile und Datei löschen. Es gibt keinen Bauschritt und keine fremden Bibliotheken.

| Modul          | Stand                                                                                                                                             |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| `willkommen`   | Willkommensbuch: Zeiten, drei Türen, Nachteingang, Frühstück anmelden, heute noch frei                                                            |
| `gaeste`       | Gästebereich: Radio, Memory, Quiz, Weltzeituhr                                                                                                    |
| `service`      | Digitaler Service: Beispiel zur Reinigungszeit                                                                                                    |
| `zugang`       | Prüft den Zugangscode                                                                                                                             |
| `werkzeuge`    | Öffnet Wegweiser, Magazin und Team-Werkzeuge innerhalb der Seite                                                                                  |
| `aktuelles`    | Hinweis-Streifen, läuft von selbst ab                                                                                                             |
| `darstellung`  | Hell, Dunkel, Schriftgröße, starker Kontrast                                                                                                      |
| `vorlesen`     | Nur Stimmen auf dem Gerät, sonst kein Knopf                                                                                                       |
| `teilen`       | Teilen-Menü des Handys                                                                                                                            |
| `uebergaenge`  | Weicher Sprachwechsel                                                                                                                             |
| `zaehler`      | Besucherzähler ohne Cookies, aus bis ein Name eingetragen ist                                                                                     |
| `app`          | Startbildschirm und offline                                                                                                                       |
| `ki-werkzeuge` | **Versuch:** WebMCP für KI-Assistenten im Browser. Nur Chrome und Edge, braucht einen Testschlüssel (`kiSchluessel`). Nur Auskunft, keine Buchung |

**Besucherzähler einschalten:** wie bei Top Wash über GoatCounter, ohne Cookies. Der Name `turmhotel` ist in `einstellungen.js` bei `zaehler` eingetragen und muss **vor dem Livegang** auf goatcounter.com angelegt werden. Leer lassen schaltet den Zähler aus. Gezählt werden Aufrufe, Sprache, Buchung, Anruf, E-Mail und Teilen. Der Satz im Datenschutz erscheint dann von selbst, vorher vom Hotel prüfen lassen. Eigenes Gerät nicht mitzählen: `?zaehlen=aus`.

**Sprachen:** Deutsch, Englisch, Französisch und Spanisch haben eine Flagge, acht weitere stehen in der Auswahl daneben. Diese acht sind mit DeepL übersetzt und noch nicht von Muttersprachlern geprüft. Impressum und Datenschutz bleiben dort Englisch. Ändert sich ein deutscher Text in `content/gaeste-info.json`, zeigt die Seite dafür Englisch, bis in `texte/` eine neue Übersetzung steht.

Nach größeren Änderungen die Nummer in `sw.js` (`turm-website-4`) erhöhen, damit alte Kopien verschwinden.

## Bewusste Abweichungen vom Original (Stand 02.01.2027)

- Fahrradverleih weggelassen, die Räder sind zurzeit nicht verfügbar.
- Softstone Superior überall 1 bis 3 Gäste. Im Original steht auf Französisch und Spanisch 1 bis 4. **Vom Hotel zu bestätigen.**
- Tippfehler „Klimanlage“ korrigiert, im Englischen „Triple or quadruple“ zu „Triple“.
- Google Maps, Cookie-Fenster, Anruf-Dienst und Captcha entfallen. Die Karte ist ein normaler Link.
- Gekaufte Agenturbilder nicht übernommen: Ob die Lizenz diese Seite abdeckt, ist ungeklärt.
- Kontaktformular öffnet nur das E-Mail-Programm. Keine Datei-Anhänge, keine Pflichtadresse.
- Die geschlossene EU-Streitbeilegungsplattform ist nicht verlinkt.
- Ergänzt aus der Gästemappe: Frühstückszeiten, Rezeptionszeiten, Nachteingang, Hinweis zur Bar.

## Livegang

1. Freigabe der Inhaberin, Bildrechte, Impressum, Datenschutz und neue Übersetzungen prüfen lassen.
2. In `einstellungen.js`: `entwurf: false` und `adresse` prüfen.
3. In `index.html`: Zeile `<meta name="robots" …>` löschen, Beschreibung anpassen. In den Texten den Entwurf-Satz im Datenschutz entfernen (`dsT`).
4. In `robots.txt`: `Disallow: /website/` löschen, in `sitemap.xml` ergänzen.
5. Auf einem eigenen Server zusätzlich HTTPS erzwingen (HSTS).
6. `node scripts/website-pruefung.js` muss ohne Fehler enden.
