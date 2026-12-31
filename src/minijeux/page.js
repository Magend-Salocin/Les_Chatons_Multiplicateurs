// Lien d'une page autonome avec le jeu qui l'ouvre (launcher.js). Ouverte seule, la page n'envoie rien.
(function () {
  "use strict";
  const embedded = window.parent !== window;

  function tell(gameId, message) {
    if (!embedded) return;
    try {
      window.parent.postMessage(Object.assign({ game: gameId }, message), window.location.origin);
    } catch (error) {
      // Page ouverte depuis un fichier local : le navigateur refuse l'envoi, la partie continue.
    }
  }

  window.GameMiniGamePage = {
    embedded: embedded,
    tell: tell,
    // text : ce que l'enfant perd s'il quitte maintenant. Vide : la page se ferme sans question.
    guardLeave: function (gameId, text) { tell(gameId, { type: "leave-guard", text: text || "" }); },
    close: function (gameId) { tell(gameId, { type: "close" }); }
  };
})();
