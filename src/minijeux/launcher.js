// Mini-jeux autonomes : chacun est une page à part (src/minijeux/<id>/index.html), ouverte en plein écran par-dessus le jeu.
// La fenêtre vit hors de #app : un nouveau rendu du jeu ne recharge pas la partie en cours.
(function (root) {
  "use strict";

  // unlockQuest: quête à avoir rendue à la taverne. shopIds: boutiques qui le proposent ("all" : toutes).
  // villageIds: villages dont la taverne le propose ; {merchant} est alors le tavernier.
  // versusMerchant: le commerçant de la boutique devient l'adversaire (son nom est passé après le # de l'adresse).
  const GAMES = [
    {
      id: "forge", name: "La Forge de Brindille", icon: "🔥", page: "src/minijeux/forge/index.html",
      unlockQuest: "mouse-king", shopIds: ["clawsmith"], label: "Forger avec {merchant}"
    },
    {
      id: "taverne", name: "La Taverne des Moustaches", icon: "🍲", page: "src/minijeux/taverne/index.html",
      unlockQuest: "find-yarn", shopIds: [], villageIds: ["chatons"], label: "Aider {merchant} en cuisine"
    }
  ];

  function isUnlocked(game, player) {
    return player.completedQuests.indexOf(game.unlockQuest) !== -1;
  }

  function gamesForShop(shop, player) {
    return GAMES.filter(function (game) {
      return (game.shopIds === "all" || game.shopIds.indexOf(shop.id) !== -1) && isUnlocked(game, player);
    });
  }

  function gamesForTavern(village, player) {
    return GAMES.filter(function (game) {
      return (game.villageIds || []).indexOf(village.id) !== -1 && isUnlocked(game, player);
    });
  }

  // Lieu d'une taverne au format attendu par open() et buttonLabel() : un nom et son tenancier.
  function tavernPlace(village) {
    return { name: village.tavern.name, merchant: village.tavern.keeper };
  }

  function buttonLabel(game, shop) {
    return game.label.replace("{merchant}", shop.merchant);
  }

  function pageUrl(game, shop) {
    return game.versusMerchant ? game.page + "#" + encodeURIComponent(shop.merchant) : game.page;
  }

  let overlay = null;
  let returnFocus = null;

  function close() {
    if (!overlay) return;
    overlay.remove();
    overlay = null;
    document.removeEventListener("keydown", closeOnEscape);
    if (returnFocus && document.contains(returnFocus)) returnFocus.focus();
    returnFocus = null;
  }

  function closeOnEscape(event) {
    if (event.key === "Escape") close();
  }

  function open(gameId, shop) {
    const game = GAMES.find(function (entry) { return entry.id === gameId; });
    if (!game || !shop) return;
    close();
    returnFocus = document.activeElement;
    overlay = document.createElement("div");
    overlay.className = "minigame-overlay";
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.setAttribute("aria-label", game.name);
    const back = document.createElement("button");
    back.type = "button";
    back.className = "btn btn-cream minigame-close";
    back.textContent = "← Retour à " + shop.name;
    back.addEventListener("click", close);
    const frame = document.createElement("iframe");
    frame.className = "minigame-frame";
    frame.title = game.name;
    frame.src = pageUrl(game, shop);
    overlay.append(back, frame);
    document.body.appendChild(overlay);
    document.addEventListener("keydown", closeOnEscape);
    back.focus();
  }

  const api = { GAMES: GAMES, isUnlocked: isUnlocked, gamesForShop: gamesForShop, gamesForTavern: gamesForTavern, tavernPlace: tavernPlace, buttonLabel: buttonLabel, pageUrl: pageUrl, open: open, close: close };
  root.GameMiniGames = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
