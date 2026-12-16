// Enregistre le service worker qui rend le jeu jouable hors ligne.
// Les navigateurs ne l'acceptent qu'en HTTPS ou sur localhost : ouvrir index.html directement reste possible, sans hors ligne.
(function () {
  "use strict";

  const isSecure = window.location.protocol === "https:" || window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1";
  if (!("serviceWorker" in navigator) || !isSecure) return;

  window.addEventListener("load", function () {
    navigator.serviceWorker.register("sw.js").catch(function (error) {
      console.warn("Mode hors ligne indisponible :", error);
    });
  });
})();
