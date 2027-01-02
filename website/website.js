// Kern der Website: zeigt Texte, rechnet, lädt die Module aus einstellungen.js. Sendet nichts.
import { HOTEL, SPRACHEN, MODULE } from "./einstellungen.js";

const $ = (i) => document.getElementById(i);
const ZIMMER = [
  { name: "Little Gym", bild: "littlegym", max: 2, klima: false, sport: true, king: false },
  { name: "Vintage", bild: "vintage", max: 2, klima: false, sport: false, king: true },
  { name: "Softstone Superior", bild: "softstone", max: 3, klima: true, sport: false, king: true },
];
const FELDER = [
  ["erw", "kinder", "zi", "an", "ab"],
  ["erw", "kinder", "zi", "an", "ab"],
  ["kont", "erw", "zi", "an", "ab"],
  ["pers", "datum"],
  ["zinr", "ab"],
  ["zinr", "ab"],
  ["zinr", "ab"],
  [],
  [],
];
let gefragt = "",
  l = "de",
  T,
  U,
  fragen = [],
  bildNr = 0;

function el(tag, eigen = {}, ...kinder) {
  const e = document.createElement(tag);
  for (const k in eigen) k in e ? (e[k] = eigen[k]) : e.setAttribute(k, eigen[k]);
  e.append(...kinder);
  return e;
}
// Bild in AVIF, WebP oder JPG, der Browser nimmt das kleinste passende.
function bild(name, alt, groessen, eigen = {}) {
  const v = globalThis.VORSCHAU?.[name];
  if (v) return el("img", { src: v, alt, ...eigen });
  const q = (art) =>
    el("source", {
      type: "image/" + art,
      srcset: `img/${name}-480.${art} 480w, img/${name}.${art} 1000w`,
      sizes: groessen,
    });
  return el(
    "picture",
    {},
    q("avif"),
    q("webp"),
    el("img", { src: `img/${name}.jpg`, alt, loading: "lazy", decoding: "async", ...eigen }),
  );
}
const geladen = {};
const daten = (pfad) => (geladen[pfad] ||= hole(pfad));
const hole = (pfad) => {
  const v = globalThis.VORSCHAU?.[pfad];
  return v
    ? Promise.resolve(v)
    : fetch(pfad).then((r) => (r.ok ? r.json() : Promise.reject(new Error(pfad))));
};
function merke(k, wert) {
  try {
    if (wert !== undefined) localStorage.setItem("website-" + k, JSON.stringify(wert));
    return JSON.parse(localStorage.getItem("website-" + k));
  } catch {
    return null; // ohne Speicher geht es auch
  }
}
const liste = (id, werte) => $(id).replaceChildren(...werte.map((t) => el("li", {}, t)));
const fuelle = (t, x) => t.replace(/\{\w\}/, x);
const zahl = (id, min, max) => Math.min(max, Math.max(min, Math.floor(+$(id).value) || 0));

