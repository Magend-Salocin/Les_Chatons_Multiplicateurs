(function (root) {
  "use strict";

  const directions = {
    north: { x: 0, y: -1, opposite: "south" },
    east: { x: 1, y: 0, opposite: "west" },
    south: { x: 0, y: 1, opposite: "north" },
    west: { x: -1, y: 0, opposite: "east" }
  };

  const SAVE_VERSION = 2;

  const EQUIPMENT_SLOTS = ["weapon", "armor", "charm"];

  function emptyEquipment() {
    return { weapon: null, armor: null, charm: null };
  }

  function rollDie(sides, random) {
    const source = random || Math.random;
    return Math.floor(source() * sides) + 1;
  }

  // 3 × 7 and 7 × 3 are the same multiplication for the child.
  function questionKey(left, right) {
    return Math.min(left, right) + "x" + Math.max(left, right);
  }

  const MAX_FRESH_TRIES = 30;

  // Draws a question of the table that is not in `asked` (keys from questionKey), when one is left.
  function createQuestion(table, random, asked) {
    const avoid = asked || [];
    let factor = rollDie(10, random);
    for (let tries = 0; tries < MAX_FRESH_TRIES && avoid.indexOf(questionKey(table, factor)) !== -1; tries += 1) {
      factor = rollDie(10, random);
    }
    return { left: table, right: factor, answer: table * factor };
  }

  // Five different factors: a table test never asks the same multiplication twice.
  function createTableTest(table, random) {
    const source = random || Math.random;
    const factors = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    for (let index = factors.length - 1; index > 0; index -= 1) {
      const other = Math.floor(source() * (index + 1));
      const swap = factors[index];
      factors[index] = factors[other];
      factors[other] = swap;
    }
    return factors.slice(0, 5).map(function (factor) {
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

  // Rolls an attack whose multiplication (dice total × critical, after the critical bonus) is not in `asked`,
  // when the dice allow it. Returns the attack and the critical die to use.
  function rollFreshAttack(random, bonusDice, critBonus, asked) {
    const avoid = asked || [];
    let attack;
    let critical;
    for (let tries = 0; tries < MAX_FRESH_TRIES; tries += 1) {
      attack = rollAttack(random, bonusDice);
      critical = Math.min(6, attack.critical + (critBonus || 0));
      if (avoid.indexOf(questionKey(attack.total, critical)) === -1) break;
    }
    return { attack: attack, critical: critical };
  }

  // An enemy met in several dungeons can be stronger in the later ones: inDungeon[dungeonId] overrides its stats there.
  function enemyInDungeon(enemies, enemyKey, dungeonId) {
    const base = enemies[enemyKey];
    const override = (base.inDungeon || {})[dungeonId] || {};
    const enemy = Object.assign({}, base, override);
    delete enemy.inDungeon;
    enemy.maxHp = enemy.hp;
    return enemy;
  }

  function rollEnemyAttack(enemy, random) {
    let total = enemy.attackBonus || 0;
    for (let index = 0; index < enemy.attackDice; index += 1) total += rollDie(6, random);
    return total;
  }

  const GENDERS = ["chaton", "chatonne"];

  // Saves before 0.16.0 stored badge names instead of ids.
  const LEGACY_BADGE_IDS = { "Apprenti Chat": "table-2", "Griffe Affûtée": "table-3", "Esprit Vif": "table-4", "Maître des Tables": "table-10" };

  function tableBadgeId(table) {
    return "table-" + table;
  }

  function badgeName(badgeId, badges) {
    if (badges[badgeId]) return badges[badgeId].name;
    const table = /^table-(\d+)$/.exec(badgeId);
    return table ? "Table de " + table[1] + " maîtrisée" : badgeId;
  }

  function badgeIdFromSave(entry) {
    if (LEGACY_BADGE_IDS[entry]) return LEGACY_BADGE_IDS[entry];
    const table = /^Table de (\d+) maîtrisée$/.exec(entry);
    return table ? tableBadgeId(Number(table[1])) : entry;
  }

  function normalizeGender(gender) {
    return GENDERS.indexOf(gender) === -1 ? "chaton" : gender;
  }

  // Texts mark agreement as {masculine|feminine}, e.g. "{petit chaton|petite chatonne}".
  function agree(text, gender) {
    const feminine = gender === "chatonne";
    return String(text).replace(/\{([^{}|]*)\|([^{}|]*)\}/g, function (match, masculine, femininePart) {
      return feminine ? femininePart : masculine;
    });
  }

  // French typography: the space before ! ? : ; » and after «, or between a number and its unit, must not end a line. Only the text between tags changes.
  function keepPunctuation(html) {
    return String(html).replace(/>[^<]+/g, function (text) {
      return text.replace(/ ([!?:;»%])/g, "\u00a0$1").replace(/« /g, "«\u00a0").replace(/(\d) (s|PV)\b/g, "$1\u00a0$2");
    });
  }

  function createPlayer(character, label, gender) {
    return {
      id: character.id,
      name: label || agree(character.name, gender),
      gender: normalizeGender(gender),
      image: character.image,
      jobId: character.jobId,
      jobName: character.jobName,
      jobImage: character.jobImage,
      jobDescription: character.jobDescription,
      // Look of the kitten (src/chaton/catalog.js), null for the picture of its job, and pieces bought as "field:choice".
      look: null,
      wardrobe: [],
      skillUsed: false,
      allyUsed: false,
      hp: 100,
      maxHp: 100,
      gold: 50,
      roomId: 0,
      previousRoomId: 0,
      inventory: {},
      equipped: emptyEquipment(),
      badges: [],
      activeQuests: [],
      completedQuests: [],
      visitedRooms: [],
      defeatedRooms: [],
      unlockedTables: [],
      xp: 0,
      level: 1,
      rerollUsed: false,
      heardConversations: [],
      // Memories of the merchants already read, as "shop:story".
      heardStories: [],
      dungeonsCompleted: 0,
      completedDungeons: {},
      completedMosaics: {},
      completedCargo: {},
      completedDeliveries: {},
      // Pluie de Croquettes: levels won, and best score of each level.
      completedCroquettes: {},
      croquettesBest: {},
      tavernRewards: { date: "", count: 0 },
      cardWins: {},
      // Cards won or bought, and copies in the deck (empty: starter deck). See src/minijeux/cartes/collection.js.
      cardCollection: {},
      cardDeck: {},
      // Salon des Énigmes: best result and hints bought per riddle, objects of the room already searched.
      riddleBest: {},
      riddleHints: {},
      salonSearched: [],
      // Maison du Chaton: furniture owned, where it stands ({ itemId: "room:cell" }) and guests already happy.
      houseItems: [],
      houseLayout: {},
      houseGuests: [],
      // Perroquet messager: routes bought and parcels delivered.
      parrotRoutes: [],
      parrotDone: [],
      dailyQuests: null
    };
  }

  const FIRST_TABLE = 2;
  const LAST_TABLE = 10;

  // Table tests unlock in order (2, 3, … 10); the table of 1 is revised in class only.
  function nextTable(unlockedTables) {
    for (let table = FIRST_TABLE; table <= LAST_TABLE; table += 1) {
      if (unlockedTables.indexOf(table) === -1) return table;
    }
    return null;
  }

  // Bargaining revises a table the kitten has already mastered.
  function bargainTable(unlockedTables, random) {
    const mastered = unlockedTables.filter(function (table) { return table >= FIRST_TABLE; });
    if (!mastered.length) return FIRST_TABLE;
    return mastered[rollDie(mastered.length, random) - 1];
  }

  // Price after a negotiation: 20 % off for a right answer, 10 % more for a wrong one, both rounded down.
  function bargainPrice(price, answerCorrect) {
    return answerCorrect ? price - Math.floor(price / 5) : price + Math.floor(price / 10);
  }

  // A quiz room draws its table from room.quizTables (a review of several tables), or from 1 to 10 by default.
  function quizTable(room, random) {
    const tables = room && room.quizTables;
    if (!tables || !tables.length) return rollDie(10, random);
    return tables[rollDie(tables.length, random) - 1];
  }

  // Gold found in a dungeon is halved once the kitten has completed that dungeon at least once.
  function dungeonGold(player, amount, dungeonId) {
    return (player.completedDungeons[dungeonId || "arbre"] || 0) > 0 ? Math.ceil(amount / 2) : amount;
  }

  function hasTable(player, table) {
    return player.unlockedTables.indexOf(table) !== -1;
  }

  // unlock: { table: n } once that table is won, { dungeon: id } once that dungeon is completed.
  function unlockReached(unlock, player) {
    if (unlock.table) return hasTable(player, unlock.table);
    if (unlock.dungeon) return ((player.completedDungeons || {})[unlock.dungeon] || 0) > 0;
    return false;
  }

  // A Carnet entry shows once its condition is met; "met" needs a heard conversation where that villager speaks.
  function notebookEntryReached(when, player, conversations) {
    if (when.quest) return player.completedQuests.indexOf(when.quest) !== -1;
    if (when.met) {
      return conversations.some(function (conversation) {
        return player.heardConversations.indexOf(conversation.id) !== -1 &&
          conversation.lines.some(function (line) { return line.speaker === when.met; });
      });
    }
    return unlockReached(when, player);
  }

  function notebookSections(player, notebook, conversations) {
    return notebook.map(function (section) {
      return Object.assign({}, section, {
        total: section.entries.length,
        entries: section.entries.filter(function (entry) { return notebookEntryReached(entry.when, player, conversations); })
      });
    });
  }

  function villageUnlocked(village, player) {
    return Boolean(village) && (!village.unlock || unlockReached(village.unlock, player));
  }

  // A quest tied to a village is only offered once that village is reachable.
  function questAvailable(quest, player, villages) {
    if (!quest.villageId) return true;
    return villageUnlocked(villages.find(function (village) { return village.id === quest.villageId; }), player);
  }

  // --- Lieux de mini-jeux (src/minijeux/README.md) ---
  // village.places: { kind, unlockQuest, levelIds, and any field of the default place (name, keeper, portrait, greeting) }.
  // kind: "workshop" (Mosaïques), "quay" (Cargaison), "post" (Livraison), "silo" (Croquettes), "salon" (Énigmes) or "house" (Maison); one place of each kind per village at most.
  // defaults: the base place of each kind (GameData.workshop, quay, post, silo, salon, house).
  function villagePlace(village, kind, player, defaults) {
    const place = ((village && village.places) || []).find(function (entry) { return entry.kind === kind; });
    if (!place) return null;
    if (place.unlockQuest && (!player || (player.completedQuests || []).indexOf(place.unlockQuest) === -1)) return null;
    return Object.assign({}, (defaults || {})[kind], place);
  }

  // The levels a place offers, in its order; every level when the place does not list them.
  function placeLevels(place, levels) {
    if (!place || !place.levelIds) return levels.slice();
    return place.levelIds.map(function (id) { return levels.find(function (level) { return level.id === id; }); }).filter(Boolean);
  }

  function dungeonRooms(rooms, dungeonId) {
    return rooms.filter(function (room) { return room.dungeon === dungeonId; });
  }

  // Memories of a merchant (stories in src/data.js): those already open, the next one to win, and how many are still unread.
  function storyKey(shop, story) {
    return shop.id + ":" + story.id;
  }

  function merchantStories(shop, player) {
    const stories = shop.stories || [];
    const done = function (story) { return player.completedQuests.indexOf(story.quest) !== -1; };
    const open = stories.filter(done);
    return {
      open: open,
      next: stories.find(function (story) { return !done(story); }) || null,
      unread: open.filter(function (story) { return player.heardStories.indexOf(storyKey(shop, story)) === -1; }).length
    };
  }

  function conversationUnlocked(conversation, player) {
    const unlock = conversation.unlock;
    if (unlock === "start") return true;
    if (unlock.quest) return player.completedQuests.indexOf(unlock.quest) !== -1;
    if (unlock.dungeons) return player.dungeonsCompleted >= unlock.dungeons;
    if (unlock.level) return (player.level || 1) >= unlock.level;
    if (unlock.badges) return player.badges.length >= unlock.badges;
    if (unlock.table || unlock.dungeon) return unlockReached(unlock, player);
    return false;
  }

  function hashText(text) {
    let hash = 2166136261;
    for (let index = 0; index < text.length; index += 1) {
      hash ^= text.charCodeAt(index);
      hash = Math.imul(hash, 16777619);
    }
    return hash >>> 0;
  }

  const DAILY_QUEST_COUNT = 3;

  // Same seed, same draw: reloading the game keeps the day's quests.
  function drawDailyQuests(seed, quests) {
    const pool = quests.filter(function (quest) { return quest.type === "daily"; }).map(function (quest) { return quest.id; });
    const drawn = [];
    for (let attempt = 0; drawn.length < Math.min(DAILY_QUEST_COUNT, pool.length); attempt += 1) {
      const id = pool[hashText(seed + "#" + attempt) % pool.length];
      if (drawn.indexOf(id) === -1) drawn.push(id);
    }
    return drawn;
  }

  // On a new day, draw new daily quests and drop yesterday's unfinished ones.
  // Daily quests already completed stay claimable.
  function refreshDailyQuests(player, today, quests, seed) {
    if (player.dailyQuests && player.dailyQuests.date === today) return false;
    const dailyIds = quests.filter(function (quest) { return quest.type === "daily"; }).map(function (quest) { return quest.id; });
    player.activeQuests = player.activeQuests.filter(function (active) {
      return dailyIds.indexOf(active.id) === -1 || active.readyToClaim;
    });
    player.dailyQuests = { date: today, ids: drawDailyQuests(seed + ":" + today, quests), claimed: [] };
    return true;
  }

  function questStatus(player, quest) {
    const active = player.activeQuests.find(function (entry) { return entry.id === quest.id; });
    if (active) return { id: active.readyToClaim ? "ready" : "active", active: active };
    const done = quest.type === "daily"
      ? Boolean(player.dailyQuests) && player.dailyQuests.claimed.indexOf(quest.id) !== -1
      : player.completedQuests.indexOf(quest.id) !== -1;
    return { id: done ? "done" : "new" };
  }

  function isQuestRevealed(player, quest, conversations) {
    if (quest.type === "daily") {
      return player.activeQuests.some(function (active) { return active.id === quest.id; }) ||
        Boolean(player.dailyQuests) && player.dailyQuests.ids.indexOf(quest.id) !== -1;
    }
    return conversations.some(function (conversation) {
      return conversation.questId === quest.id && player.heardConversations.indexOf(conversation.id) !== -1;
    });
  }

  // Quests shown at the tavern: revealed story chapters not yet claimed, then today's daily quests.
  function tavernQuests(player, quests, conversations) {
    return quests.filter(function (quest) {
      return isQuestRevealed(player, quest, conversations) &&
        (quest.type === "daily" || questStatus(player, quest).id !== "done");
    });
  }

  function createProfile(profileId, character, label, timedMode, gender) {
    return {
      version: SAVE_VERSION,
      profileId: profileId,
      area: "village",
      villageId: "chatons",
      dungeonId: "arbre",
      villageLocation: "square",
      villageShopId: null,
      player: createPlayer(character, label, gender),
      dungeonInProgress: false,
      bossDefeated: false,
      winner: false,
      combat: null,
      challenge: null,
      log: ["L'aventure commence au village des Chatons."],
      timedMode: Boolean(timedMode)
    };
  }

  // A run always restarts from the entrance with every room and enemy reset.
  function startDungeonRun(state, dungeon) {
    const player = state.player;
    const entrance = dungeon ? dungeon.entranceRoomId : 0;
    state.dungeonId = dungeon ? dungeon.id : "arbre";
    player.roomId = entrance;
    player.previousRoomId = entrance;
    player.visitedRooms = [];
    player.defeatedRooms = [];
    player.rerollUsed = false;
    player.skillUsed = false;
    player.allyUsed = false;
    state.revealedRooms = [];
    state.askedQuestions = [];
    state.bossDefeated = false;
    state.winner = false;
    state.combat = null;
    state.challenge = null;
    state.dungeonInProgress = true;
  }

  // --- Compétences de métier (docs/systemes/metiers.md) ---

  function skillFor(player, skills) {
    return (player && skills && skills[player.jobId]) || null;
  }

  // The temporary ally of the village: the one whose chapter quest is accepted and not yet claimed.
  // A chapter belongs to the village of its quest ("chatons" when the quest names none).
  function allyFor(player, quests, allies, villageId) {
    if (!player || !allies) return null;
    const active = player.activeQuests.find(function (entry) {
      const quest = quests.find(function (candidate) { return candidate.id === entry.id; });
      return allies[entry.id] && quest && (quest.villageId || "chatons") === villageId;
    });
    return active ? allies[active.id] : null;
  }

  // Rooms exactly `distance` doors away from roomId, following the doors of the dungeon.
  function roomsAtDistance(roomId, rooms, distance) {
    const seen = { [roomId]: 0 };
    const queue = [roomId];
    while (queue.length) {
      const current = queue.shift();
      if (seen[current] >= distance) continue;
      connectedRooms(current, rooms).forEach(function (id) {
        if (seen[id] === undefined) { seen[id] = seen[current] + 1; queue.push(id); }
      });
    }
    return Object.keys(seen).map(Number).filter(function (id) { return seen[id] === distance; });
  }

  // Rooms a reveal skill would still show: not visited, not already revealed.
  function revealableRooms(player, state, skill, rooms) {
    const known = (state.revealedRooms || []).concat(player.visitedRooms);
    return roomsAtDistance(player.roomId, rooms, skill.distance || 1).filter(function (id) { return known.indexOf(id) === -1; });
  }

  // Why the skill cannot be used now: null when it can, otherwise "none", "used", "context", "full" or "nothing".
  // usedFlag names the player flag that records the use: "skillUsed" for a job skill, "allyUsed" for an ally.
  function skillBlockedReason(player, state, skill, rooms, usedFlag) {
    if (!skill) return "none";
    if (player[usedFlag || "skillUsed"]) return "used";
    const challenge = state.challenge;
    const inCombat = Boolean(state.combat) && Boolean(challenge) && challenge.kind === "combat";
    if (skill.context === "combat") {
      if (!inCombat) return "context";
      return skill.effect === "heal" && player.hp >= player.maxHp ? "full" : null;
    }
    if (skill.context === "calcul") return inCombat || (challenge && challenge.kind === "quiz") ? null : "context";
    if (skill.context === "exploration") {
      if (state.area !== "dungeon" || challenge || state.winner || state.arrivingRoomId != null) return "context";
      return revealableRooms(player, state, skill, rooms).length ? null : "nothing";
    }
    return "context";
  }

  function skillHint(answer) {
    const tens = Math.floor(answer / 10);
    if (tens === 0) return "Le résultat est plus petit que 10.";
    return "Le résultat contient " + tens + (tens === 1 ? " dizaine." : " dizaines.");
  }

  // Applies the state change of a skill (the caller has checked skillBlockedReason). The fixed strike is
  // resolved by the caller, which owns the combat flow. Returns what happened so the caller can announce it.
  function applySkill(player, state, skill, rooms, usedFlag) {
    const fight = state.combat;
    const challenge = state.challenge;
    player[usedFlag || "skillUsed"] = true;
    if (skill.effect === "double-strike") {
      fight.damageMultiplier = 2;
    } else if (skill.effect === "ward") {
      fight.ward = true;
    } else if (skill.effect === "heal") {
      const healed = Math.min(skill.amount, player.maxHp - player.hp);
      player.hp += healed;
      return { effect: "heal", healed: healed };
    } else if (skill.effect === "hint") {
      const answer = fight && challenge.kind === "combat" ? fight.attack.total * fight.critical : challenge.question.answer;
      const hint = skillHint(answer);
      (fight && challenge.kind === "combat" ? fight : challenge).hint = hint;
      return { effect: "hint", hint: hint };
    } else if (skill.effect === "second-chance") {
      (fight && challenge.kind === "combat" ? fight : challenge).secondChance = true;
    } else if (skill.effect === "reveal") {
      const revealed = revealableRooms(player, state, skill, rooms);
      state.revealedRooms = (state.revealedRooms || []).concat(revealed);
      return { effect: "reveal", revealed: revealed };
    } else if (skill.effect === "fixed-strike") {
      return { effect: "fixed-strike", amount: skill.amount };
    }
    return { effect: skill.effect };
  }

  // A wrong answer is forgiven once when the secret formula is armed on this calculation.
  function forgiveWrongAnswer(holder) {
    if (!holder || !holder.secondChance) return false;
    holder.secondChance = false;
    return true;
  }

  // The weapon's damage bonus (fight.damageBonus) is added after the multiplication asked to the child.
  function attackDamage(fight, answerCorrect, fixedDamage) {
    if (fixedDamage) return fixedDamage;
    const damage = fight.attack.total * fight.critical + (fight.damageBonus || 0);
    return (answerCorrect ? damage : Math.ceil(damage / 2)) * (fight.damageMultiplier || 1);
  }

  function localDateKey(date) {
    const pad = function (value) { return String(value).padStart(2, "0"); };
    return date.getFullYear() + "-" + pad(date.getMonth() + 1) + "-" + pad(date.getDate());
  }

  // --- Équipement (docs/systemes/personnage.md) : un objet par emplacement ---

  function slotOf(item) {
    return item && EQUIPMENT_SLOTS.indexOf(item.slot) !== -1 ? item.slot : null;
  }

  function isEquipped(player, itemId) {
    const equipped = player.equipped || {};
    return (player.inventory[itemId] || 0) > 0 && EQUIPMENT_SLOTS.some(function (slot) { return equipped[slot] === itemId; });
  }

  // Wears the item in its slot, in place of the one that was there.
  function equipItem(player, item) {
    const slot = slotOf(item);
    if (!slot || !player.inventory[item.id]) return false;
    player.equipped = Object.assign(emptyEquipment(), player.equipped);
    player.equipped[slot] = item.id;
    return true;
  }

  function toggleEquipment(player, item) {
    const slot = slotOf(item);
    if (!slot || !player.inventory[item.id]) return false;
    if (isEquipped(player, item.id)) {
      player.equipped = Object.assign(emptyEquipment(), player.equipped);
      player.equipped[slot] = null;
      return true;
    }
    return equipItem(player, item);
  }

  // Sum of the bonuses of the worn items: attack dice, damage added after the multiplication,
  // damage taken off each counter-attack, critical bonus and share of extra combat gold.
  function equipmentBonuses(player, items) {
    const bonuses = { attackDice: 0, damageBonus: 0, defense: 0, crit: 0, goldBonus: 0 };
    EQUIPMENT_SLOTS.forEach(function (slot) {
      const item = items.find(function (entry) { return entry.id === (player.equipped || {})[slot]; });
      if (!item || !isEquipped(player, item.id)) return;
      Object.keys(bonuses).forEach(function (key) { bonuses[key] += item[key] || 0; });
    });
    return bonuses;
  }

  // Saves before 0.58.0 wore every owned item unless it was taken off: each slot keeps the most
  // expensive item that was worn, the others stay in the bag.
  function migrateEquipment(player, items) {
    if (player.equipped && typeof player.equipped === "object") {
      player.equipped = Object.assign(emptyEquipment(), player.equipped);
      return player;
    }
    const takenOff = Array.isArray(player.unequipped) ? player.unequipped : [];
    player.equipped = emptyEquipment();
    items.forEach(function (item) {
      const slot = slotOf(item);
      if (!slot || !(player.inventory[item.id] > 0) || takenOff.indexOf(item.id) !== -1) return;
      const current = items.find(function (entry) { return entry.id === player.equipped[slot]; });
      if (!current || item.price > current.price) player.equipped[slot] = item.id;
    });
    return player;
  }

  // A room with afterQuest stays closed until that quest is claimed, or once its dungeon has been completed (older saves).
  function roomLockReason(room, state) {
    if (room.kind === "victory" && !state.bossDefeated) return "exit";
    const player = state.player;
    if (room.afterQuest && player.completedQuests.indexOf(room.afterQuest) === -1 &&
        !((player.completedDungeons || {})[room.dungeon || "arbre"] > 0)) return "quest";
    return null;
  }

  function canEnter(room, state) {
    return roomLockReason(room, state) === null;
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

  // Progress already made on a story chapter when it is accepted: tables already won, rooms already searched,
  // enemies already beaten (the boss only within the current run). Capped at the chapter's target.
  function storyObjectiveProgress(quest, player, rooms, runState) {
    if (quest.trigger === "pass-table-test") return Math.min(quest.target, player.unlockedTables.length > 0 ? 1 : 0);
    const table = /^pass-table-(\d+)$/.exec(quest.trigger);
    if (table) return Math.min(quest.target, player.unlockedTables.indexOf(Number(table[1])) !== -1 ? 1 : 0);
    const done = rooms.filter(function (room) {
      const found = room.treasure && room.treasure.trigger === quest.trigger && player.visitedRooms.indexOf(room.id) !== -1;
      const defeated = room.enemy && "defeat-" + room.enemy === quest.trigger &&
        (room.kind === "boss" ? runState.bossDefeated && runState.dungeonId === room.dungeon : player.defeatedRooms.indexOf(room.id) !== -1);
      return found || defeated;
    }).length;
    return Math.min(quest.target, done);
  }

  function countClaimableQuests(activeQuests) {
    return activeQuests.filter(function (activeQuest) { return activeQuest.readyToClaim; }).length;
  }

  function isValidPlayer(player) {
    return Boolean(player) && typeof player.id === "string" && Number.isFinite(player.hp) && Number.isInteger(player.roomId);
  }

  function normalizePlayer(player, characters, items) {
    const normalized = Object.assign({}, player);
    delete normalized.turnsLost;
    ["activeQuests", "completedQuests", "visitedRooms", "defeatedRooms", "unlockedTables", "badges", "heardConversations", "heardStories", "wardrobe", "salonSearched", "houseItems", "houseGuests", "parrotRoutes", "parrotDone"].forEach(function (key) {
      if (!Array.isArray(normalized[key])) normalized[key] = [];
    });
    if (!normalized.inventory || typeof normalized.inventory !== "object") normalized.inventory = {};
    migrateEquipment(normalized, items || []);
    delete normalized.unequipped;
    if (!normalized.look || typeof normalized.look !== "object") normalized.look = null;
    normalized.gender = normalizeGender(normalized.gender);
    normalized.badges = normalized.badges.map(badgeIdFromSave).filter(function (id, index, list) { return list.indexOf(id) === index; });
    if (!Number.isInteger(normalized.dungeonsCompleted)) normalized.dungeonsCompleted = 0;
    if (!normalized.completedDungeons || typeof normalized.completedDungeons !== "object") {
      // Before the port, every completed dungeon was the Arbre à Chat.
      normalized.completedDungeons = normalized.dungeonsCompleted > 0 ? { arbre: normalized.dungeonsCompleted } : {};
    }
    normalized.skillUsed = Boolean(normalized.skillUsed);
    normalized.allyUsed = Boolean(normalized.allyUsed);
    if (!normalized.completedMosaics || typeof normalized.completedMosaics !== "object") normalized.completedMosaics = {};
    if (!normalized.completedCargo || typeof normalized.completedCargo !== "object") normalized.completedCargo = {};
    if (!normalized.completedDeliveries || typeof normalized.completedDeliveries !== "object") normalized.completedDeliveries = {};
    if (!normalized.completedCroquettes || typeof normalized.completedCroquettes !== "object") normalized.completedCroquettes = {};
    if (!normalized.croquettesBest || typeof normalized.croquettesBest !== "object") normalized.croquettesBest = {};
    if (!normalized.cardWins || typeof normalized.cardWins !== "object") normalized.cardWins = {};
    if (!normalized.cardCollection || typeof normalized.cardCollection !== "object") normalized.cardCollection = {};
    if (!normalized.cardDeck || typeof normalized.cardDeck !== "object") normalized.cardDeck = {};
    if (!normalized.riddleBest || typeof normalized.riddleBest !== "object") normalized.riddleBest = {};
    if (!normalized.riddleHints || typeof normalized.riddleHints !== "object") normalized.riddleHints = {};
    if (!normalized.houseLayout || typeof normalized.houseLayout !== "object") normalized.houseLayout = {};
    if (!normalized.tavernRewards || typeof normalized.tavernRewards !== "object") normalized.tavernRewards = { date: "", count: 0 };
    // No more daily limit on dungeons since 0.69.0.
    delete normalized.dungeonsDoneOn;
    // The port dungeon moved from the Épave to the Crique des Moustaches in 0.19.0.
    const byDungeon = normalized.completedDungeons;
    if (byDungeon.epave !== undefined) {
      if (byDungeon.crique === undefined) byDungeon.crique = byDungeon.epave;
      delete byDungeon.epave;
    }
    if (!normalized.dailyQuests || !Array.isArray(normalized.dailyQuests.ids) || !Array.isArray(normalized.dailyQuests.claimed)) {
      normalized.dailyQuests = null;
    }
    const character = characters.find(function (entry) { return entry.id === normalized.id; });
    if (character) {
      normalized.image = character.image;
      normalized.jobId = character.jobId;
      normalized.jobName = character.jobName;
      normalized.jobImage = character.jobImage;
      normalized.jobDescription = character.jobDescription;
    }
    return normalized;
  }

  // items: the game items, used to move older saves to one item per equipment slot.
  function normalizeSavedGame(saved, characters, items) {
    if (!saved || saved.version !== SAVE_VERSION || typeof saved.profileId !== "string" || !isValidPlayer(saved.player)) return null;
    if (saved.area !== "village" && saved.area !== "dungeon") return null;
    const normalized = Object.assign({}, saved, { player: normalizePlayer(saved.player, characters, items) });
    if (saved.lastDungeonCompletedOn && !saved.player.dungeonsCompleted) {
      normalized.player.dungeonsCompleted = 1;
      if (!normalized.player.completedDungeons.arbre) normalized.player.completedDungeons.arbre = 1;
    }
    if (typeof normalized.villageId !== "string") normalized.villageId = "chatons";
    if (typeof normalized.dungeonId !== "string") normalized.dungeonId = "arbre";
    if (normalized.dungeonId === "epave") normalized.dungeonId = "crique";
    normalized.winner = Boolean(normalized.winner);
    normalized.dungeonInProgress = Boolean(normalized.dungeonInProgress);
    if (!Array.isArray(normalized.log)) normalized.log = [];
    // Dungeons no longer have shops: a shop left open in a dungeon is closed.
    if (normalized.area === "dungeon" && normalized.challenge && normalized.challenge.kind === "shop") normalized.challenge = null;
    // The classroom used to open its tables in a window; they are now listed in the classroom itself.
    if (normalized.challenge && normalized.challenge.kind === "classroom-picker") normalized.challenge = null;
    if (normalized.challenge && normalized.challenge.kind === "shop" && !normalized.challenge.shopId) {
      normalized.challenge = Object.assign({}, normalized.challenge, { shopId: "fishmonger" });
    }
    return normalized;
  }

  // Turns a former multiplayer save into one profile per kitten, back at the village.
  function profilesFromLegacySave(saved, characters, items) {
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
          bossDefeated: false,
        winner: false,
        combat: null,
        challenge: null,
        log: ["Ta sauvegarde a été convertie en profil de chaton."],
        timedMode: Boolean(saved.timedMode)
      }, characters, items);
    });
  }

  const api = {
    notebookSections: notebookSections,
    rollDie: rollDie,
    createQuestion: createQuestion,
    questionKey: questionKey,
    rollFreshAttack: rollFreshAttack,
    createTableTest: createTableTest,
    connectedRooms: connectedRooms,
    rollAttack: rollAttack,
    rollEnemyAttack: rollEnemyAttack,
    enemyInDungeon: enemyInDungeon,
    agree: agree,
    tableBadgeId: tableBadgeId,
    badgeName: badgeName,
    createPlayer: createPlayer,
    createProfile: createProfile,
    nextTable: nextTable,
    bargainTable: bargainTable,
    bargainPrice: bargainPrice,
    quizTable: quizTable,
    dungeonGold: dungeonGold,
    villageUnlocked: villageUnlocked,
    questAvailable: questAvailable,
    dungeonRooms: dungeonRooms,
    villagePlace: villagePlace,
    placeLevels: placeLevels,
    conversationUnlocked: conversationUnlocked,
    storyKey: storyKey,
    keepPunctuation: keepPunctuation,
    merchantStories: merchantStories,
    drawDailyQuests: drawDailyQuests,
    refreshDailyQuests: refreshDailyQuests,
    questStatus: questStatus,
    tavernQuests: tavernQuests,
    startDungeonRun: startDungeonRun,
    skillFor: skillFor,
    allyFor: allyFor,
    roomsAtDistance: roomsAtDistance,
    revealableRooms: revealableRooms,
    skillBlockedReason: skillBlockedReason,
    skillHint: skillHint,
    applySkill: applySkill,
    forgiveWrongAnswer: forgiveWrongAnswer,
    attackDamage: attackDamage,
    roomLockReason: roomLockReason,
    canEnter: canEnter,
    localDateKey: localDateKey,
    EQUIPMENT_SLOTS: EQUIPMENT_SLOTS,
    slotOf: slotOf,
    isEquipped: isEquipped,
    equipItem: equipItem,
    toggleEquipment: toggleEquipment,
    equipmentBonuses: equipmentBonuses,
    accessibleRooms: accessibleRooms,
    advanceQuestProgress: advanceQuestProgress,
    countClaimableQuests: countClaimableQuests,
    storyObjectiveProgress: storyObjectiveProgress,
    normalizeSavedGame: normalizeSavedGame,
    profilesFromLegacySave: profilesFromLegacySave
  };

  root.GameRules = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
