// zettel.js: der „lebende Zettel“ (Papierliste „Reinigungsarbeiten Turm Hotel“ als Live-Plan).
// Wird von housekeeping-v3.html geladen und nutzt deren Zimmerstand (state, saveState, raumAendern).
//
// Felder je Zimmer:  abgereist: { at, von: 'Rezeption'|'Gast' }   vip: true
//                    frage: { at, antwort?: 'nochda', um? }
//                    gastNein: { at }  (Gast will heute keine Reinigung, von der Rezeption bestätigt)
// Vom Gast (js/zimmer.js): /gastCheckout/<Zimmer> = { at }
//                          /gastWunsch/<Tag>/<Zimmer> = { at, zeit, wunsch, abreise, text, sprache, ok }
//                          /gastDauer/<Zimmer> = { duftfrei: true, at }, gilt bis zur Abreise
//                          /gastDefekt/<Tag>/<Zimmer> = { tv: { at, text, ticket } } → Facility-Board
//                          /gastFeedback/<Tag>/<Zimmer>/<Kennung> = { at, note, text, gesehen }, nur für die Rezeption
// Reinigungszeit und Wünsche gelten sofort. Abreise und „keine Reinigung“ bestätigt die Rezeption.

// Spalten und Reihenfolge wie auf dem Papier.
const ZETTEL_SPALTEN = [1, 2, 3, 4, 5].map((e) => ({
  hinten: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (e === 1 && n === 1 ? 'Tagungsraum Barcelona' : String(e * 100 + n))),
  vorn: [1, 2, 3, 4, 5].map((n) => (e === 1 && n === 3 ? 'Tagungsraum Mailand' : String(e * 10 + n))),
}));
let gastMeldungen = {}; // { zimmer: { at } } von der Gästeseite, nur auf dem Gerät der Rezeption
let gastWuensche = {}; // { zimmer: gastWunschLesen(…) } für heute
let gastMorgen = {}; // wie gastWuensche, aber für morgen: Nachrichten und Sonderwünsche sieht die Rezeption sofort
let gastLadefehler = false;
let gastDefekte = {}; // { zimmer: [{ id, name, at }] }, schon ans Facility-Board gegeben
let gastFeedback = {}; // { zimmer: [{ id, tag, at, note, text, gesehen }] } von gestern und heute, nur an der Rezeption
let feedbackSchreibt = 0; // laufende Schreibvorgänge
let feedbackGeschrieben = 0; // abgeschlossene, damit ein älterer Abruf nichts zurückholt
let zettelZimmer = null;
let zettelHtmlStand = '';

function istRezeption() {
  return localStorage.getItem('hk_rezeption') === '1';
}
function setRezeption(an) {
  localStorage.setItem('hk_rezeption', an ? '1' : '');
  meldungenMerken();
  renderZettel();
  zettelSync();
}
function abgereist(rs) {
  return rs.abgereist && heutigeZeit(rs.abgereist.at) ? rs.abgereist : null;
}
function heutigeFrage(rs) {
  return rs.frage && heutigeZeit(rs.frage.at) ? rs.frage : null;
}
function frageOffen(rs) {
  const f = heutigeFrage(rs);
  return !!f && !f.antwort && !abgereist(rs);
}
function gastGemeldet(r) {
  const g = gastMeldungen[r];
  const weg = abgereist(getRoomState(r));
  return !!g && !!heutigeZeit(g.at) && (!weg || g.at > weg.at); // nach der Abreise meldet sich schon der nächste Gast
}