// ---- Jetzt im Hotel: Zeit in Frankfurt, hessische Feiertage ----
function frankfurt(d = new Date()) {
  const t = Object.fromEntries(
    new Intl.DateTimeFormat("en-GB", {
      timeZone: "Europe/Berlin",
      year: "numeric",
      month: "numeric",
      day: "numeric",
      hour: "numeric",
      minute: "numeric",
      hourCycle: "h23",
    })
      .formatToParts(d)
      .map((x) => [x.type, +x.value]),
  );
  return { tag: new Date(Date.UTC(t.year, t.month - 1, t.day)), min: t.hour * 60 + t.minute };
}
function feiertag(d) {
  const j = d.getUTCFullYear(),
    a = j % 19,
    b = Math.floor(j / 100),
    c = j % 100;
  const h =
    (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30;
  const k = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - (c % 4)) % 7,
    m = Math.floor((a + 11 * h + 22 * k) / 451);
  const n = h + k - 7 * m + 114,
    ostern = Date.UTC(j, Math.floor(n / 31) - 1, (n % 31) + 1);
  const abstand = Math.round((d - ostern) / 864e5);
  return (
    [-2, 1, 39, 50, 60].includes(abstand) ||
    ["1-1", "5-1", "10-3", "12-25", "12-26"].includes(`${d.getUTCMonth() + 1}-${d.getUTCDate()}`)
  );
}
const minuten = (t) => +t.split(":")[0] * 60 + +t.split(":")[1];
function fruehzeit(d) {
  const frei = [0, 6].includes(d.getUTCDay()) || feiertag(d);
  return (frei ? HOTEL.fruehstueckFrei : HOTEL.fruehstueckWoche).map(minuten);
}
const uhr = (m) => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")}`;
function status() {
  const { tag, min } = frankfurt(),
    [von, bis] = fruehzeit(tag),
    rez = min >= minuten(HOTEL.rezeption[0]) && min < minuten(HOTEL.rezeption[1]);
  const offen = min >= von && min < bis;
  const text = offen
    ? fuelle(U.frAuf, uhr(bis))
    : min < von
      ? fuelle(U.frHeute, uhr(von))
      : fuelle(U.frMorgen, uhr(fruehzeit(new Date(+tag + 864e5))[0]));
  $("status").replaceChildren(
    el("li", { className: rez ? "an" : "" }, rez ? U.rezAuf : U.rezZu),
    el("li", { className: offen ? "an" : "" }, text),
    el("li", {}, U.ein),
  );
}

// ---- Zimmer ----
function zimmer() {
  const g = +$("f-gaeste").value,
    w = ["klima", "sport", "king"].filter((k) => $("f-" + k).checked);
  let n = 0;
  $("karten").replaceChildren(
    ...ZIMMER.map((z, i) => {
      const t = T.zimmer[i],
        ok = z.max >= g && w.every((k) => z[k]);
      if (ok) n++;
      const film = el(
        "div",
        { tabIndex: 0, role: "group", "aria-label": z.name },
        ...[1, 2, 3].map((b) =>
          bild(`${z.bild}-${b}`, `${z.name} ${b}`, "(max-width: 720px) 92vw, 380px", {
            width: 1000,
            height: 590,
          }),
        ),
      );
      const blaettern = (r) => () => {
        const b = film.clientWidth,
          s = Math.round(film.scrollLeft / b) + r;
        film.scrollTo({ left: ((s + 3) % 3) * b });
      };
      return el(
        "article",
        { className: ok ? "" : "nein" },
        el(
          "div",
          { className: "film" },
          film,
          el("button", { type: "button", "aria-label": U.zurueck, onclick: blaettern(-1) }, "‹"),
          el("button", { type: "button", "aria-label": U.vor, onclick: blaettern(1) }, "›"),
        ),
        el(
          "div",
          { className: "text" },
          el("h3", {}, z.name),
          el("h4", {}, fuelle(U.bis, z.max)),
          ok ? "" : el("p", { className: "hinweis" }, U.passtNicht),
          el("p", {}, t.text),
          el("p", {}, t.flaeche),
          el("ul", { "aria-label": U.ausst }, ...t.ausstattung.map((a) => el("li", {}, a))),
          el("a", { className: "knopf", href: buchung() }, U.preise),
        ),
      );
    }),
  );
  $("f-ergebnis").textContent = n ? fuelle(U.passt, n) : U.keins;
}
const buchung = () =>
  HOTEL.buchung.replace("{sprache}", HOTEL.buchungSprachen.includes(l) ? l : "en");
// Texte aus der Gästemappe: erst die Sprache selbst, dann die Übersetzung in texte/, sonst Englisch.
const gast = (o) => o?.[l] || T.gaeste?.[o?.de] || o?.en || o?.de || "";

// ---- Rechner ----
const fruehpreis = (e, k, t) => (e * HOTEL.fruehstueckPreis + (k * HOTEL.fruehstueckPreis) / 2) * t;
function rechne() {
  $("r-summe").textContent = fuelle(
    U.summe,
    fruehpreis(zahl("r-e", 0, 50), zahl("r-k", 0, 50), zahl("r-t", 1, 60)),
  );
}
function raum() {
  const p = zahl("b-p", 1, 999);
  $("b-ergebnis").textContent =
    p <= 8 ? U.mailand : p <= 24 ? U.barcelona : p <= 35 ? U.beide : U.zuviel;
}

