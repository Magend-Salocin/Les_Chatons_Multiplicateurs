// Enregistre le service worker qui rend le jeu jouable hors ligne, et montre l'écran de mise à jour quand une nouvelle version arrive.
// Les navigateurs ne l'acceptent qu'en HTTPS ou sur localhost : ouvrir index.html directement reste possible, sans hors ligne.
(function () {
  "use strict";

  const isSecure = window.location.protocol === "https:" || window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1";
  if (!("serviceWorker" in navigator) || !isSecure) return;

  // Assez long pour lire l'écran, même quand le téléchargement est très rapide.
  const MIN_SHOWN_MS = 1500;
  // Connexion lente : au bout de ce délai, l'enfant peut jouer sans attendre.
  const SKIP_AFTER_MS = 10000;

  // Sans version précédente, il s'agit de la première visite : rien à mettre à jour.
  const hadVersion = Boolean(navigator.serviceWorker.controller);
  let hasPlayed = false;
  let screen = null;
  let shownAt = 0;

  // Dès le premier geste, la partie n'est plus interrompue : la nouvelle version servira au prochain lancement.
  function notePlay() { if (!screen) hasPlayed = true; }
  window.addEventListener("pointerdown", notePlay, true);
  window.addEventListener("keydown", notePlay, true);

  function runningKitten() {
    try {
      const look = window.GameHeroLook && window.GameHeroLook() || window.KittenCatalog.jobLook("epeiste");
      return window.KittenSprites.imageUrl(look, { animation: "walk" });
    } catch (error) {
      return "build/icon.svg";
    }
  }

  function showScreen() {
    shownAt = Date.now();
    screen = document.createElement("div");
    screen.className = "loading-screen loading-screen--update";
    screen.innerHTML = `<img src="${runningKitten()}" alt="">
      <p role="status"><strong>Mise à jour des chatons</strong>Une nouvelle version arrive…</p>
      <progress max="1" aria-label="Téléchargement"></progress>
      <button class="btn btn-cream" type="button" hidden>Jouer sans attendre</button>`;
    const skip = screen.querySelector("button");
    skip.addEventListener("click", hideScreen);
    window.setTimeout(function () { skip.hidden = false; }, SKIP_AFTER_MS);
    document.body.appendChild(screen);
    document.querySelector(".page-shell").inert = true;
  }

  function hideScreen() {
    if (!screen) return;
    screen.remove();
    screen = null;
    hasPlayed = true;
    document.querySelector(".page-shell").inert = false;
  }

  function restart() {
    window.setTimeout(function () { if (screen) window.location.reload(); }, Math.max(0, MIN_SHOWN_MS - (Date.now() - shownAt)));
  }

  function followUpdate(worker) {
    if (!worker || !hadVersion || hasPlayed || screen) return;
    showScreen();
    worker.addEventListener("statechange", function () {
      if (worker.state === "activated") restart();
      // Téléchargement interrompu : le jeu continue avec la version déjà installée.
      if (worker.state === "redundant") hideScreen();
    });
  }

  // Avancement envoyé par sw.js pendant le téléchargement.
  navigator.serviceWorker.addEventListener("message", function (event) {
    const message = event.data;
    if (!screen || !message || message.type !== "update-progress") return;
    screen.querySelector("progress").value = message.done / message.total;
  });

  function register() {
    navigator.serviceWorker.register("sw.js").then(function (registration) {
      followUpdate(registration.installing);
      registration.addEventListener("updatefound", function () { followUpdate(registration.installing); });
      // Le navigateur attend sinon quelques secondes avant de chercher une nouvelle version. Hors ligne, la demande échoue sans gêner.
      if (hadVersion) return registration.update().catch(function () {});
    }).catch(function (error) {
      console.warn("Mode hors ligne indisponible :", error);
    });
  }

  // À la première visite, l'affichage du jeu passe avant sa mise en cache.
  if (hadVersion) register();
  else window.addEventListener("load", register);
})();
