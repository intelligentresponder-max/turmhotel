// Prüft den Zugangscode für den Team-Bereich. In einstellungen.js steht nur ein Prüfwert, nie der Code.
// Neuen Code erzeugen: zugang.html. Wechselt der Prüfwert, müssen sich alle Geräte neu anmelden.
// Grenze: Diese Abfrage schützt den Bereich auf dieser Website. Sie ersetzt keine Anmeldung in den Werkzeugen selbst.
const RUNDEN = 300000;
const hex = (b) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");
export const saeubern = (code) => code.toUpperCase().replace(/[^A-Z0-9]/g, "");
export async function pruefwert(code, salz = hex(crypto.getRandomValues(new Uint8Array(16)))) {
  const roh = (t) => new TextEncoder().encode(t);
  const k = await crypto.subtle.importKey("raw", roh(saeubern(code)), "PBKDF2", false, [
    "deriveBits",
  ]);
  return (
    salz +
    ":" +
    hex(
      await crypto.subtle.deriveBits(
        { name: "PBKDF2", hash: "SHA-256", salt: roh(salz), iterations: RUNDEN },
        k,
        256,
      ),
    )
  );
}
export const stimmt = async (code, soll) =>
  !!soll && (await pruefwert(code, soll.split(":")[0])) === soll;
