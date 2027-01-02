// Alles, was sich am Hotel oder an der Technik ändert, steht hier. Sonst muss nichts angefasst werden.
export const HOTEL = {
  entwurf: true, // false = Entwurf-Streifen weg, Adressen für Suchmaschinen an (siehe README, Livegang)
  adresse: "https://www.turmhotel-frankfurt.de/",
  buchung: "https://www.secure-hotel-booking.com/smart/Turm-Hotel/21PC/{sprache}/",
  buchungSprachen: ["de", "en", "fr", "es"], // übrige Sprachen landen auf der englischen Buchungsseite
  telefon: "+49 (0)69 15 40 50",
  mail: "rooms@turmhotel-frankfurt.de",
  fruehstueckPreis: 18,
  fruehstueckWoche: ["6:30", "10:00"],
  fruehstueckFrei: ["7:00", "11:00"], // Samstag, Sonntag, hessische Feiertage
  rezeption: ["6:45", "22:00"],
  zugang:
    "fc9b9463f7e2a60fdc5c21eb94aac5ac:7ef0ec0e1ca44b62ca822d3d8b10c57dcf96b3f5ceea6264dad71ff0da52cfaf", // Prüfwert für den Team-Bereich aus zugang.html, nie der Code selbst. Leer = Bereich bleibt zu
  zaehler: "turmhotel", // Name bei GoatCounter, zum Beispiel "turmhotel". Leer = es wird nichts gezählt
  kiSchluessel: "", // Testschlüssel von Google für das Modul kiWerkzeuge, leer = aus
};

// Neue Sprache: Datei in texte/ anlegen, hier eine Zeile. Sie erscheint dann in der Auswahl neben den Flaggen.
export const SPRACHEN = {
  de: () => import("./texte/de.js"),
  en: () => import("./texte/en.js"),
  fr: () => import("./texte/fr.js"),
  es: () => import("./texte/es.js"),
  it: () => import("./texte/it.js"),
  nl: () => import("./texte/nl.js"),
  pl: () => import("./texte/pl.js"),
  pt: () => import("./texte/pt.js"),
  tr: () => import("./texte/tr.js"),
  zh: () => import("./texte/zh.js"),
  ja: () => import("./texte/ja.js"),
  he: () => import("./texte/he.js"),
};

// Werkzeuge, die innerhalb der Seite öffnen. Aufruf über #name, zum Beispiel aus einem QR-Code.
// team: true = öffnet nur nach Eingabe des Zugangscodes (module/zugang.js).
export const WERKZEUGE = {
  wegweiser: { datei: "../wegweiser.html", text: "wegOeffnen" },
  magazin: { datei: "../magazin/", text: "magazin" },
  housekeeping: {
    team: true,
    datei: "../housekeeping/housekeeping-v3.html",
    name: "Housekeeping",
    zweck: "Zimmer, Status, Zettel",
  },
  facility: {
    team: true,
    datei: "../facility.html",
    name: "Facility",
    zweck: "Technik-Tickets und Defekte",
  },
  callcenter: {
    team: true,
    datei: "../info/callcenter/",
    name: "Callcenter-Briefing",
    zweck: "Auskunftsblatt für Anrufe",
  },
  "handbuch-housekeeping": {
    team: true,
    datei: "../handbuch.html",
    name: "Handbuch Housekeeping",
    zweck: "So funktioniert der Manager",
  },
  "handbuch-rezeption": {
    team: true,
    datei: "",
    name: "Rezeptionshandbuch",
    zweck: "In Vorbereitung",
  },
};

// Neue Funktion: module/VORLAGE.js kopieren, hier eine Zeile. Ausschalten: Zeile mit // davor.
export const MODULE = {
  gaeste: () => import("./module/gaeste.js"),
  service: () => import("./module/service.js"),
  willkommen: () => import("./module/willkommen.js"),
  werkzeuge: () => import("./module/werkzeuge.js"),
  aktuelles: () => import("./module/aktuelles.js"),
  darstellung: () => import("./module/darstellung.js"),
  vorlesen: () => import("./module/vorlesen.js"),
  teilen: () => import("./module/teilen.js"),
  uebergaenge: () => import("./module/uebergaenge.js"),
  zaehler: () => import("./module/zaehler.js"),
  app: () => import("./module/app.js"),
  kiWerkzeuge: () => import("./module/ki-werkzeuge.js"),
};
