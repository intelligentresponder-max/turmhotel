# Sicherheit der Seiten (Paket S)

Stand: 24.12.2026. Gilt für alle HTML-Seiten außer `archiv/`.

## Auf einen Blick

- Jede Seite hat jetzt im `<head>` eine **Content-Security-Policy** (CSP: Liste, von wo eine Seite Inhalte laden darf) und eine **Referrer-Policy** (fremde Seiten sehen nicht, von welcher internen Seite jemand kam).
- Alle Links mit `target="_blank"` haben `rel="noopener noreferrer"`.
- Bei jedem Push läuft ein **Secret-Scan** (gitleaks). Findet er ein Passwort oder einen Schlüssel, wird der Lauf rot. Die ganze Git-Historie ist am 24.12.2026 geprüft: keine Funde.
- `scripts/datenschutz-pruefung.py` meldet einen Hinweis, wenn eine neue Seite keine CSP oder Referrer-Policy hat.
- **Wichtigster offener Punkt bleibt Paket 4:** echte Anmeldung und Firebase-Regeln. Die CSP schützt vor fremdem Code auf der Seite, aber nicht die Daten in Firebase.

## Vorlage für neue Seiten

Direkt hinter `<meta charset="utf-8">` einfügen:

```html
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; img-src 'self' data: blob:; font-src 'self' data:; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline'; connect-src 'self'; worker-src 'self' blob:; media-src 'self' blob:; frame-src 'self'; manifest-src 'self'"><meta name="referrer" content="strict-origin-when-cross-origin">
```

## Ausnahmen pro Seite

| Seite | Zusätzlich erlaubt | Grund |
|---|---|---|
| `housekeeping/housekeeping-v3.html`, `nachtdienst.html`, `facility.html` | `connect-src` Firebase-Datenbank, `securetoken.googleapis.com`, `identitytoolkit.googleapis.com` | Cloud-Sync (Adressen aus dem Code abgelesen) |
| `housekeeping/housekeeping-v3.html`, `nachtdienst.html` | `script-src`/`worker-src` `cdnjs.cloudflare.com`, `cdn.jsdelivr.net`, `'wasm-unsafe-eval'`; `connect-src` zusätzlich `tessdata.projectnaptha.com` | Texterkennung (Tesseract), PDF- und Bildumwandlung. Getestet: Texterkennung erkennt „Zimmer 205“, pdf.js, heic2any und jsPDF laden ohne CSP-Fehler |
| `housekeeping/housekeeping-v3.html` | `connect-src` `script.google.com`, `script.googleusercontent.com` | Fotos und Push über das Google-Skript (`dienst.js`). Erst aktiv, wenn dort keine Platzhalter-Adresse mehr steht |
| `zimmer.html` | `connect-src` Firebase-Datenbank, `identitytoolkit.googleapis.com` | Reinigungszeit, Wünsche, Abreise. Sonst strenger als üblich: `default-src 'none'`, kein `'unsafe-inline'` |
| `content/*-editor.html` | `connect-src` `api.github.com` | Editoren speichern über die GitHub-API |
| `e-rechnung/leitung/index.html` | `script-src` `'unsafe-eval'` | Der entschlüsselte Inhalt wird mit `new Function` gestartet. Nur diese Seite |

`'unsafe-inline'` bei `script-src` ist vorerst nötig, weil fast alle Seiten Skripte direkt im HTML haben. Später auf eigene `.js`-Dateien umstellen, zuerst bei den Seiten mit den meisten Skript-Blöcken: `vorschau/index.html`, `hausmeister/index.html`, `hausmeister/helfer.html`, `housekeeping/housekeeping-v3.html`, `nachtdienst.html`, `facility.html`, `index.html`, `e-rechnung/index.html`.

