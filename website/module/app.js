// Seite als App auf den Startbildschirm legen und ohne Internet öffnen (sw.js).
const TEXT = {
  de: ["Als App speichern", "Kein Internet: Sie sehen die zuletzt gespeicherte Fassung."],
  en: ["Save as app", "No internet: you are seeing the last saved version."],
  fr: ["Enregistrer comme appli", "Pas d’internet : vous voyez la dernière version enregistrée."],
  es: ["Guardar como app", "Sin internet: está viendo la última versión guardada."],
};
export function start(turm) {
  let t = TEXT.de,
    frage = null;
  const k = turm.el("button", { type: "button", id: "installieren", hidden: true });
  const netz = turm.el("p", { id: "netz", role: "status" });
  document.querySelector("footer p").append(k);
  document.querySelector("header").after(netz);
  const zeige = () => {
    netz.textContent = navigator.onLine ? "" : t[1];
  };
  turm.bei("sprache", (l) => {
    t = TEXT[l] || TEXT.en;
    k.textContent = t[0];
    zeige();
  });
  addEventListener("online", zeige);
  addEventListener("offline", zeige);
  addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    frage = e;
    k.hidden = false;
  });
  k.onclick = async () => {
    k.hidden = true;
    await frage?.prompt();
  };
  // In der Vorschau-Datei und in abgeschotteten Fenstern ist das Speichern verboten. Die Seite läuft dort normal weiter.
  if (globalThis.VORSCHAU || !("serviceWorker" in navigator) || !isSecureContext) return;
  return navigator.serviceWorker.register("sw.js").catch((e) => {
    if (e.name !== "SecurityError") throw e;
  });
}
