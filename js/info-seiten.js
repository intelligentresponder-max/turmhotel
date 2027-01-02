// info-seiten.js: macht aus content/gaeste-info.json fertige HTML-Seiten, die ohne JavaScript lesbar sind.
//   info/de/ … info/zh/   alle Fragen, Zeiten und Kontakt, je Sprache eine eigene Adresse
//   info/callcenter/      Auskunftsblatt für Mitarbeitende am Telefon, Deutsch und Englisch nebeneinander
// Benutzt vom Editor (content/editor.html, bei jedem Speichern) und von scripts/info-seiten.js.
// Die Seiten unter info/ nie von Hand ändern, sie werden überschrieben.
(function (wurzel) {
  const ADRESSE = "https://intelligentresponder-max.github.io/turmhotel/";
  const SPRACHEN = { de: "Deutsch", en: "English", fr: "Français", es: "Español", zh: "中文" };
  const TELEFON = '<a href="tel:+4969154050">+49 (0)69 15 40 50</a>';
  const MAIL = '<a href="mailto:rooms@turmhotel-frankfurt.de">rooms@turmhotel-frankfurt.de</a>';
  const ORT = "Eschersheimer Landstraße 20, 60322 Frankfurt am Main";

  const text = (t) =>
    String(t)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");

  // Fehlt eine Übersetzung, gilt der deutsche Text.
  const wert = (obj, s) =>
    [s, "de"].map((x) => String((obj || {})[x] || "").trim()).find(Boolean) || "";
  const TAG = /(<\/?[a-z][^>]*>)/i; // „Preis < 20 €“ ist kein Tag
  const ERLAUBT = /^(<\/?(strong|br|p|em)\s*\/?>|<\/a>|<a\s[^>]*href=("[^"]*"|'[^']*')[^>]*>)$/i;

  // Was auf den fertigen Seiten fehlen oder anders aussehen würde. Editor und Prüfskript zeigen es an.
  function infoMaengel(daten) {
    const liste = [];
    Object.keys(SPRACHEN).forEach((s) => {
      if (!String(((daten.chatUi || {})[s] || {}).title || "").trim())
        liste.push(SPRACHEN[s] + ": Titel des Chat-Fensters ist leer");
      (daten.faq || []).forEach((f) => {
        const name = wert(f.q, "de") || f.id;
        ["q", "a"].forEach((k) => {
          if (!String((f[k] || {})[s] || "").trim())
            liste.push(
              SPRACHEN[s] + ": " + (k === "q" ? "Frage" : "Antwort") + " fehlt bei „" + name + "“",
            );
        });
        const teile = String((f.a || {})[s] || "")
          .split(TAG)
          .filter((t, i) => i % 2);
        const fremd = teile.filter((t) => !ERLAUBT.test(t));
        if (fremd.length)
          liste.push(SPRACHEN[s] + ": " + fremd[0] + " wird weggelassen bei „" + name + "“");
        ["strong", "em", "a"].forEach((tag) => {
          const auf = teile.filter((t) => new RegExp("^<" + tag + "[\\s>]", "i").test(t)).length;
          const zu = teile.filter((t) => t.toLowerCase() === "</" + tag + ">").length;
          if (auf !== zu)
            liste.push(
              SPRACHEN[s] + ": <" + tag + "> ist nicht richtig geschlossen bei „" + name + "“",
            );
        });
      });
    });
    return liste;
  }

  // Antworten dürfen nur Fettschrift, Umbrüche und Links enthalten. Alles andere fällt weg.
  function antwort(html, sprache) {
    return String(html)
      .split(TAG)
      .map((teil, i) => {
        if (i % 2 === 0)
          return teil
            .replace(/&(?!#?\w+;)/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;");
        if (/^<\/?(strong|br|p|em)\s*\/?>$/i.test(teil)) return teil.toLowerCase();
        if (/^<\/a>$/i.test(teil)) return "</a>";
        const ziel = /^<a\s[^>]*href=(?:"([^"]*)"|'([^']*)')/i.exec(teil);
        if (!ziel) return "";
        let href = (ziel[1] ?? ziel[2]).trim();
        if (/^#/.test(href)) href = "../../index.html?lang=" + sprache + href;
        else if (!/^[a-z][a-z0-9+.-]*:/i.test(href)) href = "../../" + href.replace(/^\/+/, "");
        else if (!/^(https:|tel:|mailto:)/i.test(href)) href = "#";
        return '<a href="' + text(href.replace(/&amp;/g, "&")) + '">';
      })
      .join("");
  }
  const ohneTags = (html) =>
    antwort(html, "de")
      .replace(/<br>|<\/p>/g, " ")
      .replace(/<[^>]*>/g, "")
      .replace(/&nbsp;/g, " ")
      .replace(/&quot;/g, '"')
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&amp;/g, "&")
      .replace(/\s+/g, " ")
      .trim();

  const kopf = (sprache, titel, extra) => `<!doctype html>
<html lang="${sprache}">
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; base-uri 'none'; form-action 'none'; img-src 'self'; font-src 'self'; style-src 'self'">
<meta name="referrer" content="strict-origin-when-cross-origin">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${text(titel)}</title>
${extra}
<link rel="stylesheet" href="../../schriften/schriften.css">
<link rel="stylesheet" href="../../css/info-seiten.css">
</head>
<body>
<header class="kopf"><a href="../../index.html?lang=${sprache}"><img src="../../img/logo/turmhotel-schriftzug.svg" alt="Turm Hotel Frankfurt am Main" width="307" height="59"></a></header>`;

  const sprachlinks = (aktiv) =>
    Object.keys(SPRACHEN)
      .map(
        (s) =>
          `<a href="../${s}/" lang="${s}" hreflang="${s}"${s === aktiv ? ' aria-current="page"' : ""}>${SPRACHEN[s]}</a>`,
      )
      .join("\n");

  const fuss = (daten, s) => `<footer>
<a href="../../index.html?lang=${s}">Turm Hotel Frankfurt</a>
<a href="../../index.html?lang=${s}#impressum">${text(wert(daten.labels["footer.impressum"], s))}</a>
<a href="../../index.html?lang=${s}#datenschutz">${text(wert(daten.labels["footer.privacy"], s))}</a>
</footer>`;

  function sprachseite(daten, s) {
    const roh = (name) => wert(daten.labels[name], s);
    const l = (name) => text(roh(name));
    const ueberschrift = wert((daten.chatUi || {})[s], "title") || "Turm Hotel Frankfurt";
    const titel = ueberschrift + " · Turm Hotel Frankfurt";
    const fragen = {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      inLanguage: s,
      mainEntity: daten.faq.map((f) => ({
        "@type": "Question",
        name: wert(f.q, s),
        acceptedAnswer: { "@type": "Answer", text: ohneTags(wert(f.a, s)) },
      })),
    };
    const extra = [
      `<meta name="description" content="${text(roh("hero.lead"))}">`,
      '<meta name="robots" content="index, follow">',
      `<link rel="canonical" href="${ADRESSE}info/${s}/">`,
      ...Object.keys(SPRACHEN).map(
        (x) => `<link rel="alternate" hreflang="${x}" href="${ADRESSE}info/${x}/">`,
      ),
      `<link rel="alternate" hreflang="x-default" href="${ADRESSE}info/en/">`,
      `<script type="application/ld+json">${JSON.stringify(fragen).replace(/</g, "\\u003c")}</script>`,
    ].join("\n");
    return `${kopf(s, titel, extra)}
<nav class="sprachen" aria-label="Sprache · Language · Langue · Idioma · 语言">
${sprachlinks(s)}
</nav>
<main>
<h1>${text(ueberschrift)}</h1>
<p class="vorspann">${l("hero.lead")}</p>
<dl class="fakten">
<div><dt>${l("kontakt.phone.h3")}</dt><dd>${TELEFON}<br>${l("card.phone.h3")}</dd></div>
<div><dt>${l("kontakt.mail.h3")}</dt><dd>${MAIL}</dd></div>
<div><dt>${l("card.map.h3")}</dt><dd>${ORT}<br><a href="https://maps.google.com/?q=Eschersheimer+Landstra%C3%9Fe+20,+60322+Frankfurt">${l("card.map.link")}</a></dd></div>
<div><dt>${l("card.reception.h3")}</dt><dd>${l("card.reception.daily")}: ${l("card.reception.dailyHours")}<br>Check-in: ${l("card.reception.checkin")}<br>Check-out: ${l("card.reception.checkout")}</dd></div>
<div><dt>${l("card.breakfast.h3")}</dt><dd>${l("card.breakfast.weekday")}: ${l("card.breakfast.weekdayHours")}<br>${l("card.breakfast.weekend")}: ${l("card.breakfast.weekendHours")}</dd></div>
<div><dt>${l("kontakt.booking.h3")}</dt><dd><a href="https://www.secure-hotel-booking.com/smart/Turm-Hotel/21PC/de/">${l("kontakt.booking.link")}</a></dd></div>
</dl>
${daten.faq
  .map(
    (f) => `<section id="${text(f.id)}">
<h2>${text(wert(f.q, s))}</h2>
<div>${antwort(wert(f.a, s), s)}</div>
</section>`,
  )
  .join("\n")}
</main>
${fuss(daten, s)}
</body>
</html>
`;
  }

  function callcenter(daten) {
    const l = (name, s) => text(wert(daten.labels[name], s));
    const zeile = (titel, de, en) =>
      `<tr><th scope="row">${titel}</th><td data-sprache="Deutsch">${de}</td><td lang="en" data-sprache="English">${en}</td></tr>`;
    const extra = '<meta name="robots" content="noindex">';
    return `${kopf("de", "Auskunftsblatt fürs Callcenter · Turm Hotel Frankfurt", extra)}
<main class="blatt">
<h1>Auskunftsblatt fürs Callcenter</h1>
<p class="vorspann">Die Antworten von der Gäste-Seite des Hotels. Steht etwas nicht hier: bitte nicht raten, sondern an die Rezeption weitergeben, täglich ${l("card.reception.dailyHours", "de")}.</p>
<div class="notfall">
<h2>Notfallnummer des Hotels</h2>
<p>Durchwahl zum Ansprechpartner des Hotels. Nur für Dringendes, das nicht bis zur nächsten Rezeptionszeit warten kann.</p>
<p class="nummer">Durchwahl: <span class="linie"></span><span class="nur-online">bekommt ihr vom Hotel</span></p>
<p class="klein">Die Nummer steht absichtlich nicht im Internet. Das Hotel teilt sie dem Callcenter direkt mit. Auf dem Ausdruck hier eintragen.</p>
</div>
<p class="tipp">Schnell finden: am Computer Strg und F drücken, am Handy im Browser-Menü „Auf Seite suchen“. Andere Sprachen: ${sprachlinks("")}</p>
<table>
<thead><tr><th scope="col">Thema</th><th scope="col">Deutsch</th><th scope="col">English</th></tr></thead>
<tbody>
${zeile("Kontakt", TELEFON + "<br>" + MAIL + "<br>" + ORT, TELEFON + "<br>" + MAIL + "<br>" + ORT)}
${zeile("Rezeption", ...["de", "en"].map((s) => `${l("card.reception.daily", s)}: ${l("card.reception.dailyHours", s)}<br>Check-in ${l("card.reception.checkin", s)}<br>Check-out ${l("card.reception.checkout", s)}`))}
${daten.faq
  .map((f) =>
    zeile(
      `<span id="${text(f.id)}">${text(wert(f.q, "de"))}</span><br><span class="klein" lang="en">${text(wert(f.q, "en"))}</span>`,
      antwort(wert(f.a, "de"), "de"),
      antwort(wert(f.a, "en"), "en"),
    ),
  )
  .join("\n")}
</tbody>
</table>
</main>
${fuss(daten, "de")}
</body>
</html>
`;
  }

  function infoSeiten(daten) {
    const seiten = { "info/callcenter/index.html": callcenter(daten) };
    Object.keys(SPRACHEN).forEach(
      (s) => (seiten["info/" + s + "/index.html"] = sprachseite(daten, s)),
    );
    return seiten;
  }
  if (typeof module !== "undefined") module.exports = { infoSeiten, infoMaengel };
  else Object.assign(wurzel, { infoSeiten, infoMaengel });
})(this);
