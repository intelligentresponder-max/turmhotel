/* Prüft die Logik der Kühlschrank-Brücke. Aufruf: node scripts/kuehlschrank-pruefung.js
   Alles simuliert, keine echten Zimmer, Gäste oder Geräte. */
"use strict";
const B = require("../kuehlschrank/bruecke-kern.js");

const ARTIKEL = {
  11: { name: "Chips", preis: 250 },
  12: { name: "Wasser", preis: 200 },
};
const t = (tag, h, m = 0) => new Date(2027, 0, tag, h, m).getTime();
let fehler = 0;
let anzahl = 0;
function pruefe(name, ist, soll) {
  anzahl++;
  const gut = JSON.stringify(ist) === JSON.stringify(soll);
  if (!gut) fehler++;
  console.log((gut ? "ok    " : "FEHLER ") + name + (gut ? "" : ` ist ${JSON.stringify(ist)}, soll ${JSON.stringify(soll)}`));
}
function aufbau() {
  const b = B.neueBruecke(ARTIKEL);
  const k = B.neuerSchrank({ 11: 5, 12: 5, 99: 5 });
  const s = B.neuesSuite8();
  s.einchecken("Zimmer A");
  b.checkIn({
    id: 1,
    zimmer: "Zimmer A",
    kennungen: { qr: "qr-a", code: "482913", karte: "karte-a" },
    anreise: t(4, 15),
    gueltigBis: B.checkoutZeit(t(6, 0)),
  });
  return { b, k, s };
}
function nimm(x, kennung, zeit, plu = 11, menge = 1) {
  const f = x.b.freigeben(kennung, zeit);
  if (!f.ok) return f;
  x.k.oeffnen(f.freigabe);
  x.k.nimm(plu, menge, zeit);
  x.k.schliessen();
  return f;
}

let x = aufbau();
for (const art of ["qr-a", "482913", "karte-a"]) nimm(x, art, t(5, 3));
pruefe("QR, Code und Karte öffnen", x.k.offeneEntnahmen().length, 3);
pruefe("Kassenfehler, solange niemand abholt", x.k.kassenfehler(), true);
x.b.abholen(x.k);
pruefe("Nach dem Abholen kein Kassenfehler", x.k.kassenfehler(), false);
x.b.buchen(x.s);
pruefe("Drei Posten auf dem Zimmer", x.s.konten["Zimmer A"].posten.length, 3);
pruefe("Uhrzeit 3 Uhr bleibt erhalten", new Date(x.s.konten["Zimmer A"].posten[0].zeit).getHours(), 3);
x.b.abholen(x.k);
x.b.buchen(x.s);
pruefe("Zweiter Lauf bucht nichts doppelt", x.s.konten["Zimmer A"].posten.length, 3);

x = aufbau();
pruefe("Abreisetag 10:59 gültig", x.b.pruefe("482913", t(6, 10, 59)).ok, true);
pruefe("Abreisetag 11:00 abgelaufen", x.b.pruefe("482913", t(6, 11)).ok, false);
pruefe("Vor der Anreise gesperrt", x.b.pruefe("482913", t(4, 14)).ok, false);
pruefe("Falscher Code gesperrt", x.b.pruefe("000000", t(5, 3)).ok, false);
pruefe("Zimmername allein öffnet nicht", x.b.pruefe("Zimmer A", t(5, 3)).ok, false);
x.b.checkOut(1, t(5, 7));
pruefe("Früher Check-out sperrt sofort", x.b.pruefe("qr-a", t(5, 7, 1)).ok, false);
pruefe("Doppelte Kennung wird abgelehnt",
  (() => {
    const y = aufbau();
    return y.b.checkIn({ id: 2, zimmer: "Zimmer B", kennungen: { code: "482913" }, anreise: 0, gueltigBis: 1 }).ok;
  })(), false);
