// Öffnet Wegweiser, Magazin und Team-Werkzeuge innerhalb der Seite. Adresse: #name, zum Beispiel aus einem QR-Code.
// #team und alle Werkzeuge mit team: true öffnen erst nach dem Zugangscode.
import { WERKZEUGE } from "../einstellungen.js";
import { stimmt } from "./zugang.js";
export function start(turm) {
  const { el, $ } = turm,
    soll = turm.HOTEL.zugang;
  const offen = () => !!soll && turm.merke("zugang") === soll;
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
  let ziel = "";
  async function anmelden(code) {
    const U = turm.texte();
    if (!soll) return ($("sv-meldung").textContent = U.svZu);
    if (!(await stimmt(code, soll).catch(() => false)))
      return ($("sv-meldung").textContent = U.svFalsch);
    turm.merke("zugang", soll);
    $("sv-code").value = $("sv-meldung").textContent = "";
    location.hash = ziel || "housekeeping";
    ziel = "";
  }
  $("separee").onsubmit = (e) => {
    e.preventDefault();
    anmelden($("sv-code").value);
  };
  function zeige() {
    // QR-Ausweis: Code sofort aus der Adresse nehmen
    const ausweis = /^#zugang=(.{8,40})$/.exec(location.hash);
    if (ausweis) {
      history.replaceState(null, "", "#service");
      $("separee").scrollIntoView();
      anmelden(ausweis[1]);
      return;
    }
    const name = decodeURIComponent(location.hash.slice(1)),
      w = Object.hasOwn(WERKZEUGE, name) && WERKZEUGE[name],
      U = turm.texte();
    if (!w && name !== "team") {
      if (fenster.open) fenster.close();
      flaeche.replaceChildren();
      return;
    }
    if ((!w || w.team) && !offen()) {
      // Erst der Code: zum Eingabefeld auf der Seite, das Ziel bleibt gemerkt
      ziel = name;
      if (fenster.open) fenster.close();
      flaeche.replaceChildren();
      history.replaceState(null, "", "#service");
      $("separee").scrollIntoView();
      $("sv-meldung").textContent = soll ? "" : U.svZu;
      if (soll) $("sv-code").focus({ preventScroll: true });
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
        el(
          "p",
          {},
          el(
            "button",
            {
              type: "button",
              className: "knopf",
              id: "abmelden",
              onclick: () => {
                turm.merke("zugang", "");
                location.hash = "service";
              },
            },
            U.svAb,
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
