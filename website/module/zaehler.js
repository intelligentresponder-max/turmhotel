// Besucherzähler wie bei Top Wash, ohne Cookies und ohne Kennung (Dienst: GoatCounter).
// Einschalten: in einstellungen.js bei „zaehler“ den Namen eintragen. Der Satz im Datenschutz erscheint dann von selbst.
// Eigenes Gerät nicht mitzählen: ?zaehlen=aus, wieder mitzählen: ?zaehlen=an
export function start(turm) {
  const name = turm.HOTEL.zaehler;
  if (!name || globalThis.VORSCHAU) return;
  const wahl = new URLSearchParams(location.search).get("zaehlen");
  if (wahl === "aus" || wahl === "an") turm.merke("zaehlen", wahl);
  if (turm.merke("zaehlen") === "aus") return;
  const zaehle = (was, klick) => {
    new Image().src = `https://${name}.goatcounter.com/count?p=${encodeURIComponent(was)}${klick ? "&e=true" : ""}&rnd=${Math.random().toString(36).slice(2)}`;
  };
  zaehle("/website/");
  turm.bei("sprache", (l) => zaehle("sprache-" + l, true));
  document.addEventListener("click", (e) => {
    const a = e.target.closest("a, #teilen"),
      h = a?.getAttribute("href") || "";
    if (!a) return;
    const was =
      a.id === "teilen"
        ? "teilen"
        : h.startsWith("tel:")
          ? "anruf"
          : h.startsWith("mailto:")
            ? "email"
            : h.includes("secure-hotel-booking")
              ? "buchung"
              : "";
    if (was) zaehle(was, true);
  });
}
