// Gästebereich, offen für alle: Radio, Bilder-Memory, Frankfurt-Quiz, Weltzeituhr. Nichts wird gespeichert oder gesendet.
// Radio: Streams der Schweizer SRG (Liste auf broadcast.ch). Verbindung erst nach dem Antippen, Text dazu: radioInfo.
// Ob der Einbau erlaubt ist, muss das Hotel vor dem Livegang bei der SRG klären.
const SENDER = [
  ["Radio Swiss Jazz", "jazz", "rsj"],
  ["Radio Swiss Classic", "klassik", "rsc_de"],
  ["Radio Swiss Pop", "pop", "rsp"],
  ["SRF 4 News", "news", "srf4news"],
  ["RTS La Première", "fr", "la-1ere"],
  ["RSI Rete Uno", "it", "reteuno"],
];
const PAARE = ["fassade", "eingang", "lounge", "bar", "buffet", "kronleuchter"];
const LOESUNG = [1, 0, 1, 2, 1]; // richtige Antwort je Frage in texte/*.js → gast.fragen
const ORTE = [
  ["Frankfurt", "Europe/Berlin"],
  ["London", "Europe/London"],
  ["New York", "America/New_York"],
  ["Los Angeles", "America/Los_Angeles"],
  ["São Paulo", "America/Sao_Paulo"],
  ["Istanbul", "Europe/Istanbul"],
  ["Dubai", "Asia/Dubai"],
  ["Delhi", "Asia/Kolkata"],
  ["Beijing", "Asia/Shanghai"],
  ["Tokyo", "Asia/Tokyo"],
  ["Sydney", "Australia/Sydney"],
];
const mischen = (a) =>
  a
    .map((x) => [Math.random(), x])
    .sort((x, y) => x[0] - y[0])
    .map((x) => x[1]);

