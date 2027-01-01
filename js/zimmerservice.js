// zimmerservice.js: gemeinsame Auswahl für Gästeseite (zimmer.html), Housekeeping (zettel.js)
// und Facility-Board (facility.html). Zeiten, Wünsche und Defekte werden nur hier gepflegt.
const ZIMMERSERVICE = {
  // Reinigungszeiten in vollen Stunden. Ab der letzten gilt die Auswahl für morgen.
  zeiten: [
    { id: "9-11", von: 9, bis: 11 },
    { id: "11-13", von: 11, bis: 13 },
    { id: "13-15", von: 13, bis: 15 },
  ],
  // team:      Text für das Housekeeping
  // punkt:     wird in der Checkliste zusätzlich abgehakt
  // dauer:     gilt bis zur Abreise, nicht nur für einen Tag
  // rezeption: die Rezeption klärt den Wunsch mit dem Gast
  wuensche: [
    {
      id: "handtuecher",
      de: "Handtücher müssen nicht getauscht werden",
      en: "No need to change the towels",
      team: "Handtücher nicht tauschen",
    },
    {
      id: "verbrauch",
      de: "Verbrauchsmaterial nachfüllen, zum Beispiel Toilettenpapier, Seife, Kosmetiktücher",
      en: "Please refill supplies such as toilet paper, soap, tissues",
      team: "Verbrauchsmaterial nachfüllen (Toilettenpapier, Seife, Kosmetiktücher)",
      punkt: true,
    },
    {
      id: "duftfrei",
      de: "Bitte ohne Duftstoffe reinigen, zum Beispiel bei einer Allergie (gilt für den ganzen Aufenthalt)",
      en: "Please clean without fragrances, for example because of an allergy (applies to your whole stay)",
      team: "⚠ Ohne Duftstoffe reinigen",
      punkt: true,
      dauer: true,
    },
    {
      id: "sonder",
      de: "Sonderwunsch, zum Beispiel zu Heizung oder Fenster. Die Rezeption spricht Sie an.",
      en: "Special request, for example about heating or windows. Reception will contact you.",
      team: "Sonderwunsch, siehe Notiz der Rezeption",
      rezeption: true,
    },
  ],
  // cat: Kategorie aus kategorien.js. Wird als Ticket ans Facility-Board gegeben.
  // hinweis: erscheint beim Gast, sobald er den Punkt antippt, also vor dem Absenden.
  defekte: [
    {
      id: "tv",
      de: "TV oder Fernbedienung",
      en: "TV or remote control",
      cat: "TV / Fernbedienung",
    },
    {
      id: "spiegel",
      de: "Kosmetikspiegel: Licht geht nicht an",
      en: "Cosmetic mirror: light does not switch on",
      cat: "Beleuchtung",
      team: "Kosmetikspiegel, vermutlich Batterie leer",
    },
    {
      id: "minibar",
      de: "Minibar kühlt nicht",
      en: "Minibar is not cooling",
      cat: "Elektro",
      team: "Minibar kühlt laut Gast auch nach etwa 2 Stunden nicht",
      hinweis: {
        de: "Die Minibar kann außen warm werden und wirken, als wäre sie aus. Die Kühlung setzt oft erst nach einiger Zeit ein, manchmal nach Stunden. Bitte lassen Sie die Tür geschlossen. Ist nach etwa 2 Stunden noch nichts kühl, senden Sie bitte die Meldung ab.",
        en: "The minibar may feel warm on the outside and seem to be off. Cooling often starts only after a while, sometimes after several hours. Please keep the door closed. If nothing is cool after about 2 hours, please send the report.",
      },
    },
    {
      id: "abfluss",
      de: "Wasser läuft schlecht ab",
      en: "Water drains slowly",
      cat: "Sanitär",
      team: "Abfluss läuft schlecht ab",
    },
    { id: "strom", de: "Licht oder Steckdose", en: "Light or power socket", cat: "Elektro" },
    { id: "heizung", de: "Heizung", en: "Heating", cat: "Klima / Heizung" },
    { id: "wlan", de: "WLAN", en: "Wi-Fi", cat: "WLAN" },
    {
      id: "anderes",
      de: "Etwas anderes oder eine Frage",
      en: "Something else or a question",
      cat: "Sonstiges",
      team: "Anderes Problem oder Frage, bitte beim Gast nachfragen",
    },
  ],
  abreisen: ["06:00", "07:00", "08:00", "09:00", "09:30", "10:00", "10:30", "11:00"],
};

