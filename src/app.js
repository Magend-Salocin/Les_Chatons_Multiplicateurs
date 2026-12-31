(function () {
  "use strict";

  const { allies, skills, characters, rooms, dungeons, items, shops, villages, classroom, lessons, workshop, quay, post, silo, salon, house: housePlace, jukebox, quests, conversations, enemies, badges, notebook, villagerPortraits, leftFacingPortraits } = window.GameData;
  const rules = window.GameRules;
  const saveFile = window.GameSaveFile;
  const mosaicRules = window.GameMosaic;
  const cargoRules = window.GameCargo;
  const deliveryRules = window.GameDelivery;
  const cardsRules = window.GameCards;
  const cardsCollection = window.GameCardsCollection;
  const riddleRules = window.GameRiddles;
  const riddleMoves = window.GameRiddleMoves;
  const houseRules = window.GameHouse;
  const parrotRules = window.GameParrot;
  const croquettesRules = window.GameCroquettes;
  const cardsFx = window.GameCardsFx;
  const miniFx = window.GameFx;
  const miniGames = window.GameMiniGames;
  const views = window.GameViews;
  const kittenCatalog = window.KittenCatalog;
  const kittenDrawing = window.KittenDrawing;
  const kittenSprites = window.KittenSprites;
  const wardrobeRules = window.KittenWardrobe;
  const app = document.getElementById("app");
  const announcer = document.getElementById("announcer");
  const toastStack = document.getElementById("toasts");
  // How long a notification stays at the top of the screen.
  const TOAST_MS = 3600;
  const TOAST_LIMIT = 3;
  // After a purchase, the buy button rests a moment so that a double tap does not buy twice.
  const PURCHASE_COOLDOWN_MS = 1500;
  const LEGACY_SAVE_KEY = "chatons-multiplicateurs-save-v1";
  const PROFILES_KEY = "chatons-multiplicateurs-profiles-v1";
  const LAST_PROFILE_KEY = "chatons-multiplicateurs-last-profile";
  const CAT_WALK_MS = 700;
  // Matches the mice transition in styles.css (.mosaic-mouse).
  const MOSAIC_TURN_MS = 280;
  // Music of the village places. The square, the market and the map use the theme of the village (music in src/data.js).
  const PLACE_MUSIC = { shop: "boutique", classroom: "classe", workshop: "atelier", quay: "cargaison", post: "livraison", silo: "croquettes", salon: "enigmes", house: "enigmes" };
  const setup = { character: characters[0], gender: "chaton", view: "setup" };
  let state = null;
  let knockoutNotice = false;
  let timerInterval = null;
  let mobileView = "village";
  // Village selected on the map of the kingdom; null shows the map of the current village.
  let worldVillageId = null;
  // Place where the kitten stands on the map of the village; null means the last place the child entered.
  let mapPlaceId = null;
  let kittenWalking = false;
  let mobileMenuOpen = false;
  let settingsOpen = false;
  let questDetailId = null;
  let questReward = null;
  // Open tab of the shop ("sale", "talk" or "games") and question asked to the merchant.
  let shopTab = "sale";
  let shopTopic = null;
  let shopStoryLine = 0;
  let tavernTab = "quests";
  // Track picked on the tavern jukebox: it plays until the kitten leaves the tavern.
  let jukeboxTrackId = null;
  let conversationId = null;
  let conversationLine = 0;
  let catChatter = 0;
  let catTalk = false;
  // Moment de la dernière caresse (salle + longueur du journal) : la réplique tient jusqu'au prochain événement.
  let catPokedAt = "";
  // Dernière phrase du chaton déjà babillée : il ne répète pas sa voix à chaque rendu.
  let lastCatLine = "";
  let selectedItemId = null;
  let bagTab = "equipment";
  // Window open over the combat: "items" (bag), "abilities" or null.
  let combatPopup = null;
  let selectedShopItemId = null;
  let shopCooldown = false;
  // Result of the last classroom answer, shown once by the paw keypad.
  let keypadFeedback = null;
  // Mosaic in progress at the Atelier: not saved, leaving the workshop drops it.
  let mosaic = null;
  let mosaicTimer = null;
  // Boat being loaded at the port quay: not saved either, leaving the quay drops it.
  let cargo = null;
  let cargoTimer = null;
  // Delivery round on the Collines road: not saved either, leaving the relay drops it.
  let delivery = null;
  let deliveryFrame = null;
  let deliveryFullscreen = false;
  // Pictures of the child's kitten running, or null for the usual courier.
  let deliveryKitten = null;
  // Card match against the merchant of the open shop: not saved, leaving the shop drops it.
  let cards = null;
  let cardsTimer = null;
  // Cards sold by a merchant: { shop }, or null.
  let cardsMenu = null;
  // Page opened from the kitten page (bag, quests, cards, games, notebook), or null for its tiles.
  let catPage = null;
  // Wardrobe page: piece family shown, direction and movement of the preview, and piece tried on before buying it.
  let wardrobe = newWardrobePage();
  // Deck shown on the kitten page. view: deck, all or links; filter: family, village or team, or null.
  let cardsDeck = newDeckPage();
  // Riddle open at the Salon des Énigmes: not saved, leaving the salon drops it. Its hints and its best result are saved.
  let riddle = null;
  // List shown at the salon: "todo" or "solved".
  let riddleTab = "todo";
  // Room shown at the Maison du Chaton and furniture picked up; the furniture itself is saved with the player.
  const FIRST_ROOM = houseRules.ROOMS[0].id;
  let house = { roomId: FIRST_ROOM, selectedId: null };
  // Parcel carried by the parrot of the attic: { levelId, phase ("plan", "fly" or "result"), run, notice, first }. Not saved.
  let parrot = null;
  let parrotFrame = null;
  // Pluie de Croquettes: the game in progress is kept by src/minijeux/croquettes/play.js and not saved.
  const croquettes = window.GameCroquettesPlay.create({ app: app, render: render, playEffect: playEffect, react: reactHero, kittenLook: function () { return currentPlayer().look; }, onEnd: endCroquettes });

  function syncTimer() {
    if (timerInterval) window.clearInterval(timerInterval);
    timerInterval = null;
    if (!state || !state.challenge || !state.timedMode) return;
    const timed = state.challenge.kind === "combat" ? state.combat : state.challenge;
    if (!timed || !timed.deadline) return;
    timerInterval = window.setInterval(function () {
      if (!state || !state.challenge) return;
      const current = state.challenge.kind === "combat" ? state.combat : state.challenge;
      if (!current || !current.deadline) return;
      const remaining = current.deadline - Date.now();
      const fill = app.querySelector("[data-timer-fill]");
      const text = app.querySelector("[data-timer-text]");
      if (fill) {
        fill.style.width = Math.max(0, Math.min(100, remaining / current.duration * 100)) + "%";
        fill.classList.toggle("urgent", remaining <= 5000);
      }
      if (text) text.textContent = Math.max(0, Math.ceil(remaining / 1000)) + "s";
      if (remaining <= 0) {
        window.clearInterval(timerInterval);
        timerInterval = null;
        expireTimedChallenge();
      }
    }, 200);
  }

  function progressQuests(player, trigger) {
    const result = rules.advanceQuestProgress(player.activeQuests, trigger, quests);
    player.activeQuests = result.activeQuests;
    result.becameReady.forEach(function (questId) {
      const quest = quests.find(function (entry) { return entry.id === questId; });
      if (!quest) return;
      const hint = questReturnHint(quest);
      logMessage("Quête terminée : « " + quest.name + " ». " + hint);
      notify("Quête accomplie : « " + quest.name + " » ! " + hint, { icon: quest.icon, tone: "quest" });
      playEffect("rappel", 0.5);
    });
  }

  // Quests are claimed at the tavern of the village whose conversation gave them; daily quests at any tavern.
  function questReturnHint(quest) {
    const conversation = conversations.find(function (entry) { return entry.questId === quest.id; });
    const village = conversation ? villageById(conversation.villageId || "chatons") : currentVillage();
    const tavern = village.tavern;
    return "Retourne à " + tavern.name.replace(/^La /, "la ") + " : " + tavern.keeper + " t'attend avec ta récompense.";
  }

  // A story chapter accepted after its objective was reached in the current run is ready at once.
  function acceptQuest(questId) {
    const player = currentPlayer();
    const quest = rules.tavernQuests(player, quests, conversations).find(function (entry) { return entry.id === questId; });
    if (!quest || rules.questStatus(player, quest).id !== "new") return;
    const progress = quest.type === "story" ? rules.storyObjectiveProgress(quest, player, rooms, state) : 0;
    const objectiveAlreadyDone = progress >= quest.target;
    player.activeQuests.push({
      id: questId,
      progress: progress,
      readyToClaim: objectiveAlreadyDone
    });
    logMessage(player.name + " accepte la quête « " + quest.name + " ».");
    if (allies[questId] && quest.type === "story") {
      logMessage(allies[questId].joinText);
      notify(allies[questId].name + " accompagne " + player.name + " pour ce chapitre !", { icon: allies[questId].icon, tone: "success" });
    }
    announce(objectiveAlreadyDone
      ? "Objectif déjà atteint ! Tu peux réclamer la récompense de " + quest.name + "."
      : "Nouvelle quête : " + quest.name + ".");
    render();
  }

  function claimQuest(questId) {
    const player = currentPlayer();
    const activeQuest = player.activeQuests.find(function (entry) { return entry.id === questId; });
    const quest = quests.find(function (entry) { return entry.id === questId; });
    if (!activeQuest || !activeQuest.readyToClaim || !quest) return;
    player.gold += quest.reward;
    player.activeQuests = player.activeQuests.filter(function (entry) { return entry.id !== questId; });
    if (quest.type === "daily") player.dailyQuests.claimed.push(questId);
    else player.completedQuests.push(questId);
    const badgeName = quest.badge ? awardBadge(player, quest.badge) : null;
    questReward = { name: quest.name, icon: quest.icon, reward: quest.reward, badgeName: badgeName };
    if (allies[questId]) {
      logMessage(allies[questId].leaveText);
      notify(allies[questId].name + " repart. Merci de son aide !", { icon: allies[questId].icon, tone: "info" });
    }
    logMessage(player.name + " réclame la récompense de « " + quest.name + " » : +" + quest.reward + " pièces" + (badgeName ? " et le badge « " + badgeName + " »" : "") + ".");
    announce("Récompense récupérée : " + quest.reward + " pièces !");
    mosaicRules.LEVELS.filter(function (level) { return level.afterQuest === questId; }).forEach(function (level) {
      logMessage("Nouvelle mosaïque à l'Atelier : « " + level.name + " ».");
      notify("Nouvelle mosaïque à l'Atelier : « " + level.name + " » !", { icon: level.icon, tone: "success" });
    });
    render();
  }

  function openConversation(id) {
    const player = currentPlayer();
    const conversation = conversations.find(function (entry) { return entry.id === id; });
    if (!conversation || (conversation.villageId || "chatons") !== state.villageId || !rules.conversationUnlocked(conversation, player)) return;
    conversationId = id;
    showConversationLine(0);
    window.scrollTo(0, 0);
  }

  // One line at a time, said by its character on stage. The conversation is heard, and its quest announced, at the last line.
  function showConversationLine(index) {
    const player = currentPlayer();
    const conversation = conversations.find(function (entry) { return entry.id === conversationId; });
    if (!conversation || !conversation.lines[index]) return;
    conversationLine = index;
    const line = conversation.lines[index];
    const isLast = index === conversation.lines.length - 1;
    const firstTime = isLast && player.heardConversations.indexOf(conversation.id) === -1;
    if (firstTime) player.heardConversations.push(conversation.id);
    render();
    const button = app.querySelector(".conversation-view .btn-green") || app.querySelector('.conversation-view [data-action="close-conversation"]');
    button.focus({ preventScroll: true });
    if (window.GameSound) window.GameSound.speak(agreeWithPlayer(line.text), "cat");
    const quest = firstTime && quests.find(function (entry) { return entry.id === conversation.questId; });
    if (quest) {
      const message = "Nouvelle quête au tableau de la taverne : « " + quest.name + " ».";
      logMessage(message);
      persist();
      notify(message, { icon: quest.icon, tone: "quest" });
    }
    // After the notification, which is read aloud too: the announcer keeps only the last message.
    announce(line.speaker + " : " + line.text + (quest ? " Nouvelle quête : " + quest.name + "." : ""));
  }

  function expireTimedChallenge() {
    if (!state || !state.challenge) return;
    if (state.challenge.kind === "combat") {
      logMessage("Temps écoulé : les dégâts de l'attaque sont divisés par deux.");
      resolveAttack(false);
    } else if (state.challenge.kind === "shop") {
      logMessage("Temps écoulé pendant la négociation.");
      completeBargain(false);
    }
    render();
  }

  // Texts mark agreement as {masculine|feminine}; they follow the kitten chosen for the profile.
  function agreeWithPlayer(text) {
    const gender = state && setup.view !== "setup" ? state.player.gender : setup.gender;
    return rules.keepPunctuation(rules.agree(text, gender));
  }

  function announce(message) {
    announcer.textContent = "";
    window.setTimeout(function () { announcer.textContent = agreeWithPlayer(message); }, 20);
  }

  // A question opens its answer; touched again, a memory goes to its next bubble, then the greeting comes back.
  function askMerchant(topicId) {
    const shop = shops.find(function (entry) { return entry.id === state.villageShopId; });
    if (!shop) return;
    const player = currentPlayer();
    const story = rules.merchantStories(shop, player).open.find(function (entry) { return entry.id === topicId; });
    if (!story && !shop.talk[topicId]) return;
    if (shopTopic !== topicId) {
      shopTopic = topicId;
      shopStoryLine = 0;
    } else if (story && shopStoryLine < story.lines.length - 1) {
      shopStoryLine += 1;
    } else {
      shopTopic = null;
    }
    // Read once its last bubble has been shown.
    const key = story && rules.storyKey(shop, story);
    if (story && shopTopic && shopStoryLine === story.lines.length - 1 && player.heardStories.indexOf(key) === -1) {
      player.heardStories.push(key);
      persist();
    }
    renderKeepingInPlace('[data-action="shop-topic"][data-topic="' + topicId + '"]');
    showMerchantAnswer();
  }

  // The touched button stays under the finger, even when the content above it changes height.
  function renderKeepingInPlace(selector) {
    const top = app.querySelector(selector).getBoundingClientRect().top;
    render();
    const button = app.querySelector(selector);
    window.scrollBy(0, button.getBoundingClientRect().top - top);
    button.focus({ preventScroll: true });
  }

  // The answer appears in the merchant's bubble, which stays on screen while the questions scroll (.scene--talk).
  // The answer is read aloud too.
  function showMerchantAnswer() {
    const bubble = app.querySelector(".speech--merchant .speech-bubble");
    if (!bubble) return;
    miniFx.pop(bubble);
    announce(bubble.textContent);
  }

  // A short message at the top of the screen, outside #app so that it survives renders. It is read aloud too.
  // tone: info, success, warning or quest; a quest message is longer and stays twice as long.
  function notify(message, options) {
    const settings = options || {};
    announce(message);
    const toast = document.createElement("p");
    toast.className = "toast toast--" + (settings.tone || "info");
    if (settings.icon) {
      const icon = document.createElement("span");
      icon.className = "toast-icon";
      icon.textContent = settings.icon;
      toast.appendChild(icon);
    }
    toast.appendChild(document.createTextNode(agreeWithPlayer(message)));
    toastStack.appendChild(toast);
    while (toastStack.children.length > TOAST_LIMIT) toastStack.firstChild.remove();
    window.setTimeout(function () { toast.remove(); }, settings.tone === "quest" ? TOAST_MS * 2 : TOAST_MS);
  }

  // After an answer typed outside the table test: the same "Bravo !" or "Presque !" banner as in the classroom,
  // at the top of the screen so it survives the next render. A wrong answer shows the right result,
  // unless the same question is asked again (almost then replaces the text).
  const ANSWER_FEEDBACK_MS = 2600;

  function showAnswerFeedback(left, right, value, almost) {
    const answer = left * right;
    const feedback = { correct: value === answer, left: left, right: right, answer: answer };
    if (!feedback.correct) feedback.almost = almost || "La bonne réponse était " + left + " × " + right + " = " + answer + ".";
    const holder = document.createElement("div");
    holder.innerHTML = agreeWithPlayer(views.common.renderKeypadFeedback(feedback));
    const banner = holder.firstElementChild;
    banner.classList.add("answer-toast");
    toastStack.appendChild(banner);
    while (toastStack.children.length > TOAST_LIMIT) toastStack.firstChild.remove();
    window.setTimeout(function () { banner.remove(); }, ANSWER_FEEDBACK_MS);
  }

  function readProfiles() {
    const saved = window.localStorage.getItem(PROFILES_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      return Array.isArray(parsed) ? parsed : [];
    }
    const legacy = window.localStorage.getItem(LEGACY_SAVE_KEY);
    if (!legacy) return [];
    const migrated = rules.profilesFromLegacySave(JSON.parse(legacy), characters, items);
    writeProfiles(migrated);
    window.localStorage.removeItem(LEGACY_SAVE_KEY);
    return migrated;
  }

  function writeProfiles(profiles) {
    window.localStorage.setItem(PROFILES_KEY, JSON.stringify(profiles));
  }

  function persist() {
    if (!state) return;
    try {
      const profiles = readProfiles().filter(function (profile) { return profile && profile.profileId !== state.profileId; });
      profiles.push(state);
      writeProfiles(profiles);
    } catch (error) {
      console.error("Impossible de sauvegarder la partie.", error);
      announce("La sauvegarde locale a échoué.");
    }
  }

  function restoreVillageLocation(profile) {
    if (profile.area !== "village") return profile;
    if (profile.challenge && profile.challenge.kind === "shop-select") {
      profile.villageLocation = "market";
      profile.challenge = null;
    } else if (profile.challenge && profile.challenge.kind === "quest-board") {
      profile.villageLocation = "tavern";
      profile.challenge = null;
    } else if (profile.challenge && profile.challenge.kind === "shop" && !profile.challenge.itemId) {
      profile.villageLocation = "shop";
      profile.villageShopId = profile.challenge.shopId || "fishmonger";
      profile.challenge = null;
    }
    const village = villageById(profile.villageId);
    if (!village) {
      profile.villageId = "chatons";
      profile.villageLocation = "square";
    }
    const placeKind = ["workshop", "quay", "post", "silo", "salon", "house"].indexOf(profile.villageLocation) !== -1 ? profile.villageLocation : null;
    if (["square", "market", "shop", "tavern", "classroom", "workshop", "quay", "post", "silo", "salon", "house"].indexOf(profile.villageLocation) === -1 ||
        placeKind && !rules.villagePlace(villageById(profile.villageId), placeKind, profile.player, PLACE_DEFAULTS) ||
        profile.villageLocation === "classroom" && !villageById(profile.villageId).classroom) {
      profile.villageLocation = "square";
    }
    if (profile.villageLocation === "shop" && villageById(profile.villageId).shopIds.indexOf(profile.villageShopId) === -1) {
      profile.villageLocation = "market";
    }
    return profile;
  }

  function loadProfiles() {
    try {
      return readProfiles().map(function (profile) {
        const normalized = rules.normalizeSavedGame(profile, characters, items);
        return normalized && restoreVillageLocation(normalized);
      }).filter(Boolean);
    } catch (error) {
      console.warn("Les profils sauvegardés sont illisibles.", error);
      return [];
    }
  }

  function createProfileId() {
    return "profile-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  }

  function newGame() {
    const label = document.getElementById("player-name").value.trim().slice(0, 18);
    state = rules.createProfile(createProfileId(), setup.character, label, document.getElementById("timed-mode").checked, setup.gender);
    state.player.look = kittenCatalog.jobLook(setup.character.jobId);
    openProfile(state);
    announce("L'aventure de " + state.player.name + " commence au village.");
  }

  function refreshDailyQuests() {
    const available = quests.filter(function (quest) { return rules.questAvailable(quest, state.player, villages); });
    if (rules.refreshDailyQuests(state.player, today(), available, state.profileId)) {
      logMessage("De nouvelles quêtes du jour sont affichées à la taverne.");
    }
  }

  function openProfile(profile) {
    state = profile;
    resolveRoomArrival();
    refreshDailyQuests();
    try {
      window.localStorage.setItem(LAST_PROFILE_KEY, profile.profileId);
    } catch (error) {
      console.warn("Impossible de mémoriser le dernier profil.", error);
    }
    knockoutNotice = false;
    resetInterface(initialView());
    setup.view = "game";
    render();
    window.scrollTo(0, 0);
  }

  function showProfiles() {
    persist();
    state = null;
    knockoutNotice = false;
    settingsOpen = false;
    resetInterface("village");
    setup.view = "setup";
    render();
    window.scrollTo(0, 0);
  }

  // Adds the kitten of a save file to the home page. A kitten already on this device is replaced only if the player agrees.
  function importSave(file) {
    if (!file) return;
    const refuse = function (message) {
      render();
      notify(message, { icon: "⚠️", tone: "warning" });
    };
    if (file.size > saveFile.MAX_FILE_SIZE) return refuse("Ce fichier est trop gros pour être une sauvegarde du jeu.");
    file.text().then(function (text) {
      const imported = saveFile.readSaveFile(text, rules, window.GameData);
      if (!imported) return refuse("Ce fichier n'est pas une sauvegarde du jeu, ou il est abîmé.");
      const profile = imported.profile;
      const current = loadProfiles().find(function (entry) { return entry.profileId === profile.profileId; });
      if (current && !window.confirm("« " + current.player.name + " » est déjà sur cet appareil (niveau " + current.player.level + "). Remplacer sa progression par celle du fichier (niveau " + profile.player.level + ") ?")) return render();
      writeProfiles(readProfiles().filter(function (entry) { return entry && entry.profileId !== profile.profileId; }).concat(profile));
      if (imported.tavernSave) window.localStorage.setItem(saveFile.tavernKey(profile.profileId), imported.tavernSave);
      if (imported.patrolSave) window.localStorage.setItem(saveFile.patrolKey(profile.profileId), imported.patrolSave);
      render();
      window.scrollTo(0, 0);
      notify(profile.player.name + " est de retour ! Touche « Jouer » pour continuer.", { icon: "🐾", tone: "success" });
    }).catch(function (error) {
      console.error("Impossible d'importer la sauvegarde.", error);
      refuse("La sauvegarde n'a pas pu être importée.");
    });
  }

  function deleteProfile(profileId) {
    const profile = loadProfiles().find(function (entry) { return entry.profileId === profileId; });
    if (!profile || !window.confirm("Supprimer le chaton « " + profile.player.name + " » et toute sa progression ?")) return;
    writeProfiles(readProfiles().filter(function (entry) { return entry && entry.profileId !== profileId; }));
    if (window.localStorage.getItem(LAST_PROFILE_KEY) === profileId) window.localStorage.removeItem(LAST_PROFILE_KEY);
    render();
  }

  function today() {
    return rules.localDateKey(new Date());
  }

  function resetInterface(view) {
    mobileView = view;
    worldVillageId = null;
    mapPlaceId = null;
    catPage = null;
    mobileMenuOpen = false;
    questDetailId = null;
    questReward = null;
    selectedItemId = null;
    bagTab = "equipment";
    selectedShopItemId = null;
    shopTab = "sale";
    shopTopic = null;
    tavernTab = "quests";
    jukeboxTrackId = null;
    conversationId = null;
    closeMosaic();
    closeCargo();
    closeDelivery();
    closeCards();
    cardsMenu = null;
    riddle = null;
    riddleTab = "todo";
    house = { roomId: FIRST_ROOM, selectedId: null };
    closeParrot();
    croquettes.close();
  }

  function initialView() {
    return state.area === "dungeon" ? "room" : "village";
  }

  function currentPlayer() {
    return state.player;
  }

  function villageById(id) {
    return villages.find(function (village) { return village.id === id; });
  }

  function currentVillage() {
    return villageById(state.villageId) || villages[0];
  }

  const PLACE_DEFAULTS = { workshop: workshop, quay: quay, post: post, silo: silo, salon: salon, house: housePlace };

  // The open mini-game place of this kind in the current village, or null.
  function currentPlace(kind) {
    return state ? rules.villagePlace(currentVillage(), kind, currentPlayer(), PLACE_DEFAULTS) : null;
  }

  // A level can be played here when the place of the village offers it and it is unlocked.
  function placeOffers(kind, levels, level) {
    return Boolean(level) && rules.placeLevels(currentPlace(kind), levels).indexOf(level) !== -1;
  }

  function currentDungeon() {
    return dungeons[state.dungeonId] || dungeons.arbre;
  }

  function currentRooms() {
    return rules.dungeonRooms(rooms, currentDungeon().id);
  }

  function logMessage(message) {
    state.log.push(message);
    state.log = state.log.slice(-30);
  }

  function gainXp(player, amount) {
    const previousLevel = player.level || 1;
    player.xp += amount;
    player.level = Math.floor(player.xp / 50) + 1;
    if (player.level > previousLevel) {
      const bonusHp = (player.level - previousLevel) * 10;
      player.maxHp += bonusHp;
      player.hp = Math.min(player.maxHp, player.hp + bonusHp);
      logMessage(player.name + " passe niveau " + player.level + " et gagne " + bonusHp + " PV maximum.");
      notify("Niveau " + player.level + " ! +" + bonusHp + " PV maximum.", { icon: "⭐", tone: "success" });
    }
  }

  function roomById(id) {
    return rooms.find(function (room) { return room.id === id; });
  }

  function inventoryCount(player, itemId) {
    return player.inventory[itemId] || 0;
  }

  function isEquipment(item) {
    return Boolean(rules.slotOf(item));
  }

  function isEquipped(player, itemId) {
    return rules.isEquipped(player, itemId);
  }

  function ownsEquipment(player, item) {
    return isEquipment(item) && inventoryCount(player, item.id) > 0;
  }

  function hasBadge(player, table) {
    return player.badges.indexOf(rules.tableBadgeId(table)) !== -1;
  }

  function equipmentBonuses(player) {
    return rules.equipmentBonuses(player, items);
  }

  function playerCritBonus(player) {
    return equipmentBonuses(player).crit +
      player.badges.reduce(function (total, badgeId) {
        return total + (badges[badgeId] && badges[badgeId].crit || 0);
      }, 0);
  }

  function playerDiscount(player) {
    return hasBadge(player, 10) ? 0.1 : 0;
  }

  // Returns the badge name when it is new, null when the kitten already has it.
  function awardBadge(player, badgeId) {
    if (player.badges.indexOf(badgeId) !== -1) return null;
    player.badges.push(badgeId);
    const badge = badges[badgeId];
    if (badge && badge.maxHp) {
      player.maxHp += badge.maxHp;
      player.hp = Math.min(player.maxHp, player.hp + badge.maxHp);
    }
    return rules.badgeName(badgeId, badges);
  }

  function createViewContext() {
    const village = state ? currentVillage() : villages[0];
    return {
      setup: setup,
      state: state,
      characters: characters,
      rooms: state ? currentRooms() : [],
      items: items,
      shops: shops,
      villages: villages,
      village: village,
      dungeon: state ? (state.area === "dungeon" ? currentDungeon() : dungeons[village.dungeonId]) : null,
      tavern: village.tavern,
      classroom: classroom,
      lessons: lessons,
      workshop: workshop,
      mosaic: mosaic,
      mosaicRules: mosaicRules,
      quay: quay,
      cargo: cargo,
      cargoRules: cargoRules,
      post: post,
      delivery: delivery,
      deliveryRules: deliveryRules,
      cards: cards,
      cardsRules: cardsRules,
      cardsCollection: cardsCollection,
      cardsMenu: cardsMenu,
      cardsDeck: cardsDeck,
      catPage: catPage,
      wardrobe: wardrobe,
      salon: salon,
      riddle: riddle,
      riddleTab: riddleTab,
      riddleRules: riddleRules,
      riddleMoves: riddleMoves,
      housePlace: housePlace,
      house: house,
      houseRules: houseRules,
      parrot: parrot,
      parrotRules: parrotRules,
      silo: silo,
      croquettes: croquettes.current(),
      croquettesRules: croquettesRules,
      miniGames: miniGames,
      quests: quests,
      enemies: enemies,
      badges: badges,
      notebook: notebook,
      villagerPortraits: villagerPortraits,
      leftFacingPortraits: leftFacingPortraits,
      rules: rules,
      common: views.common,
      skill: currentSkill(),
      skillReason: currentSkillReason(),
      ally: currentAlly(),
      allyReason: currentAllyReason(),
      combatAnimation: state && state.combatAnimation,
      combatResult: state && state.combatResult,
      roomAnimation: state && state.roomAnimation,
      mobileView: mobileView,
      worldVillageId: worldVillageId,
      mapPlaceId: mapPlaceId,
      dungeons: dungeons,
      mobileMenuOpen: mobileMenuOpen,
      settingsOpen: settingsOpen,
      questDetailId: questDetailId,
      conversations: conversations,
      shopTab: shopTab,
      shopTopic: shopTopic,
      shopStoryLine: shopStoryLine,
      tavernTab: tavernTab,
      jukebox: jukeboxTracks(),
      jukeboxTrackId: jukeboxTrackId,
      conversationId: conversationId,
      conversationLine: conversationLine,
      catChatter: catChatter,
      catTalk: catTalk,
      catPoked: Boolean(state) && catPokedAt === catMomentKey(),
      questReward: questReward,
      selectedItemId: selectedItemId,
      bagTab: bagTab,
      combatPopup: state && state.combat ? combatPopup : null,
      selectedShopItemId: selectedShopItemId,
      shopCooldown: shopCooldown,
      keypadFeedback: keypadFeedback,
      profiles: setup.view === "setup" ? loadProfiles() : [],
      knockoutNotice: knockoutNotice,
      currentPlayer: currentPlayer,
      roomById: roomById,
      inventoryCount: inventoryCount,
      isEquipment: isEquipment,
      isEquipped: isEquipped,
      ownsEquipment: ownsEquipment,
      hasBadge: hasBadge,
      playerDiscount: playerDiscount,
      musicEnabled: Boolean(window.GameSound && window.GameSound.isMusicEnabled()),
      effectsEnabled: Boolean(window.GameSound && window.GameSound.areEffectsEnabled())
    };
  }

  function playEffect(name, delay) {
    if (!window.GameSound) return;
    // A sound that fails must never stop the game.
    try {
      window.GameSound.effect(name, delay);
    } catch (error) {
      console.error(error);
    }
  }

  function catMomentKey() {
    return state.player.roomId + ":" + state.log.length;
  }

  function babbleNewCatLine() {
    const line = app.querySelector(".room-speech__line");
    const text = line ? line.textContent : "";
    if (text && text !== lastCatLine && window.GameSound) window.GameSound.speak(text, "cat");
    lastCatLine = text;
  }

  // Titles come from the scores themselves; without the sound engine the jukebox is hidden.
  function jukeboxTracks() {
    if (!window.GameSound || !state) return [];
    return jukebox.map(function (group) {
      const open = group.tracks.filter(function (entry) { return !entry.villageId || rules.villageUnlocked(villageById(entry.villageId), currentPlayer()); });
      return { name: group.name, tracks: open.map(function (entry) {
        const track = window.GameSound.tracks.find(function (candidate) { return candidate.id === entry.trackId; });
        return { id: entry.trackId, icon: entry.icon, title: track.title, text: entry.text };
      }) };
    });
  }

  function currentMusicTrack() {
    const miniGameTrack = miniGames.openMusic();
    if (miniGameTrack) return miniGameTrack;
    if (!state || setup.view === "setup") return "village";
    const challengeKind = state.challenge && state.challenge.kind;
    if (challengeKind === "combat") return state.combat && state.combat.enemy.boss ? "gardien" : "combat";
    if (challengeKind === "shop" || challengeKind === "shop-select") return "boutique";
    if (state.area === "dungeon") {
      const owner = villages.find(function (village) { return village.dungeonId === state.dungeonId; });
      return owner ? owner.music.dungeon : "donjon";
    }
    if (state.villageLocation === "tavern" && jukeboxTrackId) return jukeboxTrackId;
    if (mobileView === "carte" && worldVillageId) return "voyage";
    const music = currentVillage().music;
    if (mobileView === "village" && state.villageLocation === "shop" && cards) return "cartes";
    if (mobileView === "village" && state.villageLocation === "tavern") return music.tavern;
    if (mobileView === "village" && PLACE_MUSIC[state.villageLocation]) return PLACE_MUSIC[state.villageLocation];
    return music.square;
  }

  function playCurrentMusic() {
    if (window.GameSound) window.GameSound.play(currentMusicTrack());
  }

  // The answer keypad closes its window: measured from the bottom, it stays under the finger
  // even when the text above it changes height (docs/systemes/combat.md).
  // The bag and abilities popups open at the top of the window, then the keypad finds its place again.
  let renderedChallenge = null;
  let keypadFromBottom = null;

  function keypadWindow() {
    const form = app.querySelector("[data-keypad-form]");
    return form && form.closest(".modal-card");
  }

  function rememberKeypadScroll() {
    const card = keypadWindow();
    if (!card || !state || state.challenge !== renderedChallenge) keypadFromBottom = null;
    else if (!card.querySelector(".combat-popup")) keypadFromBottom = card.scrollHeight - card.scrollTop;
  }

  function restoreKeypadScroll() {
    const card = keypadWindow();
    if (card && keypadFromBottom !== null && !card.querySelector(".combat-popup")) card.scrollTop = card.scrollHeight - keypadFromBottom;
    renderedChallenge = state ? state.challenge : null;
  }

  function render() {
    if (state) refreshDailyQuests();
    rememberKeypadScroll();
    app.innerHTML = agreeWithPlayer(views.game(createViewContext()));
    restoreKeypadScroll();
    // The road and the bowl are canvases: a new page starts blank until it is drawn.
    drawDelivery();
    croquettes.draw();
    keypadFeedback = null;
    playCurrentMusic();
    if (state && state.combatAnimation) {
      state.combatAnimation = null;
      state.combatResult = null;
    }
    if (state && state.roomAnimation) state.roomAnimation = null;
    catTalk = false;
    babbleNewCatLine();
    persist();
    syncTimer();
    const focusTarget = app.querySelector('[autofocus]');
    if (focusTarget) window.setTimeout(function () { focusTarget.focus(); }, 0);
  }

  // Entering a room happens in two steps: the kitten walks in first (CAT_WALK_MS, as cat-walk-in in styles.css),
  // then the room triggers its action (challenge, combat, treasure, shop...).
  function enterRoom(roomId) {
    const player = currentPlayer();
    const room = roomById(roomId);
    const possible = rules.accessibleRooms(player, state, currentRooms());
    if (!room || possible.indexOf(roomId) === -1 || state.challenge || state.winner || state.arrivingRoomId != null) return;
    state.roomAnimation = "enter";
    state.arrivingRoomId = room.id;
    player.previousRoomId = player.roomId;
    player.roomId = room.id;
    mobileView = "room";
    logMessage(player.name + " entre dans « " + room.name + " ».");
    render();
    announce("Tu entres dans " + room.name + ".");
    const arrivingState = state;
    const reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.setTimeout(function () {
      if (state === arrivingState && state.arrivingRoomId === room.id) {
        resolveRoomArrival();
        render();
      }
    }, reducedMotion ? 0 : CAT_WALK_MS);
  }

  // Applies the action of the room the kitten has just walked into. Also called when a profile saved mid-walk is opened.
  function resolveRoomArrival() {
    if (!state || state.arrivingRoomId == null) return;
    const player = currentPlayer();
    const room = roomById(state.arrivingRoomId);
    state.arrivingRoomId = null;
    if (!room || player.roomId !== room.id) return;
    state.roomAnimation = "arrived";
    const firstVisit = player.visitedRooms.indexOf(room.id) === -1;
    if (firstVisit) player.visitedRooms.push(room.id);

    if (room.kind === "victory") {
      state.winner = true;
      logMessage(player.name + " atteint la Salle de la Victoire !");
    } else if (room.kind === "quiz" && firstVisit) {
      const question = rules.createQuestion(rules.quizTable(room), undefined, askedInRun());
      rememberAsked(question.left, question.right);
      state.challenge = { kind: "quiz", roomId: room.id, question: question };
    } else if (room.kind === "boss") {
      if (!state.bossDefeated) startCombat(room.enemy, room.id);
    } else if (room.enemy && player.defeatedRooms.indexOf(room.id) === -1) {
      startCombat(room.enemy, room.id);
    } else if (room.treasure && firstVisit) {
      const gold = rules.dungeonGold(player, 10, state.dungeonId);
      player.gold += gold;
      player.hp = Math.min(player.maxHp, player.hp + 10);
      logMessage(player.name + " trouve " + room.treasure.name + " : +" + gold + " pièces et +10 PV.");
      notify("Tu trouves " + room.treasure.name + " ! +" + gold + " pièces et +10 PV.", { icon: room.icon, tone: "success" });
      playEffect("achat");
      progressQuests(player, room.treasure.trigger);
    } else if (room.kind === "quest" && rules.nextTable(player.unlockedTables) !== null) {
      state.challenge = { kind: "quest-pick" };
    } else if (room.kind === "start") {
      logMessage(currentDungeon().intro);
    }
    if (room.visit && isQuestTriggerPending(player, room.visit.trigger)) {
      logMessage(player.name + " trouve " + room.visit.name + " !");
      notify("Tu trouves " + room.visit.name + " !", { icon: room.icon, tone: "success" });
      progressQuests(player, room.visit.trigger);
    }
  }

  function isQuestTriggerPending(player, trigger) {
    return player.activeQuests.some(function (active) {
      const quest = quests.find(function (entry) { return entry.id === active.id; });
      return !active.readyToClaim && quest && quest.trigger === trigger;
    });
  }

  function playerDefense(player) {
    return equipmentBonuses(player).defense;
  }

  function startCombat(enemyKey, roomId) {
    combatPopup = null;
    const enemy = rules.enemyInDungeon(enemies, enemyKey, state.dungeonId);
    state.combat = {
      enemyKey: enemyKey,
      roomId: roomId,
      enemy: enemy,
      round: 1,
      rerollUsed: false,
      attack: null,
      critical: null,
      damageMultiplier: 1,
      ward: false,
      hint: null,
      secondChance: false,
      duration: 30000,
      deadline: state.timedMode ? Date.now() + 30000 : null
    };
    state.challenge = { kind: "combat" };
    state.combatAnimation = "start";
    playEffect("combat-debut");
    prepareAttack();
    logMessage(enemy.name + " attaque " + currentPlayer().name + " !");
  }

  // Multiplications already asked during this dungeon run (quiz rooms and combat rounds), never asked twice
  // while fresh ones remain. Saves from before 0.51.0 start with an empty list.
  function askedInRun() {
    if (!Array.isArray(state.askedQuestions)) state.askedQuestions = [];
    return state.askedQuestions;
  }

  function rememberAsked(left, right) {
    const key = rules.questionKey(left, right);
    const asked = askedInRun();
    if (asked.indexOf(key) === -1) asked.push(key);
  }

  function prepareAttack() {
    const player = currentPlayer();
    const bonuses = equipmentBonuses(player);
    const fresh = rules.rollFreshAttack(undefined, bonuses.attackDice, playerCritBonus(player), askedInRun());
    const attack = fresh.attack;
    const rawCrit = fresh.critical;
    rememberAsked(attack.total, rawCrit);
    state.combat.attack = attack;
    state.combat.critical = rawCrit;
    state.combat.damageBonus = bonuses.damageBonus;
    state.combat.hint = null;
    state.combat.secondChance = false;
    if (state.timedMode) state.combat.deadline = Date.now() + state.combat.duration;
  }

  function continueAdventure() {
    if (!state || !state.winner) return;
    state.winner = false;
    state.dungeonInProgress = false;
    const player = currentPlayer();
    const dungeon = currentDungeon();
    player.dungeonsCompleted += 1;
    player.completedDungeons[dungeon.id] = (player.completedDungeons[dungeon.id] || 0) + 1;
    progressQuests(player, "complete-dungeon");
    progressQuests(player, "complete-" + dungeon.id);
    returnToVillage();
    logMessage(dungeon.name + " est terminé. " + player.name + " rentre au village.");
    render();
    window.scrollTo(0, 0);
    announce("Bravo ! Le donjon est terminé. Tu peux y retourner quand tu veux.");
  }

  function returnToVillage() {
    state.area = "village";
    state.villageLocation = "square";
    state.villageShopId = null;
    resetInterface("village");
  }

  function enterDungeon() {
    if (state.area !== "village" || state.challenge || state.winner) return;
    const dungeon = dungeons[currentVillage().dungeonId];
    // A run paused in another village's dungeon is abandoned.
    const resuming = state.dungeonInProgress && state.dungeonId === dungeon.id;
    if (!resuming) rules.startDungeonRun(state, dungeon);
    state.area = "dungeon";
    resetInterface("room");
    logMessage(currentPlayer().name + (resuming ? " reprend son exploration de " : " part explorer ") + dungeon.name + ".");
    render();
    window.scrollTo(0, 0);
    announce(resuming ? "Tu reprends ton exploration là où tu l'avais laissée." : "Le donjon t'attend. Bonne exploration !");
  }

  // The kitten follows a road of the map shown, with its paw sounds. Without animations, it arrives at once.
  function walkKitten(points, map, onArrival) {
    const kitten = app.querySelector("[data-map-kitten]");
    const player = currentPlayer();
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const end = points[points.length - 1];
      kitten.style.left = end[0] / map.width * 100 + "%";
      kitten.style.top = end[1] / map.height * 100 + "%";
      onArrival();
      return;
    }
    kittenWalking = true;
    kitten.classList.add("is-walking");
    views.mapWalk.walk(kitten, {
      points: points, width: map.width, height: map.height,
      onTurn: function (side) { if (player.look) kitten.src = views.common.heroPortrait(player, { view: side, animation: "walk", shadow: false }); },
      onStep: function () { playEffect("pattes"); },
      onEnd: function (arrived) {
        kittenWalking = false;
        kitten.classList.remove("is-walking");
        kitten.src = views.common.heroPortrait(player);
        if (arrived) onArrival();
      }
    });
  }

  // First touch on a place of the village map: the kitten goes there. The next touch enters.
  function walkToPlace(button) {
    const mapElement = button.closest("[data-map-place]");
    const from = mapElement.dataset.mapPlace;
    mapPlaceId = button.dataset.place;
    mapElement.dataset.mapPlace = mapPlaceId;
    mapElement.querySelector(".is-here").classList.remove("is-here");
    button.classList.add("is-target");
    walkKitten(views.mapVillages.route(state.villageId, from, mapPlaceId), views.mapVillages.village(state.villageId), function () {
      button.classList.remove("is-target");
      button.classList.add("is-here");
      announce(button.getAttribute("aria-label") + " : ton chaton est arrivé. Appuie encore pour entrer.");
    });
  }

  function selectWorldVillage(villageId) {
    if (kittenWalking) return;
    worldVillageId = villageId;
    render();
    app.querySelector(`[data-action="world-select"][data-village-id="${villageId}"]`).focus({ preventScroll: true });
    document.getElementById("world-panel").scrollIntoView({ behavior: "smooth", block: "nearest" });
    announce(document.getElementById("world-panel-title").textContent);
  }

  // The kitten walks to the village on the map of the kingdom, then the village opens.
  function startTrip(villageId) {
    if (kittenWalking || !rules.villageUnlocked(villageById(villageId), currentPlayer())) return;
    const kingdom = views.mapDrawings.KINGDOM;
    app.querySelector(".illustrated-map").scrollIntoView({ behavior: "smooth", block: "nearest" });
    walkKitten(kingdom.route(state.villageId, villageId), kingdom, function () { travelTo(villageId); });
  }

  function travelTo(villageId) {
    const village = villageById(villageId);
    if (!village || village.id === state.villageId || state.area !== "village" || state.challenge || state.winner) return;
    if (!rules.villageUnlocked(village, currentPlayer())) return;
    state.villageId = village.id;
    state.villageLocation = "square";
    state.villageShopId = null;
    resetInterface("village");
    logMessage(currentPlayer().name + " prend le bateau pour " + village.name + ".");
    render();
    window.scrollTo(0, 0);
    announce("Bienvenue à " + village.name + " !");
  }

  function knockOut() {
    const player = currentPlayer();
    playEffect("defaite", 0.75);
    player.hp = player.maxHp;
    state.combat = null;
    state.challenge = null;
    state.dungeonInProgress = false;
    returnToVillage();
    knockoutNotice = true;
    logMessage(player.name + " est K.-O. et rentre au village. Les souris ont repris leurs cachettes : la mission recommence depuis l'entrée.");
    announce("Ouille ! Retour au village pour te reposer. Tu pourras repartir depuis l'entrée du donjon.");
  }

  function closeChallenge() {
    if (!state.challenge || state.challenge.kind === "combat") return;
    state.challenge = null;
    render();
  }

  function submitAnswer(value) {
    if (!state.challenge || !Number.isFinite(value)) return;
    const challenge = state.challenge;
    const player = currentPlayer();
    if (challenge.kind === "quiz") {
      const correct = value === challenge.question.answer;
      if (!correct && rules.forgiveWrongAnswer(challenge)) {
        logMessage("La formule secrète protège " + player.name + " : ce n'est pas la bonne réponse, mais rien n'est perdu. Essaie encore !");
        keypadFeedback = null;
        render();
        return;
      }
      showAnswerFeedback(challenge.question.left, challenge.question.right, value);
      state.challenge = null;
      if (correct) {
        const gold = rules.dungeonGold(player, 10, state.dungeonId);
        player.gold += gold;
        gainXp(player, 10);
        logMessage("Bonne réponse ! " + player.name + " gagne " + gold + " pièces.");
        progressQuests(player, "quiz-correct");
      } else {
        player.visitedRooms = player.visitedRooms.filter(function (id) { return id !== challenge.roomId; });
        player.roomId = player.previousRoomId;
        logMessage("Mauvaise réponse : " + player.name + " retourne à la salle précédente.");
      }
    } else if (challenge.kind === "combat") {
      const correct = value === state.combat.attack.total * state.combat.critical;
      if (!correct && rules.forgiveWrongAnswer(state.combat)) {
        logMessage("La formule secrète protège " + player.name + " : ce n'est pas la bonne réponse, mais le combat continue. Essaie encore !");
        render();
        return;
      }
      showAnswerFeedback(state.combat.attack.total, state.combat.critical, value);
      resolveAttack(correct);
    } else if (challenge.kind === "shop") {
      showAnswerFeedback(challenge.question.left, challenge.question.right, value);
      completeBargain(value === challenge.question.answer);
    } else if (challenge.kind === "errand") {
      answerErrand(challenge, value);
    } else if (challenge.kind === "quest-test") {
      const asked = challenge.questions[challenge.index];
      if (value === asked.answer) challenge.correctCount += 1;
      keypadFeedback = { correct: value === asked.answer, left: asked.left, right: asked.right, answer: asked.answer };
      challenge.index += 1;
      if (challenge.index < challenge.questions.length) {
        logMessage("Épreuve de la table de " + challenge.table + " : question " + challenge.index + " sur 5.");
      } else {
        finishQuestTest(challenge);
      }
    }
    render();
  }

  function startErrand(questId) {
    const quest = quests.find(function (entry) { return entry.id === questId; });
    const active = currentPlayer().activeQuests.find(function (entry) { return entry.id === questId; });
    if (!quest || !quest.errand || !active || active.readyToClaim) return;
    state.challenge = { kind: "errand", questId: questId, index: 0, retry: false };
    render();
  }

  // A wrong answer asks the same multiplication again, with a word of encouragement.
  function answerErrand(challenge, value) {
    const player = currentPlayer();
    const quest = quests.find(function (entry) { return entry.id === challenge.questId; });
    if (!quest || !quest.errand) {
      state.challenge = null;
      return;
    }
    const question = quest.errand.questions[challenge.index];
    showAnswerFeedback(question.left, question.right, value, "Essaie encore, tu es sur la bonne piste !");
    if (value !== question.left * question.right) {
      challenge.retry = true;
      announce("Pas tout à fait ! Mais tu es sur la bonne piste. Essayons encore !");
      return;
    }
    challenge.index += 1;
    challenge.retry = false;
    if (challenge.index < quest.errand.questions.length) {
      announce("Bonne réponse ! Question suivante.");
      return;
    }
    state.challenge = null;
    gainXp(player, 10);
    logMessage(quest.errand.speaker + " : « " + quest.errand.success + " »");
    progressQuests(player, quest.trigger);
  }

  function finishQuestTest(challenge) {
    const player = currentPlayer();
    const success = challenge.correctCount >= 4;
    state.challenge = null;
    if (!success) {
      logMessage("Épreuve terminée : " + challenge.correctCount + "/5. Réessaie lors d'une prochaine visite.");
      announce("Épreuve terminée : " + challenge.correctCount + " bonnes réponses sur 5.");
      return;
    }
    progressQuests(player, "table-success");
    if (challenge.correctCount === challenge.questions.length) progressQuests(player, "table-perfect");
    const next = rules.nextTable(player.unlockedTables);
    if (challenge.table !== next) {
      const hint = player.unlockedTables.indexOf(challenge.table) === -1 && next !== null
        ? " Pour gagner cette table, réussis d'abord la table de " + next + "."
        : "";
      logMessage("Révision réussie : table de " + challenge.table + ", " + challenge.correctCount + "/5. Bravo !" + hint);
      announce("Bravo ! Tu as réussi cette révision." + hint);
      return;
    }
    player.unlockedTables.push(challenge.table);
    gainXp(player, 20);
    const reward = challenge.table <= 3 ? 20 : challenge.table <= 6 ? 50 : challenge.table <= 8 ? 80 : 100;
    player.gold += reward;
    const badgeName = awardBadge(player, rules.tableBadgeId(challenge.table));
    logMessage("Épreuve réussie : table de " + challenge.table + ", " + challenge.correctCount + "/5, +" + reward + " pièces" + (badgeName ? " et badge « " + badgeName + " »" : "") + ".");
    const page = notebookTablePage(challenge.table);
    if (page) logMessage("Nouvelle page dans ton Carnet du héros : « " + page.title + " ».");
    notify("Table de " + challenge.table + " gagnée ! +" + reward + " pièces" + (page ? " et une page pour ton Carnet." : "."), { icon: "🏅", tone: "success" });
    progressQuests(player, "pass-table-test");
    progressQuests(player, "pass-table-" + challenge.table);
  }

  function notebookTablePage(table) {
    const tables = notebook.find(function (section) { return section.id === "tables"; });
    return tables && tables.entries.find(function (entry) { return entry.when.table === table; });
  }

    function selectQuestTable(table) {
    if (!Number.isInteger(table) || table < 1 || table > 10) return;
    if (!state.challenge && !state.winner &&
        state.area === "village" && state.villageLocation === "classroom") {
      state.challenge = { kind: "quest-lesson", table: table };
      render();
    } else if (state.challenge && state.challenge.kind === "quest-pick" && state.area === "dungeon" &&
        table === rules.nextTable(currentPlayer().unlockedTables)) {
      const questions = rules.createTableTest(table);
      state.challenge = { kind: "quest-test", table: table, questions: questions, index: 0, correctCount: 0 };
      render();
    }
  }

  function startTableTest() {
    const lesson = state.challenge;
    if (!lesson || lesson.kind !== "quest-lesson" ||
        state.area !== "village" || state.villageLocation !== "classroom") return;
    const table = lesson.table;
    const questions = rules.createTableTest(table);
    state.challenge = { kind: "quest-test", table: table, questions: questions, index: 0, correctCount: 0 };
    render();
  }

  // Switching lesson tabs swaps only Miaouline's line, the tabs and the panel, so the window stays open.
  // The new panel slides in from the side of the tab that was clicked.
  const LESSON_TAB_ORDER = ["course", "tricks", "remember", "table"];
  const LESSON_SWAPPED_PARTS = [".classroom-teacher", ".lesson-tabs", ".lesson-part"];

  function selectLessonTab(tab) {
    if (!state.challenge || state.challenge.kind !== "quest-lesson" || LESSON_TAB_ORDER.indexOf(tab) === -1) return;
    const previous = LESSON_TAB_ORDER.indexOf(state.challenge.tab || "course");
    if (LESSON_TAB_ORDER.indexOf(tab) === previous) return;
    state.challenge.tab = tab;
    const card = app.querySelector(".lesson-card");
    if (!card) {
      render();
      return;
    }
    const next = document.createElement("div");
    next.innerHTML = agreeWithPlayer(views.game(createViewContext()));
    const nextCard = next.querySelector(".lesson-card");
    LESSON_SWAPPED_PARTS.forEach(function (selector) {
      const current = card.querySelector(selector);
      const replacement = nextCard && nextCard.querySelector(selector);
      if (current && replacement) current.replaceWith(replacement);
    });
    const panel = card.querySelector(".lesson-part");
    if (panel) panel.classList.add(LESSON_TAB_ORDER.indexOf(tab) > previous ? "is-from-right" : "is-from-left");
    const speech = card.querySelector(".classroom-teacher p");
    if (speech) speech.classList.add("is-new-line");
    persist();
  }

  function returnToTablePicker() {
    if (!state.challenge || state.challenge.kind !== "quest-lesson" ||
        state.area !== "village" || state.villageLocation !== "classroom") return;
    state.challenge = null;
    render();
  }

  // The item of the open shop that the kitten can pay for, with its displayed price; null (with a message) otherwise.
  function purchasableItem(itemId, bargaining) {
    const player = currentPlayer();
    const item = items.find(function (entry) { return entry.id === itemId; });
    const shop = inShop() && shops.find(function (entry) { return entry.id === state.villageShopId; });
    if (!item || !shop || shop.itemIds.indexOf(item.id) === -1 || shopCooldown) return null;
    if (ownsEquipment(player, item)) {
      notify("Tu as déjà " + item.name + " dans ton sac.", { icon: item.icon });
      return null;
    }
    const price = Math.floor(item.price * (1 - playerDiscount(player)));
    const needed = bargaining ? rules.bargainPrice(price, true) : price;
    if (player.gold < needed) {
      playEffect("achat-refuse");
      notify("Il te manque " + (needed - player.gold) + " pièces pour " + item.name + ".", { icon: "🪙", tone: "warning" });
      return null;
    }
    return { item: item, price: price };
  }

  function buyShopItem(itemId) {
    const purchase = purchasableItem(itemId, false);
    if (!purchase) return;
    receivePurchase(purchase.item, purchase.price, "", "achat");
    render();
  }

  function bargainShopItem(itemId) {
    const purchase = purchasableItem(itemId, true);
    if (!purchase) return;
    playEffect("marchandage");
    state.challenge = {
      kind: "shop",
      shopId: state.villageShopId,
      itemId: purchase.item.id,
      price: purchase.price,
      question: rules.createQuestion(rules.bargainTable(currentPlayer().unlockedTables)),
      duration: 15000,
      deadline: state.timedMode ? Date.now() + 15000 : null
    };
    render();
  }

  function completeBargain(answerCorrect) {
    const challenge = state.challenge;
    const player = currentPlayer();
    const item = items.find(function (entry) { return entry.id === challenge.itemId; });
    state.challenge = null;
    if (!item || ownsEquipment(player, item)) return;
    const total = rules.bargainPrice(challenge.price, answerCorrect);
    if (player.gold < total) {
      playEffect("achat-refuse");
      logMessage("Négociation ratée : il faut " + total + " pièces. Aucun objet acheté.");
      notify("Pas assez de pièces : " + item.name + " reste chez le marchand.", { icon: "🪙", tone: "warning" });
      return;
    }
    if (answerCorrect) progressQuests(player, "bargain-success");
    receivePurchase(item, total, answerCorrect ? "bien négocié" : "supplément du marchand", answerCorrect ? "achat" : "achat-supplement");
  }

  function receivePurchase(item, total, note, effect) {
    const player = currentPlayer();
    const suffix = note ? ", " + note : "";
    player.gold -= total;
    player.inventory[item.id] = inventoryCount(player, item.id) + 1;
    // New equipment is worn at once, in place of the item of the same slot.
    rules.equipItem(player, item);
    playEffect(effect);
    logMessage(item.name + " acheté pour " + total + " pièces" + suffix + ".");
    notify("Dans ton sac : " + item.name + " (-" + total + " pièces" + suffix + ").", { icon: item.icon, tone: "success" });
    startShopCooldown();
  }

  function startShopCooldown() {
    shopCooldown = true;
    window.setTimeout(function () {
      shopCooldown = false;
      if (state && !state.challenge && state.area === "village" && state.villageLocation === "shop") render();
    }, PURCHASE_COOLDOWN_MS);
  }

  // fixedDamage is set when a skill strikes without any calculation (Coup de hache).
  function resolveAttack(answerCorrect, fixedDamage) {
    const player = currentPlayer();
    const fight = state.combat;
    const enemy = fight.enemy;
    const doubled = !fixedDamage && fight.damageMultiplier > 1;
    const appliedDamage = rules.attackDamage(fight, answerCorrect, fixedDamage);
    if (!fixedDamage) fight.damageMultiplier = 1;
    enemy.hp = Math.max(0, enemy.hp - appliedDamage);
    playEffect(answerCorrect ? "coup" : "coup-faible");
    logMessage((fixedDamage ? "Coup de hache" : answerCorrect ? "Calcul exact" : "Calcul incorrect, dégâts divisés par deux") + (doubled ? " (Estoc : dégâts doublés)" : "") + " : " + appliedDamage + " PV infligés à " + enemy.name + (!fixedDamage && fight.damageBonus ? ", dont " + fight.damageBonus + " grâce à l'arme" : "") + ".");
    if (enemy.hp === 0) {
      playEffect(enemy.boss ? "victoire-boss" : "victoire", 0.25);
      state.combatAnimation = "victory";
      state.combatResult = { enemyName: enemy.name, enemyIcon: enemy.icon, defeatLine: enemy.defeatLine || "" };
      const gold = Math.round(rules.dungeonGold(player, enemy.reward, state.dungeonId) * (1 + equipmentBonuses(player).goldBonus));
      player.gold += gold;
      gainXp(player, enemy.boss ? 50 : 10);
      progressQuests(player, "defeat-" + (fight.enemyKey || (enemy.boss ? "boss" : "mouse")));
      progressQuests(player, "defeat-any");
      const rewardItem = items.find(function (item) { return item.id === enemy.rewardItem; });
      if (rewardItem) player.inventory[rewardItem.id] = inventoryCount(player, rewardItem.id) + 1;
      if (enemy.boss) {
        // Boss trophies are kept once and are not usable items.
        player.inventory[enemy.rewardItem] = 1;
        state.bossDefeated = true;
      }
      player.defeatedRooms.push(fight.roomId);
      const rewardDescription = enemy.boss ? enemy.trophyName : rewardItem ? rewardItem.name : "";
      logMessage(enemy.name + " est vaincu ! " + player.name + " gagne " + gold + " pièces" + (rewardDescription ? " et " + rewardDescription : "") + ".");
      if (enemy.defeatLine) logMessage(enemy.name + " : « " + enemy.defeatLine + " »");
      state.combat = null;
      state.challenge = null;
      announce(enemy.name + " est vaincu !");
      return;
    }
    const enemyCounters = !enemy.boss || !answerCorrect;
    state.combatAnimation = enemyCounters ? "counter" : "impact";
    state.combatResult = { damage: appliedDamage };
    if (enemyCounters && fight.ward) {
      fight.ward = false;
      state.combatAnimation = "impact";
      logMessage("Le bouclier de pelote arrête la riposte de " + enemy.name + " !");
    } else if (enemyCounters) {
      let received = rules.rollEnemyAttack(enemy);
      received = Math.max(0, received - playerDefense(player));
      player.hp = Math.max(0, player.hp - received);
      playEffect("riposte", 0.35);
      logMessage(enemy.name + " riposte : " + received + " PV perdus.");
    }
    if (player.hp === 0) {
      knockOut();
      return;
    }
    fight.round += 1;
    prepareAttack();
  }

  function currentSkill() {
    return state ? rules.skillFor(currentPlayer(), skills) : null;
  }

  function currentSkillReason() {
    const skill = currentSkill();
    return skill ? rules.skillBlockedReason(currentPlayer(), state, skill, currentRooms()) : "none";
  }

  function currentAlly() {
    return state ? rules.allyFor(currentPlayer(), quests, allies, state.villageId) : null;
  }

  function currentAllyReason() {
    const ally = currentAlly();
    return ally ? rules.skillBlockedReason(currentPlayer(), state, ally, currentRooms(), "allyUsed") : "none";
  }

  // Applies a job skill or an ally's help (docs/systemes/metiers.md, docs/systemes/allies.md): once per dungeon run each.
  function activateAbility(ability, usedFlag, intro) {
    const player = currentPlayer();
    combatPopup = null;
    const result = rules.applySkill(player, state, ability, currentRooms(), usedFlag);
    playEffect(result.effect === "heal" ? "soin" : "relance");
    logMessage(intro);
    if (result.effect === "heal") {
      state.combatAnimation = "healing";
      state.combatResult = { healed: result.healed };
      logMessage(player.name + " récupère " + result.healed + " PV.");
    } else if (result.effect === "hint") {
      logMessage("Indice : " + result.hint);
    } else if (result.effect === "reveal") {
      const names = result.revealed.map(function (id) { return roomById(id).name; });
      logMessage(names.length ? "Salles repérées : " + names.join(", ") + "." : "Aucune salle à repérer.");
    } else if (result.effect === "fixed-strike") {
      resolveAttack(true, result.amount);
    }
    render();
    announce(ability.name + " utilisé.");
  }

  function useSkill() {
    const skill = currentSkill();
    if (!skill || currentSkillReason()) return;
    activateAbility(skill, "skillUsed", currentPlayer().name + " utilise « " + skill.name + " ».");
  }

  function useAlly() {
    const ally = currentAlly();
    if (!ally || currentAllyReason()) return;
    activateAbility(ally, "allyUsed", ally.name + " vient en aide à " + currentPlayer().name + " : « " + ally.abilityName + " ».");
  }

  function useItem(itemId) {
    const player = currentPlayer();
    const item = items.find(function (entry) { return entry.id === itemId; });
    if (!item || item.effect !== "heal" || inventoryCount(player, itemId) < 1 || player.hp >= player.maxHp) return;
    player.inventory[itemId] -= 1;
    const healed = Math.min(item.amount, player.maxHp - player.hp);
    player.hp += healed;
    playEffect("soin");
    combatPopup = null;
    logMessage(player.name + " utilise " + item.name + " et récupère " + healed + " PV.");
    if (state.combat) {
      state.combatAnimation = "healing";
      state.combatResult = { healed: healed };
    }
    render();
  }

  function toggleEquipment(itemId) {
    const player = currentPlayer();
    const item = items.find(function (entry) { return entry.id === itemId; });
    if (!isEquipment(item) || !rules.toggleEquipment(player, item)) return;
    const equipped = isEquipped(player, itemId);
    // The card stays on this item: one more touch undoes the change.
    selectedItemId = itemId;
    playEffect(equipped ? "equiper" : "retirer");
    logMessage(player.name + (equipped ? " équipe " : " retire ") + item.name + ".");
    render();
    announce(item.name + (equipped ? " équipé." : " retiré."));
  }

  function rerollAttack() {
    if (!state.combat || currentPlayer().rerollUsed || !hasBadge(currentPlayer(), 4)) return;
    const attack = state.combat.attack;
    attack.dice[0] = rules.rollDie(6);
    attack.total = attack.dice.reduce(function (sum, die) { return sum + die; }, 0);
    currentPlayer().rerollUsed = true;
    combatPopup = null;
    playEffect("relance");
    logMessage(currentPlayer().name + " utilise le badge Esprit Vif pour relancer un dé.");
    render();
  }

  function reactHero(animation, duration) {
    views.common.reactHero(app, currentPlayer(), animation, duration);
  }

  function pauseMosaic() {
    if (mosaicTimer) window.clearInterval(mosaicTimer);
    mosaicTimer = null;
    if (mosaic) mosaic.running = false;
  }

  function closeMosaic() {
    pauseMosaic();
    mosaic = null;
  }

  function inWorkshop() {
    return state && state.area === "village" && state.villageLocation === "workshop" && !state.challenge && !state.winner;
  }

  function openMosaic(levelId) {
    const level = mosaicRules.LEVELS.find(function (entry) { return entry.id === levelId; });
    if (!inWorkshop() || !placeOffers("workshop", mosaicRules.LEVELS, level) || !mosaicRules.levelUnlocked(level, currentPlayer())) return;
    closeMosaic();
    mosaic = { levelId: level.id, phase: "play", run: mosaicRules.createRun(level), running: false, notice: null, reward: null };
    render();
    window.scrollTo(0, 0);
  }

  // Redraws the board, the counters and the reserve in place: the mice keep gliding.
  function refreshMosaic() {
    const board = app.querySelector("[data-mosaic-board]");
    const progress = app.querySelector("[data-mosaic-progress]");
    const reserve = app.querySelector("[data-mosaic-reserve]");
    if (!board || !progress || !reserve) return false;
    const ctx = createViewContext();
    views.mosaic.patchBoard(board, ctx);
    progress.innerHTML = views.mosaic.renderRunProgress(ctx);
    // Redrawn only when a mouse leaves: replacing a button under a finger would lose the tap.
    const reserveHtml = views.mosaic.renderReserve(ctx);
    if (reserve.dataset.drawn !== reserveHtml) {
      reserve.innerHTML = reserveHtml;
      reserve.dataset.drawn = reserveHtml;
    }
    return true;
  }

  // Mice can be sent at any time, even while the others work. Sending one after the mice
  // stopped for lack of a free path restarts them.
  function sendMosaicMouse(id) {
    if (!mosaic || mosaic.phase !== "play") return;
    const button = app.querySelector('[data-action="mosaic-add"][data-mouse-id="' + id + '"]');
    const from = button && button.getBoundingClientRect();
    if (!mosaicRules.sendMouse(mosaic.run, id)) return;
    playEffect("souris-envoyee");
    if (mosaic.notice === "waiting") resumeMosaic();
    else if (!mosaic.running || !refreshMosaic()) render();
    reactHero("cheer", 600);
    views.mosaic.flyMouse(app.querySelector("[data-mosaic-board]"), mosaic.run.mice[id], from);
  }

  function resumeMosaic() {
    if (!mosaic || mosaic.phase !== "play" || !mosaicRules.boardMice(mosaic.run).length) return;
    mosaic.running = true;
    mosaic.notice = null;
    render();
    mosaicTimer = window.setInterval(mosaicTurn, MOSAIC_TURN_MS);
  }

  function mosaicTurn() {
    if (!mosaic || !app.querySelector("[data-mosaic-board]")) {
      pauseMosaic();
      return;
    }
    const result = mosaicRules.stepRun(mosaic.run);
    playMosaicTurn(result);
    if (result.finished) {
      finishMosaic();
    } else if (result.lost) {
      loseMosaic();
    } else if (result.waiting) {
      pauseMosaic();
      mosaic.notice = "waiting";
      playEffect("mini-attente");
      render();
      announce("Aucune souris ne peut avancer. Envoie une souris dans le terrier libre.");
    } else if (!refreshMosaic()) {
      pauseMosaic();
    }
  }

  // Buttons of the mini-games that only answer with a small sound; the moves have their own.
  const MINI_GAME_TAPS = {
    "mosaic-open": "mini-appui", "mosaic-close": "mini-appui", "mosaic-toggle": "mini-depart",
    "cargo-open": "mini-appui", "cargo-close": "mini-appui", "cargo-toggle": "mini-depart",
    "delivery-open": "mini-appui", "delivery-close": "mini-appui", "delivery-start": "mini-depart", "delivery-toggle": "mini-depart",
    "cards-open": "mini-carte", "cards-close": "mini-appui", "cards-card": "mini-carte", "cards-place": "mini-appui", "cards-move": "mini-appui",
    "cards-menu": "mini-carte", "cards-menu-close": "mini-appui", "cards-filter": "mini-appui", "cards-view": "mini-appui", "cards-select": "mini-carte", "cards-add": "mini-carte", "cards-remove": "mini-carte", "cards-complete": "mini-carte", "cards-reset": "mini-appui",
    "riddle-open": "mini-appui", "riddle-close": "mini-appui", "riddle-board": "mini-appui", "riddle-restart": "mini-appui", "riddle-undo": "mini-appui", "riddle-put": "mini-pose", "riddle-take": "mini-appui", "riddle-tab": "mini-appui",
    "riddle-fill": "mini-pose", "riddle-trace": "mini-appui", "riddle-back": "mini-appui", "riddle-again": "mini-appui",
    "riddle-pick": "mini-appui", "riddle-ball": "mini-pose", "riddle-weigh": "mini-depart", "riddle-know": "mini-appui",
    "house-room": "mini-appui", "house-select": "mini-appui",
    "parrot-open": "mini-appui", "parrot-close": "mini-appui", "parrot-launch": "mini-depart",
    "croquettes-open": "mini-appui", "croquettes-close": "mini-appui", "croquettes-start": "mini-depart", "croquettes-toggle": "mini-depart",
    "minigame-open": "mini-appui"
  };

  // One sound per turn, not per mouse, so that four mice eating together stay pleasant.
  function playMosaicTurn(result) {
    if (result.cleared.length) {
      reactHero("cheer", 1600);
      playEffect("couleur-finie");
      const names = result.cleared.map(function (color) { return mosaicRules.COLORS[color].pixels; });
      if (!result.finished) notify("Pixels " + names.join(" et ") + " terminés !", { icon: "🎨" });
    } else if (result.removed) {
      playEffect("pixel");
    } else if (result.returned) {
      playEffect("mini-terrier");
    }
  }

  function loseMosaic() {
    pauseMosaic();
    mosaic.phase = "lost";
    playEffect("defaite");
    render();
    announce("Perdu ! Les souris sont coincées.");
  }

  function finishMosaic() {
    pauseMosaic();
    const player = currentPlayer();
    const level = mosaicRules.LEVELS.find(function (entry) { return entry.id === mosaic.levelId; });
    const timesCompleted = player.completedMosaics[level.id] || 0;
    mosaic.reward = mosaicRules.mosaicReward(level, mosaic.run, timesCompleted);
    mosaic.phase = "result";
    player.gold += mosaic.reward.gold;
    player.completedMosaics[level.id] = timesCompleted + 1;
    logMessage(player.name + " découvre le portrait de " + level.picture.name + " sous « " + level.name + " » et gagne " + mosaic.reward.gold + " pièces.");
    progressQuests(player, "mosaic-complete");
    playEffect("victoire");
    render();
    notify("Mosaïque terminée ! Portrait de " + level.picture.name + " et +" + mosaic.reward.gold + " pièces.", { icon: level.icon, tone: "success" });
    miniFx.confetti();
  }

  function pauseCargo() {
    if (cargoTimer) window.clearTimeout(cargoTimer);
    cargoTimer = null;
    if (cargo) cargo.running = false;
  }

  function closeCargo() {
    pauseCargo();
    cargo = null;
  }

  function onQuay() {
    return state && state.area === "village" && state.villageLocation === "quay" && !state.challenge && !state.winner;
  }

  function openCargo(levelId) {
    const level = cargoRules.LEVELS.find(function (entry) { return entry.id === levelId; });
    if (!onQuay() || !placeOffers("quay", cargoRules.LEVELS, level) || !cargoRules.levelUnlocked(level, currentPlayer())) return;
    closeCargo();
    cargo = { levelId: level.id, phase: "play", run: cargoRules.createRun(level), running: false, reward: null };
    render();
    window.scrollTo(0, 0);
  }

  function toggleCargo() {
    if (!cargo || cargo.phase !== "play") return;
    if (cargo.running) {
      pauseCargo();
      render();
      return;
    }
    cargo.running = true;
    render();
    scheduleCargo();
  }

  function scheduleCargo() {
    if (cargoTimer) window.clearTimeout(cargoTimer);
    cargoTimer = window.setTimeout(cargoTick, cargoRules.fallDelay(cargo.run));
  }

  function cargoTick() {
    cargoTimer = null;
    if (!cargo || !cargo.running || !app.querySelector("[data-cargo-board]")) {
      pauseCargo();
      return;
    }
    applyCargoResult(cargoRules.stepRun(cargo.run));
  }

  // Moves happen only while the balls fall; the hold is redrawn in place.
  function cargoAction(action, dx) {
    if (!cargo || cargo.phase !== "play" || !cargo.running) return;
    if (action === "drop") {
      applyCargoResult(cargoRules.dropRun(cargo.run));
      return;
    }
    const moved = action === "rotate" ? cargoRules.rotateRun(cargo.run) : cargoRules.moveRun(cargo.run, dx);
    if (!moved) return;
    playEffect(action === "rotate" ? "mini-tourne" : "mini-glisse");
    refreshCargo("");
  }

  function applyCargoResult(result) {
    if (result.locked) {
      playEffect(result.packed.length ? "couleur-finie" : "mini-pose");
      if (result.packed.some(function (group) { return group.chain > 1; })) playEffect("mini-chaine", 0.35);
      // Told once, when the hold starts to overflow.
      const danger = !result.lost && cargoRules.inDanger(cargo.run);
      if (danger && !cargo.warned) playEffect("mini-alerte", 0.1);
      cargo.warned = danger;
    }
    if (result.packed.length) {
      refreshCargo();
      const layer = app.querySelector("[data-cargo-pops]");
      if (layer) views.cargo.showPops(layer, result.packed);
    }
    if (result.finished) {
      // The last lots pop in the hold before the count question.
      const run = cargo.run;
      pauseCargo();
      window.setTimeout(function () {
        if (cargo && cargo.run === run && cargo.phase === "play") finishCargo();
      }, views.cargo.POP_MS);
      return;
    }
    if (result.lost) {
      loseCargo();
      return;
    }
    refreshCargo(result.locked ? "land" : "fall");
    if (cargo.running) scheduleCargo();
  }

  function refreshCargo(motion) {
    const board = app.querySelector("[data-cargo-board]");
    if (!board) {
      pauseCargo();
      return;
    }
    views.cargo.patchBoard(board, app.querySelector("[data-cargo-status]"), createViewContext(), motion);
  }

  function finishCargo() {
    pauseCargo();
    cargo.phase = "question";
    playEffect("victoire");
    render();
    announce("Le bateau est plein ! Combien de pelotes as-tu chargées ?");
  }

  function loseCargo() {
    pauseCargo();
    cargo.phase = "lost";
    playEffect("defaite");
    render();
    announce("La cale déborde ! Tu peux réessayer.");
  }

  // The count of the balls loaded gives a bonus; the boat sails either way.
  function answerCargo(value) {
    const player = currentPlayer();
    const level = cargoRules.LEVELS.find(function (entry) { return entry.id === cargo.levelId; });
    const timesCompleted = player.completedCargo[level.id] || 0;
    showAnswerFeedback(cargo.run.lots, level.lot, value);
    cargo.reward = cargoRules.cargoReward(level, value === cargo.run.lots * level.lot, timesCompleted);
    cargo.phase = "result";
    playEffect(value === cargo.run.lots * level.lot ? "couleur-finie" : "mini-rate");
    playEffect("mini-corne", 0.6);
    player.gold += cargo.reward.gold;
    player.completedCargo[level.id] = timesCompleted + 1;
    logMessage(level.name + " part du port avec " + cargo.run.lots * level.lot + " pelotes : +" + cargo.reward.gold + " pièces.");
    progressQuests(player, "cargo-complete");
    notify(level.name + " lève l'ancre ! +" + cargo.reward.gold + " pièces.", { icon: level.icon, tone: "success" });
    render();
    miniFx.confetti();
  }

  // Delivery round: the road moves on each animation frame; the counters are patched in place.
  function pauseDelivery() {
    if (deliveryFrame) window.cancelAnimationFrame(deliveryFrame);
    deliveryFrame = null;
    if (delivery) delivery.running = false;
  }

  function closeDelivery() {
    pauseDelivery();
    delivery = null;
    leaveDeliveryFullscreen();
  }

  // Hides the browser bars too, where the browser allows it. Elsewhere (iPhone) the round simply fills the page.
  function enterDeliveryFullscreen() {
    const page = document.documentElement;
    if (!page.requestFullscreen || document.fullscreenElement) return;
    page.requestFullscreen({ navigationUI: "hide" }).then(function () {
      deliveryFullscreen = true;
      if (!delivery) leaveDeliveryFullscreen();
    }).catch(function () {});
  }

  function leaveDeliveryFullscreen() {
    if (deliveryFullscreen && document.fullscreenElement) document.exitFullscreen().catch(function () {});
    deliveryFullscreen = false;
  }

  // Escape or the back gesture leaves the full screen: the round waits.
  function handleDeliveryFullscreenChange() {
    if (document.fullscreenElement) return;
    deliveryFullscreen = false;
    if (delivery && delivery.running) toggleDelivery();
  }

  function onPost() {
    return state && state.area === "village" && state.villageLocation === "post" && !state.challenge && !state.winner;
  }

  function openDelivery(levelId) {
    const level = deliveryRules.LEVELS.find(function (entry) { return entry.id === levelId; });
    if (!onPost() || !placeOffers("post", deliveryRules.LEVELS, level) || !deliveryRules.levelUnlocked(level, currentPlayer())) return;
    closeDelivery();
    const look = currentPlayer().look;
    deliveryKitten = look ? kittenSprites.runFrames(look, "dos", 8) : null;
    delivery = { levelId: level.id, phase: "start", run: deliveryRules.createRun(level), running: false, reward: null };
    render();
    window.scrollTo(0, 0);
  }

  // From the start card, or again after a result.
  function startDelivery() {
    if (!delivery || delivery.phase === "play") return;
    delivery.run = deliveryRules.createRun(delivery.run.level);
    delivery.reward = null;
    delivery.phase = "play";
    toggleDelivery();
  }

  function toggleDelivery() {
    if (!delivery || delivery.phase !== "play") return;
    if (delivery.running) {
      pauseDelivery();
      render();
      return;
    }
    delivery.running = true;
    enterDeliveryFullscreen();
    render();
    let last = null;
    function frame(time) {
      deliveryFrame = null;
      const canvas = app.querySelector("[data-delivery-canvas]");
      if (!delivery || !delivery.running || !canvas) {
        pauseDelivery();
        return;
      }
      // At most 40 ms a frame, so a hidden tab does not jump the road forward.
      const dt = last === null ? 0 : Math.min(0.04, (time - last) / 1000);
      last = time;
      applyDeliveryEvents(deliveryRules.stepRun(delivery.run, dt));
      if (!delivery || delivery.phase !== "play") return;
      drawDelivery();
      deliveryFrame = window.requestAnimationFrame(frame);
    }
    deliveryFrame = window.requestAnimationFrame(frame);
  }

  function drawDelivery() {
    const canvas = app.querySelector("[data-delivery-canvas]");
    if (!delivery || delivery.phase !== "play" || !canvas) return;
    window.GameDeliveryRoad.drawRoad(canvas, delivery.run, deliveryRules, deliveryKitten);
    const hud = app.querySelector("[data-delivery-hud]");
    if (hud) views.delivery.patchHud(hud, app.querySelector("[data-delivery-turbo]"), createViewContext());
  }

  function deliveryAction(action, dx) {
    if (!delivery || delivery.phase !== "play" || !delivery.running) return;
    if (action === "turbo") {
      if (deliveryRules.turboRun(delivery.run)) playEffect("mini-turbo");
      return;
    }
    if (deliveryRules.moveRun(delivery.run, dx)) playEffect("mini-glisse");
  }

  const DELIVERY_SOUNDS = { delivered: "couleur-finie", wrong: "achat-refuse", croquette: "pixel", dodge: "pixel" };
  const BUMP_SOUNDS = { puddle: "mini-flaque", mouse: "mini-couic" };
  const LAST_SECONDS = 5;

  // A tick for each of the last seconds.
  function tickDelivery() {
    const seconds = Math.ceil(deliveryRules.timeLeft(delivery.run));
    if (seconds === delivery.seconds) return;
    delivery.seconds = seconds;
    if (seconds > 0 && seconds <= LAST_SECONDS) playEffect("mini-tic");
  }

  function applyDeliveryEvents(events) {
    const toast = app.querySelector("[data-delivery-toast]");
    events.forEach(function (event) {
      if (toast) views.delivery.showToast(toast, event);
      window.GameDeliveryRoad.addEvent(delivery.run, event, deliveryRules);
      const sound = event.type === "bump" ? BUMP_SOUNDS[event.obstacle] : DELIVERY_SOUNDS[event.type];
      if (sound) playEffect(sound);
      if (event.type === "wrong") announce("Pas ce colis : " + event.order.left + " × " + event.order.right + " = " + event.order.answer + ".");
    });
    if (delivery.run.finished) finishDelivery();
    else if (delivery.run.lost) loseDelivery();
    else tickDelivery();
  }

  // A game with its own page, opened from the square of a village (data-village-id) or from a shop (data-shop-id).
  function openMiniGame(target) {
    if (!state) return;
    const village = target.villageId && villageById(target.villageId);
    let origin = shops.find(function (shop) { return shop.id === target.shopId; });
    if (village) {
      const game = miniGames.GAMES.find(function (entry) { return entry.id === target.gameId; });
      const place = miniGames.villagePlace(game, village);
      origin = { name: village.name, merchant: place.merchant, gameName: place.name };
    }
    miniGames.open(target.gameId, origin, state.profileId, state.player.look && kittenCatalog.encode(state.player.look));
  }

  // Journée finie dans le Restaurant des Moustaches : de l'or pour le héros, renvoyé à la page pour l'afficher.
  function rewardTavernDay(summary) {
    const player = currentPlayer();
    if (!player) return null;
    const date = today();
    if (player.tavernRewards.date !== date) player.tavernRewards = { date: date, count: 0 };
    const gold = miniGames.tavernReward(summary, player.tavernRewards.count);
    player.tavernRewards.count += 1;
    player.gold += gold;
    logMessage(player.name + " tient le restaurant toute une journée : +" + gold + " pièces.");
    notify("Journée au restaurant : +" + gold + " pièces pour " + player.name + " !", { icon: "🍲", tone: "success" });
    persist();
    render();
    return { type: "reward", gold: gold, hero: player.name };
  }

  // A standalone page opens and closes without a render: the music follows it here.
  miniGames.onOpenChange(playCurrentMusic);
  miniGames.onResult(function (gameId, message) {
    if (gameId === "taverne" && message.type === "day-complete") return rewardTavernDay(message);
    return null;
  });

  function finishDelivery() {
    pauseDelivery();
    const player = currentPlayer();
    const level = delivery.run.level;
    const timesCompleted = player.completedDeliveries[level.id] || 0;
    delivery.reward = deliveryRules.deliveryReward(level, delivery.run, timesCompleted);
    delivery.phase = "result";
    player.gold += delivery.reward.gold;
    player.completedDeliveries[level.id] = timesCompleted + 1;
    logMessage(player.name + " termine la tournée « " + level.name + " » : +" + delivery.reward.gold + " pièces.");
    progressQuests(player, "delivery-complete");
    playEffect("victoire");
    notify("Tournée terminée ! +" + delivery.reward.gold + " pièces.", { icon: level.icon, tone: "success" });
    render();
    miniFx.confetti();
  }

  function loseDelivery() {
    pauseDelivery();
    delivery.phase = "lost";
    playEffect("defaite");
    render();
    announce("Le temps est écoulé ! Tu peux réessayer.");
  }

  function openCroquettes(levelId) {
    const level = croquettesRules.levelById(levelId);
    const inSilo = state && state.area === "village" && state.villageLocation === "silo" && !state.challenge && !state.winner;
    if (!inSilo || !placeOffers("silo", croquettesRules.LEVELS, level)) return;
    const levels = rules.placeLevels(currentPlace("silo"), croquettesRules.LEVELS);
    if (!croquettesRules.levelUnlocked(level, currentPlayer(), levels)) return;
    croquettes.open(level);
    window.scrollTo(0, 0);
  }

  // The best score counts even when the level is lost; only a level won, or an endless game, gives gold.
  function endCroquettes(game) {
    const player = currentPlayer();
    const level = game.run.level;
    game.record = game.run.score > (player.croquettesBest[level.id] || 0);
    if (game.record) player.croquettesBest[level.id] = game.run.score;
    if (game.phase === "lost") {
      playEffect("defaite");
      announce("La gamelle déborde ! Tu peux réessayer.");
      return;
    }
    const timesCompleted = player.completedCroquettes[level.id] || 0;
    game.reward = croquettesRules.croquettesReward(level, game.run, timesCompleted);
    player.gold += game.reward.gold;
    logMessage(player.name + " joue à « " + level.name + " » : " + game.run.lines + " lignes de croquettes et +" + game.reward.gold + " pièces.");
    if (level.goal !== "endless") {
      player.completedCroquettes[level.id] = timesCompleted + 1;
      progressQuests(player, "croquettes-complete");
    }
    playEffect("victoire");
    notify(level.name + " : +" + game.reward.gold + " pièces.", { icon: level.icon, tone: "success" });
    miniFx.confetti();
  }

  // A swipe on the road changes lane; a short tap does nothing.
  const DELIVERY_SWIPE_PX = 22;
  let deliverySwipeX = null;

  function handleDeliveryPointerDown(event) {
    deliverySwipeX = event.target.closest && event.target.closest("[data-delivery-canvas]") ? event.clientX : null;
  }

  function handleDeliveryPointerUp(event) {
    if (deliverySwipeX === null) return;
    const dx = event.clientX - deliverySwipeX;
    deliverySwipeX = null;
    if (Math.abs(dx) >= DELIVERY_SWIPE_PX) deliveryAction("move", dx > 0 ? 1 : -1);
  }

  // Card match: the merchant plays one action per tick, so the kitten sees each move on the board.
  const CARDS_MERCHANT_MS = 1300;

  function inShop() {
    return state && state.area === "village" && state.villageLocation === "shop" && !state.challenge && !state.winner;
  }

  function closeCards() {
    if (cardsTimer) window.clearTimeout(cardsTimer);
    cardsTimer = null;
    if (cards) miniFx.clear();
    cards = null;
  }

  function openCards(shopId) {
    const shop = shops.find(function (entry) { return entry.id === shopId; });
    if (!inShop() || !shop || state.villageShopId !== shop.id || !cardsRules.unlocked(currentPlayer()) || !cardsCollection.isReady(currentPlayer())) return;
    closeCards();
    cardsMenu = null;
    // The match can start from the deck page.
    mobileView = "village";
    const match = cardsRules.createMatch(Math.random, {
      decks: [cardsCollection.deckList(currentPlayer()), cardsCollection.merchantDeck(shop.id)], level: cardsCollection.merchantLevel(shop.id)
    });
    cards = { shop: shop, match: match, phase: "play", selectedCard: null, selectedPlace: null, moveFrom: null, notice: null, merchantMove: null, merchantTakes: [], reward: 0, gift: null };
    cards.seen = cardsFx.snapshot(cards.match, cardsRules);
    render();
    window.scrollTo(0, 0);
    cardsFx.deal(app);
  }

  // Render, then animate what changed since the last time the match was shown. event: the move that was just played.
  function renderCards(event) {
    const before = cards.seen;
    const captured = cardsFx.capture(app, event);
    cards.seen = cardsFx.snapshot(cards.match, cardsRules);
    render();
    playCardsSounds(cardsFx.changes(before, cards.seen), event);
    cardsFx.animate({ app: app, captured: captured, before: before, after: cards.seen, event: event, rules: cardsRules, names: [currentPlayer().name, cards.shop.merchant.split(" ")[0]] });
  }

  // The sounds follow the animations: the card lands, then the places and the stars answer.
  function playCardsSounds(diff, event) {
    const landing = event && event.kind ? cardsFx.FLY_MS / 1000 : 0;
    if (landing) playEffect("mini-carte-posee", landing);
    diff.owners.slice(0, 1).forEach(function (change) { playEffect(change.who === 0 ? "mini-lieu-pris" : "mini-lieu-perdu", landing + 0.08); });
    if (!event && diff.food.some(function (change) { return change.who === 0 && change.delta > 0; })) playEffect("mini-recolte");
    diff.scores.filter(function (change) { return change.who === 0; }).forEach(function (change) {
      change.places.forEach(function (place, index) { playEffect("mini-etoile", cardsFx.STAR_MS / 1000 + index * 0.08); });
    });
    if (diff.turn === 0) playEffect("mini-tour", 0.25);
  }

  function clearCardsChoice() {
    cards.selectedCard = null;
    cards.moveFrom = null;
    cards.notice = null;
  }

  // After each move: tell what was taken, then the end of the match or the merchant's turn.
  function afterCardsMove(event) {
    if (event && event.captured) {
      if (event.who === 0) notify("Tu prends " + cardsRules.territoryInfo(event.place).the + " !", { icon: cardsRules.territoryInfo(event.place).icon, tone: "success" });
      else cards.merchantTakes.push(event.place);
    }
    if (event && event.lost) {
      const left = cardsRules.territoryInfo(event.from);
      notify(cards.shop.merchant.split(" ")[0] + " prend " + left.the + " !", { icon: left.icon, tone: "warning" });
    }
    if (cards.match.over) finishCards();
    renderCards(event);
  }

  function cardsPlace(placeId) {
    if (!cards || cards.phase !== "play" || cards.match.pending || cards.match.current !== 0) return;
    const match = cards.match;
    if (cards.selectedCard !== null) {
      if (cardsRules.canPlay(match, 0, cards.selectedCard, placeId)) {
        const event = cardsRules.playCard(match, 0, cards.selectedCard, placeId, currentPlayer().unlockedTables);
        clearCardsChoice();
        cards.selectedPlace = null;
        afterCardsMove(event);
        return;
      }
      const affordable = match.players[0].food >= cardsRules.card(match.players[0].hand[cards.selectedCard]).cost;
      cards.notice = affordable ? "Ce lieu est trop loin : pose la carte sur un lieu qui brille." : null;
      render();
      return;
    }
    if (cards.moveFrom && cardsRules.neighbours(cards.moveFrom.place).indexOf(placeId) !== -1) {
      const event = cardsRules.moveUnit(match, 0, cards.moveFrom.place, cards.moveFrom.unitIndex, placeId);
      clearCardsChoice();
      cards.selectedPlace = placeId;
      afterCardsMove(event);
      return;
    }
    clearCardsChoice();
    cards.selectedPlace = cards.selectedPlace === placeId ? null : placeId;
    render();
  }

  function cardsSelectCard(index) {
    if (!cards || cards.phase !== "play" || !cardsRules.canAct(cards.match, 0)) return;
    const again = cards.selectedCard === index;
    clearCardsChoice();
    cards.selectedPlace = null;
    cards.selectedCard = again ? null : index;
    render();
  }

  function cardsMovePick(unitIndex) {
    if (!cards || cards.phase !== "play" || !cards.selectedPlace || !cardsRules.canAct(cards.match, 0)) return;
    const again = cards.moveFrom && cards.moveFrom.unitIndex === unitIndex;
    clearCardsChoice();
    cards.moveFrom = again ? null : { place: cards.selectedPlace, unitIndex: unitIndex };
    render();
  }

  function cardsAction(kind) {
    if (!cards || cards.phase !== "play" || cards.match.current !== 0) return;
    clearCardsChoice();
    cards.selectedPlace = null;
    if (kind === "harvest") cardsRules.harvest(cards.match, 0, currentPlayer().unlockedTables);
    else if (kind === "end") {
      const result = cardsRules.endTurn(cards.match);
      if (!result) return;
      if (cards.match.over) {
        finishCards();
      } else {
        cards.phase = "merchant";
        cards.merchantMove = null;
        scheduleMerchant();
      }
    }
    renderCards();
  }

  // The merchant's captures are told in a single message at the end of its turn.
  function tellMerchantTakes() {
    const places = cards.merchantTakes.filter(function (id, index, all) { return all.indexOf(id) === index; }).map(cardsRules.territoryInfo);
    cards.merchantTakes = [];
    if (!places.length) return;
    const names = places.map(function (place) { return place.the; });
    const list = names.length === 1 ? names[0] : names.slice(0, -1).join(", ") + " et " + names[names.length - 1];
    notify(cards.shop.merchant.split(" ")[0] + " prend " + list + " !", { icon: places.length === 1 ? places[0].icon : "🗺️", tone: "warning" });
  }

  function scheduleMerchant() {
    if (cardsTimer) window.clearTimeout(cardsTimer);
    cardsTimer = window.setTimeout(merchantTick, CARDS_MERCHANT_MS);
  }

  function merchantTick() {
    cardsTimer = null;
    if (!cards || cards.phase !== "merchant") return;
    const event = cardsRules.merchantStep(cards.match);
    if (!event || event.kind === "end") {
      tellMerchantTakes();
      if (event && event.result && event.result.scored) {
        const scored = event.result.scored;
        cards.notice = "Fin de manche : +" + scored[0] + " pour toi, +" + scored[1] + " pour " + cards.shop.merchant.split(" ")[0] + ". À toi de jouer !";
        announce(cards.notice);
      }
      if (cards.match.over) finishCards();
      else cards.phase = "play";
      renderCards();
      return;
    }
    const line = cards.match.log[cards.match.log.length - 1].text;
    cards.merchantMove = cards.shop.merchant.split(" ")[0] + (event.kind === "harvest" ? " " + line : " joue. " + line);
    afterCardsMove(event);
    if (cards && cards.phase === "merchant") scheduleMerchant();
  }

  function answerCards(value) {
    const pending = cards.match.pending;
    showAnswerFeedback(pending.question.left, pending.question.right, value);
    playEffect(value === pending.question.left * pending.question.right ? "couleur-finie" : "mini-rate");
    const result = cardsRules.answerPending(cards.match, value);
    afterCardsMove(result && result.captured ? { who: 0, place: pending.place, captured: true } : null);
  }

  function finishCards() {
    if (cardsTimer) window.clearTimeout(cardsTimer);
    cardsTimer = null;
    tellMerchantTakes();
    cards.phase = "result";
    playEffect(cards.match.winner === 0 ? "victoire" : "defaite", 0.4);
    const player = currentPlayer();
    const shopId = cards.shop.id;
    const wins = player.cardWins[shopId] || 0;
    cards.reward = cardsRules.reward(cards.match, wins);
    if (cards.match.winner !== 0) return;
    player.cardWins[shopId] = wins + 1;
    player.gold += cards.reward;
    cards.gift = cardsCollection.giveGift(player, shopId);
    logMessage(player.name + " gagne la partie de cartes contre " + cards.shop.merchant + " : +" + cards.reward + " pièces.");
    notify("Partie gagnée contre " + cards.shop.merchant + " ! +" + cards.reward + " pièces.", { icon: "🗺️", tone: "success" });
  }

  // Cards sold by the merchant of the shop.
  function openCardsMenu() {
    const shop = shops.find(function (entry) { return entry.id === state.villageShopId; });
    if (!inShop() || !shop || !cardsRules.unlocked(currentPlayer())) return;
    closeCards();
    cardsMenu = { shop: shop };
    render();
    window.scrollTo(0, 0);
  }

  // The kitten page, on its tiles (null) or on one of its pages.
  function openCatPage(page) {
    if (page === "cards" && !cardsRules.unlocked(currentPlayer())) return;
    mobileView = "cat";
    catPage = page;
    questDetailId = null;
    selectedItemId = null;
    cardsDeck = newDeckPage();
    wardrobe = newWardrobePage();
    render();
    window.scrollTo(0, 0);
  }

  function newWardrobePage() {
    return { fieldId: "fur", view: "droite", motion: null, trial: null };
  }

  function onWardrobe() {
    return Boolean(state) && mobileView === "cat" && catPage === "wardrobe";
  }

  // The row of piece families keeps its scroll position, and the keyboard its place.
  function renderWardrobe(focusSelector) {
    const tabs = app.querySelector(".wardrobe-tabs");
    const scroll = tabs ? tabs.scrollLeft : 0;
    render();
    const newTabs = app.querySelector(".wardrobe-tabs");
    if (newTabs) newTabs.scrollLeft = scroll;
    const target = focusSelector && app.querySelector(focusSelector);
    if (target) target.focus({ preventScroll: true });
  }

  function wardrobeAction(action, data) {
    if (!onWardrobe()) return;
    const player = currentPlayer();
    const trial = wardrobe.trial;
    let focus = `[data-action="${action}"]`;
    if (action === "wardrobe-field") {
      if (!kittenCatalog.field(data.field)) return;
      wardrobe.fieldId = data.field;
      wardrobe.trial = null;
      focus += `[data-field="${data.field}"]`;
    } else if (action === "wardrobe-turn") {
      const turns = kittenDrawing.VIEWS;
      wardrobe.view = turns[(turns.indexOf(wardrobe.view) + Number(data.step) + turns.length) % turns.length];
      focus += `[data-step="${data.step}"]`;
    } else if (action === "wardrobe-motion") {
      // Attacking plays once: touching it again replays it. The others stop.
      wardrobe.motion = wardrobe.motion === data.motion && data.motion !== "attack" ? null : data.motion;
      focus += `[data-motion="${data.motion}"]`;
    } else if (action === "wardrobe-pick") {
      if (!wardrobeRules.pieceOf(data.field, data.choice)) return;
      wardrobe.trial = wardrobeRules.wear(player, data.field, data.choice) ? null : { fieldId: data.field, choiceId: data.choice };
      playEffect("mini-pose");
      focus += `[data-field="${data.field}"][data-choice="${data.choice}"]`;
    } else if (action === "wardrobe-buy") {
      if (!trial || !wardrobeRules.buy(player, trial.fieldId, trial.choiceId)) return;
      wardrobe.trial = null;
      playEffect("mini-etoile");
      announce("Acheté : " + wardrobeRules.pieceOf(trial.fieldId, trial.choiceId).name + ". " + player.name + " le porte déjà.");
      focus = `[data-action="wardrobe-pick"][data-field="${trial.fieldId}"][data-choice="${trial.choiceId}"]`;
    } else if (action === "wardrobe-cancel") {
      wardrobe.trial = null;
      focus = `[data-action="wardrobe-pick"][data-field="${trial.fieldId}"][aria-pressed="true"]`;
    } else if (action === "wardrobe-adopt") {
      player.look = wardrobeRules.currentLook(player);
      focus = "[data-action=\"wardrobe-field\"]";
    }
    renderWardrobe(focus);
  }

  function newDeckPage() {
    return { view: "deck", filter: null, selectedId: null, confirmReset: false };
  }

  function editingDeck() {
    return mobileView === "cat" && catPage === "cards";
  }

  function renderCardsPage(focusSelector) {
    render();
    const target = app.querySelector(focusSelector);
    if (target) target.focus({ preventScroll: true });
  }

  function filterCards(filter) {
    if (!editingDeck()) return;
    // Touched again, a filter is removed.
    cardsDeck.filter = cardsDeck.filter === filter ? null : filter;
    renderCardsPage('[data-action="cards-filter"][data-filter="' + filter + '"]');
    if (cardsDeck.view === "links") window.scrollTo(0, 0);
  }

  function showDeckView(view) {
    if (!editingDeck()) return;
    cardsDeck = Object.assign(newDeckPage(), { view: view });
    renderCardsPage('[data-action="cards-view"][data-tab="' + view + '"]');
    window.scrollTo(0, 0);
  }

  function selectDeckCard(cardId) {
    if (!editingDeck()) return;
    cardsDeck.selectedId = cardsDeck.selectedId === cardId ? null : cardId;
    renderCardsPage('[data-action="cards-select"][data-card-id="' + cardId + '"]');
  }

  function changeDeck(change, action, cardId) {
    if (!editingDeck() || !change(currentPlayer(), cardId)) return;
    cardsDeck.confirmReset = false;
    renderCardsPage('[data-action="' + action + '"][data-card-id="' + cardId + '"]');
  }

  function completeCardsDeck() {
    if (!editingDeck()) return;
    cardsCollection.completeDeck(currentPlayer());
    cardsDeck.confirmReset = false;
    render();
    announce("Ton paquet est prêt.");
  }

  // The first tap asks to confirm: the deck built by the kitten would be lost.
  function resetCardsDeck() {
    if (!editingDeck()) return;
    if (cardsDeck.confirmReset) cardsCollection.resetDeck(currentPlayer());
    cardsDeck.confirmReset = !cardsDeck.confirmReset;
    renderCardsPage('[data-action="cards-reset"]');
  }

  function buyCard(cardId) {
    const player = currentPlayer();
    const card = cardsRules.card(cardId);
    if (!cardsMenu || !inShop() || !card || card.seller !== cardsMenu.shop.id || !cardsCollection.buy(player, cardId)) return;
    playEffect("mini-etoile");
    logMessage(player.name + " achète la carte " + card.name + ".");
    renderCardsPage('[data-action="cards-buy"][data-card-id="' + cardId + '"]');
    notify(card.name + " rejoint ta collection. Ajoute-la à ton paquet, dans « Mes cartes » !", { icon: "🎴", tone: "success" });
  }

  // Salon des Énigmes: the room, the hints and the riddle in progress.
  function inSalon() {
    return state && state.area === "village" && state.villageLocation === "salon" && !state.challenge && !state.winner;
  }

  function openRiddle(levelId) {
    const level = riddleRules.levelById(levelId);
    if (!inSalon() || !placeOffers("salon", riddleRules.LEVELS, level)) return;
    if (riddleRules.openLevels(currentPlayer(), rules.placeLevels(currentPlace("salon"), riddleRules.LEVELS)).indexOf(level) === -1) return;
    riddle = { levelId: level.id, phase: "play", run: riddleRules.createRun(level), notice: null, reward: null };
    render();
    window.scrollTo(0, 0);
  }

  function searchSalon(objectId) {
    const object = riddleRules.OBJECTS.find(function (entry) { return entry.id === objectId; });
    const searched = currentPlayer().salonSearched;
    if (!inSalon() || !object || searched.indexOf(object.id) !== -1) return;
    searched.push(object.id);
    playEffect(object.coin ? "mini-etoile" : "mini-rate");
    render();
    if (object.coin) notify("Tu as trouvé une pièce-indice !", { icon: "💡", tone: "success" });
    else notify("Rien ici… Continue à chercher !", { icon: object.icon });
  }

  function buyRiddleHint() {
    const player = currentPlayer();
    const level = riddle && riddleRules.levelById(riddle.levelId);
    if (!level || riddle.phase !== "play" || !riddleRules.canBuyHint(player, level)) return;
    const bought = riddleRules.hintsBought(player, level);
    player.riddleHints[level.id] = bought + 1;
    playEffect("mini-etoile");
    render();
    announce("Indice " + (bought + 1) + " : " + level.hints[bought]);
  }

  // move: function (level, run) that plays one move and returns false when it is not allowed.
  // focusSelector: button to focus again after the render, for keyboard players.
  function playRiddle(move, focusSelector) {
    const level = riddle && riddleRules.levelById(riddle.levelId);
    if (!level || riddle.phase !== "play") return;
    const mistakes = riddle.run.mistakes;
    if (!move(level, riddle.run)) return;
    riddle.notice = null;
    if (riddle.run.solved) {
      finishRiddle(level);
      return;
    }
    if (riddle.run.mistakes > mistakes) {
      riddle.notice = riddle.run.danger ? riddle.run.danger.text : level.wrong || "Ce n'est pas ça. Relis bien la question !";
      playEffect("mini-rate");
    }
    render();
    if (riddle.notice) announce(riddle.notice);
    const target = focusSelector && app.querySelector(focusSelector);
    if (target) target.focus({ preventScroll: true });
  }

  function walkRiddle(direction) {
    playRiddle(function (level, run) {
      const moved = riddleRules.walk(level, run, direction);
      if (moved) playEffect("mini-glisse");
      return moved;
    }, '[data-direction="' + direction + '"]');
  }

  // Riddles of moves.js: move is a direction, or what was touched.
  function moveRiddle(move) {
    playRiddle(function (level, run) {
      const moved = riddleMoves.play(level, run, move);
      if (moved) playEffect("mini-glisse");
      return moved;
    }, '[data-move="' + move + '"]');
  }

  function touchRiddleStick(slot) {
    playRiddle(function (level, run) {
      const touched = riddleMoves.touchStick(level, run, slot);
      if (touched) playEffect("mini-pose");
      return touched;
    }, '[data-slot="' + slot + '"]');
  }

  // From the place of the finger on the screen to the units of the board.
  function touchRiddleBoard(board, event) {
    const level = riddle && riddle.phase === "play" && riddleRules.levelById(riddle.levelId);
    if (!level) return;
    const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(board.getScreenCTM().inverse());
    const slot = riddleMoves.nearestSlot(level, riddle.run, [point.x, point.y]);
    if (slot !== null) touchRiddleStick(slot);
  }

  // The best result of each riddle counts: solving it again only adds the difference.
  function finishRiddle(level) {
    const player = currentPlayer();
    const best = riddleRules.bestYarn(player, level);
    const yarn = riddleRules.currentYarn(level, riddle.run);
    riddle.reward = { yarn: yarn, best: Math.max(best, yarn), gained: Math.max(0, yarn - best), first: best === 0 };
    riddle.phase = "result";
    player.riddleBest[level.id] = riddle.reward.best;
    if (riddle.reward.gained) logMessage(player.name + " résout « " + level.name + " » : +" + views.riddles.yarnText(riddle.reward.gained) + ".");
    playEffect("victoire");
    render();
    window.scrollTo(0, 0);
    announce("Énigme résolue ! " + level.success);
    miniFx.confetti();
  }

  // Maison du Chaton: pick a furniture, put it down, and see whether a guest is happy.
  function inHouse() {
    return state && state.area === "village" && state.villageLocation === "house" && Boolean(currentPlace("house")) && !state.challenge && !state.winner;
  }

  function renderHouse(focusSelector) {
    render();
    const target = focusSelector && app.querySelector(focusSelector);
    if (target) target.focus({ preventScroll: true });
  }

  function showHouseRoom(roomId) {
    if (!inHouse() || !houseRules.roomOpen(currentPlayer(), roomId)) return;
    house.roomId = roomId;
    renderHouse('[data-room-id="' + roomId + '"]');
  }

  function selectFurniture(itemId) {
    if (!inHouse() || !houseRules.owns(currentPlayer(), itemId)) return;
    house.selectedId = house.selectedId === itemId ? null : itemId;
    renderHouse('[data-action="house-select"][data-item-id="' + itemId + '"]');
  }

  function buyFurniture(itemId) {
    const player = currentPlayer();
    if (!inHouse() || !houseRules.buy(player, itemId, parrotRules.yarnLeft(player, riddleRules.totalYarn(player)))) return;
    const item = houseRules.itemById(itemId);
    house.selectedId = itemId;
    playEffect("mini-etoile");
    renderHouse();
    // The shop is under the room: go back up to put the furniture down.
    app.querySelector(".house-rooms").scrollIntoView({ block: "center" });
    announce("Tu as maintenant " + item.name + ". Touche une case libre.");
  }

  function storeFurniture() {
    if (!inHouse() || !houseRules.store(currentPlayer(), house.selectedId)) return;
    house.selectedId = null;
    playEffect("mini-pose");
    renderHouse();
  }

  function placeFurniture(cell) {
    const player = currentPlayer();
    if (!inHouse() || !house.selectedId || !houseRules.place(player, house.selectedId, house.roomId, cell)) return;
    const itemId = house.selectedId;
    house.selectedId = null;
    playEffect("mini-pose");
    // A guest may be waiting in another room: the clock that leaves the bedroom pleases Docteur Ronron from anywhere.
    const roomsToDo = houseRules.ROOMS.filter(function (room) { return !houseRules.roomDone(player, room.id); });
    const happy = houseRules.welcomeGuests(player);
    renderHouse('[data-action="house-select"][data-item-id="' + itemId + '"]');
    if (happy.length) celebrateGuests(happy, roomsToDo.find(function (room) { return houseRules.roomDone(player, room.id); }));
  }

  // doneRoom: room whose last guest has just become happy, if any.
  function celebrateGuests(guests, doneRoom) {
    const player = currentPlayer();
    playEffect(doneRoom ? "victoire" : "couleur-finie");
    guests.forEach(function (guest) {
      const bonus = riddleRules.LEVELS.some(function (level) { return level.bonusGuest === guest.id; });
      logMessage(guest.name + " aime la maison de " + player.name + ".");
      notify(guest.name + " est aux anges ! +1 pièce-indice" + (bonus ? " et une énigme bonus au Salon." : "."), { icon: "💛", tone: "success" });
    });
    if (!doneRoom) return;
    miniFx.confetti();
    const next = houseRules.ROOMS[houseRules.ROOMS.indexOf(doneRoom) + 1];
    if (next) notify("Nouvelle pièce ouverte : " + next.name + " !", { icon: next.icon, tone: "quest" });
    else notify("La maison est complète ! Papaye le perroquet s'installe au grenier, et Papi Rabot sort ses trésors.", { icon: "🦜", tone: "quest" });
  }

  // Perroquet messager: stretch the ropes, then watch the flight. Only at the finished house.
  function parrotLevel(levelId) {
    return inHouse() && houseRules.houseDone(currentPlayer()) ? parrotRules.levelById(levelId) : null;
  }

  function closeParrot() {
    if (parrotFrame) window.cancelAnimationFrame(parrotFrame);
    parrotFrame = null;
    parrot = null;
  }

  function openParrot(levelId) {
    const level = parrotLevel(levelId);
    if (!level || !parrotRules.routeOpen(currentPlayer(), level)) return;
    closeParrot();
    parrot = { levelId: level.id, phase: "plan", run: parrotRules.createRun(), notice: null, first: false };
    render();
    window.scrollTo(0, 0);
  }

  function buyParrotRoute(levelId) {
    const player = currentPlayer();
    const level = parrotLevel(levelId);
    if (!level || !parrotRules.openRoute(player, level, houseRules.yarnLeft(player, riddleRules.totalYarn(player)))) return;
    playEffect("mini-etoile");
    renderHouse('[data-action="parrot-open"][data-level-id="' + level.id + '"]');
    announce("Livraison ouverte : " + level.name + ".");
  }

  // change: function (level, run) that prepares the flight and returns a notice, or null.
  function planParrot(change, focusSelector) {
    const level = parrot && parrotLevel(parrot.levelId);
    if (!level || parrot.phase !== "plan") return;
    parrot.notice = change(level, parrot.run);
    renderHouse(focusSelector);
    if (parrot.notice) announce(parrot.notice);
  }

  function touchParrotPeg(peg) {
    planParrot(function (level, run) {
      const result = parrotRules.touchPeg(level, run, peg);
      const notice = views.parrot.PEG_TEXTS[result] || null;
      playEffect(notice ? "mini-rate" : result === "tied" ? "mini-pose" : "mini-appui");
      return notice;
    }, '[data-peg="' + peg + '"]');
  }

  function cutParrotRope(rope) {
    planParrot(function (level, run) {
      if (parrotRules.cutRope(run, rope)) playEffect("mini-appui");
      return null;
    });
  }

  function helpParrot() {
    planParrot(function (level, run) {
      if (parrotRules.help(level, run)) playEffect("mini-etoile");
      return null;
    }, '[data-action="parrot-launch"]');
  }

  // The flight is already known: each frame only shows where the parrot is. Without animations, the result comes at once.
  function launchParrot() {
    const level = parrot && parrotLevel(parrot.levelId);
    if (!level || parrot.phase !== "plan") return;
    const flight = parrotRules.launch(level, parrot.run);
    if (miniFx.reducedMotion()) {
      landParrot(level, flight);
      return;
    }
    parrot.phase = "fly";
    parrot.notice = null;
    render();
    app.querySelector("[data-parrot-sky]").scrollIntoView({ block: "nearest" });
    const start = performance.now();
    let shown = 0;
    const showFrame = function (now) {
      const index = Math.max(shown, Math.min(flight.path.length - 1, Math.floor((now - start) / 1000 * parrotRules.PATH_RATE)));
      const passed = function (entry) { return entry.at > shown && entry.at <= index; };
      const sky = app.querySelector("[data-parrot-sky]");
      if (sky) views.parrot.patchSky(sky, parrotRules, flight, index);
      if (flight.bounces.some(passed)) playEffect("mini-pose");
      if (flight.picked.some(passed)) playEffect("mini-etoile");
      shown = index;
      if (index < flight.path.length - 1) parrotFrame = window.requestAnimationFrame(showFrame);
      else landParrot(level, flight);
    };
    parrotFrame = window.requestAnimationFrame(showFrame);
  }

  function landParrot(level, flight) {
    parrotFrame = null;
    if (flight.end !== "delivered") {
      parrot.phase = "plan";
      parrot.notice = views.parrot.FLIGHT_TEXTS[flight.end];
      playEffect("mini-rate");
      renderHouse('[data-action="parrot-launch"]');
      announce(parrot.notice);
      return;
    }
    const player = currentPlayer();
    parrot.phase = "result";
    parrot.first = !parrotRules.delivered(player, level);
    if (parrot.first) {
      player.parrotDone.push(level.id);
      logMessage("Papaye livre un colis pour " + player.name + " : « " + level.name + " ».");
    }
    playEffect("victoire");
    render();
    window.scrollTo(0, 0);
    announce("Colis livré ! " + level.thanks);
    miniFx.confetti();
  }

  const CARGO_KEYS = {
    ArrowLeft: function () { cargoAction("move", -1); },
    ArrowRight: function () { cargoAction("move", 1); },
    ArrowUp: function () { cargoAction("rotate"); },
    ArrowDown: function () { cargoAction("drop"); },
    " ": toggleCargo
  };

  const DELIVERY_KEYS = {
    ArrowLeft: function () { deliveryAction("move", -1); },
    ArrowRight: function () { deliveryAction("move", 1); },
    ArrowUp: function () { deliveryAction("turbo"); },
    " ": toggleDelivery
  };

  function handleDeliveryKeys(event) {
    if (!delivery || delivery.phase !== "play" || event.ctrlKey || event.metaKey || event.altKey || !DELIVERY_KEYS[event.key]) return;
    if (event.target.closest && event.target.closest("button") && event.key === " ") return;
    event.preventDefault();
    DELIVERY_KEYS[event.key]();
  }

  const WALK_KEYS = { ArrowUp: "up", ArrowRight: "right", ArrowDown: "down", ArrowLeft: "left" };

  function handleRiddleKeys(event) {
    const level = riddle && riddle.phase === "play" && riddleRules.levelById(riddle.levelId);
    // Sticks are drawn lines: unlike real buttons, they need help to answer the keyboard.
    if (level && level.kind === "sticks" && (event.key === "Enter" || event.key === " ") && event.target.closest && event.target.closest(".stick-touch")) {
      event.preventDefault();
      touchRiddleStick(Number(event.target.dataset.slot));
      return;
    }
    if (!level || ["walk", "crates", "push"].indexOf(level.kind) === -1 || !WALK_KEYS[event.key] || event.ctrlKey || event.metaKey || event.altKey || settingsOpen) return;
    event.preventDefault();
    if (level.kind === "walk") walkRiddle(WALK_KEYS[event.key]);
    else moveRiddle(WALK_KEYS[event.key]);
  }

  function handleCargoKeys(event) {
    if (!cargo || cargo.phase !== "play" || event.ctrlKey || event.metaKey || event.altKey || !CARGO_KEYS[event.key]) return;
    if (event.target.closest && event.target.closest("button") && event.key === " ") return;
    event.preventDefault();
    CARGO_KEYS[event.key]();
  }

  function exportSave() {
    if (!state) return;
    const tavernSave = window.localStorage.getItem(saveFile.tavernKey(state.profileId));
    const patrolSave = window.localStorage.getItem(saveFile.patrolKey(state.profileId));
    const blob = new Blob([saveFile.buildSaveFile(state, tavernSave, patrolSave)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = saveFile.FILE_NAME;
    link.click();
    URL.revokeObjectURL(url);
    announce("Sauvegarde téléchargée.");
  }

  // In-game keypad: the digits are typed into the read-only answer field, without a render.
  const KEYPAD_MAX_DIGITS = 3;

  function pressKeypad(key) {
    const form = app.querySelector("[data-keypad-form]");
    if (!form) return;
    const input = form.elements.answer;
    if (key === "back") input.value = input.value.slice(0, -1);
    else if (key === "clear") input.value = "";
    else if (/^\d$/.test(key) && input.value.length < KEYPAD_MAX_DIGITS) input.value = input.value === "0" ? key : input.value + key;
    form.querySelector('[type="submit"]').disabled = input.value === "";
  }

  function handleKeypadKeys(event) {
    const form = app.querySelector("[data-keypad-form]");
    if (!form || event.ctrlKey || event.metaKey || event.altKey) return;
    if (/^\d$/.test(event.key)) pressKeypad(event.key);
    else if (event.key === "Backspace") pressKeypad("back");
    else if (event.key === "Delete") pressKeypad("clear");
    else if (event.key === "Enter" && form.elements.answer.value !== "") form.requestSubmit();
    else return;
    event.preventDefault();
  }

  function handleClick(event) {
    const keypadKey = event.target.closest("[data-keypad-key]");
    if (keypadKey) {
      pressKeypad(keypadKey.dataset.keypadKey);
      return;
    }
    const actionButton = event.target.closest("[data-action]");
    if (actionButton) {
      const action = actionButton.dataset.action;
      const mapPlace = actionButton.dataset.place;
      if (mapPlace && mapPlace !== actionButton.closest("[data-map-place]").dataset.mapPlace) {
        if (!kittenWalking) walkToPlace(actionButton);
        return;
      }
      if (MINI_GAME_TAPS[action]) playEffect(MINI_GAME_TAPS[action]);
      if (action === "play-profile") {
        const profile = loadProfiles().find(function (entry) { return entry.profileId === actionButton.dataset.profileId; });
        if (profile) openProfile(profile);
      } else if (action === "delete-profile") {
        deleteProfile(actionButton.dataset.profileId);
      } else if (action === "toggle-music") {
        if (window.GameSound) window.GameSound.toggleMusic();
        render();
      } else if (action === "toggle-effects") {
        if (window.GameSound) window.GameSound.toggleEffects();
        render();
      } else if (action === "open-settings") {
        mobileMenuOpen = false;
        settingsOpen = true;
        render();
      } else if (action === "close-settings") {
        settingsOpen = false;
        render();
      } else if (action === "mobile-menu") {
        mobileMenuOpen = !mobileMenuOpen;
        render();
      } else if (action === "mobile-view") {
        mobileView = actionButton.dataset.view;
        worldVillageId = null;
        catPage = null;
        questDetailId = null;
        if (state && state.area === "village" && mobileView === "village") {
          state.villageLocation = "square";
          state.villageShopId = null;
          mapPlaceId = null;
        }
        mobileMenuOpen = false;
        render();
        window.scrollTo(0, 0);
      } else if (action === "talk-cat") {
        if (state.area === "dungeon" && !state.challenge) {
          catChatter += 1;
          catTalk = true;
          catPokedAt = catMomentKey();
          render();
        }
      } else if (action === "tavern-tab") {
        if (state.area === "village" && state.villageLocation === "tavern") {
          tavernTab = ["talk", "jukebox"].indexOf(actionButton.dataset.tab) !== -1 ? actionButton.dataset.tab : "quests";
          conversationId = null;
          render();
        }
      } else if (action === "jukebox-play") {
        const trackId = actionButton.dataset.trackId;
        jukeboxTrackId = jukeboxTrackId === trackId ? null : trackId;
        render();
      } else if (action === "open-conversation") {
        if (state.area === "village" && state.villageLocation === "tavern") openConversation(actionButton.dataset.conversationId);
      } else if (action === "conversation-next") {
        showConversationLine(conversationLine + 1);
      } else if (action === "conversation-previous") {
        showConversationLine(conversationLine - 1);
      } else if (action === "close-conversation") {
        conversationId = null;
        render();
      } else if (action === "show-tavern-quests") {
        tavernTab = "quests";
        conversationId = null;
        render();
        window.scrollTo(0, 0);
      } else if (action === "quest-detail") {
        if (state.area === "village" && quests.some(function (quest) { return quest.id === actionButton.dataset.questId; })) {
          questDetailId = actionButton.dataset.questId;
          mobileMenuOpen = false;
          render();
          window.scrollTo(0, 0);
        }
      } else if (action === "quest-detail-close") {
        questDetailId = null;
        render();
      } else if (action === "close-quest-reward") {
        questReward = null;
        render();
      } else if (action === "cat-page") {
        openCatPage(actionButton.dataset.page);
      } else if (action === "cat-home") {
        openCatPage(null);
      } else if (action.indexOf("wardrobe-") === 0) {
        wardrobeAction(action, actionButton.dataset);
      } else if (action === "bag-tab") {
        bagTab = actionButton.dataset.tab;
        selectedItemId = null;
        render();
      } else if (action === "select-item") {
        selectedItemId = actionButton.dataset.item;
        render();
      } else if (action === "select-shop-item") {
        selectedShopItemId = actionButton.dataset.itemId;
        render();
      } else if (action === "shop-buy") {
        buyShopItem(actionButton.dataset.itemId);
      } else if (action === "shop-bargain") {
        bargainShopItem(actionButton.dataset.itemId);
      } else if (action === "shop-tab") {
        shopTab = actionButton.dataset.tab;
        shopTopic = null;
        render();
      } else if (action === "shop-topic") {
        askMerchant(actionButton.dataset.topic);
      } else if (action === "enter-dungeon") {
        enterDungeon();
      } else if (action === "return-village") {
        if (state.area === "dungeon" && !state.challenge && !state.winner) {
          returnToVillage();
          logMessage(currentPlayer().name + " retourne au village. Son exploration du donjon est mise en pause.");
          render();
          window.scrollTo(0, 0);
          announce("De retour au village. Tu pourras reprendre ton exploration du donjon.");
        }
      } else if (action === "close-knockout") {
        knockoutNotice = false;
        render();
      } else if (action === "village-market") {
        if (state.area === "village" && !state.challenge && !state.winner) {
          state.villageLocation = "market";
          state.villageShopId = null;
          resetInterface("village");
          render();
          window.scrollTo(0, 0);
        }
      } else if (action === "village-tavern") {
        if (state.area === "village" && !state.challenge && !state.winner) {
          state.villageLocation = "tavern";
          resetInterface("village");
          render();
          window.scrollTo(0, 0);
        }
      } else if (action === "world-open") {
        worldVillageId = state.villageId;
        render();
        window.scrollTo(0, 0);
      } else if (action === "world-close") {
        worldVillageId = null;
        render();
        window.scrollTo(0, 0);
      } else if (action === "world-select") {
        selectWorldVillage(actionButton.dataset.villageId);
      } else if (action === "travel") {
        startTrip(actionButton.dataset.villageId);
      } else if (action === "village-classroom") {
        if (state.area === "village" && currentVillage().classroom && !state.challenge && !state.winner) {
          state.villageLocation = "classroom";
          resetInterface("village");
          render();
          window.scrollTo(0, 0);
        }
      } else if (action === "village-workshop") {
        if (state.area === "village" && currentPlace("workshop") && !state.challenge && !state.winner) {
          state.villageLocation = "workshop";
          resetInterface("village");
          render();
          window.scrollTo(0, 0);
        }
      } else if (action === "village-quay") {
        if (state.area === "village" && currentPlace("quay") && !state.challenge && !state.winner) {
          state.villageLocation = "quay";
          resetInterface("village");
          render();
          window.scrollTo(0, 0);
        }
      } else if (action === "village-post") {
        if (state.area === "village" && currentPlace("post") && !state.challenge && !state.winner) {
          state.villageLocation = "post";
          resetInterface("village");
          render();
          window.scrollTo(0, 0);
        }
      } else if (action === "delivery-open") {
        openDelivery(actionButton.dataset.levelId);
      } else if (action === "delivery-close") {
        closeDelivery();
        render();
        window.scrollTo(0, 0);
      } else if (action === "delivery-start") {
        startDelivery();
      } else if (action === "delivery-toggle") {
        toggleDelivery();
      } else if (action === "delivery-move") {
        deliveryAction("move", Number(actionButton.dataset.dx));
      } else if (action === "delivery-turbo") {
        deliveryAction("turbo");
      } else if (action === "village-silo") {
        if (state.area === "village" && currentPlace("silo") && !state.challenge && !state.winner) {
          state.villageLocation = "silo";
          resetInterface("village");
          render();
          window.scrollTo(0, 0);
        }
      } else if (action === "croquettes-open") {
        openCroquettes(actionButton.dataset.levelId);
      } else if (action === "croquettes-close") {
        croquettes.close();
        render();
        window.scrollTo(0, 0);
      } else if (action === "croquettes-start") {
        croquettes.start();
      } else if (action === "croquettes-toggle") {
        croquettes.toggle();
      } else if (action === "croquettes-move") {
        croquettes.click(event, actionButton.dataset.move);
      } else if (action === "village-salon") {
        if (state.area === "village" && currentPlace("salon") && !state.challenge && !state.winner) {
          state.villageLocation = "salon";
          resetInterface("village");
          render();
          window.scrollTo(0, 0);
        }
      } else if (action === "riddle-open") {
        openRiddle(actionButton.dataset.levelId);
      } else if (action === "riddle-close") {
        riddle = null;
        render();
        window.scrollTo(0, 0);
      } else if (action === "riddle-search") {
        searchSalon(actionButton.dataset.objectId);
      } else if (action === "riddle-hint") {
        buyRiddleHint();
      } else if (action === "riddle-board") {
        const passengerId = actionButton.dataset.passengerId;
        playRiddle(function (level, run) { return riddleRules.boardPassenger(level, run, passengerId); }, '[data-passenger-id="' + passengerId + '"]');
      } else if (action === "riddle-cross") {
        playRiddle(function (level, run) {
          const crossed = riddleRules.crossRiver(level, run);
          if (crossed) playEffect("mini-glisse");
          return crossed;
        }, '[data-action="riddle-cross"], [data-action="riddle-undo"], [data-action="riddle-restart"]');
      } else if (action === "riddle-undo") {
        playRiddle(function (level, run) { return riddleRules.undoCrossing(run); }, '[data-action="riddle-cross"]');
      } else if (action === "riddle-restart") {
        playRiddle(riddleRules.restartCrossing, '[data-action="riddle-cross"]');
      } else if (action === "riddle-slide") {
        const position = Number(actionButton.dataset.position);
        const hole = riddle && riddle.run.tiles.indexOf(riddle.run.empty);
        playRiddle(function (level, run) {
          const moved = riddleRules.slideTile(run, position);
          if (moved) playEffect("mini-glisse");
          return moved;
        }, '[data-position="' + hole + '"]');
      } else if (action === "riddle-answer") {
        const optionId = actionButton.dataset.optionId;
        playRiddle(function (level, run) { return riddleRules.chooseOption(level, run, optionId); });
      } else if (action === "riddle-put") {
        const itemId = actionButton.dataset.itemId;
        playRiddle(function (level, run) { return riddleRules.putItem(level, run, itemId); }, '[data-action="riddle-put"], [data-action="riddle-check"]');
      } else if (action === "riddle-take") {
        const slot = Number(actionButton.dataset.slot);
        playRiddle(function (level, run) { return riddleRules.takeItem(run, slot); }, '[data-action="riddle-put"]');
      } else if (action === "riddle-check") {
        playRiddle(riddleRules.checkOrder, '[data-action="riddle-take"]');
      } else if (action === "riddle-fill") {
        const cell = Number(actionButton.dataset.cell);
        playRiddle(function (level, run) { return riddleRules.changeCell(level, run, cell); }, '[data-action="riddle-fill"][data-cell="' + cell + '"]');
      } else if (action === "riddle-walk") {
        walkRiddle(actionButton.dataset.direction);
      } else if (action === "riddle-trace") {
        const point = Number(actionButton.dataset.point);
        playRiddle(function (level, run) { return riddleRules.trace(level, run, point); }, '[data-point="' + point + '"]');
      } else if (action === "riddle-back") {
        playRiddle(riddleRules.stepBack, '[data-action="riddle-back"]');
      } else if (action === "riddle-again") {
        playRiddle(riddleRules.startAgain, '[data-action="riddle-again"]');
      } else if (action === "riddle-move") {
        moveRiddle(actionButton.dataset.move);
      } else if (action === "riddle-pick") {
        const index = Number(actionButton.dataset.pick);
        playRiddle(function (level, run) { return riddleMoves.pick(level, run, index); }, '[data-pick="' + index + '"]');
      } else if (action === "riddle-stick") {
        touchRiddleBoard(actionButton, event);
      } else if (action === "riddle-spot") {
        const objectId = actionButton.dataset.objectId;
        playRiddle(function (level, run) {
          const touched = riddleMoves.touchObject(level, run, objectId);
          if (touched && run.found.indexOf(objectId) !== -1) playEffect("mini-etoile");
          return touched;
        }, '[data-action="riddle-spot"][data-object-id="' + objectId + '"]');
      } else if (action === "riddle-ball") {
        const ball = Number(actionButton.dataset.ball);
        playRiddle(function (level, run) { return riddleMoves.moveBall(level, run, ball); }, '[data-ball="' + ball + '"]');
      } else if (action === "riddle-weigh") {
        playRiddle(function (level, run) { return riddleMoves.weigh(level, run); }, '[data-ball="0"]');
      } else if (action === "riddle-know") {
        playRiddle(function (level, run) { return riddleMoves.startAnswer(run); }, '[data-ball="0"]');
      } else if (action === "riddle-odd") {
        const odd = Number(actionButton.dataset.ball);
        playRiddle(function (level, run) { return riddleMoves.answerBall(level, run, odd); }, '[data-ball="0"]');
      } else if (action === "riddle-tab") {
        riddleTab = actionButton.dataset.tab;
        render();
      } else if (action === "village-house") {
        if (state.area === "village" && currentPlace("house") && !state.challenge && !state.winner) {
          state.villageLocation = "house";
          resetInterface("village");
          render();
          window.scrollTo(0, 0);
        }
      } else if (action === "house-room") {
        showHouseRoom(actionButton.dataset.roomId);
      } else if (action === "house-select") {
        selectFurniture(actionButton.dataset.itemId);
      } else if (action === "house-cell") {
        placeFurniture(Number(actionButton.dataset.cell));
      } else if (action === "house-store") {
        storeFurniture();
      } else if (action === "house-buy") {
        buyFurniture(actionButton.dataset.itemId);
      } else if (action === "parrot-open") {
        openParrot(actionButton.dataset.levelId);
      } else if (action === "parrot-buy") {
        buyParrotRoute(actionButton.dataset.levelId);
      } else if (action === "parrot-close") {
        closeParrot();
        render();
        window.scrollTo(0, 0);
      } else if (action === "parrot-peg") {
        touchParrotPeg(Number(actionButton.dataset.peg));
      } else if (action === "parrot-cut") {
        cutParrotRope(actionButton.dataset.rope.split("-").map(Number));
      } else if (action === "parrot-help") {
        helpParrot();
      } else if (action === "parrot-launch") {
        launchParrot();
      } else if (action === "cards-open") {
        openCards(actionButton.dataset.shopId);
      } else if (action === "cards-close") {
        closeCards();
        render();
        window.scrollTo(0, 0);
      } else if (action === "cards-menu") {
        openCardsMenu();
      } else if (action === "cards-menu-close") {
        cardsMenu = null;
        render();
        window.scrollTo(0, 0);
      } else if (action === "cards-filter") {
        filterCards(actionButton.dataset.filter);
      } else if (action === "cards-view") {
        showDeckView(actionButton.dataset.tab);
      } else if (action === "cards-select") {
        selectDeckCard(actionButton.dataset.cardId);
      } else if (action === "cards-add") {
        changeDeck(cardsCollection.addCard, action, actionButton.dataset.cardId);
      } else if (action === "cards-remove") {
        changeDeck(cardsCollection.removeCard, action, actionButton.dataset.cardId);
      } else if (action === "cards-complete") {
        completeCardsDeck();
      } else if (action === "cards-reset") {
        resetCardsDeck();
      } else if (action === "cards-buy") {
        buyCard(actionButton.dataset.cardId);
      } else if (action === "cards-place") {
        cardsPlace(actionButton.dataset.placeId);
      } else if (action === "cards-card") {
        cardsSelectCard(Number(actionButton.dataset.cardIndex));
      } else if (action === "cards-move") {
        cardsMovePick(Number(actionButton.dataset.unitIndex));
      } else if (action === "cards-harvest") {
        cardsAction("harvest");
      } else if (action === "cards-end") {
        cardsAction("end");
      } else if (action === "minigame-open") {
        openMiniGame(actionButton.dataset);
      } else if (action === "cargo-open") {
        openCargo(actionButton.dataset.levelId);
      } else if (action === "cargo-close") {
        closeCargo();
        render();
        window.scrollTo(0, 0);
      } else if (action === "cargo-toggle") {
        toggleCargo();
      } else if (action === "cargo-move") {
        cargoAction("move", Number(actionButton.dataset.dx));
      } else if (action === "cargo-rotate") {
        cargoAction("rotate");
      } else if (action === "cargo-drop") {
        cargoAction("drop");
      } else if (action === "mosaic-open") {
        openMosaic(actionButton.dataset.levelId);
      } else if (action === "mosaic-close") {
        closeMosaic();
        render();
        window.scrollTo(0, 0);
      } else if (action === "mosaic-add") {
        sendMosaicMouse(Number(actionButton.dataset.mouseId));
      } else if (action === "mosaic-toggle") {
        if (mosaic && mosaic.running) {
          pauseMosaic();
          render();
        } else {
          resumeMosaic();
        }
      } else if (action === "village-home") {
        if (state.area === "village" && !state.challenge && !state.winner) {
          state.villageLocation = "square";
          state.villageShopId = null;
          resetInterface("village");
          render();
          window.scrollTo(0, 0);
        }
      } else if (action === "lesson-tab") {
        selectLessonTab(actionButton.dataset.tab);
      } else if (action === "accept-quest") {
        if (state.area === "village" && !state.challenge && !state.winner) {
          acceptQuest(actionButton.dataset.questId);
        }
      } else if (action === "start-errand") {
        if (state.area === "village" && !state.challenge && !state.winner) startErrand(actionButton.dataset.questId);
      } else if (action === "claim-quest") {
        if (state.area === "village" && !state.winner) claimQuest(actionButton.dataset.questId);
      } else if (action === "continue-adventure") {
        continueAdventure();
      } else if (action === "start-table-test") {
        startTableTest();
      } else if (action === "back-table-picker") {
        returnToTablePicker();
      } else if (action === "close-modal") closeChallenge();
      else if (action === "use-item") useItem(actionButton.dataset.item);
      else if (action === "combat-popup" || action === "close-combat-popup") {
        combatPopup = action === "combat-popup" ? actionButton.dataset.popup : null;
        render();
      }
      else if (action === "toggle-equip") toggleEquipment(actionButton.dataset.item);
      else if (action === "reroll-attack") rerollAttack();
      else if (action === "use-skill") useSkill();
      else if (action === "use-ally") useAlly();
      else if (action === "save") exportSave();
      else if (action === "switch-profile") showProfiles();
      return;
    }
    const roomButton = event.target.closest("[data-room-id]");
    if (roomButton) {
      enterRoom(Number(roomButton.dataset.roomId));
      return;
    }
    const tableButton = event.target.closest("[data-table]");
    if (tableButton) {
      selectQuestTable(Number(tableButton.dataset.table));
      return;
    }
    const shopButton = event.target.closest("[data-shop-id]");
    if (shopButton && state.area === "village" && state.villageLocation === "market" && !state.challenge) {
      if (currentVillage().shopIds.indexOf(shopButton.dataset.shopId) === -1) return;
      state.villageShopId = shopButton.dataset.shopId;
      state.villageLocation = "shop";
      selectedShopItemId = null;
      shopTab = "sale";
      shopTopic = null;
      cardsMenu = null;
      render();
      window.scrollTo(0, 0);
      return;
    }
  }

  function handleSubmit(event) {
    if (event.target.id === "setup-form") {
      event.preventDefault();
      newGame();
      return;
    }
    if (event.target.matches("[data-answer-form]")) {
      event.preventDefault();
      if (event.target.elements.answer.value === "") return;
      if (cards && cards.match.pending) {
        answerCards(Number(event.target.elements.answer.value));
        return;
      }
      if (cargo && cargo.phase === "question") {
        answerCargo(Number(event.target.elements.answer.value));
        return;
      }
      const formData = new FormData(event.target);
      submitAnswer(Number(formData.get("answer")));
    }
  }

  function handleChange(event) {
    if (event.target.id === "save-file") {
      importSave(event.target.files[0]);
      return;
    }
    if (event.target.name === "hero-gender") {
      setup.gender = event.target.value;
    } else if (event.target.id === "character-choice") {
      const character = characters.find(function (entry) { return entry.id === event.target.value; });
      if (!character) return;
      setup.character = character;
    } else {
      return;
    }
    showSetupCharacter(event.target.closest("#setup-form"));
  }

  // Updates the new-kitten form in place, so the typed name is kept.
  function showSetupCharacter(form) {
    const character = setup.character;
    const nameInput = form.querySelector("#player-name");
    nameInput.placeholder = agreeWithPlayer(character.name);
    const jobImage = form.querySelector("[data-job-image]");
    jobImage.src = views.common.jobPortrait(character);
    jobImage.alt = agreeWithPlayer("Costume de " + character.jobName);
    form.querySelector("[data-job-name]").textContent = agreeWithPlayer(character.jobName);
    form.querySelector("[data-job-description]").textContent = agreeWithPlayer(character.jobDescription);
    Array.from(form.querySelector("#character-choice").options).forEach(function (option, index) {
      option.textContent = agreeWithPlayer(characters[index].name + " · " + characters[index].jobName);
    });
  }

  function pokeCharacter(event) {
    const character = event.target.closest(".speech-character, .cat-hero-img");
    if (!character) return;
    character.classList.remove("is-poked");
    void character.offsetWidth;
    character.classList.add("is-poked");
    character.addEventListener("animationend", function () { character.classList.remove("is-poked"); }, { once: true });
  }

  app.addEventListener("click", handleClick);
  app.addEventListener("click", pokeCharacter);
  app.addEventListener("submit", handleSubmit);
  app.addEventListener("change", handleChange);
  document.addEventListener("keydown", handleKeypadKeys);
  document.addEventListener("keydown", handleCargoKeys);
  document.addEventListener("keydown", handleDeliveryKeys);
  document.addEventListener("keydown", handleRiddleKeys);
  document.addEventListener("fullscreenchange", handleDeliveryFullscreenChange);
  window.addEventListener("resize", drawDelivery);
  app.addEventListener("pointerdown", handleDeliveryPointerDown);
  app.addEventListener("pointerup", handleDeliveryPointerUp);
  document.addEventListener("keydown", function (event) {
    if (event.key !== "Escape") return;
    if (settingsOpen) {
      settingsOpen = false;
      render();
    } else if (knockoutNotice) {
      knockoutNotice = false;
      render();
    } else if (questReward) {
      questReward = null;
      render();
    } else if (mobileMenuOpen) {
      mobileMenuOpen = false;
      render();
    }
  });

  function lastProfile() {
    const lastId = window.localStorage.getItem(LAST_PROFILE_KEY);
    return lastId ? loadProfiles().find(function (profile) { return profile.profileId === lastId; }) : null;
  }

  // Le chaton qui court sur l'écran de mise à jour (src/pwa.js).
  window.GameHeroLook = function () { return state && state.player.look; };

  const resumedProfile = lastProfile();
  if (resumedProfile) openProfile(resumedProfile);
  else render();
})();
