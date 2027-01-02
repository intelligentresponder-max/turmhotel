// Das Willkommensbuch (bisher index.html der Gästemappe) als Teil dieser Seite.
// Texte kommen aus ../content/gaeste-info.json, das Team pflegt sie dort im Editor.
export async function start(turm) {
  const { el, $ } = turm;
  const [info, spontan] = await Promise.all([
    turm.daten("../content/gaeste-info.json"),
    turm.daten("../content/spontanangebote.json").catch(() => ({ offers: [] })),
  ]);
  const mail = (betreff, text) =>
    `mailto:${turm.HOTEL.mail}?subject=${encodeURIComponent(betreff)}&body=${encodeURIComponent(text)}`;
  turm.bei("sprache", () => {
    const U = turm.texte(),
      L = (k) => turm.gast(info.labels[k]).replace(/^(🚪|→)\s*/u, "");
    const papier = (id, ...k) => el("div", { className: "papier", ...(id && { id }) }, ...k);
    const zeit = (a, b) => el("div", { className: "zeit" }, el("span", {}, a), el("strong", {}, b));
    const schritte = (...p) =>
      el(
        "ol",
        { className: "schritte" },
        ...p.map((k) => el("li", {}, el("h4", {}, L(k + ".h3")), el("p", {}, L(k + ".p")))),
      );
    const nummer = (was, nr) => zeit(was, el("a", { href: "tel:" + nr.replace(" ", "") }, nr));
    const feld = (k, e) => el("label", {}, el("span", {}, L(k)), e);
    const tel = () => el("a", { href: "tel:+4969154050" }, turm.HOTEL.telefon);

    const form = el(
      "form",
      {},
      feld("fs.room", el("input", { id: "w-zimmer", required: true, autocomplete: "off" })),
      feld(
        "fs.guests",
        el("input", { id: "w-pers", type: "number", min: 1, max: 20, value: 1, required: true }),
      ),
      feld(
        "fs.diet",
        el(
          "select",
          { id: "w-art" },
          ...["standard", "veg", "lactose", "gluten"].map((k) =>
            el("option", { value: info.labels["fs.diet." + k].de }, L("fs.diet." + k)),
          ),
        ),
      ),
      feld("fs.time", el("input", { id: "w-zeit", type: "time", min: "06:30", max: "11:00" })),
      el(
        "label",
        { className: "haken" },
        el("input", { id: "w-service", type: "checkbox" }),
        L("fs.roomservice"),
      ),
      el("p", {}, el("button", { className: "knopf", type: "submit" }, L("fs.submit"))),
    );
    form.onsubmit = (e) => {
      e.preventDefault();
      location.href = mail(
        `Frühstücksanmeldung Zimmer ${$("w-zimmer").value.trim()} für morgen`,
        [
          `Zimmernummer: ${$("w-zimmer").value.trim()}`,
          `Personen: ${$("w-pers").value}`,
          `Ernährung: ${$("w-art").value}`,
          `Uhrzeit: ${$("w-zeit").value || "keine Angabe"}`,
          `Zimmerservice (+5,00 € pro Person): ${$("w-service").checked ? "Ja" : "Nein"}`,
        ].join("\n"),
      );
    };
    const angebote = (spontan.offers || []).map((o) =>
      el(
        "div",
        { className: "angebot" },
        el("strong", {}, `${o.kategorie || U.nZimmer} ${o.zimmer}`),
        el("span", {}, turm.fuelle(U.freiAb, o.verfuegbar_ab || "-")),
        el("span", {}, `${o.preis} € ${U.proNacht}`),
        el(
          "a",
          {
            className: "knopf",
            href: mail(
              "Spontan-Anfrage Zimmer " + o.zimmer,
              `Zimmer: ${o.zimmer}\nPreis: ${o.preis} EUR\nFrei ab: ${o.verfuegbar_ab || "-"} Uhr\n\nIch möchte dieses Zimmer gerne anfragen.`,
            ),
          },
          U.anfragen,
        ),
      ),
    );

    $("buch").replaceChildren(
      el(
        "div",
        { className: "kacheln" },
        papier(
          "",
          el("h3", {}, L("card.phone.h3")),
          el("p", {}, L("card.phone.p")),
          el("p", {}, tel()),
          el("p", {}, el("a", { href: "mailto:" + turm.HOTEL.mail }, turm.HOTEL.mail)),
        ),
        papier(
          "",
          el("h3", {}, L("card.reception.h3")),
          zeit(L("card.reception.daily"), L("card.reception.dailyHours")),
          zeit("Check-in", L("card.reception.checkin")),
          zeit("Check-out", L("card.reception.checkout")),
        ),
        papier(
          "",
          el("h3", {}, L("card.breakfast.h3")),
          zeit(L("card.breakfast.weekday"), L("card.breakfast.weekdayHours")),
          zeit(L("card.breakfast.weekend"), L("card.breakfast.weekendHours")),
          zeit(L("card.breakfast.priceLabel"), turm.HOTEL.fruehstueckPreis + ",– €"),
          el("p", {}, L("card.breakfast.note")),
        ),
      ),
      papier(
        "tueren",
        el(
          "div",
          { className: "mitfoto" },
          el(
            "div",
            {},
            el("h3", {}, L("tueren.h2")),
            el("p", {}, L("tueren.lead")),
            schritte("tueren.t1", "tueren.t2", "tueren.t3"),
          ),
          el(
            "figure",
            { className: "klein" },
            el("img", {
              src: globalThis.VORSCHAU?.tuer || "../img/hotel/haupteingang.jpg",
              alt: L("alt.haupteingang"),
              width: 540,
              height: 580,
              loading: "lazy",
            }),
            el("figcaption", {}, L("tueren.foto")),
          ),
        ),
      ),
      papier(
        "nacht",
        el("h3", {}, L("nacht.h2")),
        el("p", {}, L("nacht.lead")),
        schritte("nacht.step1", "nacht.step2", "nacht.step3"),
        el("p", {}, L("nacht.note")),
        el(
          "p",
          { className: "knoepfe" },
          el("a", { className: "knopf", href: "#wegweiser" }, U.wegOeffnen),
          el("a", { className: "knopf", href: "#magazin" }, U.magazin),
        ),
      ),
      el(
        "div",
        { className: "kacheln" },
        papier(
          "notfall",
          el("h3", {}, U.nfT),
          nummer(U.nfRett, "112"),
          nummer(U.nfPol, "110"),
          nummer(U.nfArzt, "116 117"),
          el("p", { className: "klein" }, U.nfArztInfo),
          el("p", {}, el("a", { href: "https://www.aponet.de/apotheke/notdienstsuche" }, U.nfApo)),
        ),
        papier("", el("h3", {}, U.gwT), el("p", {}, U.gwTour)),
      ),
      el(
        "div",
        { className: "raster eins-eins" },
        papier("anmelden", el("h3", {}, L("fs.h2")), el("p", {}, L("fs.lead")), form),
        papier(
          "frei",
          el("h3", {}, U.spontan),
          ...(angebote.length ? angebote : [el("p", {}, U.freiNein), el("p", {}, tel())]),
        ),
      ),
    );
  });
}
