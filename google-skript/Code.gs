// Code.gs: Google-Skript des Hotels für den Housekeeping Manager.
// Nimmt Fotos an (Google Drive), prüft QR-Ausweise und verschickt Push-Nachrichten.
// Einrichten: siehe README.md in diesem Ordner. Geheimnisse stehen nur in den
// Skript-Eigenschaften, nie in dieser Datei (das Repo ist öffentlich).

const KONTAKT = 'hotel-konto@example.com'; // PLATZHALTER: Adresse des Hotel-Kontos
const LOESCHEN_NACH_TAGEN = 30;
const MAX_ZEICHEN = 300; // Nachricht eines Gastes
const SPRACHEN = ['de', 'en', 'hu', 'pl', 'ro', 'bg', 'hr', 'uk', 'ru', 'tr', 'es', 'pt', 'ar', 'bn']; // wie housekeeping/sprachen.js
const MAX_BYTES = 1024 * 1024;
const FOTO_ID = /^(\d{4}-\d{2}-\d{2})\/(\d{2,3}-[a-z0-9]{2,20}-\d{13})$/;
const ZIMMER = /^\d{2,3}$/;
const PUSH_HOSTS = /^https:\/\/(fcm\.googleapis\.com|[a-z0-9.-]+\.push\.apple\.com|[a-z0-9.-]+\.push\.services\.mozilla\.com|[a-z0-9.-]+\.notify\.windows\.com)\//;
// Feste Texte: Über den Dienst lassen sich keine freien Nachrichten verschicken.
const TEXTE = {
  frei: 'Zimmer # ist frei, der Gast ist abgereist.',
  nochda: 'Zimmer #: Der Gast ist noch da.',
  frage: 'Frage vom Housekeeping: Ist der Gast in Zimmer # noch da?',
  wunsch: 'Zimmer #: Der Gast hat Reinigungszeit oder Wünsche angegeben.',
  defekt: 'Zimmer #: Der Gast meldet einen Defekt. Details im Facility-Board.',
  termin: 'Zimmer #: Der Gast möchte jetzt die Reinigung.',
  fertig: 'Zimmer # ist freigegeben und bezugsfertig.',
};

// Nach dem Einfügen einmal von Hand starten.
function einrichten() {
  const e = PropertiesService.getScriptProperties();
  if (!e.getProperty('GEHEIMNIS')) e.setProperty('GEHEIMNIS', Utilities.getUuid() + Utilities.getUuid());
  if (!e.getProperty('VAPID_PRIVAT')) {
    const v = vapidErzeugen_();
    e.setProperties({ VAPID_PRIVAT: v.privat, VAPID_OEFFENTLICH: v.oeffentlich });
  }
  if (!e.getProperty('ORDNER_ID')) e.setProperty('ORDNER_ID', DriveApp.createFolder('Housekeeping-Fotos').getId());
  if (!ScriptApp.getProjectTriggers().some((t) => t.getHandlerFunction() === 'aufraeumen')) {
    ScriptApp.newTrigger('aufraeumen').timeBased().everyDays(1).atHour(3).create();
  }
}

// Gibt die Ausweis-Codes im Protokoll aus. Vorher in den Skript-Eigenschaften
// KUERZEL eintragen, zum Beispiel: REZ,HD1,RA,RB
function ausweiseAusgeben() {
  const liste = liste_('KUERZEL');
  if (!liste.length) throw new Error('Skript-Eigenschaft KUERZEL fehlt');
  console.log(liste.map(ausweis_).join('\n'));
}

function doPost(anfrage) {
  try {
    const d = JSON.parse(anfrage.postData.contents);
    const wer = pruefeAusweis_(d.ausweis);
    if (!wer) return antwort_({ ok: false, fehler: 'Ausweis ungültig' });
    switch (d.aktion) {
      case 'foto':
        return antwort_(foto_(wer, d));
      case 'bild':
        return antwort_(bild_(wer, d));
      case 'loeschen':
        return antwort_(loeschen_(wer, d));
      case 'uebersetzen':
        return antwort_(uebersetzen_(d));
      case 'schluessel':
        return antwort_({ ok: true, schluessel: eigenschaft_('VAPID_OEFFENTLICH') });
      case 'abo':
        return antwort_(abo_(wer, d));
      case 'push':
        return antwort_(push_(d));
      case 'nachrichten':
        return antwort_({ ok: true, nachrichten: gelesen_('msg_' + wer).filter((n) => Date.now() - n.zeit < 3600000) });
      default:
        return antwort_({ ok: false, fehler: 'Aktion unbekannt' });
    }
  } catch (e) {
    console.error(e);
    return antwort_({ ok: false, fehler: 'Anfrage nicht verarbeitet' });
  }
}