// ── Gästewünsche ──
function wunschVon(r, morgen) {
  return (morgen ? gastMorgen : gastWuensche)[r] || gastWunschLesen({});
}
function hatWunsch(r, id) {
  return wunschVon(r).wuensche.some((w) => w.id === id);
}
function wunschPunkte(r) {
  return wunschVon(r)
    .wuensche.filter((w) => w.punkt)
    .map((w) => ({ id: 'wunsch_' + w.id, text: 'Gästewunsch: ' + w.team }));
}
function gastOhneReinigung(rs, tag) {
  return !!(rs.gastNein && heutigeZeit(rs.gastNein.at, tag)) && rs.guestType !== 'checkout';
}
// Reinigungszeit eines Bleibezimmers: null = offen, sonst lage 'bald' | 'jetzt' | 'vorbei'
function termin(r) {
  const z = ZIMMERSERVICE.zeiten.find((x) => x.id === wunschVon(r).zeit);
  if (!z) return null;
  const h = new Date().getHours();
  return { von: z.von, bis: z.bis, lage: h < z.von ? 'bald' : h < z.bis ? 'jetzt' : 'vorbei' };
}
// Was die Rezeption bestätigen muss. Ändert der Gast etwas davon, fragt die App neu.
// In ok steht, was schon erledigt ist, zum Beispiel "nein ab10:00 sonder text4711".
function wunschTeile(w) {
  // Von der Nachricht nur eine Prüfzahl, damit ihr Text nicht doppelt gespeichert wird.
  const zahl = [...w.nachricht].reduce((n, z) => (n * 31 + z.codePointAt(0)) % 1000003, 7);
  return [w.zeit === 'nein' && 'nein', w.abreise && 'ab' + w.abreise, w.wuensche.some((x) => x.rezeption) && 'sonder', w.nachricht && 'text' + zahl].filter(Boolean);
}
// Nachricht und Sonderwunsch zählen immer, auch wenn das Zimmer schon fertig ist oder ein neuer
// Gast da ist. Abreise und „keine Reinigung“ nur bei einem Bleiber, der heute noch dran ist.
function wunschFragen(r, morgen) {
  const rs = getRoomState(r),
    w = wunschVon(r, morgen),
    fertig = w.ok.split(' ');
  const bleiber = !morgen && !rs.clean && !abgereist(rs) && rs.guestType !== 'checkout';
  return wunschTeile(w).filter((t) => !fertig.includes(t) && (bleiber || /^(sonder|text)/.test(t)));
}
function wunschOffen(r, morgen) {
  return wunschFragen(r, morgen).length > 0;
}
// ── Nachrichten übersetzen ──
// Mit eingerichtetem Skript und QR-Ausweis von selbst über DeepL, sonst über den Link zu DeepL.
const uebersetzungen = {}; // 'de|Text' → Übersetzung, '' = läuft oder nicht gelungen
function uebersetzungVon(text) {
  const ziel = hkSprache(),
    key = ziel + '|' + text;
  if (key in uebersetzungen || !DIENST_AN || !meinAusweis()) return uebersetzungen[key] || '';
  uebersetzungen[key] = '';
  dienst('uebersetzen', { text: text, ziel: ziel })
    .then((a) => {
      uebersetzungen[key] = String(a.text || '');
      renderMine();
      renderZettel();
      if (zettelZimmer) zettelFenster();
    })
    .catch((e) => console.warn('Nicht übersetzt', e));
  return '';
}
// nurLink: interne Notizen gehen nur nach einem Antippen an DeepL, nie von selbst.
function freitextHtml(titel, text, von, nurLink) {
  if (!text) return '';
  const fertig = nurLink ? '' : uebersetzungVon(text),
    link = uebersetzerLink(text, hkSprache(), von);
  return (
    '<p class="zettel-wunsch"><strong>' + titel + '</strong> <span dir="auto" translate="no">' + escHtml(text) + '</span><br>' +
    (fertig && fertig !== text
      ? '<strong>Übersetzung:</strong> <span dir="auto" translate="no">' + escHtml(fertig) + '</span>'
      : link && '<a class="zettel-link" target="_blank" rel="noopener noreferrer" href="' + escHtml(link) + '">🌐 Übersetzen</a>') +
    '</p>'
  );
}
function wunschZeile(r) {
  const w = wunschVon(r),
    teile = w.wuensche.map((x) => x.team);
  if (w.abreise && !abgereist(getRoomState(r))) teile.unshift('Gast reist um ' + w.abreise + ' Uhr ab');
  // Die Notiz der Rezeption gehört zum Sonderwunsch, damit niemand danach suchen muss.
  const notiz = hatWunsch(r, 'sonder') ? getRoomState(r).note : '',
    offen = !getRoomState(r).clean;
  const defekte = gastDefekte[r] || [],
    weg = abgereist(getRoomState(r));
  return (
    (teile.length && offen ? '<p class="zettel-wunsch"><strong>Gast:</strong> ' + teile.join(' · ') + '</p>' : '') +
    (offen ? freitextHtml('Notiz der Rezeption:', notiz, 'de', true) : '') +
    (offen || istRezeption() ? freitextHtml('Gast schreibt:', w.nachricht, w.sprache) : '') +
    (defekte.length ? '<p class="zettel-wunsch"><strong>🔧 Defekt gemeldet:</strong> ' + defekte.map((d) => d.name).join(' · ') + '<br><span>Liegt beim Hausmeister.</span></p>' : '') +
    defekte.filter((d) => !weg || d.at > weg.at).map((d) => freitextHtml('Gast schreibt:', d.text, d.sprache)).join('')
  );
}
// ── Rückmeldungen der Gäste: sieht nur das Gerät der Rezeption, nicht das Reinigungsteam ──
function feedbackOffen(r) {
  return (gastFeedback[r] || []).filter((f) => !f.gesehen);
}
function feedbackText(f) {
  return (
    '<strong>Rückmeldung vom Gast:</strong> ' +
    (f.note ? '<span aria-hidden="true">' + f.note.bild + '</span> <span>' + f.note.team + '</span>' : '') +
    ' (' + (f.tag === tagIso() ? '' : 'gestern, ') + uhr(f.at) + ')' +
    freitextHtml('Gast schreibt:', f.text, f.sprache)
  );
}
async function feedbackLaden() {
  const gestern = new Date(),
    vorher = feedbackGeschrieben;
  gestern.setDate(gestern.getDate() - 1);
  const neu = {};
  for (const tag of [tagIso(), tagIso(gestern)]) {
    const daten = (await checkFirebaseResponse(await fetch(await dbUrl('/gastFeedback/' + tag + '.json'))).json()) || {};
    ALL_ROOMS.filter(istGaestezimmer).forEach((r) => {
      const liste = gastFeedbackLesen(daten[r]).map((f) => ({ ...f, tag: tag }));
      if (liste.length) neu[r] = (neu[r] || []).concat(liste);
    });
  }
  if (!feedbackSchreibt && vorher === feedbackGeschrieben) gastFeedback = neu;
}
function feedbackGesehen(r, id) {
  const f = (gastFeedback[r] || []).find((x) => x.id === id);
  if (!f) return;
  f.gesehen = true;
  feedbackSchreibt++;
  renderZettel();
  dbUrl('/gastFeedback/' + f.tag + '/' + r + '/' + id + '.json')
    .then((url) => fetch(url, { method: 'PATCH', body: JSON.stringify({ gesehen: true }) }))
    .then(checkFirebaseResponse)
    .catch((e) => {
      console.warn('Rückmeldung nicht gespeichert', e);
      f.gesehen = false;
      renderZettel();
      alert('Zimmer ' + r + ': nicht gespeichert, bitte noch einmal versuchen.');
    })
    .finally(() => {
      feedbackSchreibt--;
      feedbackGeschrieben++;
    });
}
let wunschSchreibt = 0; // laufende Schreibvorgänge
let wunschGeschrieben = 0; // abgeschlossene, damit ein älterer Abruf nichts zurückdreht
function morgenDatum() {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d;
}
// felder: neuer Stand hier in der App, cloud: abweichende Schreibweise für die Datenbank
function wunschSchreiben(r, felder, morgen, cloud) {
  wunschSchreibt++;
  (morgen ? gastMorgen : gastWuensche)[r] = { ...wunschVon(r, morgen), ...felder, ...cloud };
  dbUrl('/gastWunsch/' + tagIso(morgen ? morgenDatum() : undefined) + '/' + r + '.json')
    .then((url) => fetch(url, { method: 'PATCH', body: JSON.stringify(cloud || felder) }))
    .then(checkFirebaseResponse)
    .catch((e) => {
      console.warn('Gästewunsch nicht gespeichert', e);
      alert('Zimmer ' + r + ': nicht gespeichert, bitte noch einmal versuchen.');
    })
    .finally(() => {
      wunschSchreibt--;
      wunschGeschrieben++;
    });
}
function wunschBestaetigen(r, annehmen, morgen) {
  const rs = getRoomState(r),
    w = wunschVon(r, morgen),
    fragen = wunschFragen(r, morgen),
    reistAb = fragen.some((t) => t.startsWith('ab')),
    ohne = fragen.includes('nein'),
    felder = {};
  if (annehmen && reistAb) felder.guestType = 'checkout';
  if (annehmen && ohne) felder.gastNein = { at: new Date().toISOString() };
  if (Object.keys(felder).length) raumAendern(r, { ...felder, verlauf: mitVerlauf(rs, 'Gästewunsch bestätigt: ' + wunschText(w, fragen)) });
  // Abgelehnt: Abreise und „keine Reinigung“ entfernen, damit das Team wieder den richtigen Stand sieht.
  const erledigt = annehmen ? fragen : fragen.filter((t) => /^(sonder|text)/.test(t));
  const neu = { ok: w.ok.split(' ').filter(Boolean).concat(erledigt).join(' ') };
  if (!annehmen && reistAb) neu.abreise = null;
  if (!annehmen && ohne) neu.zeit = '';
  wunschSchreiben(r, neu, morgen);
  zettelNachAktion();
  if (annehmen && fragen.includes('sonder')) openModal(r); // dort steht das Feld „Notiz“
}
function wunschText(w, teile) {
  const hat = (art) => teile.some((t) => t.startsWith(art));
  return [hat('ab') && 'reist heute um ' + w.abreise + ' Uhr ab', hat('nein') && 'möchte heute keine Reinigung', hat('sonder') && 'hat einen Sonderwunsch (Heizung, Fenster o. Ä.), bitte nachfragen und als Notiz eintragen', hat('text') && 'hat eine Nachricht geschrieben'].filter(Boolean).join(', ');
}
// Die Rezeption trägt eine Zeit ein, die der Gast am Tresen oder Telefon nennt.
function terminSetzen(r, zeit) {
  const nein = zeit === 'nein';
  // Abreise, Sonderwunsch und Nachricht bleiben als Frage stehen, wenn sie noch offen sind.
  const ok = wunschVon(r).ok.split(' ').filter((t) => t && t !== 'nein').concat(nein ? 'nein' : []).join(' ');
  wunschSchreiben(r, { at: new Date().toISOString(), zeit: zeit, ok: ok });
  raumAendern(r, { gastNein: nein ? { at: new Date().toISOString() } : null });
  pushSenden(kuerzelVon(getRoomState(r).staff), 'wunsch', r);
  zettelNachAktion();
}

