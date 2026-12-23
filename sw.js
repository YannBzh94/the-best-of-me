// Service worker : l'appli s'ouvre même hors connexion (la génération, elle, nécessite internet).
const CACHE = "tbom-v16";
const SHELL = ["./", "index.html", "themes.js", "manifest.json", "icon-192.png", "icon-512.png", "icon-maskable-192.png", "icon-maskable-512.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL))); self.skipWaiting(); });
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return; // jamais les appels à l'IA
  // Réseau d'abord (pour recevoir les mises à jour), cache en secours
  // no-store : ignore le cache HTTP (sinon GitHub Pages peut servir l'ancienne version ~10 min)
  e.respondWith(fetch(u.href, { cache: "no-store", credentials: "same-origin" }).then(r => {
    const copy = r.clone(); if (r.ok) caches.open(CACHE).then(c => c.put(e.request, copy)); return r;
  }).catch(() => caches.match(e.request)));
});
