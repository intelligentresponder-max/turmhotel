/* Offenes Onboarding fuer Hausmeister-Helfer. Speichert und sendet nichts von selbst. */
(function () {
  "use strict";
  var $ = function (id) {
    return document.getElementById(id);
  };

  // Fortschritt (nur solange die Seite offen ist)
  var haken = document.querySelectorAll(".hf-ok input");
  function stand() {
    var n = document.querySelectorAll(".hf-ok input:checked").length;
    $("hf-balken").value = n;
    $("hf-text").textContent =
      n === haken.length
        ? "Alle Schritte geschafft. Weiter zum Kurztest!"
        : n + " von " + haken.length + " Schritten geschafft";
  }
  haken.forEach(function (h) {
    h.checked = false;
    h.addEventListener("change", stand);
  });

  // Kategorien aus dem gemeinsamen Katalog (../kategorien.js)
  if (typeof TECH_KATALOG !== "undefined") {
    TECH_KATALOG.forEach(function (k) {
      var s = document.createElement("span");
      s.className = "chip chip-" + k.prio;
      s.textContent = k.icon + " " + k.name + ": " + k.prio;
      $("hf-kat").appendChild(s);
    });
  }

  // Kurztest: r = Nummer der richtigen Antwort
  var FRAGEN = [
    {
      f: "💧 In einem Zimmer läuft Wasser über den Boden.",
      a: [
        "Ich schreibe ein Ticket und mache erst meine Runde fertig.",
        "Ich rufe sofort an und stelle das Wasser ab, wenn ich sicher drankomme und kein Strom in der Nähe ist.",
        "Ich wische auf und sage nichts.",
      ],
      r: 1,
      w: "Wasser ist ein Notfall: sofort anrufen, danach das Ticket. Steht Wasser bei Steckdosen oder Kabeln, bleibst du draußen.",
    },
    {
      f: "🔌 Eine Steckdose hängt locker aus der Wand.",
      a: [
        "Ich schraube sie schnell fest.",
        "Ich klebe sie mit Klebeband an.",
        "Ich fasse sie nicht an, warne andere und melde es mit hoher Priorität.",
      ],
      r: 2,
      w: "Strom ist Sache der Elektrofachkraft. Nicht anfassen, absichern, melden.",
    },
    {
      f: "👃 Im Keller riecht es nach Gas.",
      a: [
        "Alle warnen, rausgehen, draußen die 112 rufen.",
        "Licht anmachen und nach dem Leck suchen.",
        "Im Keller telefonieren und warten.",
      ],
      r: 0,
      w: "Schalter und Handys können Funken auslösen. Erst raus, dann draußen anrufen.",
    },
    {
      f: "🧩 Für die Reparatur fehlt ein Ersatzteil.",
      a: [
        "Ich lösche das Ticket.",
        "Ich schreibe den Grund ins Ticket und sage Bescheid.",
        "Ich stelle es auf „Erledigt“.",
      ],
      r: 1,
      w: "Der Grund gehört ins Ticket, damit alle wissen, wie es weitergeht.",
    },
  ];
  FRAGEN.forEach(function (q) {
    var fs = document.createElement("fieldset"),
      lg = document.createElement("legend"),
      box = document.createElement("div"),
      p = document.createElement("p");
    fs.className = "hf-frage";
    lg.textContent = q.f;
    box.className = "hf-antw";
    p.className = "hf-warum";
    p.setAttribute("aria-live", "polite");
    q.a.forEach(function (text, i) {
      var b = document.createElement("button");
      b.type = "button";
      b.textContent = text;
      b.addEventListener("click", function () {
        box.querySelectorAll("button").forEach(function (x) {
          x.className = "";
        });
        b.className = i === q.r ? "ja" : "nein";
        p.textContent = (i === q.r ? "✅ Richtig. " : "❌ Lieber nicht. ") + q.w;
      });
      box.appendChild(b);
    });
    fs.appendChild(lg);
    fs.appendChild(box);
    fs.appendChild(p);
    $("hf-fragen").appendChild(fs);
  });

  // Nachricht vorbereiten (E-Mail-Programm oder Zwischenablage)
  function gewaehlt(id) {
    return (
      Array.prototype.map
        .call(document.querySelectorAll("#" + id + " input:checked"), function (x) {
          return x.value;
        })
        .join(", ") || "keine Angabe"
    );
  }
  function text() {
    var n = $("hf-name").value.trim(),
      t = $("hf-tel").value.trim(),
      ok = n && t;
    $("hf-fehler").classList.toggle("show", !ok);
    ["hf-name", "hf-tel"].forEach(function (id) {
      var leer = !$(id).value.trim();
      $(id).setAttribute("aria-invalid", String(leer));
      if (leer) $(id).setAttribute("aria-describedby", "hf-fehler");
      else $(id).removeAttribute("aria-describedby");
    });
    if (!ok) {
      (n ? $("hf-tel") : $("hf-name")).focus();
      return "";
    }
    var m = $("hf-text2").value.trim();
    return (
      "Hallo, ich möchte als Hausmeister-Helfer mitmachen.\n\nName: " +
      n +
      "\nKontakt: " +
      t +
      "\nMache ich gern: " +
      gewaehlt("hf-gern") +
      "\nZeiten: " +
      gewaehlt("hf-zeit") +
      "\nStunden pro Woche: " +
      ($("hf-stunden").value.trim() || "keine Angabe") +
      "\nBezahlung (Wunsch): " +
      ($("hf-lohn").value.trim() || "keine Angabe") +
      "\nVertrag (Wunsch): " +
      gewaehlt("hf-vertrag") +
      (m ? "\n\n" + m : "")
    );
  }
  $("hf-form").addEventListener("submit", function (e) {
    e.preventDefault();
    var x = text();
    if (!x) return;
    var mail = document.querySelector("[data-cfg-mail]").href.split("?")[0];
    $("hf-status").textContent =
      "Dein E-Mail-Programm öffnet sich. Tippe dort auf Senden. Passiert nichts, nimm „Text kopieren“.";
    location.href =
      mail +
      "?subject=" +
      encodeURIComponent("Hausmeister-Helfer: " + $("hf-name").value.trim()) +
      "&body=" +
      encodeURIComponent(x);
  });
  $("hf-kopie").addEventListener("click", function () {
    var x = text();
    if (!x) return;
    var gut = function () {
      $("hf-status").textContent = "Text kopiert. Füge ihn in WhatsApp oder SMS ein.";
    };
    var schlecht = function () {
      $("hf-status").textContent = "Kopieren geht hier nicht. Nimm bitte „E-Mail vorbereiten“.";
    };
    if (navigator.clipboard) navigator.clipboard.writeText(x).then(gut, schlecht);
    else schlecht();
  });
})();
