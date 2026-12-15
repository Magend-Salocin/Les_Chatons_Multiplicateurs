(function (root) {
  "use strict";

  const directions = {
    north: { x: 0, y: -1, opposite: "south" },
    east: { x: 1, y: 0, opposite: "west" },
    south: { x: 0, y: 1, opposite: "north" },
    west: { x: -1, y: 0, opposite: "east" }
  };

  const SAVE_VERSION = 2;

  function rollDie(sides, random) {
    const source = random || Math.random;
    return Math.floor(source() * sides) + 1;
  }

  function createQuestion(table, random) {
    const factor = rollDie(10, random);
    return { left: table, right: factor, answer: table * factor };
  }

  function createTableTest(table, random) {
    return Array.from({ length: 5 }, function () {
      const factor = rollDie(10, random);
      return { left: table, right: factor, answer: table * factor };
    });
  }

  function connectedRooms(roomId, rooms) {
    const room = rooms.find(function (item) { return item.id === roomId; });
    if (!room) return [];
    return room.doors.reduce(function (result, direction) {
      const offset = directions[direction];
      if (!offset) return result;
      const neighbor = rooms.find(function (candidate) {
        return candidate.x === room.x + offset.x &&
          candidate.y === room.y + offset.y &&
          candidate.doors.indexOf(offset.opposite) !== -1;
      });
      if (neighbor) result.push(neighbor.id);
      return result;
    }, []);
  }

  function rollAttack(random, bonusDice) {
    const dice = Array.from({ length: 3 + (bonusDice || 0) }, function () { return rollDie(6, random); });
    const critical = rollDie(6, random);
    return { dice: dice, critical: critical, total: dice.reduce(function (sum, die) { return sum + die; }, 0) };
  }

  function rollEnemyAttack(enemy, random) {
    let total = enemy.attackBonus || 0;
    for (let index = 0; index < enemy.attackDice; index += 1) total += rollDie(6, random);
    return total;
  }

  function createPlayer(character, label) {
    return {
      id: character.id,
      name: label || character.name,
      image: character.image,
      jobName: character.jobName,
      jobImage: character.jobImage,
      jobDescription: character.jobDescription,
      hp: 100,
      maxHp: 100,
      gold: 50,
      roomId: 0,
      previousRoomId: 0,
      inventory: {},
      badges: [],
      activeQuests: [],
      completedQuests: [],
      visitedRooms: [],
      defeatedRooms: [],
      unlockedTables: [],
      xp: 0,
      level: 1,
      rerollUsed: false
    };
  }

  function createProfile(profileId, character, label, timedMode) {
    return {
      version: SAVE_VERSION,
      profileId: profileId,
      area: "village",
      villageLocation: "square",
      villageShopId: null,
      player: createPlayer(character, label),
      dungeonInProgress: false,
      lastDungeonCompletedOn: null,
      bossDefeated: false,
      winner: false,
      combat: null,
      challenge: null,
      log: ["L'aventure commence au village des Chatons."],
      timedMode: Boolean(timedMode)
    };
  }

  // A run always restarts from the entrance with every room and enemy reset.
  function startDungeonRun(state) {
    const player = state.player;
    player.roomId = 0;
    player.previousRoomId = 0;
    player.visitedRooms = [];
    player.defeatedRooms = [];
    player.rerollUsed = false;
    state.bossDefeated = false;
    state.winner = false;
    state.combat = null;
    state.challenge = null;
    state.dungeonInProgress = true;
  }

  function localDateKey(date) {
    const pad = function (value) { return String(value).padStart(2, "0"); };
    return date.getFullYear() + "-" + pad(date.getMonth() + 1) + "-" + pad(date.getDate());
  }

  // One completed dungeon per calendar day; a run in progress can always be resumed.
  function canEnterDungeon(state, today) {
    return state.dungeonInProgress || state.lastDungeonCompletedOn !== today;
  }

  function canEnter(room, state) {
    return room.kind !== "victory" || state.bossDefeated;
  }

  function accessibleRooms(player, state, rooms) {
    return connectedRooms(player.roomId, rooms).filter(function (id) {
      const room = rooms.find(function (item) { return item.id === id; });
      return room && canEnter(room, state);
    });
  }

  function advanceQuestProgress(activeQuests, trigger, quests) {
    const becameReady = [];
    const updated = activeQuests.map(function (activeQuest) {
      if (activeQuest.readyToClaim) return activeQuest;
      const definition = quests.find(function (quest) { return quest.id === activeQuest.id; });
      if (!definition || definition.trigger !== trigger) return activeQuest;
      const progress = Math.min(definition.target, activeQuest.progress + 1);
      const readyToClaim = progress >= definition.target;
      if (readyToClaim) becameReady.push(definition.id);
      return Object.assign({}, activeQuest, { progress: progress, readyToClaim: readyToClaim });
    });
    return { activeQuests: updated, becameReady: becameReady };
  }

  function countClaimableQuests(activeQuests) {
    return activeQuests.filter(function (activeQuest) { return activeQuest.readyToClaim; }).length;
  }

  function isValidPlayer(player) {
    return Boolean(player) && typeof player.id === "string" && Number.isFinite(player.hp) && Number.isInteger(player.roomId);
  }

  function normalizePlayer(player, characters) {
    const normalized = Object.assign({}, player);
    delete normalized.turnsLost;
    ["activeQuests", "completedQuests", "visitedRooms", "defeatedRooms", "unlockedTables", "badges"].forEach(function (key) {
      if (!Array.isArray(normalized[key])) normalized[key] = [];
    });
    if (!normalized.inventory || typeof normalized.inventory !== "object") normalized.inventory = {};
    const character = characters.find(function (entry) { return entry.id === normalized.id; });
    if (character) {
      normalized.image = character.image;
      normalized.jobName = character.jobName;
      normalized.jobImage = character.jobImage;
      normalized.jobDescription = character.jobDescription;
    }
    return normalized;
  }

  function normalizeSavedGame(saved, characters) {
    if (!saved || saved.version !== SAVE_VERSION || typeof saved.profileId !== "string" || !isValidPlayer(saved.player)) return null;
    if (saved.area !== "village" && saved.area !== "dungeon") return null;
    const normalized = Object.assign({}, saved, { player: normalizePlayer(saved.player, characters) });
    normalized.winner = Boolean(normalized.winner);
    normalized.dungeonInProgress = Boolean(normalized.dungeonInProgress);
    if (!Array.isArray(normalized.log)) normalized.log = [];
    if (normalized.challenge && normalized.challenge.kind === "shop" && !normalized.challenge.shopId) {
      normalized.challenge = Object.assign({}, normalized.challenge, { shopId: "fishmonger" });
    }
    return normalized;
  }

  // Turns a former multiplayer save into one profile per kitten, back at the village.
  function profilesFromLegacySave(saved, characters) {
    if (!saved || saved.version !== 1 || !Array.isArray(saved.players)) return [];
    return saved.players.filter(isValidPlayer).map(function (player, index) {
      return normalizeSavedGame({
        version: SAVE_VERSION,
        profileId: "legacy-" + index,
        area: "village",
        villageLocation: "square",
        villageShopId: null,
        player: Object.assign({}, player, { roomId: 0, previousRoomId: 0 }),
        dungeonInProgress: false,
        lastDungeonCompletedOn: null,
        bossDefeated: false,
        winner: false,
        combat: null,
        challenge: null,
        log: ["Ta sauvegarde a été convertie en profil de chaton."],
        timedMode: Boolean(saved.timedMode)
      }, characters);
    });
  }

  const api = {
    rollDie: rollDie,
    createQuestion: createQuestion,
    createTableTest: createTableTest,
    connectedRooms: connectedRooms,
    rollAttack: rollAttack,
    rollEnemyAttack: rollEnemyAttack,
    createPlayer: createPlayer,
    createProfile: createProfile,
    startDungeonRun: startDungeonRun,
    localDateKey: localDateKey,
    canEnterDungeon: canEnterDungeon,
    accessibleRooms: accessibleRooms,
    advanceQuestProgress: advanceQuestProgress,
    countClaimableQuests: countClaimableQuests,
    normalizeSavedGame: normalizeSavedGame,
    profilesFromLegacySave: profilesFromLegacySave
  };

  root.GameRules = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
