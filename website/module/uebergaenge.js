// Weicher Übergang beim Sprachwechsel. Wer weniger Bewegung eingestellt hat, sieht keinen.
export function start(turm) {
  if (!document.startViewTransition) return;
  turm.wechsel = (tun) => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return tun();
    const w = document.startViewTransition(tun);
    w.ready.catch(() => {}); // übersprungen, weil schon der nächste Wechsel kam
    return w.updateCallbackDone;
  };
}