// Kurzer Stand für das Feld: [Text, CSS-Klasse]
function zettelStand(r, rs) {
  if (rs.ooo) return ['außer Betrieb', 'aus'];
  if (rs.clean && rs.approved) return ['✓ bezugsfertig', 'fertig'];
  if (rs.clean) return ['gereinigt', 'sauber'];
  if (gastOhneReinigung(rs)) return ['keine Reinigung', 'aus'];
  if (keinServiceErledigt(rs)) return ['kein Service', 'aus'];
  if (roteKarteOffen(rs)) return ['Rote Karte', 'aus'];
  if (heutigeZeit(rs.lueften)) return ['in Arbeit', 'arbeit'];
  if (rs.guestType === 'checkout') return abgereist(rs) ? ['frei ' + uhr(rs.abgereist.at), 'frei'] : [wunschVon(r).abreise ? 'geht ' + wunschVon(r).abreise : 'Gast da', 'warten'];
  if (rs.guestType === 'overnight') {
    if (istAnreise(rs)) return ['Anreise', 'frei'];
    const t = termin(r);
    if (!t) return ['Zeit offen', 'warten'];
    return t.lage === 'jetzt' ? ['jetzt bis ' + t.bis, 'frei'] : t.lage === 'bald' ? [t.von + ' bis ' + t.bis, 'warten'] : ['seit ' + t.bis + ' fällig', 'frei'];
  }
  return ['', ''];
}

// ── „Meine Zimmer“: freie Abreisen zuerst, darin VIP und Anreise zuerst, Erledigtes ans Ende ──
function zettelReihenfolge(a, b) {
  const rang = (r) => {
    const rs = getRoomState(r);
    return (rs.clean ? 8 : 0) + (abgereist(rs) ? 0 : 4) + (rs.vip ? 0 : 2) + (istAnreise(rs) ? 0 : 1);
  };
  return rang(a) - rang(b) || parseInt(a, 10) - parseInt(b, 10);
}
// Bleiber: überfällige und laufende Zeiten zuerst, dann offene, dann spätere.
function bleiberReihenfolge(a, b) {
  const rang = (r) => {
    const rs = getRoomState(r),
      t = termin(r);
    if (rs.clean || keinServiceErledigt(rs)) return 99;
    return !t ? 3 : t.lage === 'vorbei' ? 1 : t.lage === 'jetzt' ? 2 : t.von;
  };
  return rang(a) - rang(b) || parseInt(a, 10) - parseInt(b, 10);
}
function zettelText(r, rs) {
  if (rs.guestType === 'overnight' && !istAnreise(rs) && !heutigeZeit(rs.lueften)) {
    const t = termin(r);
    if (wunschVon(r).zeit === 'nein') return 'Gast möchte keine Reinigung, Rezeption prüft';
    if (!t) return 'Zeit offen → anklopfen';
    return t.lage === 'jetzt' ? 'jetzt reinigen, bis ' + t.bis + ' Uhr' : t.lage === 'bald' ? 'erst ab ' + t.von + ' Uhr' : 'seit ' + t.bis + ' Uhr fällig';
  }
  if (rs.guestType !== 'checkout' || heutigeZeit(rs.lueften)) return '';
  if (abgereist(rs)) return 'frei seit ' + uhr(rs.abgereist.at) + ' → beginnen';
  const f = heutigeFrage(rs);
  return f && f.antwort ? 'Gast noch da (' + uhr(f.um) + ')' : f ? 'Rezeption gefragt ' + uhr(f.at) : 'Gast noch nicht ausgecheckt';
}
function zettelFrageKnopf(r, rs) {
  return rs.guestType === 'checkout' && !rs.clean && !abgereist(rs) && !frageOffen(rs) && !heutigeZeit(rs.lueften)
    ? '<button type="button" class="zettel-frage" onclick="gastFragen(\'' + r + '\')">Ist der Gast in ' + r + ' noch da? Rezeption fragen</button>'
    : '';
}

