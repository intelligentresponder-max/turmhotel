// „Digitaler Service“: zeigt Gästen, was sie uns digital mitteilen können, mit einem Beispiel zum Antippen.
// Das Beispiel sendet nichts. Die echte Seite liegt hinter dem QR-Code im Zimmer (zimmer.html).
// Zeiten wie in js/zimmerservice.js, dort ändern und hier nachziehen.
const ZEITEN = [
  [9, 11],
  [11, 13],
  [13, 15],
];
export function start(turm) {
  const { el, $ } = turm;
  turm.bei("sprache", () => {
    const S = turm.service(),
      feld = $("sv-zeiten");
    $("sv-wann").textContent = S.wann;
    feld.querySelectorAll("button").forEach((b) => b.remove());
    $("sv-antwort").textContent = "";
    for (const t of [...ZEITEN.map(([a, b]) => `\u2066${a}:00 – ${b}:00\u2069`), S.egal, S.nein]) {
      const k = el("button", { type: "button", className: "wahl", ariaPressed: "false" }, t);
      k.onclick = () => {
        feld.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", b === k));
        $("sv-antwort").textContent = `${S.danke} ${S.notiert} ${t}. ${S.bemuehen}`;
      };
      feld.append(k);
    }
    $("sv-mehr").replaceChildren(
      ...["w_handtuecher", "w_verbrauch", "w_duftfrei", "w_sonder", "abreise", "defekt", "fb"].map(
        (k) => el("li", {}, S[k]),
      ),
    );
  });
}
