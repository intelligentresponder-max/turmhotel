// Prüft die Sprachdateien von Gästeseite und Housekeeping-App: nichts fehlt, Zahlen stimmen,
// und die App-Texte, die übersetzt werden, stehen wirklich noch so im Code.
// Aufruf: node scripts/sprachen-pruefung.js
const fs = require("fs");
const lies = (p) => fs.readFileSync(__dirname + "/../" + p, "utf8");
const fehler = [];
const zahlen = (t) => (t.match(/[0-9٠-٩]+/g) || []).sort().join();

const { GAST_SPRACHEN, GAST_TEXTE, ZIMMERSERVICE } = new Function(
  lies("js/zimmerservice.js") +
    lies("js/zimmer-texte.js") +
    "; return { GAST_SPRACHEN, GAST_TEXTE, ZIMMERSERVICE };",
)();
const schluessel = Object.keys(GAST_TEXTE.de);
Object.keys(GAST_SPRACHEN).forEach((code) => {
  const t = GAST_TEXTE[code] || {};
  if (Object.keys(t).join() !== schluessel.join()) fehler.push(code + ": Schlüssel unvollständig");
  schluessel.forEach((k) => {
    if (!String(t[k] || "").trim()) fehler.push(code + "." + k + " fehlt");
  });
  if (!/2/.test(t.h_minibar || "")) fehler.push(code + ".h_minibar: 2 Stunden fehlen");
});
ZIMMERSERVICE.wuensche.forEach((w) => GAST_TEXTE.de["w_" + w.id] || fehler.push("w_" + w.id));
ZIMMERSERVICE.defekte.forEach((d) => GAST_TEXTE.de["d_" + d.id] || fehler.push("d_" + d.id));

ZIMMERSERVICE.noten.forEach((n) => GAST_TEXTE.de["fb_" + n.id] || fehler.push("fb_" + n.id));
// Übersetzt und nicht stehen geblieben: Kein Satz darf wie der deutsche lauten, und jede Schrift muss passen.
const SCHRIFT = { Cyrillic: "mk bg ru uk", Arabic: "ar fa", Hebrew: "he", Devanagari: "hi", Thai: "th", Han: "zh ja", Hangul: "ko" };
Object.keys(GAST_SPRACHEN).filter((c) => c !== "de").forEach((code) => {
  const schrift = Object.keys(SCHRIFT).find((s) => SCHRIFT[s].split(" ").includes(code));
  schluessel.forEach((k) => {
    const text = GAST_TEXTE[code][k] || "";
    if (text.includes(" ") && text === GAST_TEXTE.de[k]) fehler.push(code + "." + k + ": noch deutsch");
    if (schrift && k !== "d_wlan" && !new RegExp("\\p{Script=" + schrift + "}|\\p{Script=Hiragana}|\\p{Script=Katakana}", "u").test(text))
      fehler.push(code + "." + k + ": falsche Schrift");
    if (!schrift && /[^\p{Script=Latin}\p{Script=Common}\p{Script=Inherited}]/u.test(text)) fehler.push(code + "." + k + ": fremde Schriftzeichen");
  });
});

const { HK_SPRACHEN, HK_TEXTE, hkUebersetzen } = new Function(
  lies("housekeeping/sprachen.js") + "; return { HK_SPRACHEN, HK_TEXTE, hkUebersetzen };",
)();
const wert = (t) => t.replace(/#:00/g, "#");
Object.entries(HK_TEXTE).forEach(([de, liste]) => {
  if (liste.length !== HK_SPRACHEN.length - 1 || liste.some((t) => !t.trim()))
    fehler.push("Housekeeping unvollständig: " + de);
  liste.forEach((t, i) => {
    const code = HK_SPRACHEN[i + 1][0];
    if ((t.match(/#/g) || []).length !== (de.match(/#/g) || []).length)
      fehler.push(code + ": Platzhalter # in " + de);
    if (zahlen(wert(t)) !== zahlen(wert(de))) fehler.push(code + ": Zahlen in " + de);
  });
});
ZIMMERSERVICE.wuensche.concat(ZIMMERSERVICE.defekte).forEach((x) => {
  if (x.id !== "wlan" && hkUebersetzen(x.team, "en") === x.team)
    fehler.push("Housekeeping ohne Übersetzung: " + x.team);
});
// Wurde ein deutscher Text in der App geändert, greift seine Übersetzung nicht mehr.
const code = ["housekeeping/housekeeping-v3.html", "housekeeping/zettel.js", "housekeeping/sw.js"]
  .concat(["js/zimmerservice.js", "kategorien.js", "google-skript/Code.gs"])
  .map(lies)
  .join("\n");
Object.keys(HK_TEXTE).forEach((de) => {
  const stuecke = de.split(/[#*]/).map((t) => t.trim());
  const laengstes = stuecke.sort((a, b) => b.length - a.length)[0];
  if (laengstes.length > 3 && !code.includes(laengstes)) console.log("Hinweis, nicht wörtlich im Code: " + de);
});

fehler.forEach((f) => console.log("FEHLER " + f));
console.log(
  `Gästeseite ${Object.keys(GAST_SPRACHEN).length} Sprachen mit je ${schluessel.length} Texten, ` +
    `Housekeeping ${HK_SPRACHEN.length} Sprachen mit je ${Object.keys(HK_TEXTE).length} Texten, ${fehler.length} Fehler.`,
);
process.exit(fehler.length ? 1 : 0);
