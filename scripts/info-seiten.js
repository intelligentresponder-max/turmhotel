// Baut die fertigen Gäste-Seiten unter info/ aus content/gaeste-info.json.
//   node scripts/info-seiten.js            schreiben
//   node scripts/info-seiten.js --pruefen  nur vergleichen (läuft auch auf GitHub)
const fs = require("fs");
const path = require("path");
const { infoSeiten, infoMaengel } = require("../js/info-seiten.js");
const wurzel = path.join(__dirname, "..");
const daten = JSON.parse(fs.readFileSync(path.join(wurzel, "content/gaeste-info.json"), "utf8"));
const pruefen = process.argv.includes("--pruefen");
const fehler = [];

infoMaengel(daten).forEach((m) => console.log("HINWEIS " + m));
for (const [datei, html] of Object.entries(infoSeiten(daten))) {
  const ziel = path.join(wurzel, datei);
  const alt = fs.existsSync(ziel) ? fs.readFileSync(ziel, "utf8") : "";
  if (alt === html) continue;
  if (pruefen) fehler.push("veraltet: " + datei + " (bitte node scripts/info-seiten.js ausführen)");
  else {
    fs.mkdirSync(path.dirname(ziel), { recursive: true });
    fs.writeFileSync(ziel, html);
    console.log("geschrieben: " + datei);
  }
}
fehler.forEach((f) => console.log("FEHLER " + f));
console.log(fehler.length + " Fehler.");
process.exit(fehler.length ? 1 : 0);