// ── Aktionen ──
function gastFragen(r) {
  raumAendern(r, { frage: { at: new Date().toISOString() } });
  pushSenden('REZ', 'frage', r);
  zettelNachAktion();
}
function gastNochDa(r) {
  const rs = getRoomState(r);
  raumAendern(r, { frage: { ...rs.frage, antwort: 'nochda', um: new Date().toISOString() } });
  pushSenden(kuerzelVon(rs.staff), 'nochda', r);
  zettelNachAktion();
}
function checkoutEintragen(r, von) {
  const rs = getRoomState(r);
  raumAendern(r, {
    guestType: 'checkout',
    abgereist: { at: new Date().toISOString(), von: von, war: rs.guestType || '' },
    verlauf: mitVerlauf(rs, von === 'Gast' ? 'Gast abgereist (QR, von Rezeption bestätigt)' : 'Gast abgereist (Rezeption)'),
  });
  gastMeldungLoeschen(r);
  wuenscheLoeschen(r); // gelten nicht für den nächsten Gast
  pushSenden(kuerzelVon(rs.staff), 'frei', r);
  zettelNachAktion();
}
function checkoutZurueck(r) {
  const rs = getRoomState(r);
  const war = rs.abgereist && ['overnight', ''].includes(rs.abgereist.war) ? { guestType: rs.abgereist.war } : {};
  raumAendern(r, { ...war, abgereist: null, verlauf: mitVerlauf(rs, 'Abreise zurückgenommen') });
  wuenscheZurueck(r);
  zettelNachAktion();
}
function zettelMarkieren(r, typ) {
  raumAendern(r, { guestType: typ, occupied: !!typ });
  zettelNachAktion();
}
function zettelVip(r) {
  raumAendern(r, { vip: getRoomState(r).vip ? null : true });
  zettelNachAktion();
}
function zettelNachAktion() {
  meldungenMerken(); // eigene Aktionen nicht als Neuigkeit melden
  renderZettel();
  if (zettelZimmer) zettelFenster();
}
function gastMeldungLoeschen(r) {
  if (!gastMeldungen[r]) return;
  delete gastMeldungen[r];
  dbUrl('/gastCheckout/' + r + '.json')
    .then((url) => fetch(url, { method: 'DELETE' }))
    .then(checkFirebaseResponse)
    .catch((e) => console.warn('Gastmeldung nicht gelöscht', e));
}
const wuenscheWeg = {}; // { zimmer: [heute, morgen] } für „Irrtum: Abreise zurücknehmen“ auf demselben Gerät
function wuenscheZurueck(r) {
  const alt = wuenscheWeg[r];
  if (!alt) return;
  delete wuenscheWeg[r];
  alt.forEach((w, i) => {
    if (!w) return;
    const wunsch = {};
    w.wuensche.filter((x) => !x.dauer).forEach((x) => (wunsch[x.id] = true));
    wunschSchreiben(r, { wuensche: w.wuensche, nachricht: w.nachricht }, i === 1, { at: w.at, zeit: w.zeit, abreise: w.abreise || null, text: w.nachricht || null, ok: w.ok, wunsch: wunsch });
  });
  if (!alt[0] || !alt[0].wuensche.some((x) => x.dauer)) return;
  const dauer = { at: new Date().toISOString() };
  alt[0].wuensche.filter((x) => x.dauer).forEach((x) => (dauer[x.id] = true));
  dbUrl('/gastDauer/' + r + '.json')
    .then((url) => fetch(url, { method: 'PATCH', body: JSON.stringify(dauer) }))
    .then(checkFirebaseResponse)
    .catch((e) => console.warn('Gästewunsch nicht wiederhergestellt', e));
}
function wuenscheLoeschen(r) {
  wuenscheWeg[r] = [gastWuensche[r], gastMorgen[r]];
  delete gastWuensche[r];
  delete gastMorgen[r];
  dbUrl('/gastDauer/' + r + '.json')
    .then((url) => fetch(url, { method: 'DELETE' }))
    .then(checkFirebaseResponse)
    .catch((e) => console.warn('Gästewunsch nicht gelöscht', e));
  [tagIso(), tagIso(morgenDatum())].forEach((tag) => {
    dbUrl('/gastWunsch/' + tag + '/' + r + '.json')
      .then((url) => fetch(url, { method: 'DELETE' }))
      .then(checkFirebaseResponse)
      .catch((e) => console.warn('Gästewunsch nicht gelöscht', e));
  });
}
function gastMeldungAblehnen(r) {
  gastMeldungLoeschen(r);
  zettelNachAktion();
}