// Gästezimmer: 11, 12, 14, 15, 21–25 … 51–55 und 102–110, 201–210 … 501–510
function istGastzimmer(z) {
  return /^([1-5](0[1-9]|10)|[1-5][1-5])$/.test(z) && z !== "101" && z !== "13";
}

// Daten aus der Cloud auf bekannte Werte beschränken: Die Gästeseite ist öffentlich,
// deshalb gelangt nie freier Text von dort in die App.
// dauerhaft: Inhalt von /gastDauer/<Zimmer>, zum Beispiel { duftfrei: true }
function gastWunschLesen(roh, dauerhaft) {
  const r = roh && typeof roh === "object" ? roh : {};
  const heute = r.wunsch && typeof r.wunsch === "object" ? r.wunsch : {};
  const immer = dauerhaft && typeof dauerhaft === "object" ? dauerhaft : {};
  return {
    at: typeof r.at === "string" && !isNaN(new Date(r.at)) ? r.at : "",
    zeit: r.zeit === "nein" || ZIMMERSERVICE.zeiten.some((z) => z.id === r.zeit) ? r.zeit : "",
    wuensche: ZIMMERSERVICE.wuensche.filter((w) => (w.dauer ? immer : heute)[w.id] === true),
    abreise: ZIMMERSERVICE.abreisen.includes(r.abreise) ? r.abreise : "",
    ok: typeof r.ok === "string" ? r.ok : "",
  };
}

// Defekte, die Gäste gemeldet haben, als Tickets ans Facility-Board geben.
// Läuft im Housekeeping und im Facility-Board. Die Ticket-Nummer ergibt sich aus Tag, Zimmer
// und Defekt, deshalb entsteht auch bei mehreren Geräten nur ein Ticket.
//   /gastDefekt/<Tag>/<Zimmer>/<Defekt> = { at, ticket }
// Liefert { zimmer: [{ id, name, at, ticket, neu }] } für alle genannten Tage.
async function gastDefekteWeiterleiten(tage, dbUrl, pruefen) {
  const holen = async (pfad) => pruefen(await fetch(await dbUrl(pfad + ".json"))).json();
  const schreiben = async (pfad, daten) =>
    pruefen(
      await fetch(await dbUrl(pfad + ".json"), {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(daten),
      }),
    );
  const ergebnis = {};
  for (const tag of tage) {
    const daten = (await holen("/gastDefekt/" + tag)) || {};
    for (const zimmer of Object.keys(daten).filter(istGastzimmer)) {
      for (const d of ZIMMERSERVICE.defekte) {
        const e = (daten[zimmer] || {})[d.id];
        if (!e || typeof e.at !== "string" || isNaN(new Date(e.at))) continue;
        const fertig = typeof e.ticket === "string";
        let id = "gast_" + tag.replace(/-/g, "") + "_" + zimmer + "_" + d.id;
        if (!fertig) {
          const alt = await holen("/facility/tasks/" + id);
          const offen = alt && (alt.status === "offen" || alt.status === "progress");
          if (alt && !offen) id += "_" + Date.parse(e.at); // war erledigt, ist wieder defekt
          if (!offen) {
            await schreiben("/facility/tasks/" + id, {
              id: id,
              title: "Zimmer " + zimmer + " — " + (d.team || d.de),
              cat: d.cat,
              prio: (techKategorie(d.cat) || {}).prio || "mittel",
              location: "Zimmer " + zimmer,
              desc: "Vom Gast per QR-Code gemeldet.",
              status: "offen",
              created: new Date(e.at).toLocaleString("de-DE"),
              von: "Gast (QR)",
            });
          }
          await schreiben("/gastDefekt/" + tag + "/" + zimmer + "/" + d.id + "/ticket", id);
        }
        (ergebnis[zimmer] = ergebnis[zimmer] || []).push({
          id: d.id,
          name: d.team || d.de,
          at: e.at,
          neu: !fertig,
        });
      }
    }
  }
  return ergebnis;
}
