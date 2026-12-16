// Service worker : rend le jeu jouable hors ligne.
// tools/build_site.py remplace SITE_VERSION et SITE_FILES au déploiement.
// Sans ces valeurs (serveur local), les fichiers sont mis en cache au fur et à mesure qu'ils sont chargés.
"use strict";

const SITE_VERSION = "dev";
const SITE_FILES = [];

const CACHE_PREFIX = "chatons-";
const CACHE_NAME = CACHE_PREFIX + SITE_VERSION;

// Télécharge tous les fichiers du jeu, sans passer par le cache HTTP pour ne pas garder d'ancienne version.
self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(function (cache) {
        return cache.addAll(SITE_FILES.map(function (file) { return new Request(file, { cache: "reload" }); }));
      })
      .then(function () { return self.skipWaiting(); })
  );
});

// Supprime les caches des versions précédentes. La nouvelle version sert les prochains lancements.
self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys()
      .then(function (names) {
        return Promise.all(names
          .filter(function (name) { return name.startsWith(CACHE_PREFIX) && name !== CACHE_NAME; })
          .map(function (name) { return caches.delete(name); }));
      })
      .then(function () { return self.clients.claim(); })
  );
});

// Version publiée : cache d'abord, réseau sinon.
// Serveur local ("dev") : réseau d'abord, pour voir les modifications, et cache seulement hors ligne.
// Une page (navigation) est toujours servie par index.html.
self.addEventListener("fetch", function (event) {
  const request = event.request;
  if (request.method !== "GET" || new URL(request.url).origin !== self.location.origin) return;
  const key = request.mode === "navigate" && !request.url.endsWith(".html") ? "index.html" : request;

  event.respondWith(caches.open(CACHE_NAME).then(function (cache) {
    function fromNetwork() {
      return fetch(request).then(function (response) {
        if (response.ok) cache.put(key, response.clone());
        return response;
      });
    }
    function fromCache() {
      return cache.match(key, { ignoreSearch: true });
    }
    if (SITE_VERSION === "dev") {
      return fromNetwork().catch(function (error) {
        return fromCache().then(function (cached) { if (cached) return cached; throw error; });
      });
    }
    return fromCache().then(function (cached) { return cached || fromNetwork(); });
  }));
});