// ── Plan zeichnen ──
function zettelFeld(r) {
  const rs = getRoomState(r),
    tagung = !istGaestezimmer(r),
    [text, art] = zettelStand(r, rs);
  const farbe = rs.guestType === 'checkout' ? ' rot' : rs.guestType === 'overnight' ? ' gruen' : '';
  const wort = rs.guestType === 'checkout' ? 'Abreise' : rs.guestType === 'overnight' ? 'Bleiber' : 'nicht markiert';
  const wuensche = wunschVon(r).wuensche;
  const ruf = frageOffen(rs) || gastGemeldet(r) || wunschOffen(r);
  const kraft = staff.find((s) => s.name === rs.staff);
  const mein = rs.staff && rs.staff === meinName() && !istRezeption();
  const name = tagung ? r.replace('Tagungsraum ', '') : r;
  return (
    '<button type="button" class="zettel-feld' + farbe + (mein ? ' mein' : '') + (tagung ? ' tagung' : '') + '" data-zettel="' + r + '" onclick="zettelAuf(\'' + r + '\')" aria-label="' +
    (tagung ? r : 'Zimmer ' + r + ', ' + wort) + (text ? ', ' + text : '') + (rs.vip ? ', VIP' : '') + (wuensche.length ? ', Gästewunsch: ' + wuensche.map((w) => w.team).join(', ') : '') + (wunschVon(r).nachricht ? ', Gast hat geschrieben' : '') + (gastDefekte[r] ? ', Defekt gemeldet' : '') + (ruf ? ', wartet auf Antwort' : '') + (mein ? ', mein Zimmer' : '') + '">' +
    '<span class="z-nr">' + name + (rs.vip ? '<b>★</b>' : '') + (wuensche.length || wunschVon(r).nachricht ? '<b>✎</b>' : '') + (gastDefekte[r] ? '<b>🔧</b>' : '') + '</span>' +
    '<span class="z-stand ' + art + '">' + (ruf ? '❓ ' : '') + text + '</span>' +
    (kraft ? '<span class="z-kraft">' + escHtml(kraft.abb) + '</span>' : '') +
    '</button>'
  );
}
function zettelAufgaben() {
  if (!istRezeption()) return '';
  const zeile = (r, text, knoepfe) => '<div class="zettel-aufgabe"><span><strong>' + r + '</strong> ' + text + '</span><span class="zettel-knoepfe">' + knoepfe + '</span></div>';
  const gast = ALL_ROOMS.filter(gastGemeldet).map((r) =>
    zeile(r, 'Gast meldet per QR: abgereist (' + uhr(gastMeldungen[r].at) + ')',
      '<button type="button" id="za-gast-' + r + '" onclick="checkoutEintragen(\'' + r + '\',\'Gast\')">✓ Bestätigen</button><button type="button" id="za-nein-' + r + '" onclick="gastMeldungAblehnen(\'' + r + '\')">Stimmt nicht</button>')
  );
  const fragen = ALL_ROOMS.filter((r) => frageOffen(getRoomState(r)) && !gastGemeldet(r)).map((r) =>
    zeile(r, 'Ist der Gast noch da? (gefragt ' + uhr(getRoomState(r).frage.at) + ')',
      '<button type="button" id="za-weg-' + r + '" onclick="checkoutEintragen(\'' + r + '\',\'Rezeption\')">✓ Abgereist</button><button type="button" id="za-da-' + r + '" onclick="gastNochDa(\'' + r + '\')">Noch da</button>')
  );
  const wunsch = (morgen) => (r) => {
    const w = wunschVon(r, morgen),
      teile = wunschFragen(r, morgen),
      id = (morgen ? 'm-' : '') + r,
      ruf = (ja) => 'onclick="wunschBestaetigen(\'' + r + '\',' + ja + ',' + !!morgen + ')"';
    return zeile(r, (morgen ? 'Für morgen: ' : '') + 'Gast ' + wunschText(w, teile) + (getRoomState(r).guestType === 'overnight' && teile.some((t) => t.startsWith('ab')) ? ' (war Bleiber)' : '') + (teile.some((t) => t.startsWith('text')) ? freitextHtml('Gast schreibt:', w.nachricht, w.sprache) : ''),
      '<button type="button" id="za-ok-' + id + '" ' + ruf(true) + '>✓ Übernehmen</button><button type="button" id="za-nok-' + id + '" ' + ruf(false) + '>Stimmt nicht</button>');
  };
  const wuensche = ALL_ROOMS.filter((r) => wunschOffen(r) && !gastGemeldet(r)).map(wunsch(false));
  const spaeter = ALL_ROOMS.filter((r) => wunschOffen(r, true)).map(wunsch(true));
  const rueck = ALL_ROOMS.flatMap((r) => feedbackOffen(r).map((f) => ({ ...f, r: r })))
    .sort((a, b) => !!(b.note && b.note.id === 'schlecht') - !!(a.note && a.note.id === 'schlecht')) // wer Hilfe braucht, zuerst
    .map((f) =>
      zeile(f.r, feedbackText(f), '<button type="button" id="za-fb-' + f.r + '-' + f.id + '" onclick="feedbackGesehen(\'' + f.r + "','" + f.id + '\')">✓ Gesehen</button>')
    );
  const fehler = gastLadefehler ? ['<div class="zettel-aufgabe"><span><strong>⚠</strong> Gästemeldungen konnten nicht geladen werden. Internet prüfen, sonst bitte der Leitung melden.</span></div>'] : [];
  const alle = fehler.concat(gast, fragen, rueck, wuensche, spaeter);
  return alle.length ? '<section class="zettel-aufgaben" aria-label="Wartet auf die Rezeption">' + alle.join('') + '</section>' : '';
}
function zettelHtml() {
  const gaeste = ALL_ROOMS.filter(istGaestezimmer).map(getRoomState);
  const zahl = (f) => gaeste.filter(f).length;
  const abr = zahl((rs) => rs.guestType === 'checkout'),
    weg = zahl((rs) => rs.guestType === 'checkout' && abgereist(rs));
  return (
    '<div class="zettel-kopf"><h2>Reinigungsarbeiten Turm Hotel</h2><span>' + todayStr() + '</span></div>' +
    '<label class="zettel-rez"><input type="checkbox" id="zettel-rez" onchange="setRezeption(this.checked)"' + (istRezeption() ? ' checked' : '') + '> Dieses Gerät steht an der Rezeption</label>' +
    zettelAufgaben() +
    '<p class="zettel-zahlen">' + weg + ' von ' + abr + ' Abreisen ausgecheckt · ' + zahl((rs) => rs.clean && !rs.approved) + ' gereinigt · ' + zahl((rs) => rs.clean && rs.approved) + ' bezugsfertig</p>' +
    '<div class="zettel-plan">' +
    ZETTEL_SPALTEN.map((s, i) => '<div class="zettel-spalte" role="group" aria-label="Etage ' + (i + 1) + '">' + s.hinten.map(zettelFeld).join('') + '<div class="zettel-luecke"></div>' + s.vorn.map(zettelFeld).join('') + '</div>').join('') +
    '</div>' +
    '<p class="zettel-legende"><span class="rot">Abreise</span><span class="gruen">Bleiber</span> ★ VIP · ✎ Gästewunsch · 🔧 Defekt, liegt beim Hausmeister · Goldrahmen: mein Zimmer · ❓ wartet auf die Rezeption</p>' +
    (istRezeption() ? '<p><a class="zettel-link" href="qr-codes.html">QR-Ausweise und Zimmer-Codes drucken</a></p>' : '')
  );
}
// Nur neu zeichnen, wenn sich etwas geändert hat; Fokus bleibt auf demselben Feld.
function renderZettel() {
  const box = document.getElementById('tab-zettel');
  if (box.style.display === 'none') {
    zettelHtmlStand = '';
    return;
  }
  const neu = zettelHtml();
  if (neu === zettelHtmlStand) return;
  zettelHtmlStand = neu;
  const a = box.contains(document.activeElement) ? document.activeElement : null;
  const ziel = a && (a.id ? '#' + a.id : '[data-zettel="' + a.dataset.zettel + '"]');
  box.innerHTML = neu;
  if (ziel) (box.querySelector(ziel) || box.querySelector('#zettel-rez')).focus({ preventScroll: true });
}

// ── Fenster zu einem Zimmer ──
function zettelAuf(r) {
  zettelZimmer = r;
  zettelFenster();
  fensterAuf('zettel-overlay', r);
}
function zettelZu() {
  const r = zettelZimmer;
  fensterZu('zettel-overlay');
  zettelZimmer = null;
  const feld = document.querySelector('[data-zettel="' + r + '"]');
  if (feld && feld.offsetParent) feld.focus({ preventScroll: true });
}
function zettelFenster() {
  const r = zettelZimmer,
    rs = getRoomState(r),
    gast = istGaestezimmer(r),
    weg = abgereist(rs);
  const inhalt = document.getElementById('zettel-inhalt');
  const fokus = inhalt.contains(document.activeElement);
  const knopf = (aktion, text, klasse) => '<button type="button" class="zettel-knopf ' + (klasse || '') + '" onclick="' + aktion + '">' + text + '</button>';
  const wahl = (typ, text, klasse) =>
    '<button type="button" class="zettel-knopf ' + klasse + '" aria-pressed="' + ((rs.guestType || '') === typ) + '" onclick="zettelMarkieren(\'' + r + "','" + typ + '\')">' + text + '</button>';
  document.getElementById('zettel-titel').textContent = (gast ? 'Zimmer ' + r : r) + (rs.vip ? ' ★ VIP' : '');
  let h = '<p class="zettel-zeile">' + (escHtml(zettelStand(r, rs)[0]) || 'Noch nicht markiert') + (rs.staff ? ' · ' + escHtml(rs.staff) : '') + '</p>';
  h += wunschZeile(r);
  if (gast && istRezeption()) {
    h += weg
      ? '<p class="zettel-zeile">Abgereist ' + uhr(weg.at) + ' Uhr (' + escHtml(weg.von) + ')</p>' + knopf("checkoutZurueck('" + r + "')", 'Irrtum: Abreise zurücknehmen')
      : knopf("checkoutEintragen('" + r + "','Rezeption')", '✓ Gast ist abgereist', 'haupt') + (frageOffen(rs) ? knopf("gastNochDa('" + r + "')", 'Gast ist noch da') : '');
    h += '<div class="zettel-wahl" role="group" aria-label="Markierung">' + wahl('checkout', 'Abreise', 'rot') + wahl('overnight', 'Bleibt', 'gruen') + wahl('', 'Leer', '') + '</div>';
    if (rs.guestType === 'overnight' && !rs.clean) {
      const zeit = (id, t) => '<button type="button" class="zettel-knopf" aria-pressed="' + (wunschVon(r).zeit === id) + '" onclick="terminSetzen(\'' + r + "','" + id + '\')">' + t + '</button>';
      h += '<p class="zettel-zeile">Reinigung gewünscht:</p><div class="zettel-wahl zeiten" role="group" aria-label="Reinigungszeit">' + zeit('', 'offen') + ZIMMERSERVICE.zeiten.map((z) => zeit(z.id, z.von + '–' + z.bis)).join('') + zeit('nein', 'keine') + '</div>';
    }
    h += '<button type="button" class="zettel-knopf" aria-pressed="' + !!rs.vip + '" onclick="zettelVip(\'' + r + '\')">★ VIP</button>';
  } else if (gast) {
    const text = zettelText(r, rs);
    if (text) h += '<p class="zettel-zeile">' + text + '</p>';
    if (zettelFrageKnopf(r, rs)) h += knopf("gastFragen('" + r + "')", 'Ist der Gast noch da? Rezeption fragen');
    if (!rs.clean) h += knopf("zettelZu();openChecklist('" + r + "')", 'Checkliste öffnen', 'haupt');
  }
  inhalt.innerHTML = h + knopf("zettelZu();openModal('" + r + "')", 'Alle Angaben zum Zimmer');
  if (fokus) document.querySelector('#zettel-overlay .modal').focus({ preventScroll: true });
}

