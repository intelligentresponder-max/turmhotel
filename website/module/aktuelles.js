// Hinweis-Streifen unter der Kopfzeile. Inhalt in aktuelles.json, läuft von selbst ab.
// Eintrag: { "von": "2027-03-01", "bis": "2027-03-05", "text": { "de": "…", "en": "…" }, "link": "https://…" }
export async function start(turm) {
  const d = await turm.daten("aktuelles.json");
  const heute = turm.frankfurt().tag.toISOString().slice(0, 10);
  const offen = (d.hinweise || []).filter((h) => h.von <= heute && heute <= h.bis && h.text);
  if (!offen.length) return;
  const kasten = turm.el("aside", { id: "aktuelles", "aria-label": "Info" });
  document.querySelector("header").after(kasten);
  turm.bei("sprache", (l) =>
    kasten.replaceChildren(
      ...offen.map((h) => {
        const t = h.text[l] || h.text.en || h.text.de;
        return turm.el(
          "p",
          {},
          /^https:\/\//.test(h.link || "") ? turm.el("a", { href: h.link }, t) : t,
        );
      }),
    ),
  );
}
