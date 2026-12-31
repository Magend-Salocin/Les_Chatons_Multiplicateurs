// Service worker : rend le jeu jouable hors ligne.
// tools/build_site.py remplace SITE_VERSION et SITE_FILES au déploiement.
// Sans ces valeurs (serveur local), les fichiers sont mis en cache au fur et à mesure qu'ils sont chargés.
"use strict";

const SITE_VERSION = "dev";
const SITE_FILES = [];

const CACHE_PREFIX = "chatons-";
const CACHE_NAME = CACHE_PREFIX + SITE_VERSION;

// Annonce l'avancement aux pages ouvertes : src/pwa.js l'affiche sur l'écran de mise à jour.
function tellProgress(done) {
  return self.clients.matchAll({ includeUncontrolled: true }).then(function (pages) {
    pages.forEach(function (page) { page.postMessage({ type: "update-progress", done: done, total: SITE_FILES.length }); });
  });
}

// Télécharge tous les fichiers du jeu, sans passer par le cache HTTP pour ne pas garder d'ancienne version.
self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(function (cache) {
        let done = 0;
        return Promise.all(SITE_FILES.map(function (file) {
          return cache.add(new Request(file, { cache: "reload" })).then(function () {
            done += 1;
            tellProgress(done);
          });
        }));
      })
      .then(function () { return self.skipWaiting(); })
  );
});

// Supprime les caches des versions précédentes. La page se relance si elle montrait l'écran de mise à jour ; sinon, la nouvelle version sert au prochain lancement.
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
// Une page (navigation) dont le chemin ne finit pas par .html est servie par index.html.
self.addEventListener("fetch", function (event) {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;
  // Test the path, not the full address: a page opened with #profil=… (Taverne) is still that page.
  const key = request.mode === "navigate" && !url.pathname.endsWith(".html") ? "index.html" : request;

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
