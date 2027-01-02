// Offline-Kopie. Seiten und Texte kommen zuerst aus dem Netz, Bilder und Schriften zuerst aus dem Speicher.
const LAGER = "turm-website-4";
const START = [
  "./",
  "website.css",
  "website.js",
  "einstellungen.js",
  "texte/de.js",
  "texte/en.js",
  "texte/fr.js",
  "texte/es.js",
  "module/willkommen.js",
  "module/service.js",
  "module/gaeste.js",
  "module/zugang.js",
  "module/werkzeuge.js",
  "../content/gaeste-info.json",
  "../content/spontanangebote.json",
];
self.addEventListener("install", (e) =>
  e.waitUntil(
    caches
      .open(LAGER)
      .then((c) => c.addAll(START))
      .then(() => self.skipWaiting()),
  ),
);
self.addEventListener("activate", (e) =>
  e.waitUntil(
    caches
      .keys()
      .then((k) =>
        Promise.all(
          k
            .filter((n) => n.startsWith("turm-website-") && n !== LAGER)
            .map((n) => caches.delete(n)),
        ),
      )
      .then(() => self.clients.claim()),
  ),
);
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;
  const fest = /\.(avif|webp|jpg|png|svg|woff2)$/.test(u.pathname);
  const suche = { ignoreSearch: e.request.mode === "navigate" };
  const netz = () =>
    fetch(e.request).then((r) => {
      if (r.ok) {
        const kopie = r.clone();
        e.waitUntil(caches.open(LAGER).then((c) => c.put(e.request, kopie)));
      }
      return r;
    });
  e.respondWith(
    fest
      ? caches.match(e.request).then((t) => t || netz())
      : netz().catch(() => caches.match(e.request, suche).then((t) => t || Response.error())),
  );
});
