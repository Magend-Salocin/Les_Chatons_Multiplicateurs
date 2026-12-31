// Mini-jeux autonomes : chacun est une page à part (src/minijeux/<id>/index.html), ouverte en plein écran par-dessus le jeu.
// La fenêtre vit hors de #app : un nouveau rendu du jeu ne recharge pas la partie en cours.
(function (root) {
  "use strict";

  // unlockQuest: quête à avoir rendue à la taverne. shopIds: boutiques qui le proposent ("all" : toutes).
  // villages: villages où le jeu est un lieu à part entière, avec son nom, l'hôte qui l'anime (merchant), le texte de sa carte
  // et le chapitre qui l'ouvre (sans quest : dès l'arrivée). kind et mapLabel : sa carte sur la place et son nom sur le plan.
  // perProfile: la page garde une partie par profil, dont l'identifiant passe après le # de l'adresse,
  // avec le nom de l'hôte (hote=) quand elle s'ouvre depuis un village.
  // versusMerchant: le commerçant de la boutique devient l'adversaire (son nom est passé après le # de l'adresse).
  // showsKitten: la page dessine le chaton de l'enfant ; son apparence passe après le # (chaton=, voir KittenCatalog.encode).
  // music: morceau de src/sound/soundtracks/ joué par le jeu tant que la page est ouverte.
  const GAMES = [
    {
      id: "forge", name: "La Forge de Brindille", icon: "🔥", page: "src/minijeux/forge/index.html", music: "forge",
      unlockQuest: "mouse-king", shopIds: ["clawsmith", "builders-yard"], label: "Forger avec {merchant}"
    },
    {
      id: "taverne", name: "Le Restaurant des Moustaches", icon: "🍲", page: "src/minijeux/taverne/index.html", music: "taverne",
      shopIds: [], perProfile: true, showsKitten: true, kind: "restaurant", mapLabel: "Le Restaurant",
      // Une seule partie par profil : le même restaurant progresse dans chaque village, seul l'hôte change.
      villages: {
        chatons: { quest: "find-yarn", name: "Le Restaurant des Moustaches", merchant: "Tavernier Moustache", text: "Cuisine, sers les clients et fais grandir la salle." },
        port: { quest: "port-crab", name: "Le Restaurant du Phare", merchant: "Capitaine Barbe-Grise", text: "Les marins ont faim : en cuisine avec le Capitaine !" },
        "grand-thon": { quest: "epave-mechanism", name: "La Cantine du Grand Thon", merchant: "Coquillette la cuisinière", text: "Régale l'équipage de l'Épave avec Coquillette." },
        collines: { quest: "collines-mulots", name: "Le Restaurant du Moulin", merchant: "Gustave le meunier", text: "Pain chaud et bons plats pour les voyageurs." },
        foret: { quest: "foret-bridge", name: "La Marmite des Racines", merchant: "Père Sureau le jardinier", text: "Les légumes du jardin mijotent avec Père Sureau." },
        montagnes: { quest: "montagnes-bridge", name: "La Table des Cimes", merchant: "Flocon", text: "Réchauffe les grimpeurs avec Flocon." },
        bibliotheque: { quest: "bibliotheque-secret", name: "Le Café des Archives", merchant: "Dame Sépia", text: "Nourris les lecteurs affamés de Dame Sépia." }
      }
    },
    {
      id: "patrouille", name: "La Patrouille du Chaton", icon: "🛡️", page: "src/minijeux/patrouille/index.html", music: "combat",
      shopIds: [], perProfile: true, showsKitten: true, kind: "patrol", mapLabel: "La Patrouille",
      // L'équipement est commun à toutes les routes ; l'hôte choisit la route (ROUTES dans patrouille/rules.js).
      villages: {
        chatons: { name: "La Patrouille du Chaton", merchant: "Tavernier Moustache", text: "Chasse les chapardeurs du chemin du village." },
        "grand-thon": { name: "La Patrouille de la plage", merchant: "Père Hublot", text: "Chasse les chapardeurs de la plage de l'Épave." },
        foret: { name: "La Patrouille des Racines", merchant: "Sylve la gardienne", text: "Chasse les chapardeurs du sentier de la forêt." },
        montagnes: { name: "La Patrouille du col", merchant: "Maître Rocaille", text: "Chasse les chapardeurs du col des Bâtisseurs." }
      }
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

  // Jeux ouverts sur la place d'un village.
  function gamesForVillage(village, player) {
    return GAMES.filter(function (game) {
      const place = villagePlace(game, village);
      return Boolean(place) && (!place.quest || player.completedQuests.indexOf(place.quest) !== -1);
    });
  }

  // Lieu du jeu dans ce village (nom, hôte, texte de la carte), ou undefined.
  function villagePlace(game, village) {
    return (game.villages || {})[village.id];
  }

  function buttonLabel(game, shop) {
    return game.label.replace("{merchant}", shop.merchant);
  }

  function pageUrl(game, shop, profileId, kitten) {
    if (game.versusMerchant) return game.page + "#" + encodeURIComponent(shop.merchant);
    if (game.perProfile && profileId) {
      return game.page + "#profil=" + encodeURIComponent(profileId) + (shop && shop.merchant ? "&hote=" + encodeURIComponent(shop.merchant) : "") +
        (game.showsKitten && kitten ? "&chaton=" + encodeURIComponent(kitten) : "");
    }
    return game.page;
  }

  // Or versé au héros pour une journée de taverne : 5 pièces plus une par client servi (20 au plus),
  // 5 de plus pour un événement réussi. Dès la deuxième journée jouée le même jour, la moitié.
  const TAVERN_REWARD_MAX = 20;
  function tavernReward(summary, daysRewardedToday) {
    const served = Math.max(0, Math.floor(Number(summary.served) || 0));
    const total = Math.min(TAVERN_REWARD_MAX, 5 + served) + (summary.eventWon ? 5 : 0);
    return daysRewardedToday > 0 ? Math.ceil(total / 2) : total;
  }

  // Résultats envoyés par la page ouverte (window.parent.postMessage) : transmis au jeu par onResult.
  let resultHandler = null;
  function onResult(handler) { resultHandler = handler; }

  // Prévient le jeu quand une page s'ouvre ou se ferme.
  let openChangeHandler = null;
  function onOpenChange(handler) { openChangeHandler = handler; }
  function notifyOpenChange() { if (openChangeHandler) openChangeHandler(); }

  let overlay = null;
  let frame = null;
  let openGame = null;
  let returnFocus = null;
  let leaveWarning = "";   // Ce que l'enfant perd s'il quitte maintenant, annoncé par la page.
  let leaveDialog = null;

  // Morceau de la page ouverte, null si aucune ne l'est.
  function openMusic() { return openGame ? openGame.music : null; }

  function receive(event) {
    if (!frame || event.source !== frame.contentWindow || event.origin !== window.location.origin) return;
    const message = event.data;
    if (!message || message.game !== openGame.id) return;
    if (message.type === "leave-guard") {
      leaveWarning = String(message.text || "");
      return;
    }
    if (message.type === "close") {
      close();
      return;
    }
    if (!resultHandler) return;
    const reply = resultHandler(openGame.id, message);
    if (reply) frame.contentWindow.postMessage(Object.assign({ game: openGame.id }, reply), window.location.origin);
  }

  function close() {
    if (!overlay) return;
    overlay.remove();
    overlay = null;
    frame = null;
    openGame = null;
    leaveWarning = "";
    leaveDialog = null;
    window.removeEventListener("message", receive);
    document.removeEventListener("keydown", closeOnEscape);
    if (returnFocus && document.contains(returnFocus)) returnFocus.focus();
    returnFocus = null;
    notifyOpenChange();
  }

  // Quitter en pleine partie demande une confirmation ; la page se met en pause pendant ce temps.
  function requestClose() {
    if (!leaveWarning) {
      close();
      return;
    }
    if (leaveDialog) return;
    frame.contentWindow.postMessage({ game: openGame.id, type: "pause" }, window.location.origin);
    leaveDialog = document.createElement("div");
    leaveDialog.className = "modal-backdrop";
    leaveDialog.innerHTML = `<section class="modal-card minigame-leave" role="alertdialog" aria-modal="true" aria-labelledby="minigame-leave-title" aria-describedby="minigame-leave-text">
      <h2 id="minigame-leave-title">Quitter la partie ?</h2>
      <p id="minigame-leave-text"></p>
      <div class="button-row">
        <button class="btn btn-cream" type="button" data-leave="yes">Quitter</button>
        <button class="btn btn-green" type="button" data-leave="no">Continuer à jouer</button>
      </div>
    </section>`;
    leaveDialog.querySelector("p").textContent = leaveWarning;
    leaveDialog.querySelector('[data-leave="yes"]').addEventListener("click", close);
    leaveDialog.querySelector('[data-leave="no"]').addEventListener("click", stay);
    frame.inert = true;
    overlay.appendChild(leaveDialog);
    leaveDialog.querySelector('[data-leave="no"]').focus();
  }

  function stay() {
    leaveDialog.remove();
    leaveDialog = null;
    frame.inert = false;
    frame.focus();
  }

  function closeOnEscape(event) {
    if (event.key !== "Escape") return;
    if (leaveDialog) stay();
    else requestClose();
  }

  // shop : boutique ou village d'où le jeu s'ouvre ; son gameName, s'il existe, remplace le nom du jeu dans le bandeau.
  function open(gameId, shop, profileId, kitten) {
    const game = GAMES.find(function (entry) { return entry.id === gameId; });
    if (!game || !shop) return;
    const title = shop.gameName || game.name;
    close();
    returnFocus = document.activeElement;
    overlay = document.createElement("div");
    overlay.className = "minigame-overlay";
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.setAttribute("aria-label", title);
    // Même bandeau et même flèche que les lieux du village.
    overlay.innerHTML = root.GameViews.common.renderRibbon(title, { icon: game.icon, back: { action: "minigame-close", label: "Retour : " + shop.name } });
    const back = overlay.querySelector(".round-back");
    back.addEventListener("click", requestClose);
    frame = document.createElement("iframe");
    frame.className = "minigame-frame";
    frame.title = title;
    frame.src = pageUrl(game, shop, profileId, kitten);
    openGame = game;
    window.addEventListener("message", receive);
    overlay.appendChild(frame);
    document.body.appendChild(overlay);
    document.addEventListener("keydown", closeOnEscape);
    back.focus();
    notifyOpenChange();
  }

  const api = { GAMES: GAMES, isUnlocked: isUnlocked, gamesForShop: gamesForShop, gamesForVillage: gamesForVillage, villagePlace: villagePlace, buttonLabel: buttonLabel, pageUrl: pageUrl, tavernReward: tavernReward, onResult: onResult, onOpenChange: onOpenChange, openMusic: openMusic, open: open, close: close };
  root.GameMiniGames = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