Bekannte Grenzen (1.1.2027): Den Link `zimmer.html?z=…` kann jeder öffnen, falsche Meldungen sind also möglich. Abreise und „keine Reinigung“ zählen deshalb erst nach Bestätigung der Rezeption; Zeit und Wünsche gelten sofort, Defekte werden sofort zu Tickets (höchstens eines je Zimmer und Defekt, solange es offen ist). Rückmeldungen zum Aufenthalt (`/gastFeedback`) lädt und zeigt nur das Gerät der Rezeption. Die App übernimmt nur bekannte Werte (`gastWunschLesen`, `gastFeedbackLesen`). Einzige Ausnahme ist die Nachricht des Gastes: höchstens 300 Zeichen, ohne Steuerzeichen, immer escapt angezeigt, mit der Bitte, keine Namen und Gesundheitsangaben zu schreiben. Sie wird mit den Wünschen, Defektmeldungen und Rückmeldungen nach wenigen Tagen gelöscht, in Facility-Tickets bleibt sie, bis das Ticket erledigt oder abgelehnt ist. Beim Übersetzen geht der Text an DeepL: über den Link erst beim Antippen, über das Google-Skript mit DeepL-Schlüssel von selbst (nur Gastnachrichten, nie die Notiz der Rezeption). Die Firebase-Regeln sollten die Länge zusätzlich begrenzen. Der Probe-Ausweis vor der Einrichtung des Google-Skripts ist nicht fälschungssicher. Echte Ausweise prüft das Skript (HMAC), sie schützen Fotos und Push, nicht die Firebase-Daten (Paket 4).

Hinweis: `frame-ancestors` (Schutz vor Einbetten in fremde Seiten) geht nur als Server-Header, nicht als `<meta>`. Auf GitHub Pages nicht möglich.

## Unsichere Muster (innerHTML, eval, document.write)

Geprüft sind alle Stellen, an denen `innerHTML` mit Daten gefüllt wird. Daten aus Firebase, `location`, `localStorage` und hochgeladenen Dateien gehen durch `escHtml()`/`esc()` oder `textContent`.

| Datei | Stelle | Daten aus | Ergebnis |
|---|---|---|---|
| `housekeeping/housekeeping-v3.html` | Verlauf-Auswahl (Daten der Tage) | Firebase `/history` | **behoben** (jetzt `escHtml`) |
| `housekeeping/housekeeping-v3.html` | Vorschau nach JSON-Import (Zimmertypen) | hochgeladene Datei | **behoben** (jetzt `escHtml`) |
| `schwarzes-brett.html` | Datum eines Zettels | `content/brett.json` | **behoben** (jetzt `esc`) |
| `housekeeping/housekeeping-v3.html` | Zimmerkarten, Personal, „Meine Zimmer“, Scan-Zeilen | Firebase, Scan | schon sicher (`escHtml`, Zimmernummern aus fester Liste) |
| `facility.html` | Aufgabenkarten | Firebase | schon sicher (`escHtml`, IDs per `ID_OK` geprüft) |
| `nachtdienst.html` | Safe- und Gästetabelle | Texterkennung | schon sicher (`escapeHtml`) |
| `manager.html`, `spontanangebote.html` | Brett-Notizen, Angebote | `content/*.json` | schon sicher (`esc`) |
| `index.html` | Antworten der Gäste-Fragen, Rechtstexte | `content/gaeste-info.json`, fester Text im Code | bewusst HTML (eigener Inhalt aus dem Repo, nur über den Team-Editor änderbar) |
| `e-rechnung/index.html`, `handbuch.html`, `wegweiser.html` | Übersetzungen, Folien | fester Text im Code | unkritisch |
| `e-rechnung/leitung/index.html` | entschlüsselter Inhalt, `new Function` | mit Passwort verschlüsselter Text im Repo | bewusst so (nur wer das Passwort hat, kann den Inhalt ändern) |
| `housekeeping/housekeeping-v3.html` | `document.write` für die Druckansicht | Zimmerstatus | Daten werden vorher mit `esc` maskiert. Später auf Blob-Adresse umstellen |

Kein `eval` und kein `new Function` außer auf der Leitungs-Seite.

## Links nach draußen

Bitte prüfen, ob jede Adresse gewollt ist (siehe Fehler F18). Ohne Links auf die eigene Seite `intelligentresponder-max.github.io`.

