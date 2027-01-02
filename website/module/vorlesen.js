// Liest einen Abschnitt vor. Nur mit Stimmen, die auf dem Gerät liegen, es geht kein Text ins Internet.
const TEXT = {
  de: ["Vorlesen", "Stopp"],
  en: ["Read aloud", "Stop"],
  fr: ["Lire à voix haute", "Arrêter"],
  es: ["Leer en voz alta", "Parar"],
};
export function start(turm) {
  const s = window.speechSynthesis;
  if (!s) return;
  const teile = ["hotel", "fruehstueck", "business", "lounge", "anreise"];
  const knoepfe = teile.map((id) => {
    const k = turm.el("button", { type: "button", className: "vorlesen", hidden: true });
    document.querySelector(`[aria-labelledby=${id}] .lesen`).prepend(k);
    return k;
  });
  let l = "de",
    an = -1;
  const stimme = () => s.getVoices().find((v) => v.localService && v.lang.slice(0, 2) === l);
  const zeige = () =>
    knoepfe.forEach((k, i) => {
      k.hidden = !stimme();
      k.textContent = turm.wort(TEXT, "vorlesen")[i === an ? 1 : 0];
    });
  const stopp = () => {
    an = -1;
    s.cancel();
    zeige();
  };
  knoepfe.forEach(
    (k, i) =>
      (k.onclick = () => {
        if (an === i) return stopp();
        stopp();
        const worte = [
          ...document.querySelectorAll(
            `[aria-labelledby=${teile[i]}] .lesen :is(h3, h4, p, li, .linie)`,
          ),
        ]
          .filter((e) => e.offsetParent)
          .map((e) => e.textContent.trim());
        const u = new SpeechSynthesisUtterance(worte.join(". "));
        u.voice = stimme();
        u.lang = u.voice.lang;
        u.onend = u.onerror = () => {
          if (an === i) {
            an = -1;
            zeige();
          }
        };
        an = i;
        zeige();
        s.speak(u);
      }),
  );
  s.addEventListener?.("voiceschanged", zeige);
  addEventListener("pagehide", () => s.cancel());
  turm.bei("sprache", (neu) => {
    l = neu;
    stopp();
  });
}
