// Öffnet Wegweiser, Magazin und Team-Werkzeuge innerhalb der Seite. Adresse: #name, zum Beispiel aus einem QR-Code.
// #team zeigt die Übersicht. Die Übersicht ist kein Schloss: Den Zugang schützt jedes Werkzeug selbst.
import { WERKZEUGE } from "../einstellungen.js";
export function start(turm) {
  const { el } = turm;
  const titel = el("h2", { id: "app-t" }),
    zurueck = el("a", { className: "knopf", href: "#start" }),
    flaeche = el("div", { className: "appinhalt" });
  const fenster = el(
    "dialog",
    { id: "app", "aria-labelledby": "app-t" },
    el("div", { className: "appkopf" }, titel, zurueck),
    flaeche,
  );
  document.body.append(fenster);
  const hinweis = (t) => flaeche.replaceChildren(el("p", {}, t));
  function zeige() {
    const name = decodeURIComponent(location.hash.slice(1)),
      w = Object.hasOwn(WERKZEUGE, name) && WERKZEUGE[name],
      U = turm.texte();
    if (!w && name !== "team") {
      if (fenster.open) fenster.close();
      flaeche.replaceChildren();
      return;
    }
    zurueck.textContent = w?.team ? "Team-Übersicht" : U.zurApp;
    zurueck.href = w?.team ? "#team" : w ? "#willkommen" : "#start";
    titel.textContent = w ? w.name || U[w.text] : "Team";
    flaeche.className = w?.datei && !globalThis.VORSCHAU ? "" : "appinhalt";
    if (!w)
      flaeche.replaceChildren(
        el(
          "div",
          { className: "kacheln" },
          ...Object.entries(WERKZEUGE)
            .filter(([, x]) => x.team)
            .map(([k, x]) =>
              el(
                "a",
                { className: "kachel", href: "#" + k },
                el("h3", {}, x.name),
                el("p", {}, x.zweck),
              ),
            ),
        ),
      );
    else if (!w.datei) hinweis(w.zweck + ".");
    else if (globalThis.VORSCHAU) hinweis(U.vorschau);
    else if (flaeche.firstChild?.dataset?.name !== name) {
      const f = el("iframe", {
        src: w.datei + (w.team ? "" : "?lang=" + document.documentElement.lang),
        title: titel.textContent,
      });
      f.dataset.name = name;
      flaeche.replaceChildren(f);
    }
    if (!fenster.open) fenster.showModal();
  }
  fenster.addEventListener("cancel", (e) => {
    e.preventDefault();
    location.hash = zurueck.hash;
  });
  addEventListener("hashchange", zeige);
  turm.bei("sprache", zeige);
}