| Adresse | Seiten |
|---|---|
| https://bit.ly/turm7 | docs/pdf-quellen/gebrauchsanweisung-housekeeping.html |
| https://blogs.pwc.de/de/steuern-und-recht/article/257709/drittes-schreiben-des-bundesfinanzministeriums-zur-elektronischen-rechnung/ | e-rechnung/app/index.html |
| https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement | hausmeister/datenschutz.html, index.html |
| https://github.com/intelligentresponder-max/turmhotel | links.html |
| https://github.com/settings/personal-access-tokens/new | content/editor.html |
| https://help.lexware.de/de-form/articles/886606-e-rechnungen-archivieren-haufige-fragen-zu-aufbewahrung-und-gobd | e-rechnung/app/index.html |
| https://hoteleur.de/ratgeber/hotelsoftware-einfuehren/ | e-rechnung/app/index.html |
| https://maps.google.com/?q=Eschersheimer+Landstraße+20,+60322+Frankfurt | index.html |
| https://peppol.org/ | e-rechnung/app/index.html |
| https://www.ad-hoc-news.de/wirtschaft/e-rechnung-nur-jedes-vierte-unternehmen-bereit-fuer-pflicht/69474443 | e-rechnung/app/index.html |
| https://www.amazon.de/business | e-rechnung/app/index.html |
| https://www.bundesfinanzministerium.de/Content/DE/FAQ/e-rechnung.html | e-rechnung/app/index.html |
| https://www.dihk.de/de/newsroom/drittes-bmf-schreiben-zur-e-rechnung-188996 | e-rechnung/app/index.html |
| https://www.e-rechnung-bund.de/ | e-rechnung/app/index.html |
| https://www.ferd-net.de/ | e-rechnung/app/index.html |
| https://www.frankfurt-main.ihk.de/recht/frage-der-woche/muss-ich-ab-2027-eine-e-rechnung-ausstellen--7251698 | e-rechnung/app/index.html |
| https://www.gesetze-im-internet.de/ao_1977/__147.html | e-rechnung/app/index.html |
| https://www.gesetze-im-internet.de/erechv/__3.html | e-rechnung/app/index.html |
| https://www.gesetze-im-internet.de/ustdv_1980/__33.html | e-rechnung/app/index.html |
| https://www.gesetze-im-internet.de/ustg_1980/__14.html | e-rechnung/app/index.html |
| https://www.gesetze-im-internet.de/ustg_1980/__14b.html | e-rechnung/app/index.html |
| https://www.gesetze-im-internet.de/ustg_1980/__14c.html | e-rechnung/app/index.html |
| https://www.gesetze-im-internet.de/ustg_1980/__19.html | e-rechnung/app/index.html |
| https://www.gesetze-im-internet.de/ustg_1980/__27.html | e-rechnung/app/index.html |
| https://www.gesetze-im-internet.de/ustg_1980/__4.html | e-rechnung/app/index.html |
| https://www.grantthornton.de/themen/2026/e-rechnungspflicht-2027-die-wichtigsten-fragen-und-antworten-zur-e-rechnung/ | e-rechnung/app/index.html |
| https://www.haufe.de/steuern/taxulting/e-rechnung-die-grosse-umstellungswelle-kommt-erst-noch_598848_702872.html | e-rechnung/app/index.html |
| https://www.hotellerie.de/ | e-rechnung/app/index.html |
| https://www.ihk-muenchen.de/ratgeber/steuern/steuerliche-sonderthemen/elektronische-rechnungen/ | e-rechnung/app/index.html |
| https://www.ihk.de/dresden/servicenavigation/presse-publikationen/meldungen/dauerhafte-steuersenkung-auf-speisen-seit-1-januar-in-kraft-6929266 | e-rechnung/app/index.html |
| https://www.mittelstandinbayern.de/zwei-monate-vor-der-e-rechnungspflicht-viele-deutsche-unternehmen-noch-nicht-startklar/ | e-rechnung/app/index.html |
| https://www.secure-hotel-booking.com/smart/Turm-Hotel/21PC/de/ | index.html |
| https://www.turmhotel-frankfurt.de/ | index.html, wegweiser.html |
| https://www.zdh.de/fileadmin/Oeffentlich/Steuern_und_Finanzen/Themen/E-Rechnung/20261015_BMF-Schreiben_E-Rechnung_final.pdf | e-rechnung/app/index.html |
| https://xeinkauf.de/xrechnung/ | e-rechnung/app/index.html |
