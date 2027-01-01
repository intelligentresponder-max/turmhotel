// zimmerservice.js: gemeinsame Auswahl für Gästeseite (zimmer.html) und Housekeeping (zettel.js).
// Eine neue Zeit oder ein neuer Wunsch wird nur hier eingetragen und erscheint auf beiden Seiten.
const ZIMMERSERVICE = {
  // Reinigungszeiten in vollen Stunden. Ab der letzten gilt die Auswahl für morgen.
  zeiten: [
    { id: "9-11", von: 9, bis: 11 },
    { id: "11-13", von: 11, bis: 13 },
    { id: "13-15", von: 13, bis: 15 },
  ],
  // team: Text für das Housekeeping. punkt: wird in der Checkliste zusätzlich abgehakt.
  wuensche: [
    {
      id: "handtuecher",
      de: "Handtücher noch nicht tauschen",
      en: "No need to change the towels yet",
      team: "Handtücher nicht tauschen",
    },
    {
      id: "papier",
      de: "Bitte Toilettenpapier bringen",
      en: "Please bring toilet paper",
      team: "Toilettenpapier bringen",
      punkt: true,
    },
    {
      id: "seife",
      de: "Bitte Seife auffüllen",
      en: "Please refill the soap",
      team: "Seife auffüllen",
      punkt: true,
    },
    {
      id: "heizung",
      de: "Heizung bitte auf 5 lassen",
      en: "Please leave the heating on 5",
      team: "Heizung auf 5 lassen",
    },
  ],
  abreisen: ["06:00", "07:00", "08:00", "09:00", "09:30", "10:00", "10:30", "11:00"],
};

// Daten aus der Cloud auf bekannte Werte beschränken: Die Gästeseite ist öffentlich,
// deshalb gelangt nie freier Text von dort in die App.
function gastWunschLesen(roh) {
  if (!roh || typeof roh !== "object") return null;
  const gewaehlt = roh.wunsch && typeof roh.wunsch === "object" ? roh.wunsch : {};
  return {
    at: typeof roh.at === "string" && !isNaN(new Date(roh.at)) ? roh.at : "",
    zeit:
      roh.zeit === "nein" || ZIMMERSERVICE.zeiten.some((z) => z.id === roh.zeit) ? roh.zeit : "",
    wuensche: ZIMMERSERVICE.wuensche.filter((w) => gewaehlt[w.id] === true),
    abreise: ZIMMERSERVICE.abreisen.includes(roh.abreise) ? roh.abreise : "",
    ok: typeof roh.ok === "string" ? roh.ok : "",
  };
}
