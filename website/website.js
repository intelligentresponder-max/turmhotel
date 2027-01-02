// Website-Entwurf: Texte aus texte.js, Fragen aus ../content/gaeste-info.json. Sendet nichts.
"use strict";
const $ = (i) => document.getElementById(i);
const SPRACHEN = ["de", "en", "fr", "es"];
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
let l = "de",
  T,
  U,
  weg = "aFlug",
  gruppe = -1,
  fragen = [],
  bildNr = 0;

function el(tag, eigen = {}, ...kinder) {
  const e = document.createElement(tag);
  for (const k in eigen) k in e ? (e[k] = eigen[k]) : e.setAttribute(k, eigen[k]);
  e.append(...kinder);
  return e;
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
function fruehzeit(d) {
  return [0, 6].includes(d.getUTCDay()) || feiertag(d) ? [420, 660] : [390, 600];
}
const uhr = (m) => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")}`;
function status() {
  const { tag, min } = frankfurt(),
    [von, bis] = fruehzeit(tag),
    rez = min >= 405 && min < 1320;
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
          el("img", {
            src: `img/${z.bild}-${b}.jpg`,
            alt: `${z.name} ${b}`,
            width: 1000,
            height: 590,
            loading: "lazy",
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
        el("h3", {}, z.name),
        el(
          "p",
          { className: ok ? "klein" : "hinweis" },
          ok ? `${fuelle(U.bis, z.max)}, ${t.flaeche}` : U.passtNicht,
        ),
        el("p", {}, t.text),
        el("ul", { "aria-label": U.ausst }, ...t.ausstattung.map((a) => el("li", {}, a))),
        el("a", { className: "knopf buchen", href: buchung() }, U.preise),
      );
    }),
  );
  $("f-ergebnis").textContent = n ? fuelle(U.passt, n) : U.keins;
}
const buchung = () => `https://www.secure-hotel-booking.com/smart/Turm-Hotel/21PC/${l}/`;

// ---- Rechner ----
function rechne() {
  const s = (zahl("r-e", 0, 50) * 18 + zahl("r-k", 0, 50) * 9) * zahl("r-t", 1, 60);
  $("r-summe").textContent = fuelle(U.summe, s);
}
function raum() {
  const p = zahl("b-p", 1, 999);
  $("b-ergebnis").textContent =
    p <= 8 ? U.mailand : p <= 24 ? U.barcelona : p <= 35 ? U.beide : U.zuviel;
}

// ---- Anreise und Umgebung ----
function knoepfe(id, werte, aktiv, klick) {
  $(id).replaceChildren(
    ...werte.map(([w, t]) =>
      el(
        "button",
        {
          type: "button",
          "aria-pressed": String(w === aktiv),
          "data-w": w,
          onclick: () => {
            klick(w);
            $(id).querySelector(`[data-w="${w}"]`).focus();
          },
        },
        t,
      ),
    ),
  );
}
function anreise() {
  knoepfe(
    "woher",
    [
      ["aFlug", U.flug],
      ["aBhf", U.bhf],
      ["aAuto", U.auto],
      ["aNah", U.nah],
    ],
    weg,
    (w) => {
      weg = w;
      anreise();
    },
  );
  const extra = { aFlug: ["30–50", "13,5"], aBhf: ["10–15", "2"] }[weg];
  $("weg").replaceChildren(el("ol", {}, ...U[weg].map((s) => el("li", {}, s))));
  if (extra)
    $("weg").append(
      el(
        "p",
        {},
        U.taxi
          .replace("{x}", extra[0])
          .replace("{y}", l === "en" ? extra[1].replace(",", ".") : extra[1]),
      ),
    );
}
function umgebung() {
  const G = T.entfernungen;
  knoepfe("gruppen", [[-1, U.alle], ...G.map((g, i) => [i, g[0]])], gruppe, (w) => {
    gruppe = w;
    umgebung();
  });
  const ziele = (gruppe < 0 ? G.flatMap((g) => g[1]) : G[gruppe][1])
    .slice()
    .sort((a, b) => a[1] - b[1]);
  $("ziele").replaceChildren(
    ...ziele.map(([n, km]) => {
      const nah = km <= 2.5,
        balken = el("i");
      balken.style.width = Math.round((km / 2.5) * 100) + "%";
      return el(
        "li",
        {},
        el("span", {}, n),
        el("span", {}, km.toLocaleString(l) + " km"),
        ...(nah ? [balken, el("small", {}, fuelle(U.fuss, Math.round(km * 12)))] : []),
      );
    }),
  );
}

