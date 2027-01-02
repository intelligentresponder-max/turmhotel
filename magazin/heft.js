// heft.js: „Anhören“ mit Mitlesen für die Online-Ausgaben des Turm Magazins.
// Jeder Beitrag ist ein <article data-teil="name"> mit <div class="text"> und <div class="hoeren">.
// Zuerst eine eigene Aufnahme (magazin/ton/manifest.json), sonst eine Stimme, die auf dem Gerät
// installiert ist. Stimmen aus dem Internet werden bewusst nicht benutzt. Fehlt beides: kein Knopf.
(() => {
  const WORTE = {
    de: {
      an: "🔊 Anhören",
      aus: "⏹ Stopp",
      geraet: "Vorgelesen von der Stimme Ihres Geräts.",
      eigen: "Eingesprochen für das Turm Magazin.",
      fehler: "Der Ton lässt sich gerade nicht abspielen.",
      kopiert: "Link kopiert.",
    },
    en: {
      an: "🔊 Listen",
      aus: "⏹ Stop",
      geraet: "Read aloud by your device’s own voice.",
      eigen: "Recorded for the Turm Magazin.",
      fehler: "The audio cannot be played right now.",
      kopiert: "Link copied.",
    },
  };
  const sprecher = window.speechSynthesis;
  const artikel = [...document.querySelectorAll("article[data-teil]")];
  const spracheVon = (a) => a.closest("[lang]").lang;
  const stimme = (code) =>
    sprecher &&
    sprecher.getVoices().find((v) => v.localService && v.lang.toLowerCase().startsWith(code));
  let aufnahmen = {};
  let lauf = 0;

  // Vorgelesen werden die Absätze in .text und danach jeder Punkt aus den Listen mit data-lesen.
  const stellen = (a) => [...a.querySelectorAll(".text > p, [data-lesen] > *")];
  const klar = (e) =>
    (e.matches("div") ? [...e.children].map((x) => x.textContent.trim()).join(". ") : e.textContent)
      .replace(/ · /g, ", ")
      .replace(/\s+/g, " ")
      .trim();

  // Für die Aufnahmeseite audio/wege/aufnahme.html: dieselben Texte zum Ablesen.
  const gruppen = {};
  artikel.forEach((a) => {
    const code = spracheVon(a);
    (gruppen[code] ||= []).push([
      a.dataset.teil,
      a.querySelector("h2").textContent,
      stellen(a).map(klar),
    ]);
  });
  window.WEGE = {
    order: Object.keys(gruppen),
    L: { de: { name: "Deutsch" }, en: { name: "English" } },
    teile: gruppen,
  };

  // Sätze einzeln markierbar machen. Punkte mit Fettdruck oder Links bleiben am Stück.
  const texte = new Map();
  artikel.forEach((a) =>
    stellen(a).forEach((p) => {
      if (p.children.length) {
        p.classList.add("satz");
        texte.set(p, klar(p));
        return;
      }
      const saetze = klar(p).match(/.+?[.!?…]+[“”"]?(?=\s+[„“"A-ZÄÖÜ]|$)|.+$/g) || [];
      p.replaceChildren(
        ...saetze.flatMap((s, i) => {
          const e = document.createElement("span");
          e.className = "satz";
          e.textContent = s.trim();
          texte.set(e, s.trim());
          return i ? [" ", e] : [e];
        }),
      );
    }),
  );
  const markiere = (e) => {
    document.querySelectorAll(".liest").forEach((x) => x.classList.remove("liest"));
    if (!e) return;
    e.classList.add("liest");
    const r = e.getBoundingClientRect();
    if (r.top < 60 || r.bottom > innerHeight - 40)
      e.scrollIntoView({
        block: "center",
        behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
      });
  };
  function stopp() {
    lauf++;
    if (sprecher) sprecher.cancel();
    markiere(null);
    artikel.forEach((a) => {
      const ton = a.querySelector("audio");
      if (ton) {
        ton.pause();
        ton.remove();
      }
      const b = a.querySelector(".hoeren button");
      if (b) {
        b.textContent = WORTE[spracheVon(a)].an;
        delete b.dataset.an;
      }
    });
  }
  function starte(a, b, datei) {
    const an = b.dataset.an;
    stopp();
    if (an) return;
    const meiner = lauf;
    const w = WORTE[spracheVon(a)];
    const saetze = [...a.querySelectorAll(".satz")];
    b.dataset.an = "1";
    b.textContent = w.aus;
    if (datei) {
      // Wo im Text wir sind, wird aus der Länge der Sätze geschätzt.
      const gesamt = saetze.reduce((n, s) => n + texte.get(s).length, 0);
      const ton = document.createElement("audio");
      ton.controls = true;
      ton.src = "../ton/" + datei;
      ton.setAttribute("aria-label", a.querySelector("h2").textContent);
      let zuletzt = null;
      ton.ontimeupdate = () => {
        if (!ton.duration || meiner !== lauf) return;
        let rest = (ton.currentTime / ton.duration) * gesamt;
        const jetzt = saetze.find((s) => (rest -= texte.get(s).length) < 0) || saetze.at(-1);
        if (jetzt !== zuletzt) markiere((zuletzt = jetzt));
      };
      ton.onended = stopp;
      const kaputt = () => {
        if (meiner !== lauf) return;
        stopp();
        a.querySelector(".hoeren p").textContent = w.fehler;
      };
      ton.onerror = kaputt;
      a.querySelector(".hoeren").append(ton);
      ton.play().catch(kaputt);
      return;
    }
    saetze.forEach((s, i) => {
      const u = new SpeechSynthesisUtterance(texte.get(s));
      u.voice = stimme(spracheVon(a));
      u.lang = u.voice.lang;
      u.rate = 0.95;
      u.onstart = () => meiner === lauf && markiere(s);
      if (i === saetze.length - 1) u.onend = () => meiner === lauf && stopp();
      u.onerror = () => meiner === lauf && stopp();
      sprecher.speak(u);
    });
  }
  function zeigeKnoepfe() {
    if (document.querySelector(".hoeren [data-an]")) return;
    artikel.forEach((a) => {
      const code = spracheVon(a);
      const feld = a.querySelector(".hoeren");
      const datei = (aufnahmen[code] || {})[a.dataset.teil];
      feld.replaceChildren();
      if (!datei && !stimme(code)) return;
      const b = document.createElement("button");
      const p = document.createElement("p");
      b.type = "button";
      b.textContent = WORTE[code].an;
      b.setAttribute("aria-describedby", a.querySelector("h2").id);
      b.onclick = () => starte(a, b, datei);
      p.className = "klein";
      p.setAttribute("role", "status");
      p.textContent = datei ? WORTE[code].eigen : WORTE[code].geraet;
      feld.append(b, p);
    });
  }
  fetch("../ton/manifest.json")
    .then((r) => (r.ok ? r.json() : {}))
    .catch(() => ({}))
    .then((m) => {
      aufnahmen = m;
      zeigeKnoepfe();
    });
  if (sprecher && sprecher.addEventListener)
    sprecher.addEventListener("voiceschanged", zeigeKnoepfe);
  addEventListener("pagehide", stopp);

  // Sprachwahl, falls die Ausgabe mehrere Sprachen hat
  const wahl = [...document.querySelectorAll("[data-sprache]")];
  function zeigeSprache(code) {
    stopp();
    document.documentElement.lang = code;
    document.querySelectorAll("[data-ausgabe]").forEach((e) => {
      e.hidden = e.lang !== code;
      if (!e.hidden) document.title = e.dataset.titel;
    });
    wahl.forEach((b) => b.setAttribute("aria-pressed", b.dataset.sprache === code));
  }
  wahl.forEach((b) => (b.onclick = () => zeigeSprache(b.dataset.sprache)));
  if (wahl.length) {
    const wunsch =
      new URLSearchParams(location.search).get("lang") || navigator.language.slice(0, 2);
    zeigeSprache(gruppen[wunsch] ? wunsch : wunsch === "de" ? "de" : "en");
  }

  document.querySelectorAll(".teilen button").forEach((b) => {
    b.onclick = async () => {
      const code = b.closest("[lang]").lang;
      const url = location.href.split(/[?#]/)[0] + (wahl.length ? "?lang=" + code : "");
      try {
        if (navigator.share) return await navigator.share({ title: document.title, url });
        await navigator.clipboard.writeText(url);
        b.nextElementSibling.textContent = WORTE[code].kopiert;
      } catch (e) {
        if (e.name !== "AbortError") b.nextElementSibling.textContent = url;
      }
    };
  });
  // Beim Drucken alles aufklappen
  addEventListener("beforeprint", () =>
    document.querySelectorAll("details").forEach((d) => (d.open = true)),
  );
})();
