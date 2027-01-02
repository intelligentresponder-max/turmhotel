import { pruefwert } from "./module/zugang.js";
const $ = (id) => document.getElementById(id);
const ZEICHEN = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // ohne I, O, 0 und 1, damit nichts verwechselt wird
$("neu").onclick = async () => {
  if (!globalThis.crypto?.subtle)
    return ($("neu").textContent =
      "Geht hier nicht. Bitte die Datei am PC in Chrome oder Edge öffnen.");
  const roh = [...crypto.getRandomValues(new Uint8Array(16))].map((b) => ZEICHEN[b % 32]).join("");
  $("code").textContent = roh.match(/.{4}/g).join("-");
  const q = qrcode(0, "M");
  q.addData("https://intelligentresponder-max.github.io/turmhotel/website/#zugang=" + roh);
  q.make();
  $("qr").innerHTML = q.createSvgTag({ cellSize: 4, margin: 16, scalable: true });
  $("wert").value = await pruefwert(roh);
  $("ergebnis").hidden = false;
  $("meldung").textContent = "";
};
$("druck").onclick = () => print();
$("kopie").onclick = async () => {
  $("wert").select();
  try {
    await navigator.clipboard.writeText($("wert").value);
    $("meldung").textContent = "Kopiert";
  } catch {
    $("meldung").textContent = "Bitte von Hand kopieren";
  }
};
