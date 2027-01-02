// Vorlage für eine neue Funktion. Kopieren, umbenennen, in einstellungen.js eine Zeile ergänzen.
// Geht hier etwas schief, läuft der Rest der Seite weiter.
const TEXT = { de: "Hallo", en: "Hello", fr: "Bonjour", es: "Hola" };

export function start(turm) {
  const p = turm.el("p");
  document.querySelector("footer").append(p);
  // „sprache“ kommt beim Start und bei jedem Sprachwechsel.
  turm.bei("sprache", (l) => (p.textContent = TEXT[l] || TEXT.en));
}
