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
    { id: "duftfrei", team: "⚠ Kein Raumspray verwenden", punkt: true, dauer: true },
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
  // Rückmeldung zum Aufenthalt. Für Gäste: fb_<id> in zimmer-texte.js. Sieht nur die Rezeption.
  noten: [
    { id: "gut", bild: "😀", team: "Sehr gut" },
    { id: "mittel", bild: "😐", team: "Ganz in Ordnung" },
    { id: "schlecht", bild: "🙁", team: "Nicht gut, bitte beim Gast melden" },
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
// Entfernt halbe Emojis, die beim Kürzen entstehen. encodeURIComponent bricht sonst ab.
function ohneHalbeZeichen(text) {
  return Array.from(text)
    .filter((z) => !/^[\ud800-\udfff]$/.test(z))
    .join("");
}
function gastNachricht(roh) {
  return typeof roh === "string"
    ? ohneHalbeZeichen(
        roh
          .replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]+/g, " ")
          .trim()
          .slice(0, NACHRICHT_MAX),
      )
    : "";
}
// Sprache, in der der Gast geschrieben hat. Aus der Cloud kommt nur ein kurzes Kürzel durch.
function gastSprache(roh) {
  return typeof roh === "string" && /^[a-z]{2}(-[A-Z]{2})?$/.test(roh) ? roh : "";
}
// Öffnet DeepL. Gesendet wird erst, wenn jemand den Link antippt.
// DeepL übernimmt den Text nur, wenn die Ausgangssprache dabeisteht. Ist sie unbekannt, gilt Englisch,
// in DeepL lässt sie sich umstellen. Liefert "", wenn es nichts zu übersetzen gibt.
function uebersetzerLink(text, ziel, von) {
  const kurz = (l) => ({ "nl-BE": "nl", no: "nb" })[l] || l;
  const aus = kurz(von || (ziel === "en" ? "de" : "en"));
  if (aus === kurz(ziel)) return "";
  return (
    "https://www.deepl.com/de/translator#" +
    aus +
    "/" +
    ({ en: "en-us", pt: "pt-pt" }[ziel] || ziel) +
    "/" +
    encodeURIComponent(ohneHalbeZeichen(text).replace(/[\\/|]/g, "\\$&"))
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
    sprache: gastSprache(r.sprache),
    ok: typeof r.ok === "string" ? r.ok : "",
  };
}

// Rückmeldungen eines Zimmers, neueste zuerst: /gastFeedback/<Tag>/<Zimmer>/<Kennung>
function gastFeedbackLesen(roh) {
  return Object.entries(roh && typeof roh === "object" ? roh : {})
    .filter(([id, f]) => /^f\d+$/.test(id) && f && !isNaN(new Date(f.at)) && typeof f.at === "string")
    .map(([id, f]) => ({
      id: id,
      at: f.at,
      note: ZIMMERSERVICE.noten.find((n) => n.id === f.note) || null,
      text: gastNachricht(f.text),
      sprache: gastSprache(f.sprache),
      gesehen: f.gesehen === true,
    }))
    .filter((f) => f.note || f.text)
    .sort((a, b) => (a.at < b.at ? 1 : -1));
}

// Defekte, die Gäste gemeldet haben, als Tickets ans Facility-Board geben.
// Läuft im Housekeeping und im Facility-Board. Die Ticket-Nummer ergibt sich aus Tag, Zimmer
// und Defekt, deshalb entsteht auch bei mehreren Geräten nur ein Ticket. Ist für Zimmer und
// Defekt schon eines offen, auch von einem früheren Tag, wird es ergänzt.
//   /gastDefekt/<Tag>/<Zimmer>/<Defekt> = { at, text, ticket }
// Liefert { zimmer: [{ id, name, at, text, neu }] } für alle genannten Tage, ohne Erledigtes.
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
  const istOffen = (t) => !!t && (t.status === "offen" || t.status === "progress");
  let tickets = null; // erst laden, wenn eine neue Meldung da ist
  for (const tag of tage) {
    const daten = (await holen("/gastDefekt/" + tag)) || {};
    for (const zimmer of Object.keys(daten).filter(istGastzimmer)) {
      for (const d of ZIMMERSERVICE.defekte) {
        const e = (daten[zimmer] || {})[d.id];
        if (!e || typeof e.at !== "string" || isNaN(new Date(e.at))) continue;
        const fertig = typeof e.ticket === "string" && /^gast_\w+$/.test(e.ticket);
        const text = gastNachricht(e.text);
        const sprache = gastSprache(e.sprache);
        const schreibt = text ? "\nGast schreibt: " + text : "";
        if (fertig) {
          const status = await holen("/facility/tasks/" + e.ticket + "/status");
          if (status === "done" || status === "abgelehnt") continue; // erledigt: 🔧 verschwindet
        } else {
          tickets = tickets || (await holen("/facility/tasks")) || {};
          const gleich = new RegExp("^gast_\\d+_" + zimmer + "_" + d.id + "(_\\d+)?$");
          const passend = Object.keys(tickets).filter((k) => gleich.test(k));
          let id =
            passend.find((k) => tickets[k].gemeldet === e.at) || // Ticket da, nur der Vermerk fehlte
            passend.find((k) => istOffen(tickets[k])) ||
            "gast_" + tag.replace(/-/g, "") + "_" + zimmer + "_" + d.id;
          let alt = tickets[id];
          if (alt && !istOffen(alt) && alt.gemeldet !== e.at) {
            id += "_" + Date.parse(e.at); // war erledigt, ist wieder defekt
            alt = tickets[id];
          }
          if (!alt) {
            tickets[id] = {
              id: id,
              title: "Zimmer " + zimmer + " — " + d.team,
              cat: d.cat,
              prio: (techKategorie(d.cat) || {}).prio || "mittel",
              location: "Zimmer " + zimmer,
              desc: "Vom Gast per QR-Code gemeldet." + schreibt,
              ...(text ? { freitext: text, sprache: sprache } : {}), // Facility-Board bietet dafür „Übersetzen“ an
              status: "offen",
              created: new Date(e.at).toLocaleString("de-DE"),
              von: "Gast (QR)",
              gemeldet: e.at,
            };
            await schreiben("/facility/tasks/" + id, tickets[id]);
          } else if (istOffen(alt) && text && !String(alt.desc || "").includes(text)) {
            // Ticket ist noch offen: neue Nachricht ergänzen
            await schreiben("/facility/tasks/" + id + "/desc", (alt.desc || "") + schreibt);
            await schreiben("/facility/tasks/" + id + "/freitext", text);
            await schreiben("/facility/tasks/" + id + "/sprache", sprache);
          }
          await schreiben("/gastDefekt/" + tag + "/" + zimmer + "/" + d.id + "/ticket", id);
        }
        (ergebnis[zimmer] = ergebnis[zimmer] || []).push({
          id: d.id,
          name: d.team,
          at: e.at,
          text: text,
          sprache: sprache,
          neu: !fertig,
        });
      }
    }
  }
  return ergebnis;
}
