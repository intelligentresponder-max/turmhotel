// Hell oder dunkel, Schriftgröße, starker Kontrast. Gespeichert nur auf dem Gerät.
const TEXT = {
  de: [
    "Anzeige",
    "Farben",
    ["Automatisch", "Hell", "Dunkel"],
    "Schrift",
    ["Normal", "Groß", "Sehr groß"],
    "Starker Kontrast",
  ],
  en: [
    "Display",
    "Colors",
    ["Automatic", "Light", "Dark"],
    "Text size",
    ["Normal", "Large", "Very large"],
    "High contrast",
  ],
  fr: [
    "Affichage",
    "Couleurs",
    ["Automatique", "Clair", "Sombre"],
    "Texte",
    ["Normal", "Grand", "Très grand"],
    "Contraste élevé",
  ],
  es: [
    "Pantalla",
    "Colores",
    ["Automático", "Claro", "Oscuro"],
    "Texto",
    ["Normal", "Grande", "Muy grande"],
    "Alto contraste",
  ],
};
export function start(turm) {
  if (!("popover" in HTMLElement.prototype)) return;
  const w = { farbe: 0, schrift: 0, kontrast: false, ...turm.merke("anzeige") };
  const wurzel = document.documentElement;
  const knopf = turm.el("button", { type: "button", id: "anzeige-knopf" });
  const feld = turm.el("div", { id: "anzeige", popover: "auto", role: "dialog" });
  knopf.popoverTargetElement = feld;
  turm.$("fussknoepfe").after(knopf, feld);
  const setze = () => {
    ["auto", "light", "dark"].forEach((n, i) => i === w.farbe && (wurzel.dataset.theme = n));
    wurzel.style.fontSize = [100, 115, 130][w.schrift] + "%";
    wurzel.classList.toggle("kontrast", w.kontrast);
    turm.merke("anzeige", w);
  };
  const wahl = (titel, namen, k) =>
    turm.el(
      "fieldset",
      {},
      turm.el("legend", {}, titel),
      ...namen.map((n, i) => {
        const r = turm.el("input", {
          type: "radio",
          name: "a-" + k,
          checked: w[k] === i,
          onchange: () => {
            w[k] = i;
            setze();
          },
        });
        return turm.el("label", { className: "haken" }, r, n);
      }),
    );
  turm.bei("sprache", (l) => {
    const t = turm.wort(TEXT, "darstellung");
    knopf.textContent = t[0];
    feld.setAttribute("aria-label", t[0]);
    const k = turm.el("input", {
      type: "checkbox",
      checked: w.kontrast,
      onchange: (e) => {
        w.kontrast = e.target.checked;
        setze();
      },
    });
    feld.replaceChildren(
      wahl(t[1], t[2], "farbe"),
      wahl(t[3], t[4], "schrift"),
      turm.el("label", { className: "haken" }, k, t[5]),
    );
  });
  setze();
}