// ---- Lage und Entfernungen, aufgebaut wie im Original ----
function anreise() {
  const zeile = (t) => {
    const art = /^S-Bahn/.test(t)
      ? ["S", "s"]
      : /^(U-Bahn|Subway|Métro|Metro)/.test(t)
        ? ["U", ""]
        : /290 m/.test(t)
          ? ["›", "f"]
          : null;
    return el(
      "div",
      { className: "linie" },
      ...(art ? [el("b", { className: art[1], ariaHidden: "true" }, art[0])] : []),
      el("span", {}, t),
    );
  };
  const karte = (titel, zeilen, taxi) =>
    el(
      "div",
      { className: "papier" },
      el("h3", {}, titel),
      ...zeilen.map(zeile),
      ...(taxi
        ? [
            el(
              "p",
              {},
              U.taxi
                .replace("{x}", taxi[0])
                .replace("{y}", l === "en" ? taxi[1].replace(",", ".") : taxi[1]),
            ),
          ]
        : []),
    );
  const auto = karte(U.auto, U.aAuto);
  auto.append(
    el(
      "p",
      { className: "stapel" },
      el(
        "a",
        {
          className: "knopf",
          href: "https://www.openstreetmap.org/?mlat=50.119942&mlon=8.677814#map=17/50.119942/8.677814",
        },
        U.karte,
      ),
    ),
  );
  const nah = karte(U.nah, U.aNah);
  nah.append(
    el(
      "p",
      { className: "stapel" },
      el("a", { className: "knopf", href: "https://www.rmv.de/" }, U.rmv),
    ),
  );
  $("wege").replaceChildren(
    auto,
    karte(U.flug, U.aFlug, ["30–50", "13,5"]),
    karte(U.bhf, U.aBhf, ["10–15", "2"]),
    nah,
  );
}
function umgebung() {
  $("ziele").replaceChildren(
    ...T.entfernungen.map(([titel, orte]) =>
      el(
        "div",
        { className: "papier" },
        el("h3", {}, titel),
        el(
          "ul",
          {},
          ...orte.map(([n, km]) =>
            el(
              "li",
              {},
              el("span", {}, n),
              el("span", {}, km.toLocaleString(l) + " km"),
              ...(km <= 2.5 ? [el("small", {}, fuelle(U.fuss, Math.round(km * 12)))] : []),
            ),
          ),
        ),
      ),
    ),
  );
}