// ── Neuigkeiten: Ton und Meldung in der geöffneten App ──
function neuigkeiten() {
  const liste = {};
  ALL_ROOMS.filter(istGaestezimmer).forEach((r) => {
    const rs = getRoomState(r),
      weg = abgereist(rs),
      f = heutigeFrage(rs);
    if (istRezeption()) {
      if (frageOffen(rs)) liste['frage-' + r + f.at] = ['frage-' + r, 'Zimmer ' + r + ': Ist der Gast noch da?'];
      (gastDefekte[r] || []).forEach((d) => {
        liste['defekt-' + r + d.id + d.at] = ['defekt-' + r + d.id, 'Zimmer ' + r + ': Gast meldet „' + d.name + '“. Liegt im Facility-Board.'];
      });
      [false, true].forEach((morgen) => {
        const teile = wunschFragen(r, morgen),
          id = 'offen-' + (morgen ? 'm-' : '') + r;
        if (teile.length) liste[id + teile.join(' ')] = [id, 'Zimmer ' + r + (morgen ? ', für morgen' : '') + ': Gast ' + wunschText(wunschVon(r, morgen), teile) + '. Bitte bestätigen.'];
      });
      feedbackOffen(r).forEach((f) => {
        liste['rueck-' + r + f.id] = ['rueck-' + r + f.id, 'Zimmer ' + r + ': Neue Rückmeldung vom Gast.'];
      });
      if (gastGemeldet(r)) liste['gast-' + r + gastMeldungen[r].at] = ['gast-' + r, 'Zimmer ' + r + ': Gast meldet Abreise. Bitte bestätigen.'];
      if (rs.clean && rs.approved && heutigeZeit(rs.approved.at)) liste['fertig-' + r + rs.approved.at] = ['fertig-' + r, 'Zimmer ' + r + ' ist bezugsfertig.'];
    }
    if (rs.staff && rs.staff === meinName()) {
      const t = termin(r),
        offen = !rs.clean && !weg && !heutigeZeit(rs.lueften);
      if (offen && rs.guestType === 'overnight' && t && t.lage === 'jetzt') liste['termin-' + r + t.von] = ['termin-' + r, 'Zimmer ' + r + ': Der Gast möchte jetzt die Reinigung, bis ' + t.bis + ' Uhr.'];
      const neues = wunschVon(r).wuensche.map((w) => w.team).concat(wunschVon(r).nachricht ? 'Der Gast hat eine Nachricht geschrieben' : []);
      if (offen && neues.length) liste['wunsch-' + r + wunschVon(r).at] = ['wunsch-' + r, 'Zimmer ' + r + ': ' + neues.join(' · ')];
      if (weg && !rs.clean) liste['frei-' + r + weg.at] = ['frei-' + r, 'Zimmer ' + r + ' ist frei.' + (rs.vip ? ' VIP.' : '')];
      if (f && f.antwort && !weg) liste['nochda-' + r + f.um] = ['nochda-' + r, 'Zimmer ' + r + ': Der Gast ist noch da.'];
    }
  });
  return liste;
}
// Gemerkt wird je Gerät und Tag, was schon gemeldet wurde.
function gemeldet() {
  try {
    const g = JSON.parse(localStorage.getItem('hk_gemeldet') || 'null');
    return g && g.tag === tagIso() && g.wer === meinName() ? g.liste : null;
  } catch (e) {
    return null;
  }
}
// Hinweise entfernen, die nicht mehr stimmen (Frage beantwortet, Gast inzwischen abgereist).
function meldungenAufraeumen(neu) {
  const gueltig = Object.values(neu).map((n) => n[0]);
  [...document.getElementById('zettel-meldungen').children].forEach((m) => {
    if (!gueltig.includes(m.dataset.tag)) m.remove();
  });
}
function meldungenMerken() {
  meldungenAufraeumen(neuigkeiten());
  localStorage.setItem('hk_gemeldet', JSON.stringify({ tag: tagIso(), wer: meinName(), liste: Object.keys(neuigkeiten()) }));
}
function meldungenPruefen() {
  const alt = gemeldet(),
    neu = neuigkeiten();
  meldungenAufraeumen(neu);
  const frisch = alt ? Object.keys(neu).filter((k) => !alt.includes(k)) : []; // erster Aufruf des Tages: nur merken
  if (!alt || frisch.length || alt.length !== Object.keys(neu).length) meldungenMerken();
  if (!frisch.length) return;
  ton();
  frisch.forEach((k) => melden(neu[k][0], neu[k][1]));
}
function melden(tag, text) {
  const box = document.getElementById('zettel-meldungen');
  const m = document.createElement('div');
  m.className = 'zettel-meldung';
  m.dataset.tag = tag;
  const t = document.createElement('span');
  t.textContent = text;
  const b = document.createElement('button');
  b.type = 'button';
  b.textContent = 'OK';
  b.setAttribute('aria-label', 'OK: ' + text);
  b.onclick = () => m.remove();
  m.append(t, b);
  box.append(m);
  while (box.children.length > 4) box.firstChild.remove();
  if (document.hidden && 'Notification' in window && Notification.permission === 'granted' && navigator.serviceWorker) {
    navigator.serviceWorker.ready.then((sw) => sw.showNotification('Housekeeping', { body: hkUebersetzen(text, hkSprache()), tag: tag, icon: '../e-rechnung/app/icon-192.png' })).catch((e) => console.warn('Mitteilung nicht gezeigt', e));
  }
}
// Browser erlauben Ton erst nach der ersten Berührung.
let tonGeraet = null;
document.addEventListener(
  'pointerdown',
  () => {
    const A = window.AudioContext || window.webkitAudioContext;
    if (A && !tonGeraet) tonGeraet = new A();
  },
  { once: true }
);
function ton() {
  if (!tonGeraet) return;
  [660, 880].forEach((hz, i) => {
    const o = tonGeraet.createOscillator(),
      g = tonGeraet.createGain(),
      t = tonGeraet.currentTime + i * 0.18;
    o.frequency.value = hz;
    g.gain.setValueAtTime(0.25, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
    o.connect(g).connect(tonGeraet.destination);
    o.start(t);
    o.stop(t + 0.17);
  });
}

// ── QR-Ausweis und Push ──
function kuerzelVon(name) {
  const s = staff.find((x) => x.name === name);
  return s ? String(s.abb || '').toUpperCase() : '';
}
function ausweisSetzen(ausweis) {
  if (!AUSWEIS_OK.test(ausweis)) return false;
  localStorage.setItem('hk_ausweis', ausweis);
  localStorage.setItem('hk_ausweis_neu', '1');
  ausweisAnwenden();
  return true;
}
// Wählt jemand von Hand einen anderen Namen, gilt der gespeicherte Ausweis nicht mehr:
// Sonst landeten Fotos unter dem Kürzel der vorigen Person.
function ausweisAbgleichen(name) {
  if (!name || !meinAusweis() || kuerzelVon(name) === ausweisKuerzel(meinAusweis())) return;
  localStorage.removeItem('hk_ausweis');
  if ('caches' in window) caches.delete('hk-push').catch((e) => console.warn('Push-Zugang nicht gelöscht', e));
}
// Nach dem Scannen einmal anmelden, sobald das Personal geladen ist. REZ = Rezeption.
function ausweisAnwenden() {
  if (!localStorage.getItem('hk_ausweis_neu') || !meinAusweis()) return;
  const k = ausweisKuerzel(meinAusweis());
  const person = staff.find((s) => String(s.abb || '').toUpperCase() === k);
  if (k !== 'REZ' && !person) return; // Personal noch nicht geladen oder Kürzel unbekannt
  localStorage.removeItem('hk_ausweis_neu');
  if (k === 'REZ') {
    localStorage.removeItem('hk_me');
    setRezeption(true);
    showTab('zettel');
  } else {
    localStorage.setItem('hk_rezeption', '');
    setMeinName(person.name);
    showTab('meine');
  }
  pushZugangAblegen().catch((e) => console.warn('Push-Zugang nicht abgelegt', e));
}
function ausweisAusAdresse() {
  const m = /(?:^#|&)ausweis=([^&]*)/.exec(location.hash || '');
  if (!m) return;
  history.replaceState(null, '', location.pathname + location.search); // Code nicht in der Adresse stehen lassen
  if (!ausweisSetzen(m[1])) alert('Dieser QR-Ausweis ist nicht lesbar. Bitte einen neuen Ausweis holen.');
}
function ausweisEingeben() {
  const code = (prompt('Code unter dem QR-Ausweis eingeben:') || '').trim();
  if (code && !ausweisSetzen(code)) alert('Der Code passt nicht. Er sieht so aus: RA.abc123…');
  renderMine();
}
function ausweisHtml() {
  const a = meinAusweis();
  const push = 'Notification' in window && 'serviceWorker' in navigator;
  return (
    '<div class="zettel-ausweis"><span>' + (a ? 'QR-Ausweis: ' + escHtml(ausweisKuerzel(a)) : 'Kein QR-Ausweis hinterlegt. Fotos bleiben auf diesem Gerät.') + '</span>' +
    '<button type="button" onclick="ausweisEingeben()">Ausweis-Code eingeben</button>' +
    (push && Notification.permission !== 'granted' ? '<button type="button" onclick="mitteilungenEin()">Mitteilungen einschalten</button>' : '') +
    (!push ? '<span>iPhone: für Mitteilungen erst „Zum Home-Bildschirm“ hinzufügen.</span>' : '') +
    '</div>'
  );
}
async function pushZugangAblegen() {
  if (!DIENST_AN || !meinAusweis() || !('caches' in window)) return;
  await (await caches.open('hk-push')).put('zugang', new Response(JSON.stringify({ url: DIENST_URL, ausweis: meinAusweis() })));
  if (!('Notification' in window) || Notification.permission !== 'granted') return;
  const sw = await navigator.serviceWorker.ready;
  if (!sw.pushManager) return;
  const roh = (await dienst('schluessel', {})).schluessel.replace(/-/g, '+').replace(/_/g, '/');
  const abo =
    (await sw.pushManager.getSubscription()) ||
    (await sw.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: Uint8Array.from(atob(roh), (z) => z.charCodeAt(0)) }));
  await dienst('abo', { endpunkt: abo.endpoint });
}
async function mitteilungenEin() {
  try {
    if ((await Notification.requestPermission()) !== 'granted') {
      alert('Mitteilungen sind nicht erlaubt. Das lässt sich in den Einstellungen des Browsers ändern.');
      return;
    }
    await pushZugangAblegen();
    alert(
      !DIENST_AN ? 'Mitteilungen kommen, solange die App im Hintergrund geöffnet ist. Push bei geschlossener App folgt, sobald das Google-Konto des Hotels eingerichtet ist.'
        : meinAusweis() ? 'Mitteilungen sind eingeschaltet, auch bei geschlossener App.'
        : 'Mitteilungen sind erlaubt. Für Push bei geschlossener App bitte noch den QR-Ausweis scannen.'
    );
  } catch (e) {
    console.warn('Push nicht eingerichtet', e);
    alert('Push ließ sich nicht einrichten. Bitte später noch einmal versuchen.');
  }
  renderMine();
}
function pushSenden(an, art, zimmer) {
  if (!DIENST_AN || !an || !meinAusweis() || !istGaestezimmer(zimmer)) return;
  dienst('push', { an: an, art: art, zimmer: zimmer }).catch((e) => console.warn('Push nicht gesendet', e));
}

