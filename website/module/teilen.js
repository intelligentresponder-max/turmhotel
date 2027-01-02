// Seite über das Teilen-Menü des Handys weitergeben, sonst Link kopieren.
const TEXT = {
  de: ["Seite teilen", "Link kopiert"],
  en: ["Share page", "Link copied"],
  fr: ["Partager la page", "Lien copié"],
  es: ["Compartir página", "Enlace copiado"],
};
export function start(turm) {
  let t = TEXT.de;
  const k = turm.el("button", { type: "button", id: "teilen" });
  document.querySelector("footer p").append(k);
  turm.bei("sprache", (l) => (k.textContent = (t = TEXT[l] || TEXT.en)[0]));
  k.onclick = async () => {
    const url = location.href.split("#")[0];
    try {
      if (navigator.share) return await navigator.share({ title: document.title, url });
      await navigator.clipboard.writeText(url);
      k.textContent = t[1];
      setTimeout(() => (k.textContent = t[0]), 2500);
    } catch {
      /* abgebrochen */
    }
  };
}