// ---- Fragen ----
// Was es in dieser App gibt, öffnet auch hier und nicht in einem neuen Fenster.
function innen(h) {
  const ziel = [
    [/^wegweiser\.html/, "#wegweiser"],
    [/^spontanangebote\.html/, "#frei"],
    [/^#fruehstueck/, "#anmelden"],
    [/^#nacht/, "#nacht"],
    [/(maps|earth)\.google|google\.[a-z]+\/maps/, "#anreise"],
  ].find(([m]) => m.test(h));
  return ziel ? ziel[1] : h.startsWith("#") || /^(https?:|tel:|mailto:)/.test(h) ? h : "../" + h;
}
function zeigeFragen() {
  const s = $("suche").value.trim().toLowerCase(),
    ohne = (h) => h.replace(/<[^>]+>/g, " ");
  const t = fragen.filter(
    (f) => !s || (gast(f.q) + " " + ohne(gast(f.a))).toLowerCase().includes(s),
  );
  $("antworten").replaceChildren(
    ...t.map((f) => {
      const d = el("div");
      // Eigene Datei aus content/. Neue Browser säubern den Text zusätzlich (setHTML).
      if (d.setHTML) d.setHTML(gast(f.a));
      else d.innerHTML = gast(f.a);
      d.querySelectorAll("a").forEach((a) => (a.href = innen(a.getAttribute("href"))));
      return el("details", {}, el("summary", {}, gast(f.q)), d);
    }),
  );
  $("nichts").textContent = s && !t.length ? U.nichts : "";
}

// ---- Kontakt ----
function felder() {
  const alt = {};
  document.querySelectorAll("#felder input").forEach((i) => (alt[i.id] = i.value));
  const heute = frankfurt().tag.toISOString().slice(0, 10),
    nr = $("k-thema").selectedIndex;
  $("felder").replaceChildren(
    ...["name", ...(FELDER[nr] || [])].map((k) => {
      const art = ["an", "ab", "datum"].includes(k)
        ? "date"
        : ["erw", "kinder", "zi", "pers"].includes(k)
          ? "number"
          : "text";
      const i = el("input", { id: "k-" + k, type: art, value: alt["k-" + k] || "" });
      if (art === "number") i.min = k === "kinder" ? 0 : 1;
      if (art === "date" && nr < 4) i.min = heute;
      if (k === "name") i.autocomplete = "name";
      return el("label", {}, el("span", {}, U[k]), i);
    }),
  );
}
function nachricht() {
  const nr = $("k-thema").selectedIndex,
    zeilen = [],
    fehlt = [];
  document.querySelectorAll("#felder input").forEach((i) => {
    const k = i.id.slice(2);
    if (i.value)
      zeilen.push(
        `${U[k]}: ${i.type === "date" ? i.value.split("-").reverse().join(".") : i.value}`,
      );
    else if (k !== "kinder") fehlt.push(U[k]);
  });
  if (!$("k-text").value.trim() && nr > 3) fehlt.push(U.text);
  const an = $("k-an"),
    ab = $("k-ab");
  const fehler = fehlt.length
    ? fuelle(U.fehlt, fehlt.join(", "))
    : an && ab && ab.value <= an.value
      ? U.datFehler
      : "";
  $("k-meldung").textContent = fehler;
  if (fehler) return null;
  const betreff = TEXTE.de.ui.themen[nr] + (l === "de" ? "" : " / " + U.themen[nr]);
  return { betreff, text: [U.themen[nr], "", ...zeilen, "", $("k-text").value.trim()].join("\n") };
}
async function kopiere(text, meldung) {
  try {
    await navigator.clipboard.writeText(text);
    $(meldung).textContent = U.kopiert;
  } catch {
    $(meldung).textContent = U.kopierNein;
  }
}

// ---- Bilder ----
function zeigeBild(n) {
  bildNr = (n + T.bilder.length) % T.bilder.length;
  const [f, t] = T.bilder[bildNr],
    i = $("bild").querySelector("img");
  i.src = globalThis.VORSCHAU?.[f] || `img/${f}.webp`;
  i.alt = t;
  $("bild").querySelector("p").textContent = t;
  if (!$("bild").open) $("bild").showModal();
}

// ---- Sprache ----
const TEXTE = {};
async function sprache(neu) {
  const ziel = (gefragt = neu in SPRACHEN ? neu : "de");
  await Promise.all(
    [...new Set(["de", ziel])].map(async (k) => (TEXTE[k] ||= (await SPRACHEN[k]()).default)),
  );
  if (ziel !== gefragt) return; // inzwischen wurde eine andere Sprache gewählt
  await turm.wechsel(() => zeige(ziel));
}
function zeige(neu) {
  l = neu;
  T = TEXTE[l];
  U = T.ui;
  merke("sprache", l);
  document.documentElement.lang = l;
  document.documentElement.dir = ["he", "ar", "fa"].includes(l) ? "rtl" : "ltr";
  document.title = U.titel;
  document.querySelectorAll("[data-t]").forEach((e) => (e.textContent = U[e.dataset.t]));
  document
    .querySelectorAll("[data-aria]")
    .forEach((e) => e.setAttribute("aria-label", U[e.dataset.aria]));
  document.querySelectorAll("[data-ph]").forEach((e) => (e.placeholder = U[e.dataset.ph]));
  document.querySelectorAll("a.buchen").forEach((a) => (a.href = buchung()));
  document
    .querySelectorAll(".sprachen button")
    .forEach((b) => b.setAttribute("aria-pressed", b.dataset.l === l));
  document.querySelectorAll(".sprachen select").forEach((s) => (s.value = l));
  $("willkommenText").textContent = T.willkommen;
  liste("fakten", T.fakten);
  liste("wunsch", T.wunsch);
  liste("buffet", T.fruehstueck);
  $("wunschTitel").textContent = T.wunschTitel;
  $("fussnoten").replaceChildren(...T.fussnoten.map((t) => el("p", {}, t)));
  $("raum").replaceChildren(
    ...T.raum.map(([h, t]) => el("div", {}, el("h3", {}, h), el("p", {}, t))),
  );
  $("fruehText").textContent = T.fruehText;
  $("fruehHinweis").replaceChildren(...T.fruehHinweis.map((t) => el("p", {}, t)));
  $("businessText").textContent = T.business;
  $("loungeText").textContent = T.lounge;
  $("galerie").replaceChildren(
    ...T.bilder.map(([f, t], i) =>
      el(
        "button",
        { type: "button", onclick: () => zeigeBild(i) },
        bild(f, t, "(max-width: 720px) 46vw, 230px", { width: 1000, height: 750 }),
      ),
    ),
  );
  const nr = Math.max(0, $("k-thema").selectedIndex);
  $("k-thema").replaceChildren(...U.themen.map((t) => el("option", {}, t)));
  $("k-thema").selectedIndex = nr;
  $("k-meldung").textContent = "";
  $("a-meldung").textContent = "";
  status();
  zimmer();
  rechne();
  raum();
  anreise();
  umgebung();
  zeigeFragen();
  felder();
  $("impText").replaceChildren(...U.impT.map((t) => el("p", {}, t)));
  $("dsText").replaceChildren(
    ...[
      ...U.dsT.slice(0, 3),
      ...(HOTEL.zaehler ? [U.dsZ] : []),
      T.gast.radioInfo,
      ...U.dsT.slice(3),
    ].map((t) => el("p", {}, t)),
  );
  $("bfText").replaceChildren(...U.bfT.map((t) => el("p", {}, t)));
  melde("sprache", l);
}

// ---- Anschluss für Module, siehe module/VORLAGE.js ----
const hoerer = {};
const melde = (was, wert) => (hoerer[was] || []).forEach((tun) => sicher(tun, wert));
function sicher(tun, wert) {
  try {
    tun(wert);
  } catch (e) {
    console.warn("Modul-Fehler", e);
  }
}
const turm = {
  HOTEL,
  $,
  el,
  daten,
  merke,
  frankfurt,
  texte: () => U,
  service: () => T.service,
  gastbereich: () => T.gast,
  bilder: () => T.bilder,
  gast,
  // Kurze Texte eines Moduls: eigene Liste, sonst die Übersetzung in texte/, sonst Englisch.
  wort: (liste, name) => liste[l] || T.module?.[name] || liste.en,
  fuelle,
  wechsel: (tun) => tun(),
  bei(was, tun) {
    (hoerer[was] ||= []).push(tun);
    if (was === "sprache" && U) sicher(tun, l);
  },
  auskunft: {
    hotel: () => {
      const { tag } = frankfurt();
      return {
        name: "Turm Hotel Frankfurt",
        address: "Eschersheimer Landstraße 20, 60322 Frankfurt am Main",
        phone: HOTEL.telefon,
        email: HOTEL.mail,
        checkIn: "15:00",
        checkOut: "11:00",
        receptionStaffed: HOTEL.rezeption,
        breakfastToday: fruehzeit(tag).map(uhr),
        booking: buchung(),
      };
    },
    fragen: (wort) => {
      const w = wort.toLowerCase();
      return fragen
        .filter((f) => (gast(f.q) + gast(f.a)).toLowerCase().includes(w))
        .slice(0, 5)
        .map((f) => ({
          question: gast(f.q),
          answer: gast(f.a)
            .replace(/<[^>]+>/g, " ")
            .replace(/\s+/g, " ")
            .trim(),
        }));
    },
    zimmer: (gaeste, wuensche = []) =>
      ZIMMER.filter((z) => z.max >= gaeste && wuensche.every((k) => z[k])).map((z) => ({
        name: z.name,
        maxGuests: z.max,
        airConditioning: z.klima,
        size: TEXTE.de.zimmer[ZIMMER.indexOf(z)].flaeche,
      })),
    fruehstueck: fruehpreis,
    fruehzeit: (datum) => fruehzeit(new Date(datum + "T00:00:00Z")).map(uhr),
    nachricht,
  },
};

document
  .querySelectorAll(".sprachen button")
  .forEach((b) => (b.onclick = () => sprache(b.dataset.l)));
const menue = (auf) => {
  $("nav").classList.toggle("offen", auf);
  $("menue").setAttribute("aria-expanded", auf);
};
$("menue").onclick = () => menue(!$("nav").classList.contains("offen"));
$("nav").onclick = () => menue(false);
document.addEventListener("keydown", (e) => e.key === "Escape" && menue(false));
document.querySelectorAll("form").forEach((f) => (f.onsubmit = (e) => e.preventDefault()));
$("finder").onchange = zimmer;
$("rechner").oninput = rechne;
$("raumfinder").oninput = raum;
$("suche").oninput = zeigeFragen;
$("k-thema").onchange = felder;
$("b-anfrage").onclick = () => {
  $("k-thema").selectedIndex = 3;
  felder();
  $("k-pers").value = zahl("b-p", 1, 999);
};
$("adresse").onclick = () =>
  kopiere(
    "Turm Hotel Frankfurt, Eschersheimer Landstraße 20, 60322 Frankfurt am Main",
    "a-meldung",
  );
$("formular").onsubmit = (e) => {
  e.preventDefault();
  const n = nachricht();
  if (n)
    location.href = `mailto:${HOTEL.mail}?subject=${encodeURIComponent(n.betreff)}&body=${encodeURIComponent(n.text)}`;
};
$("k-kopie").onclick = () => {
  const n = nachricht();
  if (n) kopiere(n.betreff + "\n\n" + n.text, "k-meldung");
};
for (const k of ["imp", "ds", "bf", "raum"]) $("o-" + k).onclick = () => $("d-" + k).showModal();
document
  .querySelectorAll("dialog .zu")
  .forEach((b) => (b.onclick = () => b.closest("dialog").close()));
$("bi-v").onclick = () => zeigeBild(bildNr + 1);
$("bi-z").onclick = () => zeigeBild(bildNr - 1);

// ---- Start ----
if (!HOTEL.entwurf) {
  document.querySelector(".entwurf").remove();
  const verweis = (rel, lang) =>
    document.head.append(
      el("link", {
        rel,
        href: HOTEL.adresse + (lang ? "?lang=" + lang : ""),
        ...(lang && { hreflang: lang }),
      }),
    );
  verweis("canonical");
  Object.keys(SPRACHEN).forEach((k) => verweis("alternate", k));
}
// Alle Sprachen ohne eigene Flagge stehen in der Auswahl daneben.
document.querySelectorAll(".sprachen").forEach((d) => {
  const da = [...d.querySelectorAll("button")].map((b) => b.dataset.l);
  const wahl = el(
    "select",
    { "aria-label": "Language / Sprache", onchange: (e) => sprache(e.target.value) },
    ...Object.keys(SPRACHEN).map((k) =>
      el(
        "option",
        { value: k, lang: k, hidden: da.includes(k) },
        new Intl.DisplayNames([k], { type: "language" }).of(k),
      ),
    ),
  );
  d.append(wahl);
});
await sprache(
  new URLSearchParams(location.search).get("lang") ||
    merke("sprache") ||
    (navigator.language || "de").slice(0, 2),
);
setInterval(status, 60000);
daten("../content/gaeste-info.json")
  .then((d) => {
    fragen = d.faq.filter((f) => f.id !== "fahrrad"); // Räder zurzeit nicht verfügbar
    zeigeFragen();
  })
  .catch(() => ($("nichts").textContent = U.nichts));

// Jedes Modul startet für sich. Fällt eins aus, läuft der Rest weiter.
const fertig = await Promise.all(
  Object.entries(MODULE).map(async ([name, laden]) => {
    try {
      await (await laden()).start(turm);
      return [name, true];
    } catch (e) {
      console.warn("Modul " + name + " ausgefallen", e);
      return [name, false];
    }
  }),
);
turm.module = Object.fromEntries(fertig);
globalThis.turm = turm; // zum Prüfen: scripts/website-pruefung.js
