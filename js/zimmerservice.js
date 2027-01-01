// zimmerservice.js: gemeinsame Auswahl für Gästeseite (zimmer.html), Housekeeping (zettel.js)
// und Facility-Board (facility.html). Zeiten, Wünsche und Defekte werden nur hier gepflegt.
const ZIMMERSERVICE = {
  // Reinigungszeiten in vollen Stunden. Ab der letzten gilt die Auswahl für morgen.
  zeiten: [
    { id: "9-11", von: 9, bis: 11 },
    { id: "11-13", von: 11, bis: 13 },
    { id: "13-15", von: 13, bis: 15 },
  ],
  // Die Texte für Gäste stehen in zimmer-texte.js (w_<id>, d_<id>, h_<id>).
  // team:      Text für das Housekeeping, übersetzt in housekeeping/sprachen.js
  // punkt:     wird in der Checkliste zusätzlich abgehakt
  // dauer:     gilt bis zur Abreise, nicht nur für einen Tag
  // rezeption: die Rezeption klärt den Wunsch mit dem Gast
  wuensche: [
    { id: "handtuecher", team: "Handtücher nicht tauschen" },
    {
      id: "verbrauch",
      team: "Verbrauchsmaterial nachfüllen (Toilettenpapier, Seife, Kosmetiktücher)",
      punkt: true,
    },
    { id: "duftfrei", team: "⚠ Ohne Duftstoffe reinigen", punkt: true, dauer: true },
    { id: "sonder", team: "Sonderwunsch, siehe Notiz der Rezeption", rezeption: true },
  ],
  // cat: Kategorie aus kategorien.js. Wird als Ticket ans Facility-Board gegeben.
  // Gibt es zu einem Defekt einen Text h_<id>, erscheint er beim Gast vor dem Absenden.
  defekte: [
    { id: "tv", cat: "TV / Fernbedienung", team: "TV oder Fernbedienung" },
    { id: "spiegel", cat: "Beleuchtung", team: "Kosmetikspiegel, vermutlich Batterie leer" },
    {
      id: "minibar",
      cat: "Elektro",
      team: "Minibar kühlt laut Gast auch nach etwa 2 Stunden nicht",
    },
    { id: "abfluss", cat: "Sanitär", team: "Abfluss läuft schlecht ab" },
    { id: "strom", cat: "Elektro", team: "Licht oder Steckdose" },
    { id: "heizung", cat: "Klima / Heizung", team: "Heizung" },
    { id: "wlan", cat: "WLAN", team: "WLAN" },
    {
      id: "anderes",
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

// Nachricht des Gastes: höchstens 300 Zeichen, ohne Steuerzeichen. Beim Anzeigen immer escapen,
// denn die Gästeseite ist öffentlich.
const NACHRICHT_MAX = 300;
function gastNachricht(roh) {
  return typeof roh === "string"
    ? roh
        .replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]+/g, " ")
        .trim()
        .slice(0, NACHRICHT_MAX)
    : "";
}
// Öffnet Google Übersetzer. Gesendet wird erst, wenn jemand den Link antippt.
function uebersetzerLink(text, ziel) {
  return (
    "https://translate.google.com/?sl=auto&op=translate&tl=" +
    ziel +
    "&text=" +
    encodeURIComponent(text)
  );
}

// Daten aus der Cloud auf bekannte Werte beschränken. Freier Text ist nur die Nachricht.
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
    nachricht: gastNachricht(r.text),
    ok: typeof r.ok === "string" ? r.ok : "",
  };
}

// Defekte, die Gäste gemeldet haben, als Tickets ans Facility-Board geben.
// Läuft im Housekeeping und im Facility-Board. Die Ticket-Nummer ergibt sich aus Tag, Zimmer
// und Defekt, deshalb entsteht auch bei mehreren Geräten nur ein Ticket.
//   /gastDefekt/<Tag>/<Zimmer>/<Defekt> = { at, text, ticket }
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
        const text = gastNachricht(e.text);
        const schreibt = text ? "\nGast schreibt: " + text : "";
        let id = "gast_" + tag.replace(/-/g, "") + "_" + zimmer + "_" + d.id;
        if (!fertig) {
          const alt = await holen("/facility/tasks/" + id);
          const offen = alt && (alt.status === "offen" || alt.status === "progress");
          if (alt && !offen) id += "_" + Date.parse(e.at); // war erledigt, ist wieder defekt
          if (!offen) {
            await schreiben("/facility/tasks/" + id, {
              id: id,
              title: "Zimmer " + zimmer + " — " + d.team,
              cat: d.cat,
              prio: (techKategorie(d.cat) || {}).prio || "mittel",
              location: "Zimmer " + zimmer,
              desc: "Vom Gast per QR-Code gemeldet." + schreibt,
              ...(text ? { freitext: text } : {}), // Facility-Board bietet dafür „Übersetzen“ an
              status: "offen",
              created: new Date(e.at).toLocaleString("de-DE"),
              von: "Gast (QR)",
            });
          } else if (text && !String(alt.desc || "").includes(text)) {
            // Ticket ist noch offen: neue Nachricht ergänzen
            await schreiben("/facility/tasks/" + id + "/desc", (alt.desc || "") + schreibt);
            await schreiben("/facility/tasks/" + id + "/freitext", text);
          }
          await schreiben("/gastDefekt/" + tag + "/" + zimmer + "/" + d.id + "/ticket", id);
        }
        (ergebnis[zimmer] = ergebnis[zimmer] || []).push({
          id: d.id,
          name: d.team,
          at: e.at,
          text: text,
          neu: !fertig,
        });
      }
    }
  }
  return ergebnis;
}
