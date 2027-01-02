// sw.js: empfängt Push-Nachrichten, auch wenn die App geschlossen ist.
// Speichert keine Seiten zwischen, die App kommt immer frisch aus dem Netz.
importScripts('sprachen.js'); // hkUebersetzen
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

// Die Push-Nachricht ist leer, den Text holt das Gerät mit seinem Ausweis beim Hotel-Skript ab.
async function nachrichten() {
  const ablage = await (await caches.open('hk-push')).match('zugang');
  if (!ablage) return [];
  const { url, ausweis } = await ablage.json();
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({ aktion: 'nachrichten', ausweis: ausweis }),
  });
  return (await res.json()).nachrichten || [];
}
async function gewaehlteSprache() {
  const ablage = await (await caches.open('hk-sprache')).match('sprache');
  return ablage ? ablage.text() : 'de';
}
self.addEventListener('push', (e) => {
  e.waitUntil(
    Promise.all([nachrichten().catch(() => []), gewaehlteSprache().catch(() => 'de')])
      .then(([liste, sprache]) => {
        const n = liste[liste.length - 1];
        return self.registration.showNotification('Housekeeping', {
          body: hkUebersetzen(n ? n.text : 'Es gibt Neues im Zimmerplan. Bitte öffnen.', sprache),
          tag: n ? n.art + '-' + n.zimmer : 'neu',
          icon: '../e-rechnung/app/icon-192.png',
          lang: sprache,
        });
      })
  );
});
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  e.waitUntil(
    self.clients.matchAll({ type: 'window' }).then((fenster) => {
      const offen = fenster.find((f) => f.url.includes('housekeeping-v3.html'));
      return offen ? offen.focus() : self.clients.openWindow('housekeeping-v3.html');
    })
  );
});
