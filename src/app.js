(function () {
  "use strict";

  const { characters, rooms, items, shops, tavern, classroom, quests, enemies, badges } = window.GameData;
  const rules = window.GameRules;
  const views = window.GameViews;
  const app = document.getElementById("app");
  const announcer = document.getElementById("announcer");
  const SAVE_KEY = "chatons-multiplicateurs-save-v1";
  const setup = { count: 1, characters: characters.slice(0, 4), view: "setup" };
  let state = null;
  let timerInterval = null;
  let mobileView = "village";
  let mobileMenuOpen = false;
  let settingsOpen = false;
  let questDetailId = null;
  let questReward = null;
  let selectedItemId = null;
  let selectedShopItemId = null;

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
      if (quest) {
        logMessage("Quête terminée : « " + quest.name + " ». Reviens au village réclamer ta récompense !");
        announce("Bravo ! La quête « " + quest.name + " » est terminée. Reviens au village pour ta récompense.");
      }
    });
  }

  function acceptQuest(questId) {
    const player = currentPlayer();
    const quest = quests.find(function (entry) { return entry.id === questId; });
    if (!quest || player.completedQuests.indexOf(questId) !== -1 ||
        player.activeQuests.some(function (activeQuest) { return activeQuest.id === questId; })) return;
    const yarnRoom = rooms.find(function (room) { return room.kind === "yarn"; });
    const objectiveAlreadyDone =
      (quest.trigger === "find-yarn" && yarnRoom && player.visitedRooms.indexOf(yarnRoom.id) !== -1) ||
      (quest.trigger === "pass-table-test" && player.unlockedTables.length > 0) ||
      (quest.trigger === "defeat-boss" && state.bossDefeated);
    player.activeQuests.push({
      id: questId,
      progress: objectiveAlreadyDone ? quest.target : 0,
      readyToClaim: Boolean(objectiveAlreadyDone)
    });
    logMessage(player.name + " accepte la quête « " + quest.name + " ».");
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
    player.completedQuests.push(questId);
    questReward = { name: quest.name, icon: quest.icon, reward: quest.reward };
    logMessage(player.name + " réclame la récompense de « " + quest.name + " » : +" + quest.reward + " pièces.");
    announce("Récompense récupérée : " + quest.reward + " pièces !");
    render();
  }

  function expireTimedChallenge() {
    if (!state || !state.challenge) return;
    if (state.challenge.kind === "combat") {
      logMessage("Temps écoulé : les dégâts de l'attaque sont divisés par deux.");
      resolveAttack(false);
    } else if (state.challenge.kind === "shop") {
      logMessage("Temps écoulé pendant le marchandage.");
      completePurchase(false);
    }
    render();
  }

  function announce(message) {
    announcer.textContent = "";
    window.setTimeout(function () { announcer.textContent = message; }, 20);
  }

  function persist() {
    if (!state) return;
    try {
      window.localStorage.setItem(SAVE_KEY, JSON.stringify(state));
    } catch (error) {
      console.error("Impossible de sauvegarder la partie.", error);
      announce("La sauvegarde locale a échoué.");
    }
  }

  function loadSavedGame() {
    try {
      const saved = window.localStorage.getItem(SAVE_KEY);
      if (!saved) return null;
      const parsed = JSON.parse(saved);
      const normalized = rules.normalizeSavedGame(parsed, characters);
      if (!normalized) return null;
      if (normalized.area === "village") {
        if (normalized.challenge && normalized.challenge.kind === "shop-select") {
          normalized.villageLocation = "market";
          normalized.challenge = null;
        } else if (normalized.challenge && normalized.challenge.kind === "quest-board") {
          normalized.villageLocation = "tavern";
          normalized.challenge = null;
        } else if (normalized.challenge && normalized.challenge.kind === "shop" && !normalized.challenge.itemId) {
          normalized.villageLocation = "shop";
          normalized.villageShopId = normalized.challenge.shopId || "fishmonger";
          normalized.challenge = null;
        }
        if (["square", "market", "shop", "tavern", "classroom"].indexOf(normalized.villageLocation) === -1) {
          normalized.villageLocation = "square";
        }
        if (normalized.villageLocation === "shop" &&
            !shops.some(function (shop) { return shop.id === normalized.villageShopId; })) {
          normalized.villageLocation = "market";
        }
      }
      return normalized;
    } catch (error) {
      console.warn("La sauvegarde existante est illisible.", error);
      return null;
    }
  }

  function newGame() {
    const form = document.getElementById("setup-form");
    const names = Array.from(form.querySelectorAll("[data-player-name]"));
    const selected = setup.characters.slice(0, setup.count);
    state = {
      version: 1,
      area: "village",
      villageLocation: "square",
      villageShopId: null,
      players: selected.map(function (character, index) {
        const label = names[index].value.trim().slice(0, 18);
        return rules.createPlayer(character, label || character.name);
      }),
      currentPlayer: 0,
      movementRemaining: 0,
      hasRolled: false,
      lastRoll: null,
      bossDefeated: false,
      winner: null,
      combat: null,
      challenge: null,
      log: ["L'aventure commence au village des Chatons."],
      turnNumber: 1,
      timedMode: document.getElementById("timed-mode").checked
    };
    resetInterface("village");
    setup.view = "game";
    persist();
    render();
    window.scrollTo(0, 0);
    announce("La partie commence au village avec " + state.players[0].name + ".");
  }

  function resetInterface(view) {
    mobileView = view;
    mobileMenuOpen = false;
    questDetailId = null;
    questReward = null;
    selectedItemId = null;
    selectedShopItemId = null;
  }

  function initialView() {
    return state.area === "dungeon" ? "room" : "village";
  }

  function currentPlayer() {
    return state.players[state.currentPlayer];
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
    }
  }

  function roomById(id) {
    return rooms.find(function (room) { return room.id === id; });
  }

  function inventoryCount(player, itemId) {
    return player.inventory[itemId] || 0;
  }

  function equippedCount(player, itemId) {
    return inventoryCount(player, itemId);
  }

  function hasBadge(player, table) {
    return player.badges.indexOf(badges[table] && badges[table].name) !== -1;
  }

  function playerCritBonus(player) {
    return (equippedCount(player, "collar") > 0 ? 1 : 0) +
      player.badges.reduce(function (total, badgeName) {
        const badge = Object.keys(badges).map(Number).map(function (table) { return badges[table]; })
          .find(function (entry) { return entry.name === badgeName; });
        return total + (badge ? badge.crit || 0 : 0);
      }, 0);
  }

  function playerDiscount(player) {
    return player.badges.some(function (name) { return name === badges[10].name; }) ? 0.1 : 0;
  }

  function createViewContext() {
    return {
      setup: setup,
      state: state,
      characters: characters,
      rooms: rooms,
      items: items,
      shops: shops,
      tavern: tavern,
      classroom: classroom,
      quests: quests,
      enemies: enemies,
      badges: badges,
      rules: rules,
      common: views.common,
      combatAnimation: state && state.combatAnimation,
      combatResult: state && state.combatResult,
      roomAnimation: state && state.roomAnimation,
      mobileView: mobileView,
      mobileMenuOpen: mobileMenuOpen,
      settingsOpen: settingsOpen,
      questDetailId: questDetailId,
      questReward: questReward,
      selectedItemId: selectedItemId,
      selectedShopItemId: selectedShopItemId,
      hasSavedGame: setup.view === "setup" && Boolean(loadSavedGame()),
      currentPlayer: currentPlayer,
      roomById: roomById,
      inventoryCount: inventoryCount,
      equippedCount: equippedCount,
      hasBadge: hasBadge,
      playerDiscount: playerDiscount,
      musicEnabled: Boolean(window.GameSound && window.GameSound.isMusicEnabled()),
      effectsEnabled: Boolean(window.GameSound && window.GameSound.areEffectsEnabled())
    };
  }

  function playEffect(name, delay) {
    if (window.GameSound) window.GameSound.effect(name, delay);
  }

  function currentMusicTrack() {
    if (!state || setup.view === "setup") return "village";
    const challengeKind = state.challenge && state.challenge.kind;
    if (challengeKind === "combat") return "combat";
    if (challengeKind === "shop" || challengeKind === "shop-select") return "boutique";
    if (state.area === "dungeon") return "donjon";
    if (mobileView === "village" && (state.villageLocation === "market" || state.villageLocation === "shop")) return "boutique";
    return "village";
  }

  function render() {
    app.innerHTML = views.game(createViewContext());
    if (window.GameSound) window.GameSound.play(currentMusicTrack());
    if (state && state.combatAnimation) {
      state.combatAnimation = null;
      state.combatResult = null;
    }
    if (state && state.roomAnimation) state.roomAnimation = null;
    persist();
    syncTimer();
    const focusTarget = app.querySelector('[autofocus]');
    if (focusTarget) window.setTimeout(function () { focusTarget.focus(); }, 0);
  }

  function rollMovement() {
    if (!state || state.hasRolled || state.challenge || state.winner) return;
    const player = currentPlayer();
    if (player.turnsLost > 0) {
      player.turnsLost -= 1;
      state.hasRolled = true;
      state.movementRemaining = 0;
      state.lastRoll = "—";
      logMessage(player.name + " perd son tour après sa défaite.");
      render();
      return;
    }
    const roll = rules.rollDie(6);
    state.lastRoll = roll;
    state.movementRemaining = roll;
    state.hasRolled = true;
    logMessage(player.name + " lance le dé : " + roll + ".");
    render();
    announce("Tu as obtenu " + roll + ". Choisis une salle accessible.");
  }

  function enterRoom(roomId) {
    const player = currentPlayer();
    const room = roomById(roomId);
    const possible = rules.accessibleRooms(player, state, rooms);
    if (!room || possible.indexOf(roomId) === -1 || state.movementRemaining < 1 || state.challenge) return;
    state.roomAnimation = "enter";
    player.previousRoomId = player.roomId;
    player.roomId = room.id;
    state.movementRemaining -= 1;
    mobileView = "room";
    logMessage(player.name + " entre dans « " + room.name + " ».");
    const firstVisit = player.visitedRooms.indexOf(room.id) === -1;
    if (firstVisit) player.visitedRooms.push(room.id);

    if (room.kind === "victory") {
      state.winner = player.id;
      logMessage(player.name + " atteint la Salle de la Victoire !");
    } else if (room.kind === "quiz" && firstVisit) {
      state.challenge = { kind: "quiz", roomId: room.id, question: rules.createQuestion(rollTable()) };
    } else if (room.kind === "mouse" && player.defeatedRooms.indexOf(room.id) === -1) {
      startCombat("mouse", room.id);
    } else if (room.kind === "magpie" && player.defeatedRooms.indexOf(room.id) === -1) {
      startCombat("magpie", room.id);
    } else if (room.kind === "yarn" && firstVisit) {
      player.gold += 10;
      player.hp = Math.min(player.maxHp, player.hp + 10);
      logMessage(player.name + " trouve une pelote chanceuse : +10 pièces et +10 PV.");
      progressQuests(player, "find-yarn");
    } else if (room.kind === "shop") {
      state.challenge = { kind: "shop", itemId: null, shopId: "fishmonger" };
    } else if (room.kind === "quest" && player.unlockedTables.length < 10) {
      state.challenge = { kind: "quest-pick" };
    } else if (room.kind === "boss" && !state.bossDefeated) {
      startCombat("boss", room.id);
    } else if (room.kind === "start") {
      logMessage("Les portes de l'Arbre à Chat sont ouvertes : trouve le Roi des Souris.");
    }
    render();
    announce("Tu entres dans " + room.name + ".");
  }

  function rollTable() {
    return rules.rollDie(10);
  }

  function startCombat(enemyKey, roomId) {
    const enemy = Object.assign({}, enemies[enemyKey], { maxHp: enemies[enemyKey].hp });
    state.combat = {
      roomId: roomId,
      originRoomId: currentPlayer().previousRoomId,
      enemy: enemy,
      round: 1,
      rerollUsed: false,
      attack: null,
      critical: null,
      duration: 30000,
      deadline: state.timedMode ? Date.now() + 30000 : null
    };
    state.challenge = { kind: "combat" };
    state.combatAnimation = "start";
    playEffect("combat-debut");
    prepareAttack();
    logMessage(enemy.name + " attaque " + currentPlayer().name + " !");
  }

  function prepareAttack() {
    const player = currentPlayer();
    const bonusDice = equippedCount(player, "claw");
    const attack = rules.rollAttack(undefined, bonusDice);
    const rawCrit = Math.min(6, attack.critical + playerCritBonus(player));
    state.combat.attack = attack;
    state.combat.critical = rawCrit;
    if (state.timedMode) state.combat.deadline = Date.now() + state.combat.duration;
  }

  function finishTurn() {
    if (!state || state.winner) return;
    state.currentPlayer = (state.currentPlayer + 1) % state.players.length;
    state.turnNumber += 1;
    state.movementRemaining = 0;
    state.hasRolled = false;
    state.lastRoll = null;
    logMessage("C'est au tour de " + currentPlayer().name + ".");
    render();
    announce("Au tour de " + currentPlayer().name + ".");
  }

  function continueAdventure() {
    if (!state || !state.winner) return;
    state.winner = null;
    state.area = "village";
    state.villageLocation = "square";
    state.villageShopId = null;
    resetInterface("village");
    logMessage("Le donjon est terminé. L'équipe retourne au village pour la suite de l'aventure.");
    persist();
    render();
    window.scrollTo(0, 0);
    announce("Bravo ! La progression est conservée. Tu peux choisir une nouvelle quête.");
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
      state.challenge = null;
      if (correct) {
        player.gold += 10;
        gainXp(player, 10);
        logMessage("Bonne réponse ! " + player.name + " gagne 10 pièces.");
      } else {
        player.visitedRooms = player.visitedRooms.filter(function (id) { return id !== challenge.roomId; });
        player.roomId = player.previousRoomId;
        state.movementRemaining = 0;
        logMessage("Mauvaise réponse : " + player.name + " retourne à la salle précédente.");
      }
    } else if (challenge.kind === "combat") {
      resolveAttack(value === state.combat.attack.total * state.combat.critical);
    } else if (challenge.kind === "shop") {
      completePurchase(value === challenge.question.answer);
    } else if (challenge.kind === "quest-test") {
      if (value === challenge.questions[challenge.index].answer) challenge.correctCount += 1;
      challenge.index += 1;
      if (challenge.index < challenge.questions.length) {
        logMessage("Épreuve de la table de " + challenge.table + " : question " + challenge.index + " sur 5.");
      } else {
        finishQuestTest(challenge);
      }
    }
    render();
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
    if (player.unlockedTables.indexOf(challenge.table) !== -1) {
      logMessage("Révision réussie : table de " + challenge.table + ", " + challenge.correctCount + "/5. Bravo !");
      announce("Bravo ! Tu as réussi cette révision.");
      return;
    }
    player.unlockedTables.push(challenge.table);
    gainXp(player, 20);
    const reward = challenge.table <= 3 ? 20 : challenge.table <= 6 ? 50 : challenge.table <= 8 ? 80 : 100;
    player.gold += reward;
    const badge = badges[challenge.table] || { name: "Table de " + challenge.table + " maîtrisée" };
    if (player.badges.indexOf(badge.name) === -1) {
      player.badges.push(badge.name);
      if (badge.maxHp) {
        player.maxHp += badge.maxHp;
        player.hp = Math.min(player.maxHp, player.hp + badge.maxHp);
      }
    }
    logMessage("Épreuve réussie : table de " + challenge.table + ", " + challenge.correctCount + "/5, +" + reward + " pièces" + (badge ? " et badge « " + badge.name + " »" : "") + ".");
    announce("Épreuve réussie ! Tu gagnes " + reward + " pièces.");
    progressQuests(player, "pass-table-test");
  }

  function selectQuestTable(table) {
    if (!state.challenge || !Number.isInteger(table) || table < 1 || table > 10) return;
    if (state.challenge.kind === "classroom-picker" &&
        state.area === "village" && state.villageLocation === "classroom") {
      state.challenge = { kind: "quest-lesson", table: table };
      render();
    } else if (state.challenge.kind === "quest-pick" && state.area === "dungeon" &&
        currentPlayer().unlockedTables.indexOf(table) === -1) {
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

  function returnToTablePicker() {
    if (!state.challenge || state.challenge.kind !== "quest-lesson" ||
        state.area !== "village" || state.villageLocation !== "classroom") return;
    state.challenge = { kind: "classroom-picker" };
    render();
  }

  function chooseShopItem(itemId) {
    const player = currentPlayer();
    const item = items.find(function (entry) { return entry.id === itemId; });
    const shopId = state.challenge && state.challenge.kind === "shop"
      ? state.challenge.shopId
      : state.area === "village" && state.villageLocation === "shop"
        ? state.villageShopId
        : null;
    const shop = shops.find(function (entry) { return entry.id === shopId; });
    if (!item || !shop || shop.itemIds.indexOf(item.id) === -1) return;
    const price = Math.floor(item.price * (1 - playerDiscount(player)));
    if (player.gold < price) {
      playEffect("achat-refuse");
      return;
    }
    playEffect("marchandage");
    state.challenge = {
      kind: "shop",
      shopId: shop.id,
      itemId: item.id,
      price: price,
      question: rules.createQuestion(rollTable()),
      duration: 15000,
      deadline: state.timedMode ? Date.now() + 15000 : null
    };
    render();
  }

  function completePurchase(answerCorrect) {
    const challenge = state.challenge;
    const player = currentPlayer();
    const item = items.find(function (entry) { return entry.id === challenge.itemId; });
    if (!item) return;
    let total = challenge.price;
    if (!answerCorrect) total += challenge.price * rules.rollDie(6);
    state.challenge = null;
    if (player.gold < total) {
      playEffect("achat-refuse");
      logMessage((answerCorrect ? "Bonne réponse, mais" : "Mauvaise réponse et") + " les " + total + " pièces nécessaires sont hors de portée. Aucun objet acheté.");
      announce("Tu n'as pas assez de pièces pour cet achat.");
      return;
    }
    player.gold -= total;
    player.inventory[item.id] = inventoryCount(player, item.id) + 1;
    playEffect(answerCorrect ? "achat" : "achat-supplement");
    logMessage((answerCorrect ? "Bon marchandage" : "Supplément du marchand") + " : " + item.name + " acheté pour " + total + " pièces.");
    announce(item.name + " acheté pour " + total + " pièces.");
  }

  function resolveAttack(answerCorrect) {
    const player = currentPlayer();
    const fight = state.combat;
    const enemy = fight.enemy;
    const damage = fight.attack.total * fight.critical;
    const appliedDamage = answerCorrect ? damage : Math.ceil(damage / 2);
    enemy.hp = Math.max(0, enemy.hp - appliedDamage);
    playEffect(answerCorrect ? "coup" : "coup-faible");
    logMessage((answerCorrect ? "Calcul exact" : "Calcul incorrect, dégâts divisés par deux") + " : " + appliedDamage + " PV infligés à " + enemy.name + ".");
    if (enemy.hp === 0) {
      playEffect(enemy.boss ? "victoire-boss" : "victoire", 0.25);
      state.combatAnimation = "victory";
      state.combatResult = { enemyName: enemy.name, enemyIcon: enemy.icon };
      player.gold += enemy.reward;
      gainXp(player, enemy.boss ? 50 : 10);
      const rewardItem = items.find(function (item) { return item.id === enemy.rewardItem; });
      if (rewardItem) player.inventory[rewardItem.id] = inventoryCount(player, rewardItem.id) + 1;
      if (enemy.boss) {
        player.inventory.crown = 1;
        state.bossDefeated = true;
        progressQuests(player, "defeat-boss");
      }
      player.defeatedRooms.push(fight.roomId);
      const rewardDescription = enemy.boss ? "la couronne légendaire" : rewardItem ? rewardItem.name : "";
      logMessage(enemy.name + " est vaincu ! " + player.name + " gagne " + enemy.reward + " pièces" + (rewardDescription ? " et " + rewardDescription : "") + ".");
      state.combat = null;
      state.challenge = null;
      announce(enemy.name + " est vaincu !");
      return;
    }
    const enemyCounters = !enemy.boss || !answerCorrect;
    state.combatAnimation = enemyCounters ? "counter" : "impact";
    state.combatResult = { damage: appliedDamage };
    if (enemyCounters) {
      let received = rules.rollEnemyAttack(enemy);
      received = Math.max(0, received - equippedCount(player, "shield") * 5);
      player.hp = Math.max(0, player.hp - received);
      playEffect("riposte", 0.35);
      logMessage(enemy.name + " riposte : " + received + " PV perdus.");
    }
    if (player.hp === 0) {
      playEffect("defaite", 0.75);
      player.hp = player.maxHp;
      player.roomId = fight.originRoomId;
      player.turnsLost = 1;
      player.defeatedRooms = player.defeatedRooms.filter(function (id) { return id !== fight.roomId; });
      state.combat = null;
      state.challenge = null;
      state.movementRemaining = 0;
      logMessage(player.name + " est vaincu, revient à la salle précédente et perd son prochain tour.");
      finishTurn();
      return;
    }
    fight.round += 1;
    prepareAttack();
  }

  function useItem(itemId) {
    const player = currentPlayer();
    const item = items.find(function (entry) { return entry.id === itemId; });
    if (!item || item.effect !== "heal" || inventoryCount(player, itemId) < 1 || player.hp >= player.maxHp) return;
    player.inventory[itemId] -= 1;
    const healed = Math.min(item.amount, player.maxHp - player.hp);
    player.hp += healed;
    playEffect("soin");
    logMessage(player.name + " utilise " + item.name + " et récupère " + healed + " PV.");
    if (state.combat) {
      state.combatAnimation = "healing";
      state.combatResult = { healed: healed };
    }
    render();
  }

  function rerollAttack() {
    if (!state.combat || currentPlayer().rerollUsed || !hasBadge(currentPlayer(), 4)) return;
    const attack = state.combat.attack;
    attack.dice[0] = rules.rollDie(6);
    attack.total = attack.dice.reduce(function (sum, die) { return sum + die; }, 0);
    currentPlayer().rerollUsed = true;
    playEffect("relance");
    logMessage(currentPlayer().name + " utilise le badge Esprit Vif pour relancer un dé.");
    render();
  }

  function exportSave() {
    if (!state) return;
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "chatons-multiplicateurs-save.json";
    link.click();
    URL.revokeObjectURL(url);
    announce("Sauvegarde téléchargée.");
  }

  function handleClick(event) {
    const actionButton = event.target.closest("[data-action]");
    if (actionButton) {
      const action = actionButton.dataset.action;
      if (action === "resume") {
        const saved = loadSavedGame();
        if (saved) {
          state = saved;
          resetInterface(initialView());
          setup.view = "game";
          render();
          window.scrollTo(0, 0);
        }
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
        questDetailId = null;
        if (state && state.area === "village" && mobileView === "village") {
          state.villageLocation = "square";
          state.villageShopId = null;
        }
        mobileMenuOpen = false;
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
      } else if (action === "select-item") {
        selectedItemId = actionButton.dataset.item;
        render();
      } else if (action === "select-shop-item") {
        selectedShopItemId = actionButton.dataset.itemId;
        render();
      } else if (action === "enter-dungeon") {
        if (!state.challenge && !state.winner) {
          state.area = "dungeon";
          state.villageLocation = "square";
          resetInterface("room");
          logMessage(currentPlayer().name + " part explorer le donjon.");
          render();
          window.scrollTo(0, 0);
          announce("Le donjon t'attend. Tu reprends ton aventure là où tu l'avais laissée.");
        }
      } else if (action === "return-village") {
        if (state.area === "dungeon" && !state.challenge && !state.winner) {
          state.area = "village";
          state.villageLocation = "square";
          resetInterface("village");
          logMessage(currentPlayer().name + " retourne au village. Sa progression est conservée.");
          render();
          window.scrollTo(0, 0);
          announce("De retour au village. Ta progression est conservée.");
        }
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
      } else if (action === "village-classroom") {
        if (state.area === "village" && !state.challenge && !state.winner) {
          state.villageLocation = "classroom";
          resetInterface("village");
          render();
          window.scrollTo(0, 0);
        }
      } else if (action === "village-home") {
        if (state.area === "village" && !state.challenge && !state.winner) {
          state.villageLocation = "square";
          state.villageShopId = null;
          resetInterface("village");
          render();
          window.scrollTo(0, 0);
        }
      } else if (action === "classroom-open") {
        if (state.area === "village" && state.villageLocation === "classroom" && !state.challenge && !state.winner) {
          state.challenge = { kind: "classroom-picker" };
          render();
        }
      } else if (action === "shop-back") {
        if (state.challenge && state.challenge.kind === "shop" && !state.challenge.itemId && state.area === "dungeon") {
          state.challenge = { kind: "shop", itemId: null, shopId: "fishmonger" };
          render();
        }
      } else if (action === "accept-quest") {
        if (state.area === "village" && !state.challenge && !state.winner) {
          acceptQuest(actionButton.dataset.questId);
        }
      } else if (action === "claim-quest") {
        if (state.area === "village" && !state.winner) claimQuest(actionButton.dataset.questId);
      } else if (action === "continue-adventure") {
        continueAdventure();
      } else if (action === "start-table-test") {
        startTableTest();
      } else if (action === "back-table-picker") {
        returnToTablePicker();
      } else if (action === "roll") rollMovement();
      else if (action === "end-turn") finishTurn();
      else if (action === "close-modal") closeChallenge();
      else if (action === "use-item") useItem(actionButton.dataset.item);
      else if (action === "reroll-attack") rerollAttack();
      else if (action === "save") exportSave();
      else if (action === "new-game") {
        if (window.confirm("Commencer une nouvelle partie ? La sauvegarde actuelle sera remplacée.")) {
          window.localStorage.removeItem(SAVE_KEY);
          state = null;
          resetInterface("village");
          settingsOpen = false;
          setup.view = "setup";
          render();
          window.scrollTo(0, 0);
        }
      }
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
      if (!shops.some(function (shop) { return shop.id === shopButton.dataset.shopId; })) return;
      state.villageShopId = shopButton.dataset.shopId;
      state.villageLocation = "shop";
      selectedShopItemId = null;
      render();
      window.scrollTo(0, 0);
      return;
    }
    const itemButton = event.target.closest("[data-shop-item]");
    if (itemButton && (state.challenge && state.challenge.kind === "shop" ||
        state.area === "village" && state.villageLocation === "shop" && !state.challenge)) {
      chooseShopItem(itemButton.dataset.shopItem);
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
      const formData = new FormData(event.target);
      submitAnswer(Number(formData.get("answer")));
    }
  }

  function handleChange(event) {
    if (event.target.id === "player-count") {
      setup.count = Number(event.target.value);
      render();
      return;
    }
    if (event.target.matches("[data-character-slot]")) {
      const slot = Number(event.target.dataset.characterSlot);
      const character = characters.find(function (entry) { return entry.id === event.target.value; });
      if (!character) return;
      setup.characters[slot] = character;
      const preview = app.querySelector("#player-name-" + slot);
      if (preview && !preview.value) preview.placeholder = character.name;
      const jobImage = event.target.closest(".player-config").querySelector("[data-job-image]");
      if (jobImage) {
        jobImage.src = character.jobImage;
        jobImage.alt = "Costume de " + character.jobName;
      }
      const jobName = event.target.closest(".player-config").querySelector("[data-job-name]");
      if (jobName) jobName.textContent = character.jobName;
      const jobDescription = event.target.closest(".player-config").querySelector("[data-job-description]");
      if (jobDescription) jobDescription.textContent = character.jobDescription;
    }
  }

  function pokeCharacter(event) {
    const character = event.target.closest(".speech-character, .team-hero-cat");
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
  document.addEventListener("keydown", function (event) {
    if (event.key !== "Escape") return;
    if (settingsOpen) {
      settingsOpen = false;
      render();
    } else if (questReward) {
      questReward = null;
      render();
    } else if (mobileMenuOpen) {
      mobileMenuOpen = false;
      render();
    }
  });
  state = loadSavedGame();
  if (state) {
    setup.view = "game";
    mobileView = initialView();
  }
  render();
})();
