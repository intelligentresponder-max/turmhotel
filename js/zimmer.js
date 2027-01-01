// zimmer.js: Gästeseite „Mein Zimmer“. Der QR-Code im Zimmer öffnet zimmer.html?z=204.
// Der Gast wählt Reinigungszeit und kleine Wünsche oder meldet seine Abreise.
// Gespeichert werden nur Zimmer, Auswahl und Uhrzeit, nie ein Name und kein freier Text:
//   /gastWunsch/<Tag>/<Zimmer> = { at, zeit, wunsch: { papier: true }, abreise }
//   /gastDauer/<Zimmer>        = { duftfrei: true }   gilt bis zur Abreise
//   /gastDefekt/<Tag>/<Zimmer> = { tv: { at } }       geht als Ticket ans Facility-Board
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
      wunsch: "Haben Sie Wünsche? (freiwillig)",
      defekt: "Etwas ist defekt oder Sie haben eine Frage?",
      defektWer:
        "Defekte behebt unser Hausmeister (Facility Management). Das Reinigungsteam kann das nicht immer erledigen. Ihre Meldung wird umgehend an ihn weitergeleitet.",
      dringend: "Wasserschaden, Stromausfall oder Gefahr? Bitte sofort die Rezeption anrufen.",
      defektSenden: "An den Hausmeister melden",
      defektWaehlen: "Bitte wählen Sie mindestens einen Punkt aus.",
      defektDanke: "Ihre Meldung wird an unseren Hausmeister weitergeleitet:",
      defektWeiter:
        "Je nach Aufwand und Tageszeit kann es etwas dauern. Fragen beantwortet die Rezeption.",
      zurueck: "Zurück zur Auswahl",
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
      wunsch: "Any requests? (optional)",
      defekt: "Something broken, or a question?",
      defektWer:
        "Repairs are handled by our caretaker (facility management). The cleaning team cannot always fix them. Your report is passed on to the caretaker promptly.",
      dringend: "Water damage, power failure or danger? Please call reception immediately.",
      defektSenden: "Report to the caretaker",
      defektWaehlen: "Please choose at least one item.",
      defektDanke: "Your report is being passed on to our caretaker:",
      defektWeiter:
        "Depending on the repair and the time of day, this may take a while. Reception is happy to help with questions.",
      zurueck: "Back to the form",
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

  const zimmer = new URLSearchParams(location.search).get("z") || "";
  const gueltig = istGastzimmer(zimmer);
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
  const wahl = { morgen: false, zeit: "", wunsch: {}, dauer: {}, abreise: "", defekt: {} };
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
          wahl.wunsch[w.id] = e.target.checked;
          if (w.dauer) wahl.dauer[w.id] = e.target.checked; // nur senden, was hier angetippt wurde
        }),
      ),
    );
    const senden = el("button", { type: "button", className: "senden" }, t.senden);
    senden.onclick = () => {
      const heute = {};
      ZIMMERSERVICE.wuensche.forEach((w) => {
        if (wahl.wunsch[w.id] && !w.dauer) heute[w.id] = true;
      });
      const auftraege = [
        [
          tagesPfad("/gastWunsch/", wahl.morgen),
          { zeit: wahl.zeit, wunsch: heute, at: jetztIso() },
        ],
      ];
      if (Object.keys(wahl.dauer).length) auftraege.unshift(["/gastDauer/" + zimmer, wahl.dauer]);
      absenden(senden, auftraege, dankeWunsch);
    };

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
        absenden(
          knopf,
          [[tagesPfad("/gastWunsch/", wahl.morgen), { abreise: liste.value, at: jetztIso() }]],
          dankeAbreise,
        );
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
    weg.onclick = () =>
      confirm(t.wegFrage) &&
      absenden(weg, [["/gastCheckout/" + zimmer, { at: jetztIso() }]], dankeWeg);
    abreise.append(weg, el("p", {}, t.rechnung));
    return [
      tage,
      wann,
      wunsch,
      senden,
      defektTeil(t),
      abreise,
      el("p", { className: "klein" }, t.daten),
    ];
  }
  function defektTeil(t) {
    const knopf = el("button", { type: "button", id: "defekt" }, t.defektSenden);
    knopf.onclick = () => {
      const gewaehlt = ZIMMERSERVICE.defekte.filter((d) => wahl.defekt[d.id]);
      if (!gewaehlt.length) return fehlerZeigen(knopf, t.defektWaehlen);
      const daten = {};
      gewaehlt.forEach((d) => (daten[d.id] = { at: jetztIso() }));
      absenden(knopf, [[tagesPfad("/gastDefekt/", false), daten]], dankeDefekt);
    };
    return el(
      "details",
      {},
      el("summary", {}, t.defekt),
      el("p", {}, t.defektWer),
      el("p", { className: "dringend" }, t.dringend),
      ...ZIMMERSERVICE.defekte.flatMap((d) => {
        const hinweis = el("p", { className: "hinweis" });
        hinweis.setAttribute("role", "status"); // wird beim Erscheinen vorgelesen
        const zeigen = () => {
          hinweis.textContent = d.hinweis && wahl.defekt[d.id] ? d.hinweis[sprache] : "";
        };
        zeigen();
        const punkt = auswahl(
          "checkbox",
          "defekt-" + d.id,
          d[sprache],
          !!wahl.defekt[d.id],
          (e) => {
            wahl.defekt[d.id] = e.target.checked;
            inhalt.querySelectorAll(".fehler").forEach((f) => f.remove());
            zeigen();
          },
        );
        return d.hinweis ? [punkt, hinweis] : [punkt];
      }),
      knopf,
    );
  }
  function dankeDefekt(t) {
    const gemeldet = ZIMMERSERVICE.defekte.filter((d) => wahl.defekt[d.id]);
    const zurueck = () => {
      wahl.defekt = {};
      wechseln(formular);
    };
    return danke(
      t,
      el("p", {}, t.defektDanke),
      el("ul", {}, ...gemeldet.map((d) => el("li", {}, d[sprache]))),
      el("p", {}, t.defektWeiter),
      el("p", { className: "dringend" }, t.dringend),
      el("button", { type: "button", className: "senden", onclick: zurueck }, t.zurueck),
    );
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
  function jetztIso() {
    return new Date().toISOString();
  }
  function tagesPfad(ordner, morgen) {
    return ordner + datum(morgen) + "/" + zimmer;
  }
  function fehlerZeigen(knopf, text) {
    inhalt.querySelectorAll(".fehler").forEach((f) => f.remove());
    const f = el("p", { className: "fehler" }, text);
    f.setAttribute("role", "alert");
    knopf.after(f);
  }
  // auftraege: Liste aus [Pfad, Daten]. Vorhandenes wird ergänzt, nicht ersetzt.
  async function absenden(knopf, auftraege, danach) {
    knopf.disabled = true;
    try {
      token =
        token ||
        (await anfrage(ANMELDEN + FIREBASE_API_KEY, "POST", { returnSecureToken: true })).idToken;
      if (!token) throw new Error("keine Anmeldung");
      for (const [pfad, daten] of auftraege)
        await anfrage(DB + pfad + ".json?auth=" + encodeURIComponent(token), "PATCH", daten);
      wechseln(danach);
    } catch (e) {
      console.warn("Nicht gesendet", e);
      token = null;
      knopf.disabled = false;
      fehlerZeigen(knopf, TEXTE[sprache].fehler);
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
