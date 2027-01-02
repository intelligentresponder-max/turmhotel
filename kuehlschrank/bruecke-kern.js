/* Kühlschrank-Brücke: reine Logik, ohne Netzwerk und ohne echte Daten.
   Gleicher Code für die Probeseite (Browser) und die Prüfung (Node).
   Zeiten sind Millisekunden. Beträge sind Cent. */
(function (wurzel) {
  "use strict";

  const CHECKOUT_STUNDE = 11;
  /* So lange gilt eine Freigabe. Danach klärt die Rezeption. */
  const TUER_MINUTEN = 5;

  function checkoutZeit(abreiseTag, stunde) {
    const d = new Date(abreiseTag);
    d.setHours(stunde === undefined ? CHECKOUT_STUNDE : stunde, 0, 0, 0);
    return d.getTime();
  }

  /* ---------- Die Brücke ---------- */
  /* sichern(speicher) schreibt dauerhaft weg und wirft bei Fehler.
     Erst danach wird am Schrank quittiert oder an Suite8 gesendet. */
  function neueBruecke(artikel, gespeichert, sichern) {
    const s = gespeichert || {
      aufenthalte: [],
      buch: {},
      freigaben: [],
      lfd: 0,
    };
    const merken = () => (sichern ? sichern(s) : undefined);

    /* Nach einem Absturz ist offen, ob „gesendet“ in Suite8 ankam. */
    for (const e of Object.values(s.buch)) {
      if (e.status === "gesendet") klaeren(e, "Absturz beim Buchen: erst in Suite8 nachsehen");
    }

    function klaeren(e, grund) {
      e.status = "klären";
      e.grund = grund;
    }
    const aufenthalt = (id) => s.aufenthalte.find((x) => x.id === id);

    /* Check-in: Zimmer, Kennungen (qr, code, karte) und Abreise merken. */
    function checkIn(a) {
      const nein = (grund) => ({ ok: false, grund });
      const neue = Object.values(a.kennungen || {});
      if (!a.zimmer || a.id === undefined || a.id === null) return nein("Zimmer oder Nummer fehlt");
      if (!neue.length || neue.some((k) => typeof k !== "string" || !k.trim()))
        return nein("Kennung fehlt");
      if (!(a.gueltigBis > a.anreise)) return nein("Abreise fehlt");
      if (aufenthalt(a.id)) return nein("Aufenthalt gibt es schon");
      /* Abgelaufene Aufenthalte zählen nicht mehr. */
      for (const x of s.aufenthalte) {
        if (!x.beendet && x.gueltigBis <= a.anreise) x.beendet = x.gueltigBis;
      }
      const aktive = s.aufenthalte.filter((x) => !x.beendet);
      if (aktive.some((x) => x.zimmer === a.zimmer)) return nein("Zimmer ist noch vergeben");
      if (aktive.some((x) => Object.values(x.kennungen).some((k) => neue.includes(k))))
        return nein("Kennung ist schon vergeben");
      const neu = { ...a, beendet: null };
      s.aufenthalte.push(neu);
      merken();
      return { ok: true, aufenthalt: neu };
    }

    function checkOut(aufenthaltId, jetzt) {
      const a = aufenthalt(aufenthaltId);
      if (a) a.beendet = jetzt;
      merken();
      return a;
    }

    /* Darf diese Kennung jetzt öffnen? Entscheidet die Brücke, nicht der Schrank. */
    function pruefe(kennung, jetzt) {
      const treffer = s.aufenthalte.filter((x) => Object.values(x.kennungen).includes(kennung));
      if (!treffer.length) return { ok: false, grund: "Diese Kennung ist unbekannt" };
      const a = treffer.find((x) => !x.beendet);
      if (!a) return { ok: false, grund: "Der Gast ist schon abgereist" };
      if (jetzt < a.anreise) return { ok: false, grund: "Der Aufenthalt beginnt erst noch" };
      if (jetzt >= a.gueltigBis)
        return { ok: false, grund: "Abgelaufen: Check-out-Zeit ist vorbei" };
      return { ok: true, aufenthalt: a };
    }

    /* Freigabe: gültige Kennung -> der Schrank darf öffnen. */
    function freigeben(kennung, jetzt, schrank) {
      if (schrank && schrank.istOffen()) return { ok: false, grund: "Die Tür ist noch offen" };
      const p = pruefe(kennung, jetzt);
      if (!p.ok) return p;
      const f = {
        nr: s.freigaben.length + 1,
        aufenthaltId: p.aufenthalt.id,
        zeit: jetzt,
      };
      s.freigaben.push(f);
      merken();
      return { ok: true, freigabe: f, aufenthalt: p.aufenthalt };
    }

    /* Abholen: erst dauerhaft sichern, dann am Schrank quittieren.
       Dieselbe Meldung zweimal ergibt trotzdem nur einen Eintrag. */
    function abholen(schrank, hand) {
      const neu = [];
      const offen = schrank.offeneEntnahmen();
      for (const e of offen) {
        const alt = s.buch[e.id];
        const gleich =
          alt &&
          alt.zeit === e.zeit &&
          alt.plu === e.plu &&
          alt.menge === e.menge &&
          alt.freigabe === e.freigabe;
        if (gleich) continue;
        /* Gleiche Nummer, anderer Inhalt: Der Schrank zählt neu. */
        const id = alt ? e.id + "-" + e.zeit + "-" + e.plu : e.id;
        if (s.buch[id]) continue;
        const f = s.freigaben.find((x) => x.nr === e.freigabe);
        const a = f && aufenthalt(f.aufenthaltId);
        const art = artikel[e.plu];
        const eintrag = {
          id,
          nr: ++s.lfd,
          zeit: e.zeit,
          plu: e.plu,
          name: art ? art.name : "Unbekannter Artikel " + e.plu,
          menge: e.menge,
          betrag: art ? art.preis * e.menge : 0,
          freigabe: e.freigabe,
          aufenthaltId: a ? a.id : null,
          zimmer: a ? a.zimmer : null,
          hand: Boolean(hand),
          status: "wartet",
          grund: "",
        };
        if (!a) klaeren(eintrag, "Kein Gast zugeordnet");
        else if (!art) klaeren(eintrag, "Artikel ist nicht angelegt");
        else if (alt) klaeren(eintrag, "Schrank hat neu gezählt");
        else if (e.zeit > f.zeit + TUER_MINUTEN * 60000)
          klaeren(eintrag, "Die Tür war zu lange offen");
        s.buch[id] = eintrag;
        neu.push(eintrag);
      }
      if (offen.length) merken();
      offen.forEach((e) => schrank.quittieren(e.id));
      return neu;
    }

    /* Buchen: nur wartende Einträge der Brücke. Bei unklarer Antwort nie
       blind noch einmal senden, sonst zahlt der Gast doppelt. */
    function buchen(suite8) {
      const bewegt = [];
      for (const e of Object.values(s.buch)) {
        if (e.status !== "wartet" || e.hand) continue;
        bewegt.push(e);
        if (aufenthalt(e.aufenthaltId).beendet) {
          klaeren(e, "Gast ist schon abgereist");
          merken();
          continue;
        }
        e.status = "gesendet";
        merken();
        const antwort = suite8.bucheMinibar({
          nr: e.nr,
          zimmer: e.zimmer,
          text: e.name,
          menge: e.menge,
          betrag: e.betrag,
          zeit: e.zeit,
        });
        if (antwort === "ok") {
          e.status = "gebucht";
          e.grund = "";
        } else if (antwort === "pause") {
          e.status = "wartet";
          e.grund = "Suite8 macht gerade den Tagesabschluss";
        } else if (antwort === "getrennt") {
          e.status = "wartet";
          e.grund = "Keine Verbindung zu Suite8";
        } else if (antwort === "zimmer-leer") {
          klaeren(e, "Zimmer ist in Suite8 nicht belegt");
        } else {
          klaeren(e, "Antwort unklar: erst in Suite8 nachsehen");
        }
        merken();
      }
      return bewegt;
    }

    /* Alles Wartende der Rezeption geben. Die Brücke bucht es nie mehr,
       auch nicht nach dem Zurückschalten. */
    function anRezeption() {
      for (const e of Object.values(s.buch)) {
        if (e.status === "wartet") {
          e.hand = true;
          e.grund = "";
        }
      }
      merken();
    }

    /* Von Hand gebucht: die Rezeption hakt ab, die Brücke bucht nicht mehr. */
    function vonHand(id, kuerzel) {
      const e = s.buch[id];
      if (!e || !(e.status === "klären" || (e.status === "wartet" && e.hand))) return false;
      e.status = "von Hand";
      e.grund = "abgehakt von " + kuerzel;
      merken();
      return true;
    }

    /* Auswertung: alles in einem Zeitraum, nach Uhrzeit. */
    function auswertung(von, bis) {
      return Object.values(s.buch)
        .filter((e) => e.zeit >= von && e.zeit < bis)
        .sort((a, b) => a.zeit - b.zeit);
    }

    return {
      speicher: s,
      checkIn,
      checkOut,
      pruefe,
      freigeben,
      abholen,
      buchen,
      anRezeption,
      vonHand,
      auswertung,
    };
  }

  /* ---------- Simulierter Kühlschrank ---------- */
  function neuerSchrank(bestand) {
    const lager = { ...bestand };
    const offen = [];
    let lfd = 0;
    let aktiv = null;
    return {
      lager,
      istOffen: () => aktiv !== null,
      oeffnen(freigabe) {
        aktiv = freigabe.nr;
      },
      nimm(plu, menge, zeit) {
        if (aktiv === null) return null;
        if (!(lager[plu] >= menge)) return null;
        lager[plu] -= menge;
        const e = { id: "E" + ++lfd, freigabe: aktiv, plu, menge, zeit };
        offen.push(e);
        return e;
      },
      schliessen() {
        aktiv = null;
      },
      /* Bleibt stehen, bis die Brücke quittiert. */
      offeneEntnahmen: () => offen.slice(),
      quittieren(id) {
        const i = offen.findIndex((x) => x.id === id);
        if (i >= 0) offen.splice(i, 1);
      },
      /* Solange niemand abholt, zeigt der echte Schrank „Kassenfehler“. */
      kassenfehler: () => offen.length > 0,
    };
  }

  /* ---------- Simuliertes Suite8 ---------- */
  function neuesSuite8() {
    const konten = {};
    let zustand = "bereit";
    return {
      konten,
      setze(z) {
        zustand = z;
      },
      zustand: () => zustand,
      einchecken(zimmer) {
        konten[zimmer] = { belegt: true, posten: [] };
      },
      auschecken(zimmer) {
        if (konten[zimmer]) konten[zimmer].belegt = false;
      },
      bucheMinibar(b) {
        if (zustand === "pause") return "pause";
        if (zustand === "getrennt") return "getrennt";
        const k = konten[b.zimmer];
        if (!k || !k.belegt) return "zimmer-leer";
        /* Kein Schutz vor Doppelten: den muss die Brücke leisten. */
        k.posten.push(b);
        return zustand === "antwort-weg" ? "unklar" : "ok";
      },
    };
  }

  const api = {
    CHECKOUT_STUNDE,
    TUER_MINUTEN,
    checkoutZeit,
    neueBruecke,
    neuerSchrank,
    neuesSuite8,
  };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else wurzel.Bruecke = api;
})(typeof window !== "undefined" ? window : globalThis);
