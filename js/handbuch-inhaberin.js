// handbuch-inhaberin.js: Beispielrechnung und QR-Codes für handbuch-inhaberin.html. Speichert und sendet nichts.
(function () {
  const zahl = (feld) => Math.max(0, Number(feld.value) || 0);
  const text = (wert) => Math.round(wert).toLocaleString("de-DE");
  function rechnen() {
    const minuten = [...document.querySelectorAll("[data-min]")].reduce((s, f) => s + zahl(f), 0);
    const stunden = (minuten * 365) / 60;
    document.getElementById("e-tag").textContent = text(minuten) + " Minuten";
    document.getElementById("e-jahr").textContent = text(stunden) + " Stunden";
    document.getElementById("e-euro").textContent =
      text(stunden * zahl(document.getElementById("stunde"))) + " €";
  }
  document.querySelector(".rechner").addEventListener("input", rechnen);
  rechnen();
  document.querySelectorAll("[data-qr]").forEach((e) => {
    const qr = qrcode(0, "M");
    qr.addData(e.dataset.qr);
    qr.make();
    e.innerHTML = qr.createSvgTag({ cellSize: 4, margin: 8, scalable: true });
  });
})();