// ── Hilfen ──
function antwort_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
function eigenschaft_(name) {
  return PropertiesService.getScriptProperties().getProperty(name) || '';
}
function liste_(name) {
  return eigenschaft_(name)
    .split(',')
    .map((k) => k.trim().toUpperCase())
    .filter((k) => /^[A-Z0-9]{1,8}$/.test(k));
}
function gelesen_(name) {
  return JSON.parse(eigenschaft_(name) || '[]');
}
// Lesen, ändern und schreiben am Stück, damit gleichzeitige Anfragen nichts verlieren.
function gesperrt_(aktion) {
  const sperre = LockService.getScriptLock();
  sperre.waitLock(20000);
  try {
    return aktion();
  } finally {
    sperre.releaseLock();
  }
}

// ── QR-Ausweise ──
function ausweis_(kuerzel) {
  const geheim = eigenschaft_('GEHEIMNIS');
  if (!geheim) throw new Error('Erst einrichten() starten');
  return kuerzel + '.' + b64url_(Utilities.computeHmacSha256Signature(kuerzel, geheim)).slice(0, 24);
}
// Nur Kürzel aus KUERZEL gelten. Wer dort gestrichen wird, ist sofort gesperrt.
function pruefeAusweis_(ausweis) {
  const kuerzel = String(ausweis || '').split('.')[0];
  return liste_('KUERZEL').includes(kuerzel) && ausweis === ausweis_(kuerzel) ? kuerzel : '';
}

// ── Nachrichten übersetzen ──
// Über DeepL, die Ausgangssprache erkennt DeepL selbst. Der Text wird hier nicht gespeichert.
// Ohne DEEPL_SCHLUESSEL in den Skript-Eigenschaften zeigt die App nur den Link zu DeepL.
function uebersetzen_(d) {
  if (typeof d.text !== 'string' || !d.text || d.text.length > MAX_ZEICHEN || !SPRACHEN.includes(d.ziel)) return { ok: false, fehler: 'Text ungültig' };
  const schluessel = eigenschaft_('DEEPL_SCHLUESSEL');
  if (!schluessel) return { ok: false, fehler: 'Übersetzung nicht eingerichtet' };
  const r = UrlFetchApp.fetch('https://api' + (schluessel.endsWith(':fx') ? '-free' : '') + '.deepl.com/v2/translate', {
    method: 'post',
    contentType: 'application/json',
    headers: { Authorization: 'DeepL-Auth-Key ' + schluessel },
    payload: JSON.stringify({ text: [d.text], target_lang: { en: 'EN-GB', pt: 'PT-PT' }[d.ziel] || d.ziel.toUpperCase() }),
    muteHttpExceptions: true,
  });
  if (r.getResponseCode() !== 200) return { ok: false, fehler: 'Übersetzung nicht möglich' };
  return { ok: true, text: JSON.parse(r.getContentText()).translations[0].text };
}

