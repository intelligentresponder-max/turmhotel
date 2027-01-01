// dienst.js: Verbindung zum Google-Skript des Hotels (Ordner google-skript/).
// Das Skript legt Fotos in Google Drive ab und verschickt Push-Nachrichten.
//
// PLATZHALTER: Solange "DUMMY" in der Adresse steht, wird nichts gesendet.
// Nach dem Einrichten hier die echte Web-App-Adresse eintragen.
const DIENST_URL = "https://script.google.com/macros/s/DUMMY-BITTE-ERSETZEN/exec";
const DIENST_AN = !DIENST_URL.includes("DUMMY");

// QR-Ausweis: "KÜRZEL.PRÜFCODE". Das Skript prüft den Code, die App liest daraus nur das Kürzel.
const AUSWEIS_OK = /^[A-Za-z0-9]{1,8}\.[A-Za-z0-9_-]{8,64}$/;
function meinAusweis() {
  const a = localStorage.getItem("hk_ausweis") || "";
  return AUSWEIS_OK.test(a) ? a : "";
}
function ausweisKuerzel(ausweis) {
  return String(ausweis || "")
    .split(".")[0]
    .toUpperCase();
}

// Anfrage an das Skript. text/plain vermeidet die Vorab-Anfrage, die Google-Skripte nicht beantworten.
async function dienst(aktion, daten, ausweis) {
  if (!DIENST_AN) throw new Error("Google-Dienst ist noch nicht eingerichtet");
  const res = await fetch(DIENST_URL, {
    method: "POST",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify({ ...daten, aktion: aktion, ausweis: ausweis || meinAusweis() }),
  });
  if (!res.ok) throw new Error("Dienst HTTP " + res.status);
  const antwort = await res.json();
  if (!antwort.ok) throw new Error("Dienst: " + (antwort.fehler || "unbekannter Fehler"));
  return antwort;
}
