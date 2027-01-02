// Prüft die Website in drei Runden. Aufruf: node scripts/website-pruefung.js
// Braucht Playwright (in Cloud-Sitzungen vorhanden). Mit AXE=/pfad/axe.min.js prüft Runde 2 zusätzlich die Barrierefreiheit.
const http = require("http"), fs = require("fs"), path = require("path");
const { execSync } = require("child_process");
let pw;
try { pw = require("playwright"); } catch { pw = require(path.join(execSync("npm root -g").toString().trim(), "playwright")); }
const W = path.join(__dirname, "..");
const ART = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".jpg": "image/jpeg", ".webp": "image/webp", ".avif": "image/avif", ".png": "image/png", ".woff2": "font/woff2", ".webmanifest": "application/manifest+json" };
let gut = 0, fehler = 0, kaputt = "";
const t = (name, ok, mehr) => { if (ok) gut++; else { fehler++; console.log("FEHLER", name, mehr ?? ""); } };
const SPR = ["de", "en", "fr", "es", "it", "nl", "pl", "pt", "tr", "zh", "ja", "he"];

(async () => {
  const s = http.createServer((q, a) => {
    let f = path.join(W, decodeURIComponent(q.url.split(/[?#]/)[0]));
    if (f.endsWith("/")) f += "index.html";
    fs.readFile(f, (e, d) => {
      if (e || (kaputt && q.url.includes(kaputt))) { a.statusCode = 404; return a.end(); }
      a.setHeader("content-type", ART[path.extname(f)] || "application/octet-stream");
      a.end(d);
    });
  });
  await new Promise((r) => s.listen(0, r));
  const U = `http://localhost:${s.address().port}/website/`;
  const b = await pw.chromium.launch();
  const oeffne = async (w, query = "", opt = {}, vorher) => {
    const c = await b.newContext({ viewport: { width: w, height: 850 }, serviceWorkers: opt.sw ? "allow" : "block", ...opt.c });
    const p = await c.newPage(); p.err = []; p.fremd = [];
    p.on("pageerror", (x) => p.err.push(x.message));
    p.on("console", (m) => m.type() === "error" && p.err.push(m.text()));
    p.on("request", (r) => !/^(http:\/\/localhost|data:|blob:|https:\/\/turmhotel\.goatcounter\.com\/count)/.test(r.url()) && p.fremd.push(r.url()));
    await p.route(/goatcounter/, (r) => r.fulfill({ contentType: "image/gif", body: "" }));
    if (vorher) await vorher(p);
    await p.goto(U + query); await p.waitForFunction(() => globalThis.turm?.module);
    await p.waitForFunction(() => document.querySelectorAll("#antworten details").length > 5);
    return p;
  };

  console.log("Runde 1: Funktionen");
  for (const w of [320, 375, 768, 1366]) for (const l of SPR) {
    const p = await oeffne(w, "?lang=" + l), n = w + l;
    t("Module " + n, await p.evaluate(() => Object.values(turm.module).every(Boolean) && Object.keys(turm.module).length >= 10));
    t("quer " + n, await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    t("Lücken im Text " + n, !(await p.evaluate(() => /undefined|\bnull\b|\{\w\}|NaN|\[object/.test(document.body.innerText))));
    t("Sprache " + n, (await p.evaluate(() => document.documentElement.lang)) === l);
    if (w === 375) {
      await p.selectOption("#f-gaeste", "3"); t("Finder 3 Gäste", (await p.$$("#karten .nein")).length === 2);
      await p.check("#f-sport"); t("Finder ohne Treffer", (await p.$$("#karten .nein")).length === 3);
      await p.fill("#r-e", "2"); await p.fill("#r-k", "1"); await p.fill("#r-t", "3"); t("Frühstück 135 €", /135/.test(await p.textContent("#r-summe")));
      const r = []; for (const x of [1, 8, 9, 24, 25, 35, 36]) { await p.fill("#b-p", "" + x); r.push(await p.textContent("#b-ergebnis")); }
      t("Räume", r[0] === r[1] && r[1] !== r[2] && r[2] === r[3] && r[3] !== r[4] && r[4] === r[5] && r[5] !== r[6], r);
      await p.fill("#b-p", "20"); await p.click("#b-anfrage"); t("Übernahme ins Formular", (await p.inputValue("#k-pers")) === "20");
      await p.selectOption("#k-thema", { index: 0 });
      await p.click("#k-kopie"); t("Pflichtfelder", (await p.textContent("#k-meldung")).length > 5);
      for (const [k, v] of [["name", "Test"], ["erw", "2"], ["zi", "1"], ["an", "2030-05-05"], ["ab", "2030-05-04"]]) await p.fill("#k-" + k, v);
      t("Abreise vor Ankunft", (await p.evaluate(() => turm.auskunft.nachricht())) === null);
      await p.fill("#k-ab", "2030-05-07"); const m = await p.evaluate(() => turm.auskunft.nachricht()); t("Nachricht", m && m.text.includes("07.05.2030") && m.betreff.startsWith("Verfügbarkeit"), m);
      await p.fill("#suche", "xyzq"); t("Suche leer", (await p.textContent("#nichts")).length > 5); await p.fill("#suche", "");
      t("Lage und Entfernungen", (await p.$$("#wege .papier")).length === 4 && (await p.$$("#ziele .papier")).length === 3);
      t("Willkommensbuch", (await p.$$("#buch .papier")).length === 9 && (await p.$$eval("#notfall a[href^=tel]", (a) => a.map((x) => x.getAttribute("href")).join())) === "tel:112,tel:110,tel:116117" && (await p.$$("#antworten details")).length === 21, [(await p.$$("#buch .papier")).length, (await p.$$("#antworten details")).length]);
      t("Infos bleiben in der App", await p.evaluate(() => [...document.querySelectorAll("#antworten a, #buch a")].every((a) => !a.target && !/\/info\/|wegweiser\.html|google/.test(a.href))));
      t("Gästeseite nennt keine Team-Werkzeuge", !(await p.evaluate(() => /#(team|housekeeping|facility|callcenter|handbuch)/.test(document.body.innerHTML))));
      await p.click("#galerie button"); await p.click("#bi-v"); t("Großbild", await p.evaluate(() => document.querySelector("#bild").open && document.querySelector("#bild img").src.includes("eingang"))); await p.keyboard.press("Escape");
      for (const k of ["imp", "ds", "bf"]) { await p.click("#o-" + k); t("Fenster " + k, (await p.innerText("#d-" + k)).length > 80); await p.click(`#d-${k} .zu`); }
      await p.evaluate(() => scrollTo(0, 0)); await p.click("#anzeige-knopf"); await p.click("#anzeige fieldset:first-child label:nth-of-type(3)"); await p.click("#anzeige fieldset:nth-child(2) label:nth-of-type(3)");
      t("Dunkel", await p.evaluate(() => getComputedStyle(document.body).backgroundColor === "rgb(0, 0, 0)" && getComputedStyle(document.querySelector(".papier")).backgroundColor === "rgb(13, 33, 23)")); t("große Schrift quer", await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      await p.reload(); await p.waitForFunction(() => globalThis.turm?.module); t("Einstellung bleibt", await p.evaluate(() => document.documentElement.dataset.theme === "dark"));
      await p.click(`#sprachen [data-l=${l === "de" ? "en" : "de"}]`); await p.waitForFunction((x) => document.documentElement.lang !== x, l); t("Sprachwechsel", true);
      await p.evaluate(() => { for (const x of ["en", "fr", "es", "fr"]) document.querySelector(`#sprachen [data-l=${x}]`).click(); }); await p.waitForTimeout(700); t("schneller Wechsel", (await p.evaluate(() => document.documentElement.lang)) === "fr");
    }
    t("Fehler in der Konsole " + n, !p.err.length, p.err); t("fremde Server " + n, !p.fremd.length, p.fremd);
    await p.context().close();
  }

  console.log("Runde 2: Technik, Ausfall, Barrierefreiheit");
  {
    const p = await oeffne(1366, "?lang=de");
    const links = await p.evaluate(() => [...new Set([...document.querySelectorAll("a[href]")].map((a) => a.href.split("#")[0]))].filter((h) => h.startsWith(location.origin)));
    for (const h of links) t("Link " + h, (await p.request.get(h)).ok());
    t("Bilder", await p.evaluate(async () => { for (const i of document.images) i.loading = "eager"; await new Promise((r) => setTimeout(r, 1500)); return [...document.images].every((i) => i.naturalWidth && /avif|svg|fassade|haupteingang/.test(i.currentSrc)); }));
    const m = await (await p.request.get(U + "manifest.webmanifest")).json(); for (const i of m.icons) t("Symbol " + i.src, (await p.request.get(U + i.src)).ok());
    await p.context().close();
    for (const d of fs.readdirSync(path.join(W, "website/module")).filter((x) => x !== "VORLAGE.js" && x !== "zugang.js")) {
      kaputt = "module/" + d; const q = await oeffne(375, "?lang=de"); t("ohne " + d, (await q.$$("#karten article")).length === 3 && (await q.evaluate(() => Object.values(turm.module).filter((x) => !x).length)) === 1); await q.context().close(); kaputt = "";
    }
    // Gästebereich: Radio verbindet erst nach dem Antippen, Memory und Quiz lassen sich durchspielen
    {
      const g = await oeffne(375, "?lang=de", {}, (p) => p.route(/srg-ssr/, (r) => r.abort()));
      t("Radio still bis zum Antippen", !g.fremd.length, g.fremd);
      await g.click("#gast .sender button"); await g.waitForFunction(() => /nicht erreichbar/.test(document.querySelector("#radio-stand").textContent)); t("Radio nur beim Sender", g.fremd.length > 0 && g.fremd.every((u) => u.startsWith("https://stream.srg-ssr.ch/")), g.fremd);
      const k = ".memory button", paar = {};
      for (let i = 1; i <= 12; i++) { await g.click(`${k}:nth-child(${i})`); const n = await g.getAttribute(`${k}:nth-child(${i})`, "aria-label"); (paar[n] ||= []).push(i); if (i % 2 === 0) await g.waitForTimeout(1200); }
      for (const [a, b] of Object.values(paar)) for (const i of [a, b]) await g.click(`${k}:nth-child(${i})`);
      t("Memory", /Geschafft/.test(await g.textContent("#gast")) && Object.keys(paar).length === 6, paar);
      for (const x of [2, 1, 2, 3, 2]) { await g.click(`#gast .papier:nth-child(3) .sender button:nth-child(${x})`); await g.click("#gast .papier:nth-child(3) .knopf"); }
      t("Quiz", /5 von 5/.test(await g.textContent("#gast"))); await g.context().close();
    }
    // Team-Bereich: ohne Code zu, mit falschem Code zu, mit richtigem offen
    const { pruefwert } = await import(require("url").pathToFileURL(path.join(W, "website/module/zugang.js")));
    const CODE = "TEST-TEST-TEST-TEST", WERT = await pruefwert(CODE);
    const mitZugang = (an, extra) => async (p) => {
      await p.context().route(/^(?!http:\/\/localhost|data:|blob:)/, (r) => r.abort());
      await p.route("**/einstellungen.js", (r) => r.fulfill({ contentType: "text/javascript", body: fs.readFileSync(path.join(W, "website/einstellungen.js"), "utf8").replace(/zugang:\s*"[^"]*"/, `zugang: "${an ? WERT : ""}"`).replace(/zaehler: "[^"]*"/, 'zaehler: ""') }));
      if (extra) await p.addInitScript((w) => localStorage.setItem("website-zugang", JSON.stringify(w)), WERT);
    };
    const nichtsOffen = async (p) => !(await p.$("#app[open]")) && !(await p.$("iframe"));
    for (const ziel of ["housekeeping", "team", "facility", "callcenter"]) { const z = await oeffne(375, "?lang=de#" + ziel, {}, mitZugang(true)); await z.waitForTimeout(300); t("ohne Code zu: " + ziel, await nichtsOffen(z)); await z.context().close(); }
    {
      const z = await oeffne(375, "?lang=de#facility", {}, mitZugang(true));
      await z.fill("#sv-code", "FALSCH-FALSCH"); await z.click("#separee button"); await z.waitForFunction(() => document.querySelector("#sv-meldung").textContent.length > 5); t("falscher Code", await nichtsOffen(z));
      await z.fill("#sv-code", "test test testtest"); await z.click("#separee button"); await z.waitForSelector("#app[open] iframe"); t("richtiger Code führt zum Ziel", z.url().endsWith("#facility"));
      await z.click(".appkopf a"); await z.click("#abmelden"); await z.waitForTimeout(200); await z.evaluate(() => (location.hash = "housekeeping")); await z.waitForTimeout(300); t("abgemeldet", await nichtsOffen(z)); await z.context().close();
      const y = await oeffne(375, "?lang=de#zugang=TESTTESTTESTTEST", {}, mitZugang(true)); await y.waitForSelector("#app[open] iframe"); t("QR-Ausweis", y.url().endsWith("#housekeeping") && !(await y.evaluate(() => JSON.stringify(localStorage) + location.href)).includes("TESTTEST")); await y.context().close();
      const x = await oeffne(375, "?lang=de#housekeeping", {}, mitZugang(false)); await x.waitForTimeout(300); t("noch nicht freigeschaltet", (await nichtsOffen(x)) && (await x.textContent("#sv-meldung")).length > 10); await x.context().close();
      const v = await oeffne(375, "?lang=de"); await v.click("#sv-zeiten button:nth-of-type(2)"); t("Beispiel Reinigungszeit", /11:00 – 13:00/.test(await v.textContent("#sv-antwort")) && (await v.$$("#sv-mehr li")).length === 7 && !v.fremd.filter((u) => !/goatcounter/.test(u)).length); await v.context().close();
      const zc = await oeffne(375, "?lang=de"); await zc.goto(U + "zugang.html"); await zc.click("#neu"); await zc.waitForSelector("#qr svg"); await zc.waitForFunction(() => document.querySelector("#wert").value.length > 90);
      t("Code-Seite", await zc.evaluate(async () => { const m = await import("./module/zugang.js"); return m.stimmt(document.querySelector("#code").textContent, document.querySelector("#wert").value); })); t("Code-Seite ohne Fehler", !zc.err.length, zc.err); await zc.context().close();
    }
    // Werkzeuge in der App. Alles außerhalb dieses Rechners ist gesperrt, die Hotel-Datenbank wird nie berührt.
    for (const [name, text] of [["wegweiser", "Wegweiser"], ["magazin", "Turm"], ["callcenter", "Call"], ["handbuch-housekeeping", "Handbuch"], ["facility", "Facility"], ["housekeeping", "Housekeeping"]]) {
      const w = await oeffne(375, "?lang=de#" + name, {}, mitZugang(true, true));
      await w.waitForSelector("#app iframe"); await w.waitForTimeout(900);
      const f = await (await w.$("#app iframe")).contentFrame(), titel = await f.title();
      t("Werkzeug " + name, titel.toLowerCase().includes(text.toLowerCase()) && (await f.evaluate(() => document.body.innerText.length)) > 50, titel);
      await w.click(".appkopf a"); await w.waitForTimeout(200);
      if (await w.$("#app .kachel")) { t("Team-Übersicht " + name, (await w.$$("#app .kachel")).length === 5); await w.click(".appkopf a"); await w.waitForTimeout(200); }
      t("zurück von " + name, !(await w.$("#app[open]")) && !(await w.$("#app iframe"))); await w.context().close();
    }
    for (const q of fs.readdirSync(path.join(W, "q/team"))) {
      const w = await oeffne(375, "?lang=de", {}, mitZugang(true, true)); await w.goto(U.replace("website/", `q/team/${q}/`));
      t("QR " + q, await w.waitForSelector("#app[open]", { timeout: 15000 }).then(() => true, () => false), w.url()); await w.context().close();
    }
    const o = await oeffne(375, "?lang=en", { sw: true }); await o.evaluate(() => navigator.serviceWorker.ready); await o.waitForTimeout(600); await o.reload(); await o.waitForFunction(() => globalThis.turm?.module); await o.waitForTimeout(800);
    await o.context().setOffline(true); await o.reload(); await o.waitForFunction(() => globalThis.turm?.module); t("ohne Internet", (await o.$$("#karten article")).length === 3 && (await o.textContent("#netz")).length > 10 && (await o.$$("#antworten details")).length > 5); await o.context().close();
    const k = await oeffne(375, "?lang=de", {}, (p) => p.addInitScript(() => { const w = (globalThis.werk = {}); Object.defineProperty(document, "modelContext", { value: { registerTool: async (x) => { w[x.name] = x; } } }); }));
    t("KI-Werkzeuge", await k.evaluate(async () => { const f = async (n, e) => JSON.parse((await werk[n].execute(e)).content[0].text); return (await f("breakfast_price", { adults: 2, children: 1, days: 3 })).euro === 135 && (await f("find_room", { guests: 3 })).length === 1 && (await f("hotel_questions", { keyword: "Park" })).length > 0 && (await f("hotel_info")).phone.includes("15 40 50"); })); await k.context().close();
    // Zähler: aus = kein Aufruf, an = nur GoatCounter, und der Satz im Datenschutz steht da
    for (const aus of [false, true]) {
      const z = await oeffne(375, "?lang=it" + (aus ? "&zaehlen=aus" : ""), {}, async (p) => {
        await p.route(/goatcounter/, (r) => r.fulfill({ contentType: "image/gif", body: "" }));
        await p.route("**/einstellungen.js", (r) => r.fulfill({ contentType: "text/javascript", body: fs.readFileSync(path.join(W, "website/einstellungen.js"), "utf8").replace(/zaehler: "[^"]*"/, 'zaehler: "test"') }));
      });
      await z.evaluate(() => { document.addEventListener("click", (e) => e.preventDefault()); document.querySelector(".hoerer").click(); document.querySelector("a.buchen").click(); });
      await z.waitForTimeout(200);
      const was = z.fremd.map((u) => new URL(u)).map((u) => u.host + " " + u.searchParams.get("p"));
      t("Zähler " + (aus ? "aus" : "an"), aus ? !was.length : was.join() === ["/website/", "sprache-it", "anruf", "buchung"].map((x) => "test.goatcounter.com " + x).join(), was);
      t("Datenschutz nennt den Zähler", /GoatCounter/.test(await z.textContent("#dsText"))); await z.context().close();
    }
    const a = await oeffne(375, "?lang=de", {}, (p) => p.route("**/aktuelles.json", (r) => r.fulfill({ json: { hinweise: [{ von: "2020-01-01", bis: "2099-01-01", text: { de: "Test <b>eins</b>" } }, { von: "2020-01-01", bis: "2020-01-02", text: { de: "abgelaufen" } }] } })));
    t("Aktuelles", (await a.textContent("#aktuelles")) === "Test <b>eins</b>"); await a.context().close();
    if (process.env.AXE) for (const farbe of ["light", "dark"]) for (const l of SPR) for (const w of [375, 1366]) {
      const x = await oeffne(w, "?lang=" + l, { c: { colorScheme: farbe, reducedMotion: "reduce", bypassCSP: true } }); await x.addScriptTag({ path: process.env.AXE });
      const v = await x.evaluate(async () => { document.querySelectorAll("details").forEach((d) => (d.open = true)); return (await axe.run(document, { runOnly: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"] })).violations.map((v) => `${v.id} x${v.nodes.length} ${v.nodes[0].html.slice(0, 120)} ${v.nodes[0].failureSummary?.slice(0, 200)}`); });
      t(`Barrierefreiheit ${farbe} ${l} ${w}`, !v.length, v); await x.context().close();
    }
  }

  console.log("Runde 3: Inhalte");
  {
    const p = await oeffne(1366, "?lang=de");
    const x = await p.evaluate(async () => { const e = await import("./einstellungen.js"); const T = {}; for (const k in e.SPRACHEN) T[k] = (await e.SPRACHEN[k]()).default; return { H: e.HOTEL, T, ld: JSON.parse(document.querySelector('script[type="application/ld+json"]').textContent) }; });
    const form = (o) => (Array.isArray(o) ? o.map(form).join() : o && typeof o === "object" ? Object.keys(o).sort().map((k) => k + ":" + form(o[k])).join() : typeof o);
    for (const l of SPR) {
      t("Beschriftungen gleich " + l, form(x.T[l].ui) === form(x.T.de.ui));
      const g = JSON.stringify(x.T[l]);
      for (const z of ["73", "35", "140", "160", "210", "18"]) t(`Zahl ${z} in ${l}`, g.includes(z));
      const km = x.T[l].entfernungen.flatMap((e) => e[1].map((y) => y[1])); t("Entfernungen " + l, [0.3, 0.4, 0.7, 0.8, 1, 1.1, 1.2, 1.5, 1.7, 1.8, 2, 2.5, 6.5, 18].every((k) => km.includes(k)));
    }
    t("Suchmaschinen-Daten", x.ld.numberOfRooms === 73 && x.ld.checkinTime === "15:00" && x.ld.telephone.replace(/\D/g, "") === x.H.telefon.replace("(0)", "").replace(/\D/g, ""));
    const ft = ["2027-01-01", "2027-01-04", "2027-03-26", "2027-03-29", "2027-05-06", "2027-05-17", "2027-05-27", "2027-05-28", "2028-04-14", "2028-06-15"]; const erw = [1, 0, 1, 1, 1, 1, 1, 0, 1, 1];
    t("Feiertage", (await p.evaluate((f) => f.map((d) => +(turm.auskunft.fruehzeit(d)[0] === "7:00")), ft)).join() === erw.join());
    t("noindex im Entwurf", !x.H.entwurf || (await p.getAttribute("meta[name=robots]", "content")).includes("noindex"));
    await p.context().close();
  }
  console.log(`${gut} Prüfungen gut, ${fehler} Fehler`);
  await b.close(); s.close(); process.exitCode = fehler ? 1 : 0;
})();