x.b.checkIn({
  id: 2,
  zimmer: "Zimmer A", kennungen: { karte: "karte-a" }, anreise: t(5, 15), gueltigBis: t(7, 11) });
pruefe("Karte gilt danach für den neuen Gast", x.b.pruefe("karte-a", t(5, 16)).aufenthalt.id, 2);

x = aufbau();
nimm(x, "qr-a", t(5, 3));
x.s.setze("pause");
x.b.abholen(x.k);
x.b.buchen(x.s);
pruefe("Tagesabschluss: Eintrag wartet", x.b.speicher.buch.E1.status, "wartet");
x.s.setze("bereit");
x.b.buchen(x.s);
pruefe("Danach automatisch gebucht", x.b.speicher.buch.E1.status, "gebucht");

x = aufbau();
nimm(x, "qr-a", t(5, 3));
x.b.abholen(x.k);
x.s.setze("antwort-weg");
x.b.buchen(x.s);
x.s.setze("bereit");
x.b.buchen(x.s);
pruefe("Unklare Antwort: nicht blind wiederholt", [x.b.speicher.buch.E1.status, x.s.konten["Zimmer A"].posten.length], ["klären", 1]);

x = aufbau();
nimm(x, "qr-a", t(5, 3));
const neustart = { b: B.neueBruecke(ARTIKEL, JSON.parse(JSON.stringify(x.b.speicher))), k: x.k, s: x.s };
neustart.b.abholen(x.k);
neustart.b.buchen(x.s);
pruefe("Nach Neustart der Brücke geht nichts verloren", x.s.konten["Zimmer A"].posten.length, 1);

x = aufbau();
nimm(x, "qr-a", t(5, 3), 11, 2);
x.b.abholen(x.k);
pruefe("Zwei genommen, zwei berechnet", x.b.speicher.buch.E1.betrag, 500);
x.s.auschecken("Zimmer A");
x.b.buchen(x.s);
pruefe("Leeres Zimmer wird nie gebucht", [x.b.speicher.buch.E1.status, x.s.konten["Zimmer A"].posten.length], ["klären", 0]);

x = aufbau();
nimm(x, "qr-a", t(5, 3), 99);
x.b.abholen(x.k);
pruefe("Unbekannter Artikel: klären", x.b.speicher.buch.E1.status, "klären");

x = aufbau();
nimm(x, "qr-a", t(5, 3));
nimm(x, "qr-a", t(5, 1));
x.b.abholen(x.k);
pruefe("Auswertung nach Uhrzeit", x.b.auswertung(t(5, 0), t(6, 0)).map((e) => new Date(e.zeit).getHours()), [1, 3]);
x.b.anRezeption();
pruefe("Von Hand abgehakt", x.b.vonHand("E1", "K1"), true);
pruefe("Zweites Abhaken geht nicht", x.b.vonHand("E1", "K1"), false);
x.b.buchen(x.s);
pruefe("Von Hand Gebuchtes bucht die Brücke nicht noch einmal", x.s.konten["Zimmer A"].posten.length, 0);
x.k.schliessen();
pruefe("Geschlossener Schrank gibt nichts heraus", x.k.nimm(11, 1, 0), null);

/* ---------- Funde aus der Prüfung vom 02.01.2027 ---------- */
const gast2 = {
  id: 2,
  zimmer: "Zimmer A",
  kennungen: { karte: "karte-2" },
  anreise: t(5, 15),
  gueltigBis: t(7, 11),
};
const kopie = (o) => JSON.parse(JSON.stringify(o));
const posten = (y) => y.s.konten["Zimmer A"].posten.length;

x = aufbau();
nimm(x, "qr-a", t(5, 3));
x.b.abholen(x.k);
x.s.setze("getrennt");
x.b.buchen(x.s);
x.b.checkOut(1, t(5, 9));
x.b.checkIn(gast2);
x.s.setze("bereit");
x.b.buchen(x.s);
pruefe(
  "Der nächste Gast zahlt nie für den alten",
  [x.b.speicher.buch.E1.status, posten(x)],
  ["klären", 0],
);

