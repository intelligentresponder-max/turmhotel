// Gemeinsame Saison-Logik (Vorschau, Gästemappe, Schwarzes Brett). Gestaltung: css/saison.css.
// Im <head> ohne defer einbinden, damit die Saison vor dem ersten Anzeigen feststeht.
//
// Saison nach Datum des Geräts: bis 26.12. Weihnachten, 27.–31.12. Jahreswechsel, 1.–6.1. Neujahr,
// sonst neutral = nichts sichtbar. Zum Prüfen: ?datum=JJJJ-MM-TT anhängen.
// Ohne JavaScript bleibt die neutrale Fassung stehen.
//
// Die Seite liefert die Plätze, dieses Skript füllt sie:
//   <div class="schnee" id="schnee" aria-hidden="true"></div>
//   <svg class="baum" viewBox="0 0 240 300" aria-hidden="true"></svg>
//   <button type="button" id="schnee-knopf" hidden> mit .wenn-laeuft und .wenn-pause </button>
(function () {
  var m = location.search.match(/[?&]datum=(\d{4})-(\d{2})-(\d{2})(?:&|$)/);
  var d = m ? new Date(+m[1], +m[2] - 1, +m[3]) : new Date();
  var monat = d.getMonth() + 1;
  var tag = d.getDate();
  var jahr = d.getFullYear();
  var s = "neutral";
  if (monat === 12) s = tag <= 26 ? "weihnachten" : "rutsch";
  if (monat === 1 && tag <= 6) s = "neujahr";

  var texte = {
    weihnachten: {
      gruss: "Frohe Weihnachten",
      edition: "Weihnachtsedition " + jahr,
      z1: "Frohe",
      z2: "Weihnachten",
    },
    rutsch: {
      gruss: "Einen guten Rutsch",
      edition: "Ausgabe zum Jahreswechsel",
      z1: "Guten",
      z2: "Rutsch",
    },
    neujahr: {
      gruss: "Frohes neues Jahr",
      edition: "Neujahrsausgabe " + jahr,
      z1: "Frohes",
      z2: "neues Jahr",
    },
    neutral: { gruss: "Willkommen", edition: "", z1: "Herzlich", z2: "willkommen" },
  };
  window.SAISON = { name: s, text: texte[s] };
  document.documentElement.setAttribute("data-saison", s);
  if (s === "neutral") return;

  // Grüner Tannenbaum, viewBox 0 0 240 300
  var BAUM =
    '<ellipse cx="120" cy="284" rx="100" ry="10" fill="#e9efea" opacity=".85"/>' +
    '<rect x="110" y="250" width="20" height="34" rx="3" fill="#6b4a2b"/>' +
    '<polygon points="120,40 60,130 180,130" fill="#1f7a4a"/>' +
    '<polygon points="120,85 45,185 195,185" fill="#196b40"/>' +
    '<polygon points="120,135 30,255 210,255" fill="#145c36"/>' +
    '<g fill="none" stroke="#d9b85c" stroke-width="2">' +
    '<path d="M68 122 Q120 140 172 118"/>' +
    '<path d="M55 178 Q120 200 185 172"/>' +
    '<path d="M40 246 Q120 272 200 240"/></g>' +
    '<circle class="kugel" cx="92" cy="112" r="6" fill="#c3941d"/>' +
    '<circle class="kugel" cx="148" cy="106" r="5" fill="#e8c77a" style="animation-delay:.6s"/>' +
    '<circle class="kugel" cx="74" cy="168" r="6" fill="#e8c77a" style="animation-delay:1.1s"/>' +
    '<circle class="kugel" cx="126" cy="162" r="7" fill="#c3941d" style="animation-delay:.3s"/>' +
    '<circle class="kugel" cx="170" cy="170" r="5" fill="#e8c77a" style="animation-delay:1.6s"/>' +
    '<circle class="kugel" cx="60" cy="236" r="6" fill="#c3941d" style="animation-delay:.9s"/>' +
    '<circle class="kugel" cx="108" cy="230" r="5" fill="#e8c77a" style="animation-delay:1.9s"/>' +
    '<circle class="kugel" cx="152" cy="238" r="7" fill="#c3941d" style="animation-delay:.5s"/>' +
    '<circle class="kugel" cx="190" cy="240" r="5" fill="#e8c77a" style="animation-delay:1.3s"/>' +
    '<polygon class="kugel" points="120,16 126,32 143,32 129,42 134,58 120,48 106,58 111,42 97,32 114,32" fill="#f2d27e"/>';

  function schneien(schnee) {
    for (var i = 0; i < 40; i++) {
      var f = document.createElement("span");
      var g = 2 + Math.random() * 4;
      f.className = "flocke";
      f.style.width = f.style.height = g + "px";
      f.style.left = Math.random() * 100 + "%";
      f.style.opacity = (0.35 + Math.random() * 0.55).toFixed(2);
      f.style.setProperty("--dx", Math.random() * 60 - 30 + "px");
      f.style.animationDuration = 8 + Math.random() * 9 + "s";
      f.style.animationDelay = -Math.random() * 14 + "s";
      schnee.appendChild(f);
    }
  }

  document.addEventListener("DOMContentLoaded", function () {
    document.querySelectorAll("svg.baum").forEach(function (baum) {
      baum.innerHTML = BAUM;
    });

    // Kein Schnee bei "weniger Bewegung"
    var reduziert = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    var schnee = document.getElementById("schnee");
    var knopf = document.getElementById("schnee-knopf");
    if (reduziert || !schnee || !knopf) return;
    schneien(schnee);
    knopf.hidden = false;
    knopf.addEventListener("click", function () {
      document.documentElement.classList.toggle("anhalten");
    });
  });
})();
