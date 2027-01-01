// zimmer.js: Gästeseite „Mein Zimmer“. Der QR-Code im Zimmer öffnet zimmer.html?z=204.
// Der Gast wählt Reinigungszeit und kleine Wünsche oder meldet seine Abreise.
// Gespeichert werden nur Zimmer, Auswahl und Uhrzeit, nie ein Name und kein freier Text:
//   /gastWunsch/<Tag>/<Zimmer> = { at, zeit, wunsch: { papier: true }, abreise }
//   /gastCheckout/<Zimmer>     = { at }
(function () {
  const DB = "https://turmhotel-hsk-default-rtdb.europe-west1.firebasedatabase.app";
  const FIREBASE_API_KEY = "AIzaSyBnk18bvLn8r9It0uMhCah9l23b1Hzr8vM"; // öffentlicher Web-Schlüssel, kein Geheimnis
  const ANMELDEN = "https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=";
  const TEXTE = {
    de: {
      titel: "Zimmer",
      scan: "Bitte scannen Sie den QR-Code in Ihrem Zimmer.",
      heute: "Heute",
      morgen: "Morgen",
      tag: "Für welchen Tag?",
      wann: "Wann dürfen wir reinigen?",
      egal: "Jederzeit",
      uhr: (z) => z.von + " bis " + z.bis + " Uhr",
      nein: "Bitte nicht reinigen",
      wunsch: "Kleiner Wunsch? (freiwillig)",
      senden: "Absenden",
      abreise: "Abreise melden",
      frueher: "Ich reise an diesem Tag ab um",
      waehlen: "Uhrzeit wählen",
      uhrzeit: (u) => u + " Uhr",
      zeitSenden: "Abreisezeit senden",
      weg: "Ich bin jetzt abgereist",
      wegFrage: "Haben Sie das Zimmer endgültig verlassen?",
      rechnung: "Rechnung und Umbuchung klären Sie bitte an der Rezeption.",
      danke: "Vielen Dank!",
      notiert: "Wir haben notiert:",
      rezeption: "Die Rezeption bestätigt Ihre Abreise. Offene Fragen klären Sie bitte dort.",
      tschuess: "Die Rezeption weiß Bescheid. Gute Reise!",
      aendern: "Ändern",
      bemuehen: "Wir richten uns nach Ihrer Zeit, so gut es geht.",
      fehler: "Das hat nicht geklappt. Bitte geben Sie kurz der Rezeption Bescheid.",
      daten:
        "Gespeichert werden nur Zimmernummer, Auswahl und Uhrzeit, kein Name. Die Datenbank liegt bei Google in Belgien. Google verarbeitet dabei Ihre IP-Adresse.",
    },
    en: {
      titel: "Room",
      scan: "Please scan the QR code in your room.",
      heute: "Today",
      morgen: "Tomorrow",
      tag: "Which day?",
      wann: "When may we clean your room?",
      egal: "Any time",
      uhr: (z) => z.von + ":00 to " + z.bis + ":00",
      nein: "No cleaning, please",
      wunsch: "A small request? (optional)",
      senden: "Send",
      abreise: "Checking out",
      frueher: "On this day I am leaving at",
      waehlen: "Choose a time",
      uhrzeit: (u) => u,
      zeitSenden: "Send departure time",
      weg: "I have left the room",
      wegFrage: "Have you left the room for good?",
      rechnung: "Please see reception about your bill or changes to your booking.",
      danke: "Thank you!",
      notiert: "We have noted:",
      rezeption:
        "Reception will confirm your departure. Please speak to them if you have any questions.",
      tschuess: "Reception has been informed. Have a safe trip!",
      aendern: "Change",
      bemuehen: "We will do our best to come at the time you chose.",
      fehler: "That did not work. Please let reception know.",
      daten:
        "We only store the room number, your choices and the time, no name. The database is run by Google in Belgium; Google processes your IP address.",
    },
  };

  // Gästezimmer: 11, 12, 14, 15, 21–25 … 51–55 und 102–110, 201–210 … 501–510
  const zimmer = new URLSearchParams(location.search).get("z") || "";
  const gueltig =
    /^([1-5](0[1-9]|10)|[1-5][1-5])$/.test(zimmer) && zimmer !== "101" && zimmer !== "13";
  const inhalt = document.getElementById("inhalt");

  // Es zählt die Uhr in Frankfurt, auch wenn das Handy noch auf Heimatzeit steht.
  function frankfurt(d) {
    const t = {};
    new Intl.DateTimeFormat("en-GB", {
      timeZone: "Europe/Berlin",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    })
      .formatToParts(d)
      .forEach((p) => (t[p.type] = p.value));
    return {
      tag: t.year + "-" + t.month + "-" + t.day,
      uhrzeit: t.hour + ":" + t.minute,
      stunde: Number(t.hour),
    };
  }
  function datum(morgen) {
    const tag = frankfurt(new Date()).tag;
    if (!morgen) return tag;
    const d = new Date(tag + "T12:00:00Z");
    d.setUTCDate(d.getUTCDate() + 1);
    return d.toISOString().slice(0, 10);
  }

  let sprache = /^de/i.test(navigator.language) ? "de" : "en";
  const wahl = { morgen: false, zeit: "", wunsch: {}, abreise: "" };
  wahl.morgen = !offeneZeiten(false).length;
  let ansicht = formular;

  function offeneZeiten(morgen) {
    const jetzt = frankfurt(new Date()).stunde;
    return ZIMMERSERVICE.zeiten.filter((z) => morgen || z.bis > jetzt);
  }

  // ── Kleine Helfer, damit alles als Text und nie als HTML eingefügt wird ──
  function el(art, eigenschaften, ...kinder) {
    const e = Object.assign(document.createElement(art), eigenschaften);
    e.append(...kinder);
    return e;
  }
  function druck(text, gedrueckt, aktion) {
    const b = el("button", { type: "button", onclick: aktion }, text);
    b.setAttribute("aria-pressed", gedrueckt);
    return b;
  }
  function auswahl(typ, name, text, an, aktion) {
    return el(
      "label",
      { className: "wahl" },
      el("input", { type: typ, name: name, checked: an, onchange: aktion }),
      text,
    );
  }
  function zeichnen() {
    const t = TEXTE[sprache];
    document.documentElement.lang = sprache;
    document
      .querySelectorAll("[data-sprache]")
      .forEach((b) => b.setAttribute("aria-pressed", b.dataset.sprache === sprache));
    inhalt.replaceChildren(
      ...(gueltig ? [el("h1", {}, t.titel + " " + zimmer), ...ansicht(t)] : [el("p", {}, t.scan)]),
    );
  }
  function wechseln(neu) {
    ansicht = neu;
    zeichnen();
    inhalt.focus();
    scrollTo(0, 0);
  }

  // ── Ansichten ──
  function formular(t) {
    const tagWaehlen = (morgen) => () => {
      wahl.morgen = morgen;
      wahl.abreise = "";
      if (!offeneZeiten(morgen).some((z) => z.id === wahl.zeit) && wahl.zeit !== "nein")
        wahl.zeit = "";
      zeichnen();
      inhalt.querySelector('.tage [aria-pressed="true"]').focus();
    };
    const tage = el(
      "div",
      { className: "tage" },
      druck(t.heute, !wahl.morgen, tagWaehlen(false)),
      druck(t.morgen, wahl.morgen, tagWaehlen(true)),
    );
    tage.setAttribute("role", "group");
    tage.setAttribute("aria-label", t.tag);

    const zeit = (id, text) =>
      auswahl("radio", "zeit", text, wahl.zeit === id, () => (wahl.zeit = id));
    const wann = el(
      "fieldset",
      {},
      el("legend", {}, t.wann),
      zeit("", t.egal),
      ...offeneZeiten(wahl.morgen).map((z) => zeit(z.id, t.uhr(z))),
      zeit("nein", t.nein),
    );
    const wunsch = el(
      "fieldset",
      {},
      el("legend", {}, t.wunsch),
      ...ZIMMERSERVICE.wuensche.map((w) =>
        auswahl("checkbox", w.id, w[sprache], !!wahl.wunsch[w.id], (e) => {
          if (e.target.checked) wahl.wunsch[w.id] = true;
          else delete wahl.wunsch[w.id];
        }),
      ),
    );
    const senden = el("button", { type: "button", className: "senden" }, t.senden);
    senden.onclick = () => absenden(senden, { zeit: wahl.zeit, wunsch: wahl.wunsch }, dankeWunsch);

    const jetzt = frankfurt(new Date()).uhrzeit;
    const zeiten = ZIMMERSERVICE.abreisen.filter((u) => wahl.morgen || u > jetzt);
    const abreise = el("details", {}, el("summary", {}, t.abreise));
    if (zeiten.length) {
      const liste = el(
        "select",
        { id: "abreise" },
        el("option", { value: "" }, t.waehlen),
        ...zeiten.map((u) => el("option", { value: u }, t.uhrzeit(u))),
      );
      const knopf = el("button", { type: "button" }, t.zeitSenden);
      knopf.onclick = () => {
        if (!liste.value) return liste.focus();
        wahl.abreise = liste.value;
        absenden(knopf, { abreise: liste.value }, dankeAbreise);
      };
      abreise.append(
        el(
          "label",
          { htmlFor: "abreise" },
          t.frueher + " (" + (wahl.morgen ? t.morgen : t.heute) + ")",
        ),
        liste,
        knopf,
      );
    }
    const weg = el("button", { type: "button", id: "weg" }, t.weg);
    weg.onclick = () => confirm(t.wegFrage) && absenden(weg, null, dankeWeg);
    abreise.append(weg, el("p", {}, t.rechnung));
    return [tage, wann, wunsch, senden, abreise, el("p", { className: "klein" }, t.daten)];
  }
  function danke(t, ...kinder) {
    return [el("h2", {}, t.danke), ...kinder];
  }
  function dankeWunsch(t) {
    const z = ZIMMERSERVICE.zeiten.find((x) => x.id === wahl.zeit);
    const punkte = [
      (wahl.morgen ? t.morgen : t.heute) +
        ": " +
        (wahl.zeit === "nein" ? t.nein : z ? t.uhr(z) : t.egal),
    ];
    ZIMMERSERVICE.wuensche.filter((w) => wahl.wunsch[w.id]).forEach((w) => punkte.push(w[sprache]));
    return danke(
      t,
      el("p", {}, t.notiert),
      el("ul", {}, ...punkte.map((p) => el("li", {}, p))),
      el("p", {}, t.bemuehen),
      el(
        "button",
        { type: "button", className: "senden", onclick: () => wechseln(formular) },
        t.aendern,
      ),
    );
  }
  function dankeAbreise(t) {
    return danke(
      t,
      el(
        "p",
        {},
        t.abreise + ": " + (wahl.morgen ? t.morgen : t.heute) + ", " + t.uhrzeit(wahl.abreise),
      ),
      el("p", {}, t.rezeption),
      el(
        "button",
        { type: "button", className: "senden", onclick: () => wechseln(formular) },
        t.aendern,
      ),
    );
  }
  function dankeWeg(t) {
    return danke(t, el("p", {}, t.tschuess));
  }

  // ── Senden ──
  let token = null;
  async function anfrage(url, methode, daten) {
    const r = await fetch(url, {
      method: methode,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(daten),
      signal: AbortSignal.timeout ? AbortSignal.timeout(12000) : undefined, // ältere Handys kennen es nicht
    });
    if (!r.ok) throw new Error("HTTP " + r.status);
    return r.json();
  }
  // felder: Auswahl für /gastWunsch, null = „Ich bin jetzt abgereist“
  async function absenden(knopf, felder, danach) {
    knopf.disabled = true;
    inhalt.querySelectorAll(".fehler").forEach((f) => f.remove());
    try {
      token =
        token ||
        (await anfrage(ANMELDEN + FIREBASE_API_KEY, "POST", { returnSecureToken: true })).idToken;
      if (!token) throw new Error("keine Anmeldung");
      const pfad = felder
        ? "/gastWunsch/" + datum(wahl.morgen) + "/" + zimmer
        : "/gastCheckout/" + zimmer;
      await anfrage(
        DB + pfad + ".json?auth=" + encodeURIComponent(token),
        felder ? "PATCH" : "PUT",
        { ...felder, at: new Date().toISOString() },
      );
      wechseln(danach);
    } catch (e) {
      console.warn("Nicht gesendet", e);
      token = null;
      knopf.disabled = false;
      const f = el("p", { className: "fehler" }, TEXTE[sprache].fehler);
      f.setAttribute("role", "alert");
      knopf.after(f);
    }
  }

  document.querySelectorAll("[data-sprache]").forEach((b) => {
    b.onclick = () => {
      sprache = b.dataset.sprache;
      zeichnen();
    };
  });
  zeichnen();
})();