// ── Fotos ──
// Ordner je Tag, darin je Zimmer: Housekeeping-Fotos/2027-01-31/204
function zimmerordner_(tag, zimmer, anlegen) {
  let ordner = DriveApp.getFolderById(eigenschaft_('ORDNER_ID'));
  for (const name of [tag, zimmer]) {
    const da = ordner.getFoldersByName(name);
    if (da.hasNext()) ordner = da.next();
    else if (anlegen) ordner = ordner.createFolder(name);
    else return null;
  }
  return ordner;
}
// Dateiname: Zimmer-Motiv-Zeit-KÜRZEL.jpg
function finde_(id) {
  const teile = FOTO_ID.exec(String(id));
  const ordner = teile && zimmerordner_(teile[1], teile[2].split('-')[0], false);
  if (!ordner) return null;
  const dateien = ordner.getFiles();
  while (dateien.hasNext()) {
    const datei = dateien.next();
    const m = /^(.+)-([A-Z0-9]{1,8})\.jpg$/.exec(datei.getName());
    if (m && m[1] === teile[2]) return { datei: datei, wer: m[2] };
  }
  return null;
}
function foto_(wer, d) {
  const teile = FOTO_ID.exec(String(d.id));
  if (!teile || typeof d.bild !== 'string' || d.bild.length > MAX_BYTES * 1.4) return { ok: false, fehler: 'Foto ungültig' };
  const bytes = Utilities.base64Decode(d.bild);
  if (bytes.length > MAX_BYTES || (bytes[0] & 255) !== 0xff || (bytes[1] & 255) !== 0xd8) return { ok: false, fehler: 'Kein JPEG' };
  return gesperrt_(() => {
    if (!finde_(d.id)) zimmerordner_(teile[1], teile[2].split('-')[0], true).createFile(Utilities.newBlob(bytes, 'image/jpeg', teile[2] + '-' + wer + '.jpg'));
    return { ok: true };
  });
}
// Eigene Fotos darf jede Person sehen, alle Fotos nur die Kürzel in LEITUNG. Das Kürzel wird nie mitgeschickt.
function bild_(wer, d) {
  const f = finde_(d.id);
  if (!f || (f.wer !== wer && !liste_('LEITUNG').includes(wer))) return { ok: true, bild: null };
  return { ok: true, bild: Utilities.base64Encode(f.datei.getBlob().getBytes()) };
}
function loeschen_(wer, d) {
  const f = finde_(d.id);
  if (f && f.wer === wer) Drive.Files.remove(f.datei.getId()); // endgültig, nicht nur in den Papierkorb
  return { ok: true };
}
// Läuft jede Nacht: Tagesordner nach Ablauf der Frist endgültig löschen.
function aufraeumen() {
  const grenze = Utilities.formatDate(new Date(Date.now() - LOESCHEN_NACH_TAGEN * 86400000), 'Europe/Berlin', 'yyyy-MM-dd');
  const ordner = DriveApp.getFolderById(eigenschaft_('ORDNER_ID')).getFolders();
  while (ordner.hasNext()) {
    const o = ordner.next();
    if (/^\d{4}-\d{2}-\d{2}$/.test(o.getName()) && o.getName() < grenze) Drive.Files.remove(o.getId());
  }
}

// ── Push ──
function abo_(wer, d) {
  if (!PUSH_HOSTS.test(String(d.endpunkt)) || d.endpunkt.length > 1000) return { ok: false, fehler: 'Abo ungültig' };
  return gesperrt_(() => {
    // Ein Handy gehört immer nur zu dem Ausweis, der zuletzt darauf gescannt wurde.
    liste_('KUERZEL').forEach((k) => {
      const alt = gelesen_('abo_' + k);
      if (k !== wer && alt.includes(d.endpunkt)) {
        PropertiesService.getScriptProperties().setProperty('abo_' + k, JSON.stringify(alt.filter((a) => a !== d.endpunkt)));
      }
    });
    const abos = gelesen_('abo_' + wer).filter((a) => a !== d.endpunkt);
    abos.push(d.endpunkt);
    PropertiesService.getScriptProperties().setProperty('abo_' + wer, JSON.stringify(abos.slice(-4)));
    return { ok: true };
  });
}
// Die Push-Nachricht selbst ist leer. Das Gerät holt den Text danach mit seinem Ausweis ab,
// so läuft kein Inhalt über die Push-Server von Google, Apple oder Mozilla.
function push_(d) {
  const an = String(d.an || '').toUpperCase();
  if (!liste_('KUERZEL').includes(an) || !Object.keys(TEXTE).includes(d.art) || !ZIMMER.test(String(d.zimmer))) {
    return { ok: false, fehler: 'Nachricht ungültig' };
  }
  const e = PropertiesService.getScriptProperties();
  gesperrt_(() => {
    const neu = { art: d.art, zimmer: d.zimmer, text: TEXTE[d.art].replace('#', d.zimmer), zeit: Date.now() };
    e.setProperty('msg_' + an, JSON.stringify(gelesen_('msg_' + an).concat(neu).slice(-5)));
  });
  const tot = gelesen_('abo_' + an).filter((endpunkt) => {
    const code = UrlFetchApp.fetch(endpunkt, {
      method: 'post',
      payload: '',
      headers: { TTL: '3600', Urgency: 'high', Authorization: vapidKopf_(endpunkt, eigenschaft_('VAPID_PRIVAT'), eigenschaft_('VAPID_OEFFENTLICH'), KONTAKT) },
      muteHttpExceptions: true,
    }).getResponseCode();
    return code === 404 || code === 410; // Gerät hat Push abgeschaltet
  });
  if (tot.length) gesperrt_(() => e.setProperty('abo_' + an, JSON.stringify(gelesen_('abo_' + an).filter((a) => !tot.includes(a)))));
  return { ok: true };
}