x = aufbau();
let platte;
let b2 = B.neueBruecke(ARTIKEL, kopie(x.b.speicher), (s) => {
  platte = kopie(s);
});
nimm({ b: b2, k: x.k }, "qr-a", t(5, 3));
b2.abholen(x.k);
pruefe("Vor dem Quittieren gesichert", Object.keys(platte.buch), ["E1"]);
try {
  b2.buchen({
    bucheMinibar(b) {
      x.s.bucheMinibar(b);
      throw new Error("Absturz");
    },
  });
} catch {
  /* gewollt */
}
b2 = B.neueBruecke(ARTIKEL, platte);
b2.buchen(x.s);
pruefe(
  "Absturz beim Buchen: nie doppelt",
  [b2.speicher.buch.E1.status, posten(x)],
  ["klären", 1],
);

x = aufbau();
let voll = false;
b2 = B.neueBruecke(ARTIKEL, kopie(x.b.speicher), () => {
  if (voll) throw new Error("Speicher voll");
});
nimm({ b: b2, k: x.k }, "qr-a", t(5, 3));
voll = true;
try {
  b2.abholen(x.k);
} catch {
  /* gewollt */
}
pruefe(
  "Sichern schlägt fehl: bleibt am Schrank",
  x.k.offeneEntnahmen().length,
  1,
);

x = aufbau();
nimm(x, "qr-a", t(5, 3));
x.b.abholen(x.k);
const k2 = B.neuerSchrank({ 11: 5 });
nimm({ b: x.b, k: k2 }, "qr-a", t(5, 4));
pruefe(
  "Schrank zählt neu: Entnahme wird geklärt, nicht verschluckt",
  x.b.abholen(k2).map((e) => e.status),
  ["klären"],
);

x = aufbau();
const auf = x.b.freigeben("qr-a", t(5, 3), x.k);
x.k.oeffnen(auf.freigabe);
pruefe(
  "Offene Tür: keine zweite Anmeldung",
  x.b.freigeben("karte-a", t(5, 3), x.k).ok,
  false,
);
x.k.nimm(11, 1, t(5, 4));
x.b.abholen(x.k);
pruefe(
  "Tür zu lange offen: klären",
  x.b.speicher.buch.E1.grund,
  "Die Tür war zu lange offen",
);

x = aufbau();
pruefe(
  "Zimmer noch vergeben: kein zweiter Check-in",
  x.b.checkIn(gast2).ok,
  false,
);
const schlecht = [
  { ...gast2, id: 1, zimmer: "Zimmer B" },
  { ...gast2, zimmer: "Zimmer B", gueltigBis: undefined },
  { ...gast2, zimmer: "Zimmer B", kennungen: { karte: undefined } },
  { ...gast2, zimmer: "Zimmer B", kennungen: {} },
];
pruefe(
  "Unvollständiger Check-in wird abgelehnt",
  schlecht.map((a) => x.b.checkIn(a).ok),
  [false, false, false, false],
);
pruefe("Leere Lesung öffnet nicht", x.b.pruefe(undefined, t(5, 3)).ok, false);
pruefe(
  "Alte Karte nach Ablauf wieder nutzbar",
  x.b.checkIn({
    ...gast2,
    kennungen: { karte: "karte-a" },
    anreise: t(6, 15),
  }).ok,
  true,
);

x = aufbau();
nimm(x, "qr-a", t(5, 3));
x.b.abholen(x.k);
x.b.anRezeption();
x.b.buchen(x.s);
pruefe("Zurück auf Brücke: Handposten bleiben bei der Rezeption", posten(x), 0);

console.log(`\n${anzahl - fehler} von ${anzahl} ok`);
process.exit(fehler ? 1 : 0);
