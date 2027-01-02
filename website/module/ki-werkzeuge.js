// KI-Assistenten im Browser können die Seite direkt fragen, statt zu raten (WebMCP).
// Versuchsstand: nur Chrome und Edge, nur mit Testschlüssel (HOTEL.kiSchluessel). Ohne Schnittstelle passiert nichts.
// Alle Werkzeuge geben nur Auskunft. Keins bucht, sendet oder speichert etwas.
export async function start(turm) {
  if (turm.HOTEL.kiSchluessel)
    document.head.append(
      turm.el("meta", { httpEquiv: "origin-trial", content: turm.HOTEL.kiSchluessel }),
    );
  const mc = document.modelContext || navigator.modelContext;
  if (!mc?.registerTool) return;
  const zahl = (description) => ({ type: "integer", minimum: 0, maximum: 50, description });
  const antwort = (x) => ({ content: [{ type: "text", text: JSON.stringify(x) }] });
  const werkzeuge = [
    {
      name: "hotel_info",
      description: "Opening hours, address, phone and booking link of Turm Hotel Frankfurt",
      felder: {},
      tun: () => turm.auskunft.hotel(),
    },
    {
      name: "hotel_questions",
      description: "Search the official guest questions of Turm Hotel Frankfurt by keyword",
      felder: { keyword: { type: "string", description: "One word in the page language" } },
      tun: (e) => turm.auskunft.fragen(String(e.keyword || "")),
    },
    {
      name: "find_room",
      description:
        "Room types of Turm Hotel Frankfurt that fit the number of guests. Does not check availability.",
      felder: { guests: zahl("Number of guests"), airConditioning: { type: "boolean" } },
      tun: (e) => turm.auskunft.zimmer(e.guests || 1, e.airConditioning ? ["klima"] : []),
    },
    {
      name: "breakfast_price",
      description: "Breakfast price in euros if it is not included in the rate",
      felder: { adults: zahl("Adults"), children: zahl("Children up to 8"), days: zahl("Days") },
      tun: (e) => ({
        euro: turm.auskunft.fruehstueck(e.adults ?? 1, e.children ?? 0, e.days ?? 1),
      }),
    },
  ];
  for (const w of werkzeuge)
    await mc.registerTool({
      name: w.name,
      description: w.description,
      inputSchema: { type: "object", properties: w.felder },
      annotations: { readOnlyHint: true },
      execute: async (e) => antwort(w.tun(e || {})),
    });
}