export function start(turm) {
  const { el, $, fuelle } = turm;
  const ton = new Audio();
  ton.preload = "none";
  let G,
    l,
    an = -1,
    kaputt = false;

  // ---- Radio ----
  const sender = el("div", { className: "sender" }),
    stand = el("p", { id: "radio-stand", role: "status" });
  function radio() {
    sender.replaceChildren(
      ...SENDER.map(([name, art], i) => {
        const was = G[art] || new Intl.DisplayNames([l], { type: "language" }).of(art);
        const k = el(
          "button",
          { type: "button", className: "wahl", ariaPressed: String(i === an) },
          el("strong", {}, name),
          el("small", {}, was),
        );
        k.onclick = () => (i === an ? halt() : spiele(i));
        return k;
      }),
    );
    stand.textContent = kaputt ? G.weg : an < 0 ? "" : fuelle(G.laeuft, SENDER[an][0]);
    stopp.hidden = an < 0;
    stopp.textContent = G.stopp;
  }
  const stopp = el("button", {
    type: "button",
    className: "knopf",
    hidden: true,
    onclick: () => halt(),
  });
  function halt(fehler = false) {
    an = -1;
    kaputt = fehler;
    ton.pause();
    ton.removeAttribute("src");
    radio();
  }
  function spiele(i) {
    an = i;
    kaputt = false;
    ton.src = `https://stream.srg-ssr.ch/srgssr/${SENDER[i][2]}/mp3/128`;
    ton.play().catch(() => an === i && halt(true));
    radio();
  }
  ton.onerror = () => an >= 0 && halt(true);

  // ---- Memory ----
  const tisch = el("div", { className: "memory" }),
    ergebnis = el("p", { role: "status" });
  let karten, offen, versuche, sperre;
  function neuesSpiel() {
    karten = mischen([...PAARE, ...PAARE]).map((n) => ({ n, fest: false }));
    offen = [];
    versuche = 0;
    sperre = false;
    ergebnis.textContent = "";
    tisch.replaceChildren(
      ...karten.map((k, i) => (k.e = el("button", { type: "button", onclick: () => dreh(i) }))),
    );
    karten.forEach(zeigeKarte);
  }
  function zeigeKarte(k, i) {
    const auf = k.fest || offen.includes(i),
      name = turm.bilder().find(([n]) => n === k.n)[1];
    k.e.setAttribute("aria-label", auf ? name : fuelle(G.verdeckt, i + 1));
    k.e.classList.toggle("fest", k.fest);
    k.e.replaceChildren(
      el(
        "img",
        auf
          ? { src: globalThis.VORSCHAU?.[k.n] || `img/${k.n}-480.avif`, alt: "" }
          : {
              src: globalThis.VORSCHAU?.krone || "../img/logo/krone.svg",
              alt: "",
              className: "zu-karte",
            },
      ),
    );
  }
  function dreh(i) {
    if (sperre || karten[i].fest || offen.includes(i)) return;
    offen.push(i);
    zeigeKarte(karten[i], i);
    if (offen.length < 2) return;
    versuche++;
    const [a, b] = offen;
    const fertig = () => {
      offen = [];
      sperre = false;
      zeigeKarte(karten[a], a);
      zeigeKarte(karten[b], b);
    };
    if (karten[a].n !== karten[b].n) {
      sperre = true;
      setTimeout(fertig, 1100);
      return;
    }
    karten[a].fest = karten[b].fest = true;
    fertig();
    if (karten.every((k) => k.fest)) ergebnis.textContent = fuelle(G.geschafft, versuche);
  }

  // ---- Quiz ----
  const quiz = el("div");
  let nr = 0,
    punkte = 0;
  function frage() {
    if (nr === LOESUNG.length)
      return quiz.replaceChildren(
        el("p", { role: "status" }, el("strong", {}, fuelle(G.punkte, punkte))),
        el(
          "button",
          {
            type: "button",
            className: "knopf",
            onclick: () => {
              nr = punkte = 0;
              frage();
            },
          },
          G.neu,
        ),
      );
    const [text, ...antworten] = G.fragen[nr],
      richtig = LOESUNG[nr],
      urteil = el("p", { role: "status" });
    const weiter = el(
      "button",
      {
        type: "button",
        className: "knopf",
        hidden: true,
        onclick: () => {
          nr++;
          frage();
        },
      },
      G.weiter,
    );
    const knoepfe = antworten.map((a, i) =>
      el(
        "button",
        {
          type: "button",
          className: "wahl",
          onclick: () => {
            knoepfe.forEach((k, j) => {
              k.disabled = true;
              if (j === richtig) k.classList.add("richtig");
            });
            if (i === richtig) punkte++;
            urteil.textContent = i === richtig ? G.richtig : fuelle(G.falsch, antworten[richtig]);
            weiter.hidden = false;
            weiter.focus();
          },
        },
        a,
      ),
    );
    quiz.replaceChildren(
      el("p", {}, el("strong", {}, `${nr + 1}/5 · ${text}`)),
      el("div", { className: "sender" }, ...knoepfe),
      urteil,
      weiter,
    );
  }

  // ---- Weltzeituhr ----
  const uhr = el("div");
  const zeit = () =>
    uhr.replaceChildren(
      ...ORTE.map(([ort, zone]) =>
        el(
          "div",
          { className: "zeit" },
          el("span", { lang: "en" }, ort),
          el(
            "strong",
            {},
            new Date().toLocaleString(l, {
              timeZone: zone,
              weekday: "short",
              hour: "2-digit",
              minute: "2-digit",
            }),
          ),
        ),
      ),
    );
  setInterval(() => G && zeit(), 30000);

  turm.bei("sprache", (neu) => {
    l = neu;
    G = turm.gastbereich();
    const papier = (titel, ...k) => el("div", { className: "papier" }, el("h3", {}, titel), ...k);
    $("gast").replaceChildren(
      el("p", { className: "hell" }, G.info),
      el(
        "div",
        { className: "raster eins-eins" },
        papier(
          G.radio,
          el("p", {}, G.radioInfo),
          sender,
          stand,
          stopp,
          el("p", { className: "klein" }, G.leise),
        ),
        papier(
          G.memory,
          el("p", {}, G.memoryInfo),
          tisch,
          ergebnis,
          el("button", { type: "button", className: "knopf", onclick: neuesSpiel }, G.neu),
        ),
        papier(G.quiz, quiz),
        papier(
          G.uhr,
          uhr,
          el(
            "p",
            { className: "knoepfe" },
            el("a", { className: "knopf", href: "#magazin" }, turm.texte().magazin),
          ),
        ),
      ),
    );
    radio();
    if (karten) karten.forEach(zeigeKarte);
    else neuesSpiel();
    nr = punkte = 0;
    frage();
    zeit();
  });
}
