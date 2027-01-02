// Erzeugt alle PDFs aus ihren HTML-Quellen, mit Struktur für Vorleseprogramme (Tags, Sprache, Titel, Lesezeichen).
// Aufruf im Ordner turmhotel:  node scripts/pdfs-bauen.js
// Braucht Playwright mit Chromium (in Cloud-Sitzungen von Claude vorhanden, auf den Seiten landet davon nichts).
const path = require('path');
const { pathToFileURL } = require('url');
let pw;
try { pw = require('playwright'); } catch (e) { pw = require(require('child_process').execSync('npm root -g').toString().trim() + '/playwright'); }

const WURZEL = path.resolve(__dirname, '..');
const PDFS = [
  ['docs/pdf-quellen/merkzettel.html', 'e-rechnung/merkzettel.pdf'],
  ['docs/pdf-quellen/gebrauchsanweisung-housekeeping.html', 'Gebrauchsanweisung-Housekeeping-App.pdf'],
  ['handbuch-inhaberin.html', 'Handbuch-Inhaberin.pdf'],
  ['docs/uebergabe-it-2026-10-30.html', 'Uebergabe_IT_2026-10-30.pdf'],
  ['hausmeister/flyer/flyer-preungesheim.html', 'hausmeister/flyer/flyer-preungesheim.pdf'],
  ['hausmeister/flyer/flyer-preungesheim.html?beschnitt=1', 'hausmeister/flyer/flyer-preungesheim-beschnitt.pdf'],
];

(async () => {
  const browser = await pw.chromium.launch();
  for (const [quelle, ziel] of PDFS) {
    const seite = await browser.newPage();
    const [datei, frage] = quelle.split('?');
    await seite.goto(pathToFileURL(path.join(WURZEL, datei)).href + (frage ? '?' + frage : ''));
    await seite.evaluate(() => document.fonts.ready);
    await seite.pdf({ path: path.join(WURZEL, ziel), preferCSSPageSize: true, printBackground: true, tagged: true, outline: true });
    console.log('fertig:', ziel);
    await seite.close();
  }
  await browser.close();
})();
