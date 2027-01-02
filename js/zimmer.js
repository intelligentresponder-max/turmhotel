// zimmer.js: Gästeseite „Mein Zimmer“. Der QR-Code im Zimmer öffnet zimmer.html?z=204.
// Der Gast wählt Reinigungszeit und kleine Wünsche oder meldet seine Abreise.
// Alle Texte stehen in zimmer-texte.js (37 Sprachen).
// Gespeichert werden Zimmer, Auswahl, Uhrzeit, Sprache und die freiwillige Nachricht, nie ein Name:
//   /gastWunsch/<Tag>/<Zimmer> = { at, zeit, wunsch: { verbrauch: true }, abreise, text, sprache }
//   /gastDauer/<Zimmer>        = { duftfrei: true, at }   gilt bis zur Abreise
//   /gastDefekt/<Tag>/<Zimmer> = { tv: { at, text, sprache } } geht als Ticket ans Facility-Board
//   /gastFeedback/<Tag>/<Zimmer>/<Kennung> = { at, note, text, sprache } Rückmeldung an die Rezeption
//   /gastCheckout/<Zimmer>     = { at }
(function () {
  const DB = "https://turmhotel-hsk-default-rtdb.europe-west1.firebasedatabase.app";
  const FIREBASE_API_KEY = "AIzaSyBnk18bvLn8r9It0uMhCah9l23b1Hzr8vM"; // öffentlicher Web-Schlüssel, kein Geheimnis
  const ANMELDEN = "https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=";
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

  // Sprache: erst ?lang=xx, dann die des Handys, sonst Englisch (wie im Wegweiser)
  function findeSprache() {
    const gleich = { nb: "no", nn: "no", iw: "he" };
    const codes = Object.keys(GAST_SPRACHEN);
    for (const w of [
      new URLSearchParams(location.search).get("lang"),
      ...(navigator.languages || [navigator.language]),
    ]) {
      if (!w) continue;
      const voll = codes.find((c) => c.toLowerCase() === w.toLowerCase());
      const kurz = w.toLowerCase().split("-")[0];
      if (voll || codes.includes(gleich[kurz] || kurz)) return voll || gleich[kurz] || kurz;
    }
    return "en";
  }
  let sprache = findeSprache();
  function uhr(z) {
    if (sprache === "de") return z.von + " bis " + z.bis + " Uhr";
    return "\u2066" + z.von + ":00 – " + z.bis + ":00\u2069"; // bleibt auch bei Arabisch in dieser Reihenfolge
  }
  // null = nicht angetippt. Nur Angetipptes wird gesendet, damit ein zweiter Scan nichts löscht.
  // Den alten Stand zeigt die Seite nicht, denn den Link kann jeder öffnen.
  const wahl = {
    morgen: false,
    zeit: null,
    wunsch: {},
    dauer: {},
    abreise: "",
    defekt: {},
    text: null,
    defektText: "",
    note: "",
    fbText: "",
  };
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
  // Nachricht in der Sprache des Gastes. feld: "text" (Housekeeping), "defektText" (Hausmeister) oder "fbText" (Rezeption)
  function nachrichtFeld(t, feld) {
    const ein = el("textarea", { id: feld, rows: 2, maxLength: NACHRICHT_MAX, dir: "auto" });
    ein.value = wahl[feld] || "";
    ein.oninput = () => (wahl[feld] = ein.value);
    ein.setAttribute("aria-describedby", feld + "-info");
    return el(
      "div",
      { className: "nachricht" },
      el("label", { htmlFor: feld }, t.nachricht),
      ein,
      el("p", { className: "klein", id: feld + "-info" }, t.nachrichtInfo),
    );
  }
  function zeichnen() {
    const t = GAST_TEXTE[sprache];
    document.documentElement.lang = sprache;
    document.documentElement.dir = GAST_RTL.includes(sprache) ? "rtl" : "ltr";
    document.getElementById("sprache").value = sprache;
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
      if (wahl.zeit && wahl.zeit !== "nein" && !offeneZeiten(morgen).some((z) => z.id === wahl.zeit))
        wahl.zeit = null;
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
      ...offeneZeiten(wahl.morgen).map((z) => zeit(z.id, uhr(z))),
      zeit("nein", t.nein),
    );
    const wunsch = el(
      "fieldset",
      {},
      el("legend", {}, t.wunsch),
      ...ZIMMERSERVICE.wuensche.map((w) =>
        auswahl("checkbox", w.id, t["w_" + w.id], !!wahl.wunsch[w.id], (e) => {
          wahl.wunsch[w.id] = e.target.checked;
          if (w.dauer) wahl.dauer[w.id] = e.target.checked; // nur senden, was hier angetippt wurde
        }),
      ),
      nachrichtFeld(t, "text"),
    );
    const senden = el("button", { type: "button", className: "senden" }, t.senden);
    senden.onclick = () => {
      const daten = { at: jetztIso(), sprache: sprache };
      if (wahl.zeit !== null) daten.zeit = wahl.zeit;
      if (wahl.text !== null) daten.text = gastNachricht(wahl.text) || null; // null entfernt sie
      ZIMMERSERVICE.wuensche.forEach((w) => {
        if (w.id in wahl.wunsch && !w.dauer) daten["wunsch/" + w.id] = wahl.wunsch[w.id] || null;
      });
      const dauer = Object.keys(wahl.dauer).length > 0;
      if (Object.keys(daten).length === 2 && !dauer) return fehlerZeigen(senden, t.defektWaehlen);
      const auftraege = [[tagesPfad("/gastWunsch/", wahl.morgen), daten]];
      if (dauer) auftraege.unshift(["/gastDauer/" + zimmer, { ...wahl.dauer, at: jetztIso() }]);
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
        ...zeiten.map((u) => el("option", { value: u }, u)),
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
      feedbackTeil(t),
      abreise,
      el(
        "p",
        { className: "klein" },
        t.daten + " ",
        el("a", { href: "index.html#datenschutz" }, t.recht),
      ),
    ];
  }
  function gemeldet() {
    return ZIMMERSERVICE.defekte.filter((d) => wahl.defekt[d.id]);
  }
  function defektTeil(t) {
    const knopf = el("button", { type: "button", id: "defekt" }, t.defektSenden);
    knopf.onclick = () => {
      const text = gastNachricht(wahl.defektText);
      // Nur geschrieben, nichts angekreuzt: zählt als „Etwas anderes“
      if (text && !gemeldet().length) wahl.defekt.anderes = true;
      const gewaehlt = gemeldet();
      if (!gewaehlt.length) return fehlerZeigen(knopf, t.defektWaehlen);
      const daten = {};
      gewaehlt.forEach((d) => (daten[d.id] = { at: jetztIso() }));
      if (text) Object.assign(daten[gewaehlt[0].id], { text: text, sprache: sprache });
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
          hinweis.textContent = wahl.defekt[d.id] ? t["h_" + d.id] : "";
        };
        zeigen();
        const punkt = auswahl(
          "checkbox",
          "defekt-" + d.id,
          t["d_" + d.id],
          !!wahl.defekt[d.id],
          (e) => {
            wahl.defekt[d.id] = e.target.checked;
            inhalt.querySelectorAll(".fehler").forEach((f) => f.remove());
            zeigen();
          },
        );
        return t["h_" + d.id] ? [punkt, hinweis] : [punkt];
      }),
      nachrichtFeld(t, "defektText"),
      knopf,
    );
  }
  function dankeDefekt(t) {
    const zurueck = () => {
      wahl.defekt = {};
      wahl.defektText = "";
      wechseln(formular);
    };
    return danke(
      t,
      el("p", {}, t.defektDanke),
      el("ul", {}, ...gemeldet().map((d) => el("li", {}, t["d_" + d.id]))),
      ...eigeneNachricht(wahl.defektText),
      el("p", {}, t.defektWeiter),
      el("p", { className: "dringend" }, t.dringend),
      el("button", { type: "button", className: "senden", onclick: zurueck }, t.zurueck),
    );
  }
  // Rückmeldung während des Aufenthalts. Jede bekommt eine eigene Kennung, damit eine zweite
  // die erste nicht ersetzt, bevor die Rezeption sie gesehen hat.
  function feedbackTeil(t) {
    const knopf = el("button", { type: "button", id: "feedback" }, t.fbSenden);
    knopf.onclick = () => {
      const daten = { at: jetztIso(), sprache: sprache };
      const text = gastNachricht(wahl.fbText);
      if (wahl.note) daten.note = wahl.note;
      if (text) daten.text = text;
      if (!wahl.note && !text) return fehlerZeigen(knopf, t.defektWaehlen);
      absenden(
        knopf,
        [[tagesPfad("/gastFeedback/", false) + "/f" + Date.now(), daten]],
        dankeFeedback,
      );
    };
    return el(
      "details",
      {},
      el("summary", {}, t.fb),
      el("p", {}, t.fbInfo),
      el(
        "fieldset",
        { className: "noten" },
        el("legend", { className: "nur-vorlesen" }, t.fb),
        ...ZIMMERSERVICE.noten.map((n) => {
          const bild = el("span", { className: "gesicht" }, n.bild);
          bild.setAttribute("aria-hidden", "true");
          const feld = auswahl("radio", "note", t["fb_" + n.id], wahl.note === n.id, () => {
            wahl.note = n.id;
            inhalt.querySelectorAll(".fehler").forEach((f) => f.remove());
          });
          feld.firstChild.after(bild);
          return feld;
        }),
      ),
      nachrichtFeld(t, "fbText"),
      knopf,
    );
  }
  function dankeFeedback(t) {
    const note = ZIMMERSERVICE.noten.find((n) => n.id === wahl.note);
    const text = wahl.fbText;
    const zurueck = () => {
      wahl.note = "";
      wahl.fbText = "";
      wechseln(formular);
    };
    return danke(
      t,
      ...(note ? [el("p", {}, note.bild + " " + t["fb_" + note.id])] : []),
      ...eigeneNachricht(text),
      el("p", {}, t.fbDanke),
      el("button", { type: "button", className: "senden", onclick: zurueck }, t.zurueck),
    );
  }
  function eigeneNachricht(roh) {
    const text = gastNachricht(roh);
    return text ? [el("p", { className: "hinweis", dir: "auto" }, text)] : [];
  }
  function danke(t, ...kinder) {
    return [el("h2", {}, t.danke), ...kinder];
  }
  function dankeWunsch(t) {
    const z = ZIMMERSERVICE.zeiten.find((x) => x.id === wahl.zeit);
    const tag = wahl.morgen ? t.morgen : t.heute;
    const punkte =
      wahl.zeit === null
        ? [tag]
        : [tag + ": " + (wahl.zeit === "nein" ? t.nein : z ? uhr(z) : t.egal)];
    ZIMMERSERVICE.wuensche
      .filter((w) => wahl.wunsch[w.id])
      .forEach((w) => punkte.push(t["w_" + w.id]));
    return danke(
      t,
      el("p", {}, t.notiert),
      el("ul", {}, ...punkte.map((p) => el("li", {}, p))),
      ...eigeneNachricht(wahl.text),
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
      el("p", {}, t.abreise + ": " + (wahl.morgen ? t.morgen : t.heute) + ", " + wahl.abreise),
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
      fehlerZeigen(knopf, GAST_TEXTE[sprache].fehler);
    }
  }

  const sprachwahl = document.getElementById("sprache");
  Object.entries(GAST_SPRACHEN).forEach(([code, name]) =>
    sprachwahl.append(el("option", { value: code, lang: code }, name)),
  );
  sprachwahl.onchange = () => {
    sprache = sprachwahl.value;
    zeichnen();
  };
  zeichnen();
})();