// ---- Fragen ----
function zeigeFragen() {
  const s = $("suche").value.trim().toLowerCase(),
    ohne = (h) => h.replace(/<[^>]+>/g, " ");
  const t = fragen.filter(
    (f) => f.a[l] && (!s || (f.q[l] + " " + ohne(f.a[l])).toLowerCase().includes(s)),
  );
  $("antworten").replaceChildren(
    ...t.map((f) => {
      const d = el("div");
      d.innerHTML = f.a[l]; // eigene Datei aus content/, wie auf der Gästemappe
      d.querySelectorAll("a").forEach((a) => {
        const h = a.getAttribute("href");
        if (h.startsWith("#")) a.href = "../index.html" + h;
        else if (!/^(https?:|tel:|mailto:)/.test(h)) a.href = "../" + h;
      });
      return el("details", {}, el("summary", {}, f.q[l]), d);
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
  i.src = `img/${f}.jpg`;
  i.alt = t;
  $("bild").querySelector("p").textContent = t;
  if (!$("bild").open) $("bild").showModal();
}

// ---- Sprache ----
function sprache(neu) {
  l = SPRACHEN.includes(neu) ? neu : "de";
  T = TEXTE[l];
  U = T.ui;
  try {
    localStorage.setItem("website-sprache", l);
  } catch {
    /* ohne Speicher geht es auch */
  }
  document.documentElement.lang = l;
  document.title = U.titel;
  document.querySelectorAll("[data-t]").forEach((e) => (e.textContent = U[e.dataset.t]));
  document
    .querySelectorAll("[data-aria]")
    .forEach((e) => e.setAttribute("aria-label", U[e.dataset.aria]));
  document.querySelectorAll("[data-ph]").forEach((e) => (e.placeholder = U[e.dataset.ph]));
  document.querySelectorAll("a.buchen").forEach((a) => (a.href = buchung()));
  document
    .querySelectorAll("#sprachen button")
    .forEach((b) => b.setAttribute("aria-pressed", b.dataset.l === l));
  $("willkommen").textContent = T.willkommen;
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
        el("img", { src: `img/${f}.jpg`, alt: t, loading: "lazy" }),
      ),
    ),
  );
  $("alleFragen").href = `../info/${l}/`;
  $("nachtlink").href = "../index.html#nacht";
  const nr = Math.max(0, $("k-thema").selectedIndex);
  $("k-thema").replaceChildren(...U.themen.map((t) => el("option", {}, t)));
  $("k-thema").selectedIndex = nr;
  $("werkzeuge").replaceChildren(
    ...[
      ["gm", "../index.html"],
      ["ww", "../wegweiser.html"],
      ["mag", "../magazin/"],
      ["spontan", "../spontanangebote.html"],
    ].map(([k, h]) => el("a", { href: h }, el("b", {}, U[k]), U[k + "T"])),
  );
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
}

document
  .querySelectorAll("#sprachen button")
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
    location.href = `mailto:rooms@turmhotel-frankfurt.de?subject=${encodeURIComponent(n.betreff)}&body=${encodeURIComponent(n.text)}`;
};
$("k-kopie").onclick = () => {
  const n = nachricht();
  if (n) kopiere(n.betreff + "\n\n" + n.text, "k-meldung");
};
$("o-imp").onclick = () => $("d-imp").showModal();
$("o-ds").onclick = () => $("d-ds").showModal();
document
  .querySelectorAll("dialog .zu")
  .forEach((b) => (b.onclick = () => b.closest("dialog").close()));
$("bi-v").onclick = () => zeigeBild(bildNr + 1);
$("bi-z").onclick = () => zeigeBild(bildNr - 1);

let start = new URLSearchParams(location.search).get("lang");
try {
  start = start || localStorage.getItem("website-sprache");
} catch {
  /* ohne Speicher geht es auch */
}
sprache(start || (navigator.language || "de").slice(0, 2));
setInterval(status, 60000);
fetch("../content/gaeste-info.json")
  .then((r) => r.json())
  .then((d) => {
    fragen = d.faq.filter((f) => f.id !== "fahrrad"); // Räder zurzeit nicht verfügbar

    zeigeFragen();
  })
  .catch(() => {
    $("nichts").textContent = U.nichts;
  });
