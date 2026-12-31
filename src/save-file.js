// Save files: the kitten exported from the settings, and read back from the home page.
// A file may be damaged, belong to another game or have been edited by hand. Nothing in it is trusted: a new kitten is built,
// and only the known fields with the expected type are copied. The kitten always comes back on the square of its village.
(function (root) {
  "use strict";

  const TAVERN_KEY = "taverne-des-moustaches:";
  const PATROL_KEY = "patrouille-du-chaton:";
  const FILE_NAME = "chatons-multiplicateurs-save.json";
  const MAX_FILE_SIZE = 1000000;
  const MAX_LIST_LENGTH = 1000;
  const MAX_NAME_LENGTH = 18;
  const MAX_LOG_LENGTH = 100;
  const ID_PATTERN = /^[A-Za-z0-9:_-]{1,80}$/;
  const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

  // The tavern and the patrol mini-games keep their own save beside the profile.
  function tavernKey(profileId) {
    return TAVERN_KEY + profileId;
  }

  function patrolKey(profileId) {
    return PATROL_KEY + profileId;
  }

  function buildSaveFile(profile, tavernSave, patrolSave) {
    return JSON.stringify(Object.assign({}, profile, tavernSave ? { tavernSave: tavernSave } : {}, patrolSave ? { patrolSave: patrolSave } : {}), null, 2);
  }

  function isId(value) {
    return typeof value === "string" && ID_PATTERN.test(value);
  }

  function asDate(value) {
    return typeof value === "string" && DATE_PATTERN.test(value) ? value : "";
  }

  function asCount(value, fallback) {
    return Number.isSafeInteger(value) && value >= 0 ? value : fallback;
  }

  function uniqueIds(list) {
    return Array.from(new Set((Array.isArray(list) ? list : []).filter(isId))).slice(0, MAX_LIST_LENGTH);
  }

  // { id: number of times }, for the bag and everything the kitten has completed.
  function counters(source) {
    const result = {};
    Object.keys(source && typeof source === "object" ? source : {}).slice(0, MAX_LIST_LENGTH).forEach(function (id) {
      if (isId(id) && id !== "__proto__" && asCount(source[id], 0) > 0) result[id] = source[id];
    });
    return result;
  }

  // { id: id }, for the furniture of the house.
  function idPairs(source) {
    const result = {};
    Object.keys(source && typeof source === "object" ? source : {}).slice(0, MAX_LIST_LENGTH).forEach(function (id) {
      if (isId(id) && id !== "__proto__" && isId(source[id])) result[id] = source[id];
    });
    return result;
  }

  function activeQuests(list, quests) {
    const seen = [];
    return list.filter(function (entry) {
      const known = entry && quests.some(function (quest) { return quest.id === entry.id; }) && seen.indexOf(entry.id) === -1;
      if (known) seen.push(entry.id);
      return known;
    }).map(function (entry) {
      return { id: entry.id, progress: asCount(entry.progress, 0), readyToClaim: entry.readyToClaim === true };
    });
  }

  function equippedItems(rules, source, inventory, items) {
    const equipped = {};
    rules.EQUIPMENT_SLOTS.forEach(function (slot) {
      const item = items.find(function (entry) { return source && entry.id === source[slot] && entry.slot === slot && inventory[entry.id]; });
      equipped[slot] = item ? item.id : null;
    });
    return equipped;
  }

  function dailyQuests(source, quests) {
    if (!source || !asDate(source.date)) return null;
    const known = function (id) { return quests.some(function (quest) { return quest.id === id && quest.type === "daily"; }); };
    return { date: source.date, ids: uniqueIds(source.ids).filter(known), claimed: uniqueIds(source.claimed).filter(known) };
  }

  function restorePlayer(rules, data, base, saved) {
    const player = Object.assign({}, base);
    player.maxHp = Math.max(1, asCount(saved.maxHp, base.maxHp));
    player.hp = Math.min(player.maxHp, Math.max(1, asCount(saved.hp, player.maxHp)));
    player.level = Math.max(1, asCount(saved.level, base.level));
    ["gold", "xp", "dungeonsCompleted"].forEach(function (key) { player[key] = asCount(saved[key], base[key]); });
    ["completedQuests", "badges", "heardConversations", "heardStories", "wardrobe", "salonSearched", "houseItems", "houseGuests", "parrotRoutes", "parrotDone"].forEach(function (key) { player[key] = uniqueIds(saved[key]); });
    ["inventory", "completedDungeons", "completedMosaics", "completedCargo", "completedDeliveries", "completedCroquettes", "croquettesBest", "cardWins", "cardCollection", "cardDeck", "riddleBest", "riddleHints"].forEach(function (key) {
      player[key] = counters(saved[key]);
    });
    player.houseLayout = idPairs(saved.houseLayout);
    player.look = saved.look ? idPairs(saved.look) : null;
    player.unlockedTables = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].filter(function (table) { return saved.unlockedTables.indexOf(table) !== -1; });
    player.activeQuests = activeQuests(saved.activeQuests, data.quests);
    player.equipped = equippedItems(rules, saved.equipped, player.inventory, data.items);
    player.tavernRewards = { date: asDate(saved.tavernRewards.date), count: asCount(saved.tavernRewards.count, 0) };
    player.dailyQuests = dailyQuests(saved.dailyQuests, data.quests);
    return player;
  }

  // Kept only when it is JSON; the characters that could write HTML are removed, as the page shows some of its texts.
  function pageSaveFrom(text) {
    if (typeof text !== "string") return null;
    try {
      const cleaned = JSON.stringify(JSON.parse(text), function (key, value) {
        return typeof value === "string" ? value.replace(/[<>"&]/g, "") : value;
      });
      return cleaned.charAt(0) === "{" ? cleaned : null;
    } catch (error) {
      return null;
    }
  }

  // Returns { profile, tavernSave, patrolSave }, or null when the text is not a save of this game. data: GameData.
  function readSaveFile(text, rules, data) {
    let saved;
    try {
      saved = JSON.parse(text);
      const tavernSave = pageSaveFrom(saved.tavernSave);
      const patrolSave = pageSaveFrom(saved.patrolSave);
      saved = rules.normalizeSavedGame(saved, data.characters, data.items);
      const character = saved && data.characters.find(function (entry) { return entry.id === saved.player.id; });
      if (!character || !isId(saved.profileId)) return null;
      const name = typeof saved.player.name === "string" ? saved.player.name.trim().slice(0, MAX_NAME_LENGTH) : "";
      const profile = rules.createProfile(saved.profileId, character, name, saved.timedMode === true, saved.player.gender);
      profile.player = restorePlayer(rules, data, profile.player, saved.player);
      if (data.villages.some(function (village) { return village.id === saved.villageId; })) profile.villageId = saved.villageId;
      profile.log = saved.log.filter(function (line) { return typeof line === "string"; }).slice(-MAX_LOG_LENGTH);
      return { profile: profile, tavernSave: tavernSave, patrolSave: patrolSave };
    } catch (error) {
      return null;
    }
  }

  const api = { FILE_NAME: FILE_NAME, MAX_FILE_SIZE: MAX_FILE_SIZE, tavernKey: tavernKey, patrolKey: patrolKey, buildSaveFile: buildSaveFile, readSaveFile: readSaveFile };
  root.GameSaveFile = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
