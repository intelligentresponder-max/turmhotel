/* Probeseite: verbindet die Knöpfe mit der Logik aus bruecke-kern.js.
   Kein Netzwerk, kein Speicher, keine echten Daten. */
(function () {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const B = window.Bruecke;

  const tuete = (f) =>
    `<path d="M14 12h32l-3 8 3 50H14l3-50z" fill="${f}"/><path d="M14 12h32M14 70h32" stroke="#0006" stroke-width="4"/><ellipse cx="30" cy="44" rx="10" ry="8" fill="#ffd86b"/>`;
  const flasche = (f, d) =>
    `<path d="M25 6h10v14l7 12v40a4 4 0 0 1-4 4H22a4 4 0 0 1-4-4V32l7-12z" fill="${f}"/><path d="M24 4h12v7H24z" fill="${d}"/><path d="M18 42h24v16H18z" fill="#fff"/>`;
  const riegel = (f) =>
    `<path d="M16 16h28v56H16z" fill="${f}"/><path d="M16 16h28v9H16zM16 63h28v9H16z" fill="#d9d9d9"/>`;
  const ARTIKEL = {
    11: { name: "Chips", preis: 250, bild: tuete("#c0392b") },
    12: { name: "Nüsse", preis: 300, bild: tuete("#1a6fa8") },
    13: { name: "Schokolade", preis: 200, bild: riegel("#6b3e1f") },
    14: { name: "Wasser", preis: 200, bild: flasche("#8fd0f0", "#1a6fa8") },
    15: { name: "Cola", preis: 300, bild: flasche("#3b1710", "#c0392b") },
    16: { name: "Apfelsaft", preis: 300, bild: flasche("#e6a93a", "#2a7a4b") },
  };
  const zeit = (tag, h, m) => new Date(2027, 0, tag, h, m || 0).getTime();
  const ZEITEN = [
    ["Dienstag, 03:00", zeit(5, 3)],
    ["Abreisetag, 10:59", zeit(6, 10, 59)],
    ["Abreisetag, 11:00", zeit(6, 11)],
  ];
  const KENNUNGEN = [
    ["QR-Code", "qr-a"],
    ["Zahlencode", "482913"],
    ["Zimmerkarte", "karte-a"],
    ["Falscher Code", "000000"],
  ];
  const SUITE8 = [
    ["Bereit", "bereit"],
    ["Tagesabschluss", "pause"],
    ["Keine Verbindung", "getrennt"],
  ];
  const BUCHER = [
    ["Brücke, automatisch", "auto"],
    ["Rezeption, von Hand", "hand"],
  ];

  let bruecke, schrank, suite8, schritte, genommen;
  const wahl = { zeit: 0, kennung: 0, suite8: 0, bucher: 0 };

  const esc = (t) =>
    String(t).replace(
      /[&<>"']/g,
      (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
    );
  const euro = (c) => (c / 100).toFixed(2).replace(".", ",") + " €";
  const uhr = (z) =>
    new Date(z).toLocaleString("de-DE", {
      weekday: "short",
      hour: "2-digit",
      minute: "2-digit",
    });
  const jetzt = () => ZEITEN[wahl.zeit][1];
  const vonHand = () => BUCHER[wahl.bucher][1] === "hand";

  const leereSchritte = () => [
    ["", "Anmeldung prüfen", "Gast bekannt? Vor der Check-out-Zeit?"],
    ["", "Schrank freigeben", "Erst dann geht die Tür auf."],
    ["", "Entnahme abholen", "Die Brücke speichert sie, dann quittiert sie."],
    ["", "Auf das Zimmer buchen", "Nur wenn es in Suite8 belegt ist."],
  ];

  function start() {
    bruecke = B.neueBruecke(ARTIKEL);
    schrank = B.neuerSchrank({ 11: 6, 12: 6, 13: 6, 14: 6, 15: 6, 16: 6 });
    suite8 = B.neuesSuite8();
    suite8.einchecken("Zimmer A");
    bruecke.checkIn({
      id: 1,
      zimmer: "Zimmer A",
      kennungen: { qr: "qr-a", code: "482913", karte: "karte-a" },
      anreise: zeit(4, 15),
      gueltigBis: B.checkoutZeit(zeit(6, 0)),
    });
    Object.keys(wahl).forEach((k) => (wahl[k] = 0));
    genommen = 0;
    schritte = leereSchritte();
    anzeige("Bereit", "");
    malen();
  }

  function anzeige(text, art) {
    $("anzeige").textContent = text;
    $("anzeige").className = "anzeige " + art;
  }

  function knoepfe(id, liste, feld, danach) {
    $(id).innerHTML = liste
      .map(
        (x, i) =>
          `<button type="button" data-i="${i}" aria-pressed="${i === wahl[feld]}">${esc(x[0])}</button>`,
      )
      .join("");
    $(id).onclick = (ev) => {
      const k = ev.target.closest("button");
      if (!k) return;
      wahl[feld] = Number(k.dataset.i);
      if (danach) danach();
      malen();
      $(id).children[wahl[feld]].focus();
    };
  }

  const offenVonHand = () =>
    Object.values(bruecke.speicher.buch).filter((e) => e.hand && e.status === "wartet").length;

  function zeigeHand() {
    const n = offenVonHand();
    schritte[3] = n
      ? ["", "Rezeption bucht von Hand", "Noch " + n + " offen, siehe Auswertung unten."]
      : ["gut", "Von Hand gebucht", "Alles abgehakt, nichts doppelt."];
  }

  function buchen() {
    if (offenVonHand()) zeigeHand();
    const e = bruecke.buchen(suite8).pop();
    if (!e || schrank.istOffen()) return;
    schritte[3] =
      e.status === "gebucht"
        ? ["gut", "Auf das Zimmer gebucht", "Suite8 hat bestätigt."]
        : ["halt", "Noch nicht gebucht", e.grund + ". Der Eintrag bleibt."];
  }

  /* Neue Zeit oder Kennung: alte Meldung wegräumen. */
  function zurueck() {
    schritte = leereSchritte();
    anzeige("Bereit", "");
  }

  function tuer() {
    if (schrank.istOffen()) {
      schrank.schliessen();
      schritte[1] = ["gut", "Schrank freigegeben", "Die Tür ist wieder zu."];
      const neu = bruecke.abholen(schrank, vonHand());
      if (neu.length) {
        schritte[2] = [
          "gut",
          "Entnahme abgeholt",
          neu.map((e) => e.menge + " × " + e.name).join(", ") +
            ", " +
            uhr(neu[0].zeit) +
            " Uhr. Kein Kassenfehler mehr.",
        ];
        buchen();
      } else {
        schritte[2] = ["", "Nichts entnommen", "Es wird nichts berechnet."];
        schritte[3] = ["", "Nichts zu buchen", "Die Rechnung bleibt gleich."];
      }
      anzeige("Danke! Bereit", "");
    } else {
      genommen = 0;
      const f = bruecke.freigeben(KENNUNGEN[wahl.kennung][1], jetzt(), schrank);
      schritte[2] = ["", "Entnahme abholen", "Wartet auf den Gast."];
      schritte[3] = ["", "Auf das Zimmer buchen", "Kommt danach."];
      if (f.ok) {
        schrank.oeffnen(f.freigabe);
        schritte[0] = ["gut", "Anmeldung gültig", "Gehört zu Zimmer A."];
        schritte[1] = ["gut", "Schrank freigegeben", "Bitte etwas antippen."];
        anzeige("Offen: bitte nehmen", "auf");
      } else {
        schritte[0] = ["halt", "Anmeldung abgelehnt", f.grund + "."];
        schritte[1] = ["", "Schrank bleibt zu", "Es wird nichts berechnet."];
        anzeige(f.grund, "zu");
      }
    }
    malen();
  }

  function malen() {
    const offen = schrank.istOffen();
    knoepfe("wahl-zeit", ZEITEN, "zeit", zurueck);
    knoepfe("wahl-kennung", KENNUNGEN, "kennung", zurueck);
    knoepfe("wahl-suite8", SUITE8, "suite8", () => {
      suite8.setze(SUITE8[wahl.suite8][1]);
      buchen();
    });
    knoepfe("wahl-bucher", BUCHER, "bucher", () => {
      if (vonHand()) bruecke.anRezeption();
      if (!schrank.istOffen()) buchen();
    });
    ["wahl-zeit", "wahl-kennung"].forEach((id) =>
      [...$(id).children].forEach((k) => (k.disabled = offen)),
    );
    $("schrank").classList.toggle("offen", offen);
    $("tuer").textContent = offen ? "Tür schließen" : "Schrank öffnen";
    $("regal").innerHTML = Object.entries(ARTIKEL)
      .map(
        ([plu, a]) =>
          `<button type="button" data-plu="${plu}" ${offen && schrank.lager[plu] ? "" : "disabled"}><svg viewBox="0 0 60 78" aria-hidden="true">${a.bild}</svg>${esc(a.name)}<br>${schrank.lager[plu] ? euro(a.preis) : "leer"}</button>`,
      )
      .join("");
    $("schritte").innerHTML = schritte
      .map(
        ([art, titel, text]) =>
          `<li class="${art}"><b>${esc(titel)}</b><span>${esc(text)}</span></li>`,
      )
      .join("");
    const liste = bruecke.auswertung(zeit(4, 0), zeit(8, 0));
    $("auswertung").innerHTML =
      liste
        .map(
          (e) =>
            `<tr><td>${uhr(e.zeit)}</td><td>${esc(e.zimmer || "?")}</td><td>${e.menge} × ${esc(e.name)}</td><td>${euro(e.betrag)}</td><td>${
              e.hand && e.status === "wartet"
                ? `<button type="button" data-id="${esc(e.id)}" ${suite8.zustand() === "bereit" ? "" : "disabled"}>In Suite8 gebucht</button>`
                : `<span class="st-${esc(e.status.split(" ")[0])}">${esc(e.status)}</span>`
            }${e.grund ? `<small>${esc(e.grund)}</small>` : ""}</td></tr>`,
        )
        .join("") || `<tr><td colspan="5">Noch keine Entnahme.</td></tr>`;
    const posten = suite8.konten["Zimmer A"].posten;
    $("rechnung").innerHTML =
      posten
        .map(
          (p) =>
            `<li><span>${uhr(p.zeit)} · ${p.menge} × ${esc(p.text)}</span><span>${euro(p.betrag)}</span></li>`,
        )
        .join("") || "<li>Noch nichts gebucht.</li>";
    $("summe").textContent = euro(posten.reduce((s, p) => s + p.betrag, 0));
  }

  $("tuer").addEventListener("click", tuer);
  $("neu").addEventListener("click", start);
  $("regal").addEventListener("click", (ev) => {
    const k = ev.target.closest("button");
    if (!k || k.disabled) return;
    const plu = k.dataset.plu;
    if (!schrank.nimm(plu, 1, jetzt())) return;
    genommen++;
    anzeige(genommen + " entnommen: " + ARTIKEL[plu].name, "auf");
    malen();
    $("regal").querySelector(`[data-plu="${plu}"]`).focus();
  });
  $("auswertung").addEventListener("click", (ev) => {
    const k = ev.target.closest("button");
    if (!k) return;
    const e = bruecke.speicher.buch[k.dataset.id];
    /* Im Probelauf spielt die Seite die Handbuchung in Suite8 mit. */
    suite8.konten["Zimmer A"].posten.push({
      zeit: e.zeit,
      menge: e.menge,
      text: e.name,
      betrag: e.betrag,
    });
    bruecke.vonHand(e.id, "Rezeption");
    zeigeHand();
    malen();
  });
  start();
})();