// ── Start und Abgleich (alle 8 Sekunden aus syncFromCloud) ──
function zettelStart() {
  ausweisAusAdresse();
  window.addEventListener('hashchange', ausweisAusAdresse);
  if (istRezeption()) showTab('zettel');
  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    navigator.serviceWorker.register('sw.js').catch((e) => console.warn('Dienst für Mitteilungen nicht gestartet', e));
  }
}
// Wünsche von heute laden. Das Gerät der Rezeption gibt Neues als Push weiter.
let wuenscheTag = '';
let terminLief = {};
let wunschStand = '';
async function wuenscheLaden() {
  const tag = tagIso(),
    vorher = wunschGeschrieben;
  const daten = (await checkFirebaseResponse(await fetch(await dbUrl('/gastWunsch/' + tag + '.json'))).json()) || {};
  const dauer = (await checkFirebaseResponse(await fetch(await dbUrl('/gastDauer.json'))).json()) || {};
  const spaeter = istRezeption() ? (await checkFirebaseResponse(await fetch(await dbUrl('/gastWunsch/' + tagIso(morgenDatum()) + '.json'))).json()) || {} : {};
  if (wunschSchreibt || vorher !== wunschGeschrieben) return;
  const alt = gastWuensche,
    erster = wuenscheTag !== tag;
  gastWuensche = {};
  ALL_ROOMS.filter(istGaestezimmer).forEach((r) => {
    if (daten[r] || dauer[r]) gastWuensche[r] = gastWunschLesen(daten[r], dauer[r]);
  });
  gastMorgen = {};
  ALL_ROOMS.filter(istGaestezimmer).forEach((r) => {
    if (spaeter[r]) gastMorgen[r] = gastWunschLesen(spaeter[r]);
  });
  wuenscheTag = tag;
  if (!istRezeption()) return;
  const lief = terminLief;
  terminLief = {};
  Object.keys(gastWuensche).forEach((r) => {
    const w = gastWuensche[r],
      rs = getRoomState(r),
      t = termin(r);
    if (rs.gastNein && w.zeit !== 'nein') {
      raumAendern(r, { gastNein: null }); // Gast hat es sich anders überlegt
      if (w.ok.split(' ').includes('nein')) wunschSchreiben(r, { ok: w.ok.split(' ').filter((x) => x !== 'nein').join(' ') }); // ein neues „nein“ wird wieder gefragt
    }
    if (t && t.lage === 'jetzt') terminLief[r] = true;
    if (erster || rs.clean) return;
    const an = kuerzelVon(rs.staff);
    if (rs.guestType === 'overnight' && terminLief[r] && !lief[r]) pushSenden(an, 'termin', r);
    else if (w.at !== (alt[r] || {}).at) pushSenden(an, 'wunsch', r);
  });
  // Dauerwünsche des vorigen Gastes: am Tag der Abreise oder Anreise weg, wenn sie älter sind als heute.
  Object.keys(dauer).filter(istGaestezimmer).forEach((r) => {
    const rs = getRoomState(r);
    if (heutigeZeit((dauer[r] || {}).at) || !(rs.guestType === 'checkout' || (rs.guestType === 'overnight' && istAnreise(rs)))) return;
    loeschen('/gastDauer/' + r);
  });
  if (erster) alteWuenscheLoeschen();
}
// Gemeldete Defekte ans Facility-Board geben und für den Zettel merken.
async function defekteLaden() {
  const gestern = new Date();
  gestern.setDate(gestern.getDate() - 1);
  // Gestern zählt mit, damit eine Meldung kurz vor Mitternacht nicht verloren geht.
  gastDefekte = await gastDefekteWeiterleiten([tagIso(gestern), tagIso()], dbUrl, checkFirebaseResponse);
  Object.keys(gastDefekte).forEach((r) => {
    if (gastDefekte[r].some((d) => d.neu)) ['HM', 'REZ'].forEach((an) => pushSenden(an, 'defekt', r));
  });
}
// Einmal am Tag: Gästewünsche und Defektmeldungen der Vortage löschen. Die Tickets bleiben im Board.
// Gesucht wird nach allen Tagen, damit auch nach einer langen Pause nichts liegen bleibt.
function loeschen(pfad) {
  return dbUrl(pfad + '.json')
    .then((url) => fetch(url, { method: 'DELETE' }))
    .then(checkFirebaseResponse)
    .catch((e) => console.warn('Alte Gästemeldung nicht gelöscht', e));
}
async function alteWuenscheLoeschen() {
  if (localStorage.getItem('hk_wunsch_geraeumt') === tagIso()) return;
  const gestern = new Date();
  gestern.setDate(gestern.getDate() - 1);
  try {
    for (const [ordner, ab] of [['/gastWunsch', tagIso()], ['/gastDefekt', tagIso(gestern)], ['/gastFeedback', tagIso(gestern)]]) {
      const tage = (await checkFirebaseResponse(await fetch(await dbUrl(ordner + '.json?shallow=true'))).json()) || {};
      await Promise.all(Object.keys(tage).filter((t) => /^\d{4}-\d\d-\d\d$/.test(t) && t < ab).map((t) => loeschen(ordner + '/' + t)));
    }
    localStorage.setItem('hk_wunsch_geraeumt', tagIso());
  } catch (e) {
    console.warn('Alte Gästemeldungen nicht gelöscht', e);
  }
}
async function zettelSync() {
  ausweisAnwenden();
  gastLadefehler = false;
  try {
    await wuenscheLaden();
  } catch (e) {
    gastLadefehler = true;
    console.warn('Gästewünsche nicht geladen', e);
  }
  try {
    await defekteLaden();
  } catch (e) {
    console.warn('Gemeldete Defekte nicht geladen', e);
  }
  if (istRezeption()) {
    try {
      await feedbackLaden();
    } catch (e) {
      gastLadefehler = true;
      console.warn('Rückmeldungen nicht geladen', e);
    }
    try {
      const res = checkFirebaseResponse(await fetch(await dbUrl('/gastCheckout.json')));
      const daten = (await res.json()) || {};
      gastMeldungen = {};
      ALL_ROOMS.filter(istGaestezimmer).forEach((r) => {
        if (!daten[r]) return;
        if (heutigeZeit(daten[r].at)) gastMeldungen[r] = { at: daten[r].at };
        else loeschen('/gastCheckout/' + r); // von einem früheren Tag
      });
    } catch (e) {
      gastLadefehler = true;
      console.warn('Gastmeldungen nicht geladen', e);
    }
  }
  const stand = JSON.stringify([gastWuensche, gastMorgen, gastDefekte]) + new Date().getHours();
  if (stand !== wunschStand) {
    wunschStand = stand; // nur bei Änderung neu zeichnen, sonst verliert die Tastatur den Fokus
    renderMine();
    if (checklistRoom) renderChecklist();
    if (zettelZimmer) zettelFenster();
  }
  if (personalGeladen) meldungenPruefen();
  renderZettel();
}
