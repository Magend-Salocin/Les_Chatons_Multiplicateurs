"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const data = require("../src/data.js");
const rules = require("../src/game.js");
const mosaic = require("../src/minijeux/mosaique/rules.js");
const cargo = require("../src/minijeux/cargaison/rules.js");
const cards = require("../src/minijeux/cartes/rules.js");
const cardsCollection = require("../src/minijeux/cartes/collection.js");
const cardsFx = require("../src/minijeux/cartes/fx.js");
const delivery = require("../src/minijeux/livraison/rules.js");
const croquettes = require("../src/minijeux/croquettes/rules.js");
const forge = require("../src/minijeux/forge/rules.js");
const riddles = require("../src/minijeux/enigmes/rules.js");
const riddleMoves = require("../src/minijeux/enigmes/moves.js");
const house = require("../src/minijeux/maison/rules.js");
// Scripts needed to render the village, in the order of index.html.
const VILLAGE_VIEW_FILES = ["views/common.js", "views/character.js", "views/games-log.js", "views/quests.js", "views/shop.js",
  "minijeux/mosaique/view.js", "minijeux/cargaison/view.js", "minijeux/livraison/view.js", "minijeux/croquettes/view.js", "minijeux/cartes/view.js", "minijeux/cartes/album.js", "views/map-walk.js", "views/map-drawings.js", "views/map-villages.js", "views/world-map.js", "views/village.js"];
const arbreRooms = rules.dungeonRooms(data.rooms, "arbre");
const criqueRooms = rules.dungeonRooms(data.rooms, "crique");

test("the five-question test asks five different multiplications of its table", function () {
  [0, 0.5, 0.999, Math.random].forEach(function (value) {
    const random = typeof value === "function" ? value : function () { return value; };
    const questions = rules.createTableTest(7, random);
    assert.equal(questions.length, 5);
    questions.forEach(function (question) {
      assert.equal(question.left, 7);
      assert.ok(question.right >= 1 && question.right <= 10);
      assert.equal(question.answer, question.left * question.right);
    });
    assert.equal(new Set(questions.map(function (question) { return question.right; })).size, 5, "no factor twice");
  });
});

test("a single multiplication question uses one matching factor", function () {
  const question = rules.createQuestion(8, function () { return 0.5; });
  assert.deepEqual(question, { left: 8, right: 6, answer: 48 });
});

test("multiplication factors range from 1 to 10", function () {
  assert.equal(rules.createQuestion(7, function () { return 0; }).right, 1);
  assert.equal(rules.createQuestion(7, function () { return 0.999; }).right, 10);
});

test("a question already asked in the run is not asked again while others remain", function () {
  assert.equal(rules.questionKey(3, 7), rules.questionKey(7, 3), "3 × 7 and 7 × 3 are the same");
  const values = [0.5, 0.5, 0.5, 0.1];
  const random = function () { return values.length ? values.shift() : 0.1; };
  const question = rules.createQuestion(8, random, [rules.questionKey(8, 6)]);
  assert.equal(question.right, 2, "8 × 6 skipped");
  const asked = [];
  for (let factor = 1; factor <= 10; factor += 1) asked.push(rules.questionKey(4, factor));
  assert.equal(rules.createQuestion(4, function () { return 0.5; }, asked).right, 6, "every question asked: one is repeated rather than none");
});

test("a combat round avoids a multiplication already asked in the run", function () {
  const sequence = [0, 0, 0, 0, 0.99, 0.99, 0.99, 0.99];
  const random = function () { return sequence.length ? sequence.shift() : 0.5; };
  const fresh = rules.rollFreshAttack(random, 0, 0, [rules.questionKey(3, 1)]);
  assert.equal(fresh.attack.total, 18);
  assert.equal(fresh.critical, 6);
  const state = { player: rules.createPlayer(data.characters[0]), askedQuestions: ["2x3"] };
  rules.startDungeonRun(state, data.dungeons.arbre);
  assert.deepEqual(state.askedQuestions, [], "each run starts with fresh questions");
});
test("room doors connect only to reciprocal doors", function () {
  [arbreRooms, criqueRooms].forEach(function (rooms) {
    rooms.forEach(function (room) {
      rules.connectedRooms(room.id, rooms).forEach(function (neighborId) {
        assert.ok(rules.connectedRooms(neighborId, rooms).includes(room.id));
      });
    });
  });
  assert.deepEqual(rules.connectedRooms(0, arbreRooms), [1]);
  assert.deepEqual(rules.connectedRooms(20, criqueRooms), [21]);
});

test("each room door points to an adjacent room with a matching door", function () {
  const directions = {
    north: { x: 0, y: -1, opposite: "south" },
    east: { x: 1, y: 0, opposite: "west" },
    south: { x: 0, y: 1, opposite: "north" },
    west: { x: -1, y: 0, opposite: "east" }
  };
  data.rooms.forEach(function (room) {
    room.doors.forEach(function (direction) {
      const offset = directions[direction];
      const neighbor = rules.dungeonRooms(data.rooms, room.dungeon).find(function (candidate) {
        return candidate.x === room.x + offset.x && candidate.y === room.y + offset.y;
      });
      assert.ok(neighbor, room.name + " has a " + direction + " door without an adjacent room.");
      assert.ok(neighbor.doors.includes(offset.opposite), neighbor.name + " has no matching door.");
    });
  });
});

test("the victory room stays locked until the mouse king is defeated", function () {
  const player = rules.createPlayer(data.characters[0]);
  player.roomId = 6;
  player.completedQuests.push("find-yarn");
  const state = { bossDefeated: false, player: player };
  assert.deepEqual(rules.accessibleRooms(player, state, arbreRooms), [5]);
  state.bossDefeated = true;
  assert.deepEqual(rules.accessibleRooms(player, state, arbreRooms), [5, 7]);
});

test("only the way to the Couloir des Pelotes is open until the first quest is claimed", function () {
  const player = rules.createPlayer(data.characters[0]);
  const state = { bossDefeated: false, player: player };
  const open = arbreRooms.filter(function (room) { return rules.canEnter(room, state); }).map(function (room) { return room.id; });
  assert.deepEqual(open, [0, 1, 3]);
  player.roomId = 1;
  assert.deepEqual(rules.accessibleRooms(player, state, arbreRooms), [0, 3]);
  assert.equal(rules.roomLockReason(arbreRooms.find(function (room) { return room.id === 2; }), state), "quest");
  player.completedQuests.push("find-yarn");
  assert.deepEqual(rules.accessibleRooms(player, state, arbreRooms), [0, 2, 3]);
  const veteran = rules.createPlayer(data.characters[0]);
  veteran.completedDungeons = { arbre: 2 };
  assert.ok(rules.canEnter(arbreRooms.find(function (room) { return room.id === 2; }), { player: veteran }), "older saves that finished the tree keep it open");
  criqueRooms.forEach(function (room) { assert.equal(room.afterQuest, undefined); });
});

test("dungeons have no daily limit and old saves drop the daily dates", function () {
  const player = rules.createPlayer(data.characters[0]);
  assert.equal(player.dungeonsDoneOn, undefined);
  assert.equal(rules.dungeonDoneToday, undefined);
  const older = rules.createProfile("profile-a", data.characters[0]);
  older.player.dungeonsDoneOn = { arbre: "2026-12-18" };
  assert.equal(rules.normalizeSavedGame(older, data.characters).player.dungeonsDoneOn, undefined);
});

test("each dungeon map has unique in-bounds positions, one entrance, one boss and one exit", function () {
  assert.equal(new Set(data.rooms.map(function (room) { return room.id; })).size, data.rooms.length);
  Object.keys(data.dungeons).forEach(function (dungeonId) {
    const rooms = rules.dungeonRooms(data.rooms, dungeonId);
    const positions = new Set();
    rooms.forEach(function (room) {
      assert.ok(Number.isInteger(room.x) && room.x >= 0 && room.x < 5);
      assert.ok(Number.isInteger(room.y) && room.y >= 0 && room.y < 3);
      const position = room.x + "," + room.y;
      assert.ok(!positions.has(position), "Two rooms share map position " + position + " in " + dungeonId + ".");
      positions.add(position);
      if (room.enemy) assert.ok(data.enemies[room.enemy], room.name + " has an unknown enemy.");
      if (room.shopId) assert.ok(data.shops.some(function (shop) { return shop.id === room.shopId; }));
    });
    ["start", "boss", "victory"].forEach(function (kind) {
      assert.equal(rooms.filter(function (room) { return room.kind === kind; }).length, 1, dungeonId + " needs one " + kind);
    });
    const entrance = rooms.find(function (room) { return room.kind === "start"; });
    assert.equal(entrance.id, data.dungeons[dungeonId].entranceRoomId);
    const reachable = new Set([entrance.id]);
    const queue = [entrance.id];
    while (queue.length) {
      rules.connectedRooms(queue.shift(), rooms).forEach(function (roomId) {
        if (!reachable.has(roomId)) {
          reachable.add(roomId);
          queue.push(roomId);
        }
      });
    }
    assert.equal(reachable.size, rooms.length, "every room of " + dungeonId + " is reachable");
  });
  assert.equal(arbreRooms.length, 11);
  assert.equal(criqueRooms.length, 10);
});

test("a former multiplayer save becomes one village profile per kitten", function () {
  const legacy = {
    version: 1,
    area: "dungeon",
    timedMode: true,
    players: [
      { id: data.characters[0].id, name: "Mimi", hp: 80, roomId: 2, gold: 70, turnsLost: 1 },
      { id: data.characters[1].id, name: "Tom", hp: 100, roomId: 5, badges: ["Apprenti Chat"] },
      null
    ],
    currentPlayer: 1
  };
  const profiles = rules.profilesFromLegacySave(legacy, data.characters);
  assert.equal(profiles.length, 2);
  assert.deepEqual(profiles.map(function (profile) { return profile.player.name; }), ["Mimi", "Tom"]);
  assert.equal(new Set(profiles.map(function (profile) { return profile.profileId; })).size, 2);
  profiles.forEach(function (profile) {
    assert.equal(profile.version, 2);
    assert.equal(profile.area, "village");
    assert.equal(profile.player.roomId, 0);
    assert.equal(profile.timedMode, true);
    assert.equal(profile.player.turnsLost, undefined);
    assert.deepEqual(profile.player.activeQuests, []);
  });
  assert.equal(profiles[0].player.gold, 70);
  assert.deepEqual(profiles[1].player.badges, ["table-2"], "badge names from older saves become ids");
  assert.equal(legacy.players[0].roomId, 2);
});

test("saved profiles preserve the village classroom location", function () {
  const saved = rules.createProfile("profile-a", data.characters[0], "Mimi", false);
  saved.villageLocation = "classroom";
  const normalized = rules.normalizeSavedGame(JSON.parse(JSON.stringify(saved)), data.characters);
  assert.equal(normalized.villageLocation, "classroom");
  assert.equal(normalized.player.name, "Mimi");
});

test("texts agree with the kitten chosen for the profile", function () {
  assert.equal(rules.agree("Bravo, {petit chaton|petite chatonne} !", "chaton"), "Bravo, petit chaton !");
  assert.equal(rules.agree("Bravo, {petit chaton|petite chatonne} !", "chatonne"), "Bravo, petite chatonne !");
  assert.equal(rules.agree("Sois {prudent|prudente}, {Archer|Archère}.", "chatonne"), "Sois prudente, Archère.");
  assert.equal(rules.agree("Pas de marque ici.", "chatonne"), "Pas de marque ici.");
});

test("a profile keeps its chaton or chatonne choice, older saves become chaton", function () {
  const chatonne = rules.createProfile("profile-a", data.characters[0], "", false, "chatonne");
  assert.equal(chatonne.player.gender, "chatonne");
  assert.equal(chatonne.player.name, "Chatonne 1");
  assert.equal(rules.createProfile("profile-b", data.characters[0], "Mimi").player.gender, "chaton");
  const older = JSON.parse(JSON.stringify(chatonne));
  delete older.player.gender;
  assert.equal(rules.normalizeSavedGame(older, data.characters).player.gender, "chaton");
  assert.equal(rules.normalizeSavedGame(JSON.parse(JSON.stringify(chatonne)), data.characters).player.gender, "chatonne");
});

test("every agreement mark in the game data has a masculine and a feminine form", function () {
  const texts = [];
  (function collect(value) {
    if (typeof value === "string") texts.push(value);
    else if (value && typeof value === "object") Object.values(value).forEach(collect);
  })(data);
  const marked = texts.filter(function (text) { return text.indexOf("{") !== -1; });
  assert.ok(marked.length > 10);
  marked.forEach(function (text) {
    (text.match(/\{[^{}]*\}/g) || []).forEach(function (mark) {
      assert.equal(mark.split("|").length, 2, text);
    });
    assert.doesNotMatch(rules.agree(text, "chatonne"), /[{}|]/, text);
  });
});

test("badges are saved by id, named for a chaton or a chatonne, and older names are converted", function () {
  assert.equal(rules.agree(rules.badgeName("table-2", data.badges), "chatonne"), "Apprentie Chatte");
  assert.equal(rules.agree(rules.badgeName("table-10", data.badges), "chatonne"), "Maîtresse des Tables");
  assert.equal(rules.badgeName("table-7", data.badges), "Table de 7 maîtrisée");
  assert.equal(rules.agree(rules.badgeName("guardian", data.badges), "chaton"), "Gardien de l'Arbre à Chat");
  const saved = rules.createProfile("profile-a", data.characters[0]);
  saved.player.badges = ["Apprenti Chat", "Table de 7 maîtrisée", "Maître des Tables", "table-2", "savior"];
  assert.deepEqual(rules.normalizeSavedGame(saved, data.characters).player.badges, ["table-2", "table-7", "table-10", "savior"]);
  data.quests.filter(function (quest) { return quest.badge; }).forEach(function (quest) {
    assert.ok(data.badges[quest.badge], quest.id);
  });
  assert.deepEqual(data.quests.filter(function (quest) { return quest.badge; }).map(function (quest) { return quest.badge; }).sort(), ["bibliotheque-heritage", "champion", "collines-inventor", "foret-friend", "guardian", "mechanic", "montagnes-builder", "savior"]);
});

test("invalid saved profiles are rejected without throwing", function () {
  const valid = rules.createProfile("profile-a", data.characters[0]);
  [
    null,
    {},
    { version: 1, players: [{ id: "cat-01", hp: 100, roomId: 0 }] },
    Object.assign({}, valid, { profileId: undefined }),
    Object.assign({}, valid, { player: null }),
    Object.assign({}, valid, { player: Object.assign({}, valid.player, { hp: "100" }) }),
    Object.assign({}, valid, { player: Object.assign({}, valid.player, { roomId: 1.5 }) }),
    Object.assign({}, valid, { area: "forest" })
  ].forEach(function (saved) {
    assert.doesNotThrow(function () { rules.normalizeSavedGame(saved, data.characters); });
    assert.equal(rules.normalizeSavedGame(saved, data.characters), null);
  });
  assert.deepEqual(rules.profilesFromLegacySave({ version: 2 }, data.characters), []);
});

test("a new dungeon run restarts from the entrance with every room reset", function () {
  const profile = rules.createProfile("profile-a", data.characters[0]);
  profile.player.roomId = 6;
  profile.player.visitedRooms = [1, 2, 6];
  profile.player.defeatedRooms = [2];
  profile.player.rerollUsed = true;
  profile.player.gold = 120;
  profile.bossDefeated = true;
  rules.startDungeonRun(profile, data.dungeons.arbre);
  assert.equal(profile.player.roomId, 0);
  assert.deepEqual(profile.player.visitedRooms, []);
  assert.deepEqual(profile.player.defeatedRooms, []);
  assert.equal(profile.player.rerollUsed, false);
  assert.equal(profile.bossDefeated, false);
  assert.equal(profile.dungeonInProgress, true);
  assert.equal(profile.player.gold, 120);
  rules.startDungeonRun(profile, data.dungeons.crique);
  assert.equal(profile.dungeonId, "crique");
  assert.equal(profile.player.roomId, 20);
});

test("local dates are keyed by the device calendar day", function () {
  assert.equal(rules.localDateKey(new Date(2026, 0, 5, 23, 59)), "2026-01-05");
});

function item(id) {
  return data.items.find(function (entry) { return entry.id === id; });
}

test("an enemy met again in a later dungeon uses its stronger stats there", function () {
  const mouse = rules.enemyInDungeon(data.enemies, "mouse", "arbre");
  const millMouse = rules.enemyInDungeon(data.enemies, "mouse", "collines-moulin");
  assert.equal(mouse.hp, data.enemies.mouse.hp);
  assert.equal(mouse.maxHp, mouse.hp);
  assert.ok(millMouse.hp > mouse.hp && millMouse.attackBonus > mouse.attackBonus);
  assert.equal(millMouse.maxHp, millMouse.hp);
  assert.equal(millMouse.name, mouse.name, "same enemy, same name and quest trigger");
  assert.equal(millMouse.inDungeon, undefined);
  assert.equal(data.enemies.mouse.hp, mouse.hp, "the shared data is not changed");
});

test("each equipment slot holds one item, which can be taken off and put back", function () {
  const player = rules.createProfile("profile-a", data.characters[0]).player;
  assert.deepEqual(player.equipped, { weapon: null, armor: null, charm: null });
  assert.ok(!rules.toggleEquipment(player, item("claw")), "an item not owned cannot be equipped");
  assert.ok(!rules.toggleEquipment(player, item("potion")), "a healing item has no slot");
  player.inventory.claw = 1;
  assert.ok(!rules.isEquipped(player, "claw"), "an owned item is not worn until it is equipped");
  assert.ok(rules.toggleEquipment(player, item("claw")));
  assert.ok(rules.isEquipped(player, "claw"));
  assert.ok(rules.toggleEquipment(player, item("claw")));
  assert.ok(!rules.isEquipped(player, "claw"));
  assert.equal(player.equipped.weapon, null);
});

test("equipping an item replaces the one worn in the same slot", function () {
  const player = rules.createProfile("profile-a", data.characters[0]).player;
  player.inventory = { shield: 1, shell: 1, collar: 1 };
  rules.equipItem(player, item("shield"));
  rules.equipItem(player, item("collar"));
  rules.equipItem(player, item("shell"));
  assert.ok(rules.isEquipped(player, "shell"));
  assert.ok(!rules.isEquipped(player, "shield"), "only one armor is worn");
  assert.ok(rules.isEquipped(player, "collar"), "the other slots keep their item");
});

test("the bonuses of the worn items add up, the damage bonus after the multiplication", function () {
  const player = rules.createProfile("profile-a", data.characters[0]).player;
  const items = data.items.concat([{ id: "test-hook", name: "Crochet", price: 280, slot: "weapon", attackDice: 1, damageBonus: 3 }]);
  player.inventory = { "test-hook": 1, shell: 1, collar: 1 };
  ["test-hook", "shell", "collar"].forEach(function (id) { rules.equipItem(player, items.find(function (entry) { return entry.id === id; })); });
  assert.deepEqual(rules.equipmentBonuses(player, items), { attackDice: 1, damageBonus: 3, defense: 7, crit: 1, goldBonus: 0 });
  const fight = { attack: { total: 12 }, critical: 4, damageBonus: 3 };
  assert.equal(rules.attackDamage(fight, true), 51);
  assert.equal(rules.attackDamage(fight, false), 26, "a wrong answer halves the whole hit");
  player.inventory["test-hook"] = 0;
  assert.equal(rules.equipmentBonuses(player, items).damageBonus, 0, "an item no longer owned gives nothing");
});

test("older saves keep the best worn item of each slot", function () {
  const saved = rules.createProfile("profile-a", data.characters[0]);
  delete saved.player.equipped;
  saved.player.inventory = { claw: 1, shield: 1, shell: 1, collar: 1, potion: 2 };
  saved.player.unequipped = ["collar"];
  const player = rules.normalizeSavedGame(JSON.parse(JSON.stringify(saved)), data.characters, data.items).player;
  assert.deepEqual(player.equipped, { weapon: "claw", armor: "shell", charm: null });
  assert.equal(player.inventory.shield, 1, "the other armor stays in the bag");
  assert.equal(player.unequipped, undefined);
  const again = rules.normalizeSavedGame(JSON.parse(JSON.stringify({ ...saved, player })), data.characters, data.items).player;
  assert.deepEqual(again.equipped, player.equipped, "a migrated save keeps its choices");
});

test("the croquette garden is connected to the existing dungeon", function () {
  const gardenRooms = data.rooms.filter(function (room) { return room.zone === "Jardin des Croquettes"; });
  assert.deepEqual(gardenRooms.map(function (room) { return room.id; }), [8, 9, 10]);
  assert.ok(rules.connectedRooms(3, arbreRooms).includes(8));
  assert.ok(rules.connectedRooms(8, arbreRooms).includes(9));
  assert.ok(rules.connectedRooms(9, arbreRooms).includes(10));
  assert.ok(rules.connectedRooms(10, arbreRooms).includes(5));
});

test("the garden magpie awards a valid healing item", function () {
  const magpie = data.enemies.magpie;
  assert.equal(rules.rollEnemyAttack(magpie, function () { return 0; }), magpie.attackDice + magpie.attackBonus, "each die rolls at least 1");
  assert.ok(magpie.reward > 0);
  assert.ok(data.items.some(function (item) { return item.id === magpie.rewardItem; }));
});

test("attack rolls keep the configured number of dice", function () {
  const attack = rules.rollAttack(function () { return 0.5; }, 1);
  assert.equal(attack.dice.length, 4);
  assert.equal(attack.total, 16);
  assert.equal(attack.critical, 4);
});

test("player defaults match the project combat rules", function () {
  const player = rules.createPlayer(data.characters[0]);
  assert.equal(player.hp, 100);
  assert.equal(player.maxHp, 100);
  assert.equal(player.roomId, 0);
  assert.equal(player.gold, 50);
  assert.equal(player.jobName, data.characters[0].jobName);
  assert.deepEqual(player.activeQuests, []);
  assert.deepEqual(player.completedQuests, []);
  assert.equal(player.turnsLost, undefined);
});

test("tracked quests advance only on their matching objective and stop at the target", function () {
  const active = [
    { id: "find-yarn", progress: 0, readyToClaim: false },
    { id: "master-table", progress: 0, readyToClaim: false }
  ];
  const first = rules.advanceQuestProgress(active, "find-yarn", data.quests);
  assert.deepEqual(first.becameReady, ["find-yarn"]);
  assert.deepEqual(first.activeQuests, [
    { id: "find-yarn", progress: 1, readyToClaim: true },
    { id: "master-table", progress: 0, readyToClaim: false }
  ]);
  const repeated = rules.advanceQuestProgress(first.activeQuests, "find-yarn", data.quests);
  assert.deepEqual(repeated.becameReady, []);
  assert.deepEqual(repeated.activeQuests, first.activeQuests);
  assert.deepEqual(active[0], { id: "find-yarn", progress: 0, readyToClaim: false });
});

test("claimable quest count includes only completed rewards", function () {
  assert.equal(rules.countClaimableQuests([]), 0);
  assert.equal(rules.countClaimableQuests([
    { id: "find-yarn", readyToClaim: false },
    { id: "pass-table-test", readyToClaim: true },
    { id: "defeat-boss", readyToClaim: true }
  ]), 2);
});

test("the shared game header shows gold and health", function () {
  const gameViews = {};
  vm.runInNewContext(
    fs.readFileSync(path.join(__dirname, "..", "src", "views", "common.js"), "utf8"),
    { window: { GameViews: gameViews } }
  );
  function renderHeader(canEnterDungeon) {
    return gameViews.common.renderGameHeader({
      state: { area: "village", challenge: null, winner: false },
      currentPlayer: function () { return { name: "Chaton 1", gold: 37, hp: 72, maxHp: 100 }; },
      canEnterDungeon: canEnterDungeon,
      mobileMenuOpen: false
    });
  }
  const header = renderHeader(true);

  assert.match(header, /aria-label="37 pièces d'or">.*<b>37<\/b>/);
  assert.match(header, /aria-label="72 points de vie sur 100">.*<b>72\/100<\/b>/);
  assert.doesNotMatch(header, /data-action="enter-dungeon"/);
  assert.match(header, /data-action="switch-profile"/);
});

test("every answer is typed on the paw keypad, without the device keyboard", function () {
  const gameViews = {};
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, "..", "src", "views", "common.js"), "utf8"), { window: { GameViews: gameViews } });
  const question = { left: 2, right: 3, answer: 6 };
  const keypad = gameViews.common.renderAnswerForm(question, "Répondre");
  assert.match(keypad, /inputmode="none" readonly/);
  assert.doesNotMatch(keypad, /autofocus/, "focusing the field would open the device keyboard");
  assert.equal((keypad.match(/data-keypad-key=/g) || []).length, 12);
  assert.match(keypad, /type="submit" disabled aria-label="Répondre">/, "an empty answer cannot be sent");
  assert.equal((keypad.match(/class="paw-toes"/g) || []).length, 13, "every key and the answer button are paws");
  const views = ["views/combat.js", "views/quests.js", "views/shop.js", "minijeux/cargaison/view.js", "minijeux/cartes/view.js"].map(function (file) {
    return fs.readFileSync(path.join(__dirname, "..", "src", file), "utf8");
  }).join("\n");
  assert.doesNotMatch(views, /type="number"|inputmode="numeric"/, "no screen opens the device keyboard");
  assert.doesNotMatch(fs.readFileSync(path.join(__dirname, "..", "src", "views", "common.js"), "utf8"), /type="number"/);
  const quests = fs.readFileSync(path.join(__dirname, "..", "src", "views", "quests.js"), "utf8");
  assert.match(quests, /renderAnswerForm\(question, "Valider", \{ feedback: feedback \}\)/, "the table test cheers or encourages after each answer");
  const bravo = gameViews.common.renderAnswerForm(question, "Valider", { feedback: { correct: true, left: 2, right: 9, answer: 18 } });
  assert.match(bravo, /Bravo !<\/strong><small>2 × 9 = 18/);
  assert.match(bravo, /answer-form--keypad is-cheering/);
  const almost = gameViews.common.renderAnswerForm(question, "Valider", { feedback: { correct: false, left: 2, right: 9, answer: 18 } });
  assert.match(almost, /Presque !/);
  assert.match(almost, /answer-form--keypad is-oops/);
  const retry = gameViews.common.renderKeypadFeedback({ correct: false, left: 2, right: 9, answer: 18, almost: "Essaie encore !" });
  assert.match(retry, /Presque !<\/strong><small>Essaie encore !<\/small>/, "a question asked again does not give its answer away");
  const app = fs.readFileSync(path.join(__dirname, "..", "src", "app.js"), "utf8");
  assert.equal((app.match(/showAnswerFeedback\(/g) || []).length, 7, "quiz, combat, bargaining, errands, cargo and cards cheer or show the right result");
});

test("every classroom table has a lesson: the idea, tricks and results to remember", function () {
  const gameViews = {};
  const context = { window: { GameViews: gameViews } };
  ["common.js", "quests.js"].forEach(function (file) {
    vm.runInNewContext(fs.readFileSync(path.join(__dirname, "..", "src", "views", file), "utf8"), context);
  });
  for (let table = 1; table <= 10; table += 1) {
    const lesson = data.lessons[table];
    assert.ok(lesson && lesson.idea && lesson.story && lesson.joke && lesson.trap, "table " + table + " has its idea, story, joke and trap");
    assert.ok(lesson.tricks.length >= 2, "table " + table + " has tricks");
    assert.ok(lesson.remember.length >= 1, "table " + table + " has results to remember");
    lesson.remember.forEach(function (fact) { assert.equal(fact[0], table, "remembered facts belong to table " + table); });
  }
  const player = { name: "Chaton 1", unlockedTables: [] };
  function lessonPage(tab) {
    return gameViews.quests.renderTableLesson({
      classroom: data.classroom, lessons: data.lessons, state: { log: [] }, currentPlayer: function () { return player; }
    }, { table: 7, tab: tab });
  }
  const page = lessonPage();
  assert.match(page, /lesson-card/);
  assert.equal((page.match(/data-action="lesson-tab"/g) || []).length, 4, "course, tricks, by heart and the whole table");
  assert.match(page, /lesson-tab active"[^>]*data-tab="course"/, "the lesson opens on the course");
  assert.match(page, /Le cours/);
  assert.doesNotMatch(page, /Les astuces<\/h3>/, "one part at a time");
  assert.equal((page.match(/class="lesson-group"/g) || []).length, 7, "the course pictures seven bundles of two");
  assert.match(page, /Une petite histoire/);
  assert.match(page, /La blague de Miaouline/);
  assert.match(lessonPage("tricks"), /Les astuces<\/h3>/);
  assert.match(lessonPage("tricks"), /Le piège/);
  assert.match(lessonPage("remember"), /Comment les apprendre/);
  assert.match(lessonPage("remember"), /<b>7 × 8 = 56<\/b>/);
  assert.equal((lessonPage("table").match(/classroom-fact"/g) || []).length, 10, "the whole table on paw prints");
  assert.match(lessonPage("unknown"), /lesson-tab active"[^>]*data-tab="course"/);
  assert.match(page, /paw-key paw-key--start" type="button" data-action="start-table-test"/);
  assert.match(page, /data-action="start-table-test"/);
});

test("the village shows its tabs, places and claimable reward badges", function () {
  const gameViews = {};
  const context = { window: { GameViews: gameViews } };
  VILLAGE_VIEW_FILES.forEach(function (file) {
    vm.runInNewContext(fs.readFileSync(path.join(__dirname, "..", "src", file), "utf8"), context);
  });
  const player = {
    name: "Chaton 1", image: "chat.png", jobImage: "chat.png", jobName: "Épéiste",
    hp: 100, maxHp: 100, gold: 50, xp: 0, level: 1, inventory: {}, badges: [],
    activeQuests: [], completedQuests: [], heardConversations: [], unlockedTables: [], completedDungeons: {},
    cardWins: {}, cardCollection: {}, cardDeck: {}, completedMosaics: {}, completedCargo: {}, completedDeliveries: {}, completedCroquettes: {}, croquettesBest: {}, parrotDone: [],
    dailyQuests: { date: "2026-12-15", ids: ["daily-mouse", "daily-quiz", "daily-yarn"], claimed: [] }
  };
  let village = data.villages[0];
  let villageShopItemId = null;
  let liveMosaic = null;
  let liveCargo = null;
  let shopCooldown = false;
  let catPage = null;
  function renderVillage(activeQuests, mobileView, villageLocation, tavernTab, conversationId, conversationLine) {
    player.activeQuests = activeQuests;
    return gameViews.village({
      villagerPortraits: data.villagerPortraits, leftFacingPortraits: data.leftFacingPortraits, conversations: data.conversations,
      notebook: data.notebook,
      tavernTab: tavernTab || "quests",
      conversationId: conversationId || null,
      conversationLine: conversationLine || 0,
      state: { area: "village", villageId: village.id, villageLocation: villageLocation || "square", villageShopId: villageShopItemId ? "yarnshop" : village.shopIds[0], player: player, log: [] },
      shops: data.shops,
      villages: data.villages,
      village: village,
      dungeon: data.dungeons[village.dungeonId],
      items: data.items,
      quests: data.quests,
      tavern: village.tavern,
      classroom: data.classroom,
      lessons: data.lessons,
      workshop: data.workshop,
      mosaic: liveMosaic,
      mosaicRules: mosaic,
      quay: data.quay,
      cargo: liveCargo,
      cargoRules: cargo,
      miniGames: require("../src/minijeux/launcher.js"),
      cardsRules: require("../src/minijeux/cartes/rules.js"), cardsCollection: require("../src/minijeux/cartes/collection.js"),
      deliveryRules: require("../src/minijeux/livraison/rules.js"), riddleRules: require("../src/minijeux/enigmes/rules.js"),
      houseRules: require("../src/minijeux/maison/rules.js"), parrotRules: require("../src/minijeux/perroquet/rules.js"),
      croquettesRules: require("../src/minijeux/croquettes/rules.js"),
      cardsDeck: { view: "deck", filter: null, selectedId: "milo", confirmReset: false }, catPage: catPage, skill: data.skills.epeiste,
      rules: rules,
      badges: data.badges,
      mobileView: mobileView || "village",
      currentPlayer: function () { return player; },
      inventoryCount: function (owner, itemId) { return owner.inventory[itemId] || 0; },
      isEquipment: function (item) { return Boolean(rules.slotOf(item)); },
      isEquipped: function (owner, itemId) { return rules.isEquipped(owner, itemId); },
      selectedItemId: null,
      selectedShopItemId: villageShopItemId,
      shopCooldown: shopCooldown,
      playerDiscount: function () { return 0; }
    }, player);
  }

  const villagePage = renderVillage([]);
  assert.match(renderVillage([], "quests"), /quest-log-dungeon" type="button" data-action="enter-dungeon"/);
  assert.doesNotMatch(villagePage, /village-place-badge/);
  assert.match(villagePage, /data-view="village" aria-current="page"/);
  ["village", "carte", "quests", "cat"].forEach(function (tab) {
    assert.match(villagePage, new RegExp('data-action="mobile-view" data-view="' + tab + '"'));
  });
  assert.doesNotMatch(villagePage, /data-view="items"/, "the bag is on the cat page");
  ["village-market", "village-tavern", "village-classroom", "village-workshop"].forEach(function (action) {
    assert.match(villagePage, new RegExp('data-action="' + action + '"'));
  });
  const placeImages = Array.from(villagePage.matchAll(/<img src="(assets\/visuel\/game\/village\/place-[^"]+)"/g), function (match) { return match[1]; });
  assert.ok(placeImages.length >= 2, "the market and tavern cards show their icon");
  placeImages.forEach(function (file) {
    assert.ok(fs.existsSync(path.join(__dirname, "..", file)), file + " is missing");
  });

  const ready = [{ id: "find-yarn", progress: 1, readyToClaim: true }];
  assert.match(renderVillage(ready), /village-place-badge[^>]*>1</);
  assert.match(renderVillage(ready), /aria-label="Quêtes : 1 récompense à réclamer"/);
  assert.match(renderVillage([
    { id: "find-yarn", progress: 1, readyToClaim: true },
    { id: "master-table", progress: 1, readyToClaim: true }
  ]), /aria-label="La Taverne des Pelotes\. 2 récompenses à réclamer\."/);

  const classroomPage = renderVillage([], "village", "classroom");
  assert.equal((classroomPage.match(/data-table="\d+"/g) || []).length, 10, "the classroom lists the ten tables directly");
  assert.doesNotMatch(classroomPage, /classroom-open/);

  const tavernPage = renderVillage([], "village", "tavern");
  assert.match(tavernPage, /Le tableau des quêtes/);
  assert.doesNotMatch(tavernPage, /minigame-open/, "the tavern keeps the stories and the quests");
  assert.doesNotMatch(renderVillage([]), /data-game-id="taverne"/, "the restaurant waits for the first quest");
  player.completedQuests.push("find-yarn");
  ["village", "carte"].forEach(function (view) {
    assert.match(renderVillage([], view), /data-action="minigame-open"[^>]*data-game-id="taverne"/, "the restaurant is a place of the village: " + view);
    assert.match(renderVillage([], view), /data-action="minigame-open"[^>]*data-game-id="patrouille"/, "so is the patrol: " + view);
  });
  assert.doesNotMatch(renderVillage([], "village", "tavern"), /minigame-open/);
  player.completedQuests.pop();
  assert.doesNotMatch(tavernPage, /data-quest-id="find-yarn"/, "story quests wait for their conversation");
  assert.match(tavernPage, /Écoute les conversations/);
  assert.match(tavernPage, /data-action="quest-detail" data-quest-id="daily-mouse"/);
  assert.match(tavernPage, /data-action="tavern-tab" data-tab="talk"[^>]*>👂 Écouter <i class="count-badge"/);
  const talkPage = renderVillage([], "village", "tavern", "talk");
  assert.match(talkPage, /data-action="open-conversation" data-conversation-id="welcome"/);
  assert.doesNotMatch(talkPage, /data-conversation-id="garden"/, "locked conversations stay hidden");
  const firstLine = renderVillage([], "village", "tavern", "talk", "welcome");
  assert.match(firstLine, /stage-bubble--left"><strong>Tavernier Moustache<\/strong><span>Oh !/);
  assert.match(firstLine, /stage-character is-speaking is-mirrored" src="[^"]*pnj-tavernier\.webp"/, "Moustache, drawn looking left, turns to Mitaine");
  assert.match(firstLine, /stage-character  is-mirrored" src="[^"]*pnj-mamie-mitaine\.webp"[^>]*>\s*<span class="stage-thinking"/, "Mitaine turns to Moustache and is about to answer");
  assert.match(firstLine, /La parole est à<\/small>Mamie Mitaine/);
  assert.match(renderVillage([], "village", "tavern", "talk", "welcome", 2), /Encore un mot de<\/small>Tavernier Moustache/);
  data.leftFacingPortraits.forEach(function (file) { assert.ok(fs.existsSync(path.join(__dirname, "..", file)), file); });
  assert.doesNotMatch(firstLine, /show-tavern-quests|data-action="tavern-tab"/, "the quest waits for the last line");
  assert.match(renderVillage([], "village", "tavern", "talk", "welcome", 1), /stage-bubble--right"><strong>Mamie Mitaine/);
  const lastLine = renderVillage([], "village", "tavern", "talk", "welcome", 3);
  assert.match(lastLine, /data-action="show-tavern-quests">[\s\S]*Quête au tableau<\/small>La pelote porte-bonheur/);
  assert.doesNotMatch(lastLine, /data-action="conversation-next"/);
  data.conversations.forEach(function (conversation) {
    conversation.lines.forEach(function (line, index) {
      const seats = gameViews.quests.conversationSeats(conversation.lines, index);
      assert.ok(seats.includes(line.speaker) && seats[0] !== seats[1], conversation.id + ", line " + index);
      if (index) assert.ok(seats.includes(conversation.lines[index - 1].speaker), conversation.id + ": the previous speaker stays");
    });
  });
  player.heardConversations = ["welcome"];
  assert.match(renderVillage([], "village", "tavern"), /data-action="quest-detail" data-quest-id="find-yarn"/);
  assert.match(renderVillage(ready, "quests"), /data-action="claim-quest" data-quest-id="find-yarn"/);
  assert.match(renderVillage([], "carte"), /data-action="enter-dungeon" style="[^"]*"\s+aria-label/);
  const kittenPage = renderVillage(ready, "cat");
  assert.match(kittenPage, /Mon Chaton/);
  ["bag", "quests", "games", "notebook"].forEach(function (id) { assert.match(kittenPage, new RegExp('data-action="cat-page" data-page="' + id + '" >'), id + " opens from the kitten page"); });
  assert.match(kittenPage, /data-page="cards" disabled/, "the cards wait for the Mouse King");
  assert.match(kittenPage, /1 récompense à prendre !/);
  assert.match(kittenPage, /cat-skill[\s\S]*Estoc<\/strong>Le prochain coup fait des dégâts doublés\./, "the sheet tells the skill of the job");
  catPage = "games";
  assert.match(renderVillage([], "cat"), /game-log-row is-locked[\s\S]*Le royaume des territoires/);
  const heroQuests = player.completedQuests;
  player.completedQuests = ["find-yarn", "mouse-king"];
  player.completedMosaics = { coussin: 2 };
  player.cardWins = { clawsmith: 1 };
  const gamesPage = renderVillage([], "cat");
  assert.match(gamesPage, /Les mosaïques<\/strong>\s*<small>1 mosaïque terminée/);
  assert.match(gamesPage, /1 commerçant battu aux cartes/);
  assert.match(gamesPage, /La Forge de Brindille<\/strong>/);
  assert.doesNotMatch(gamesPage, /📍 [^<]*Port/, "a village not reached yet stays secret");
  catPage = "cards";
  assert.match(renderVillage([], "cat"), /24\/24[\s\S]*data-action="cards-remove"/, "the deck is built on the kitten page");
  catPage = "quests";
  assert.match(renderVillage(ready, "cat"), /data-action="cat-home"[\s\S]*data-action="claim-quest" data-quest-id="find-yarn"/);
  catPage = null;
  player.completedQuests = heroQuests;
  player.completedMosaics = {};
  assert.match(renderVillage([], "carte"), /data-action="village-workshop"/);
  const workshopPage = renderVillage([], "village", "workshop");
  assert.match(workshopPage, /Milo le tricoteur/);
  assert.doesNotMatch(workshopPage, /Rouille-Poil/);
  assert.equal((workshopPage.match(/data-action="mosaic-open"/g) || []).length, 10);
  assert.match(workshopPage, /data-level-id="coussin" disabled/, "the first mosaic waits for the yarn quest");
  assert.match(workshopPage, /Termine la quête « La pelote porte-bonheur » pour l&#39;ouvrir/);
  player.unlockedTables = [2];
  assert.match(renderVillage([], "village", "workshop"), /data-level-id="coussin" >/);
  liveMosaic = { levelId: "coussin", phase: "play", run: mosaic.createRun(mosaic.LEVELS[0]), running: false, notice: null, reward: null };
  const livePage = renderVillage([], "village", "workshop");
  assert.match(livePage, /--picture:url\('src\/minijeux\/mosaique\/images\/planche-04-haut-droite-tavernier\.webp'\)/);
  assert.doesNotMatch(livePage, /is-revealed/, "the portrait stays hidden before the first pixel");
  assert.match(livePage, /data-action="mosaic-add" data-mouse-id="\d+" +aria-label="Envoyer la souris rouge 2 × 8">2 × 8</);
  assert.match(livePage, /data-action="mosaic-toggle" disabled>Lancer les souris/);
  mosaic.sendMouse(liveMosaic.run, 0);
  assert.match(renderVillage([], "village", "workshop"), /<b>2 × 6<\/b><small>reste 12<\/small><small>Prête/);
  assert.match(renderVillage([], "village", "workshop"), /class="mosaic-mouse is-entering" data-mouse-id="0" style="--r:0;--c:0"><span class="mosaic-mouse-body mouse-R">/);
  liveMosaic = null;
  player.completedMosaics = { coussin: 1 };
  assert.match(renderVillage([], "village", "workshop"), /portrait de Tavernier Moustache/);
  player.unlockedTables = [];
  player.completedMosaics = {};
  assert.doesNotMatch(villagePage, /Équipe/);
  catPage = "bag";
  assert.match(renderVillage([], "items"), /Aucun autre équipement/);
  const shopPage = renderVillage([], "village", "shop");
  assert.match(shopPage, /data-action="select-shop-item" data-item-id="potion"/);
  assert.match(shopPage, /data-action="shop-buy" data-item-id="potion" >Acheter<small>30 pièces/);
  assert.match(shopPage, /data-action="shop-bargain" data-item-id="potion" >Négocier<small>24 pièces si tu réussis/);
  player.inventory = { potion: 1 };
  assert.match(renderVillage([], "village", "shop"), /data-action="shop-buy" data-item-id="potion" >Acheter/, "healing items can be bought again");
  shopCooldown = true;
  assert.match(renderVillage([], "village", "shop"), /data-item-id="potion" disabled>Acheter[\s\S]*data-item-id="potion" disabled>Négocier/, "the buttons rest just after a purchase");
  shopCooldown = false;
  village = data.villages[0];
  player.inventory = { collar: 1 };
  player.equipped = { weapon: null, armor: null, charm: "collar" };
  villageShopItemId = "collar";
  const ownedShopPage = renderVillage([], "village", "shop");
  assert.match(ownedShopPage, /disabled>Collier magique déjà possédé/);
  assert.doesNotMatch(ownedShopPage, /data-action="shop-(buy|bargain)"/);
  const bagPage = renderVillage([], "items");
  assert.match(bagPage, /data-action="toggle-equip" data-item="collar">Retirer/);
  assert.match(bagPage, /class="bag-slot active is-owned"[^>]*data-item="collar"[^>]*aria-label="Collier magique, Porte-bonheur porté"/);
  player.equipped = { weapon: null, armor: null, charm: null };
  assert.match(renderVillage([], "items"), /data-action="toggle-equip" data-item="collar">Équiper/);
  player.inventory = {};
  villageShopItemId = null;

  assert.doesNotMatch(villagePage, /data-action="travel"/, "trips start from the map, not from the square");
  const map = renderVillage([], "carte");
  assert.match(map, /data-action="world-open"/, "one travel sign on the map");
  assert.match(map, /class="map-scenery"/, "the first village has its own scenery");
  assert.doesNotMatch(map, /data-action="travel"/, "trips start from the map of the kingdom");
  player.unlockedTables = [2, 3, 4, 5];
  village = data.villages[1];
  const portPage = renderVillage([], "village");
  assert.match(portPage, /Port des Moustaches/);
  assert.match(portPage, /data-action="village-quay"/, "the port has its quay");
  assert.doesNotMatch(villagePage, /data-action="village-quay"/, "the village of the kittens has no quay");
  const quayPage = renderVillage([], "village", "quay");
  assert.match(quayPage, /Matelot Bigorneau/);
  assert.match(quayPage, /data-action="cargo-open" data-level-id="barque" >/, "the first boat sails with the table of 5");
  assert.match(quayPage, /data-level-id="canot" disabled/);
  liveCargo = { levelId: "barque", phase: "play", run: cargo.createRun(cargo.LEVELS[0], function () { return 0; }), running: false, reward: null };
  const holdPage = renderVillage([], "village", "quay");
  assert.match(holdPage, /data-cargo-board/);
  assert.match(holdPage, /Commande<\/small><b>5 × 3 = 15/);
  assert.match(holdPage, /data-action="cargo-toggle">Larguer les pelotes !/);
  assert.match(holdPage, /data-action="cargo-move" data-dx="-1" aria-label="Vers la gauche" disabled/, "the paws wait for the start");
  liveCargo.phase = "question";
  liveCargo.run.lots = 5;
  assert.match(renderVillage([], "village", "quay"), /data-keypad-form/, "the count is typed with the paw keypad");
  liveCargo = null;
  assert.doesNotMatch(portPage, /data-action="village-classroom"/, "the port has no classroom");
  assert.match(renderVillage([], "carte"), /data-action="world-open"/);
  assert.match(renderVillage([], "village", "market"), /data-shop-id="harbor"/);
  assert.doesNotMatch(renderVillage([], "village", "market"), /data-shop-id="fishmonger"/);
  const portTalk = renderVillage([], "village", "tavern", "talk");
  assert.match(portTalk, /data-conversation-id="port-welcome"/);
  assert.doesNotMatch(portTalk, /data-conversation-id="welcome"/, "each tavern has its own conversations");
  assert.doesNotMatch(renderVillage([], "village", "tavern"), /data-quest-id="find-yarn"/, "village story stays at its own tavern");
  assert.match(renderVillage([], "carte"), /La Crique des Moustaches/);
});

test("every village has its illustrated map, and a road between all its places", function () {
  const gameViews = {};
  const context = { window: { GameViews: gameViews } };
  VILLAGE_VIEW_FILES.forEach(function (file) {
    vm.runInNewContext(fs.readFileSync(path.join(__dirname, "..", "src", file), "utf8"), context);
  });
  const games = require("../src/minijeux/launcher.js").GAMES;
  data.villages.forEach(function (village) {
    const map = gameViews.mapVillages.village(village.id);
    assert.match(map.scenery, /class="map-scenery"/, village.id);
    assert.doesNotMatch(map.scenery, /undefined|NaN/, village.id);
    const expected = ["square", "market", "tavern", "dungeon", "travel"].concat(
      village.classroom ? ["classroom"] : [],
      (village.places || []).map(function (place) { return place.kind; }),
      games.filter(function (game) { return game.villages && game.villages[village.id]; }).map(function (game) { return game.kind; }));
    assert.deepEqual(Object.keys(map.spots).sort(), expected.sort(), village.id + " has one spot for each place");
    expected.forEach(function (from) {
      expected.filter(function (to) { return to !== from; }).forEach(function (to) {
        const road = gameViews.mapVillages.route(village.id, from, to);
        assert.deepEqual(Array.from(road[0]), Array.from(map.spots[from].stop));
        assert.deepEqual(Array.from(road[road.length - 1]), Array.from(map.spots[to].stop));
        gameViews.mapWalk.smooth(road).forEach(function (point) {
          assert.ok(point[0] > 0 && point[0] < map.width && point[1] > 0 && point[1] < map.height, village.id + ": the kitten stays on the map from " + from + " to " + to);
        });
      });
    });
    if (village.id !== "chatons") {
      const road = gameViews.mapDrawings.KINGDOM.route("chatons", village.id);
      const back = gameViews.mapDrawings.KINGDOM.route(village.id, "chatons");
      assert.ok(road.length >= 3, village.id);
      assert.deepEqual(Array.from(back).reverse().map(String), Array.from(road).map(String), "the same road back");
    }
  });
});

test("the kitten reaches its goal even when the paw sound fails", function () {
  const gameViews = {};
  const frames = [];
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, "../src/views/map-walk.js"), "utf8"), {
    window: { GameViews: gameViews, performance: { now: function () { return 0; } }, requestAnimationFrame: function (frame) { frames.push(frame); } }
  });
  const kitten = { isConnected: true, style: {} };
  const sides = [];
  let failures = 0;
  let arrived = null;
  gameViews.mapWalk.walk(kitten, {
    points: [[200, 400], [100, 300]], width: 400, height: 700,
    onTurn: function (side) { sides.push(side); },
    onStep: function () { throw new Error("no sound"); },
    onEnd: function (value) { arrived = value; }
  });
  for (let now = 0; frames.length && now < 5000; now += 16) {
    try { frames.shift()(now); } catch (error) { failures += 1; }
  }
  assert.ok(failures > 1, "the sound was tried at each step");
  assert.equal(arrived, true);
  assert.deepEqual(sides, ["gauche"]);
  assert.equal(parseFloat(kitten.style.left), 25);
  assert.equal(Math.round(parseFloat(kitten.style.top)), 43);
});

test("the map of the kingdom shows every village, what it holds and the trips", function () {
  const gameViews = {};
  const context = { window: { GameViews: gameViews } };
  VILLAGE_VIEW_FILES.forEach(function (file) {
    vm.runInNewContext(fs.readFileSync(path.join(__dirname, "..", "src", file), "utf8"), context);
  });
  const player = rules.createPlayer(data.characters[0]);
  const show = function (selectedId, currentId) {
    return gameViews.worldMap({
      rules: rules, villages: data.villages, dungeons: data.dungeons, miniGames: require("../src/minijeux/launcher.js"),
      placeDefaults: { workshop: data.workshop, quay: data.quay, post: data.post, silo: data.silo, salon: data.salon, house: data.house },
      village: data.villages.find(function (village) { return village.id === (currentId || "chatons"); })
    }, player, selectedId).replace(/&#0?39;/g, "'");
  };
  const start = show("chatons");
  data.villages.forEach(function (village) {
    assert.ok(gameViews.mapDrawings.landmark(village.id), village.id + " has its drawing");
    assert.match(start, new RegExp('data-action="world-select" data-village-id="' + village.id + '"'));
  });
  assert.match(start, /Tu es ici\./);
  assert.match(start, /La Taverne des Pelotes/);
  assert.match(start, /Atelier des Mosaïques/);
  assert.match(start, /1 lieu à découvrir/, "the restaurant is still to be found");
  assert.doesNotMatch(start, /data-action="travel"/, "no trip to the village where the child already is");
  assert.match(show("port"), /Réussis l'épreuve de la table de 5 pour embarquer/);
  assert.doesNotMatch(show("port"), /data-action="travel"/, "the port waits for the table of 5");

  player.unlockedTables = [2, 3, 4, 5];
  assert.match(show("port"), /Le bateau t'attend au quai\./);
  assert.match(show("port"), /data-action="travel" data-village-id="port">Partir pour Port des Moustaches/);
  Object.keys(data.dungeons).forEach(function (id) { player.completedDungeons[id] = 1; });
  data.villages.forEach(function (village) {
    assert.match(show(village.id, village.id === "chatons" ? "port" : "chatons"), new RegExp('data-action="travel" data-village-id="' + village.id + '"'));
  });
  assert.match(show("collines"), /La route des Collines t'attend\./, "the hills are reached on foot");
  assert.match(show("chatons"), /Arbre à Chat <b aria-label="donjon terminé">✓/);
});

test("tracked quests have unique ids, valid targets, and temporary coin rewards", function () {
  assert.equal(new Set(data.quests.map(function (quest) { return quest.id; })).size, data.quests.length);
  data.quests.forEach(function (quest) {
    assert.ok(quest.name);
    assert.ok(quest.description);
    assert.ok(quest.target > 0);
    assert.ok(quest.reward > 0);
    assert.ok(quest.trigger);
  });
  const app = fs.readFileSync(path.join(__dirname, "..", "src", "app.js"), "utf8");
  assert.match(app, /progressQuests\(player, room\.treasure\.trigger\)/);
  assert.match(app, /progressQuests\(player, room\.visit\.trigger\)/);
  assert.match(app, /progressQuests\(player, "complete-" \+ dungeon\.id\)/);
  const emitted = Array.from(app.matchAll(/progressQuests\(player, "([^"]+)"\)/g)).map(function (match) { return match[1]; })
    .concat(Object.keys(data.enemies).map(function (key) { return "defeat-" + key; }))
    .concat(Object.keys(data.dungeons).map(function (id) { return "complete-" + id; }))
    .concat(data.rooms.filter(function (room) { return room.treasure; }).map(function (room) { return room.treasure.trigger; }))
    .concat(data.rooms.filter(function (room) { return room.visit; }).map(function (room) { return room.visit.trigger; }))
    .concat(/progressQuests\(player, "pass-table-" \+ challenge\.table\)/.test(app) ? [2, 3, 4, 5, 6, 7, 8, 9, 10].map(function (table) { return "pass-table-" + table; }) : [])
    .concat(/progressQuests\(player, quest\.trigger\)/.test(app) ? data.quests.filter(function (quest) { return quest.errand; }).map(function (quest) { return quest.trigger; }) : []);
  data.quests.forEach(function (quest) {
    assert.ok(emitted.includes(quest.trigger), quest.id + " uses a trigger the game never sends: " + quest.trigger);
  });
  const chapters = function (villageId) {
    return data.quests.filter(function (quest) { return quest.type === "story" && (quest.villageId || "chatons") === villageId; })
      .map(function (quest) { return quest.chapter; });
  };
  assert.deepEqual(chapters("chatons"), [1, 2, 3, 4, 5, 6, 7]);
  assert.deepEqual(chapters("port"), [1, 2, 3, 4]);
  assert.ok(data.quests.filter(function (quest) { return quest.type === "daily" && !quest.villageId; }).length >= 3);
  data.quests.filter(function (quest) { return quest.type === "side"; }).forEach(function (quest) {
    assert.ok(data.conversations.some(function (entry) { return entry.questId === quest.id; }), quest.id + " is revealed by a conversation");
  });
});

test("each story chapter is revealed by a conversation unlocked by the previous chapter", function () {
  data.villages.forEach(function (village) {
    const story = data.quests.filter(function (quest) { return quest.type === "story" && (quest.villageId || "chatons") === village.id; });
    story.forEach(function (quest, index) {
      const conversation = data.conversations.find(function (entry) { return entry.questId === quest.id; });
      assert.ok(conversation, quest.id + " has no conversation");
      assert.equal(conversation.villageId || "chatons", village.id);
      assert.deepEqual(conversation.unlock, index === 0 ? "start" : { quest: story[index - 1].id });
    });
  });
  assert.equal(new Set(data.conversations.map(function (entry) { return entry.id; })).size, data.conversations.length);
  data.conversations.forEach(function (conversation) {
    assert.ok(conversation.lines.length > 0 && conversation.lines.every(function (line) { return line.speaker && line.text; }));
  });
});

test("the first arc has seven chapters, three of them won with the tables of 2, 3 and 4", function () {
  const arc = data.quests.filter(function (quest) { return quest.type === "story" && !quest.villageId; });
  assert.deepEqual(arc.map(function (quest) { return quest.chapter; }), [1, 2, 3, 4, 5, 6, 7]);
  assert.deepEqual(arc.map(function (quest) { return quest.trigger; }).filter(function (trigger) { return /^pass-table-/.test(trigger); }),
    ["pass-table-2", "pass-table-3", "pass-table-4"]);
  const king = data.enemies.boss;
  assert.ok(king.lines.length >= 3 && /Quand j'étais petit/.test(king.lines.join(" ")), "the king tells his past during the fight");
  assert.match(king.defeatLine, /je garde ma couronne/);
  assert.doesNotMatch(king.trophyName, /couronne/, "the king keeps his crown");
});

test("conversations unlock with progression", function () {
  const player = rules.createPlayer(data.characters[0]);
  const byId = function (id) { return data.conversations.find(function (entry) { return entry.id === id; }); };
  assert.ok(rules.conversationUnlocked(byId("welcome"), player));
  assert.ok(!rules.conversationUnlocked(byId("garden"), player));
  assert.ok(!rules.conversationUnlocked(byId("lost-hat"), player));
  player.completedQuests.push("find-yarn", "first-hideouts");
  player.dungeonsCompleted = 1;
  player.level = 2;
  player.badges.push("Apprenti Chat");
  ["garden", "lost-hat", "shining-yarn", "market-rumor"].forEach(function (id) {
    assert.ok(rules.conversationUnlocked(byId(id), player), id);
  });
  assert.ok(!rules.conversationUnlocked(byId("sea-call"), player));
  player.unlockedTables.push(2, 3, 4);
  assert.ok(!rules.conversationUnlocked(byId("sea-call"), player));
  player.unlockedTables.push(5);
  assert.ok(rules.conversationUnlocked(byId("sea-call"), player), "Matelot Bigorneau talks about the port once the table of 5 is won");
});

test("the port opens with the table of 5 and offers its daily quests only then", function () {
  const player = rules.createPlayer(data.characters[0]);
  const port = data.villages.find(function (village) { return village.id === "port"; });
  const portDaily = data.quests.find(function (quest) { return quest.id === "daily-crab"; });
  assert.ok(!rules.villageUnlocked(port, player));
  assert.ok(!rules.questAvailable(portDaily, player, data.villages));
  assert.ok(rules.questAvailable(data.quests.find(function (quest) { return quest.id === "daily-mouse"; }), player, data.villages));
  player.completedDungeons = { arbre: 3 };
  player.unlockedTables = [2, 3, 4];
  assert.ok(!rules.villageUnlocked(port, player), "completing the tree is not enough");
  player.unlockedTables.push(5);
  assert.ok(rules.villageUnlocked(port, player));
  assert.ok(rules.questAvailable(portDaily, player, data.villages));
  assert.ok(data.dungeons[port.dungeonId]);
  port.shopIds.forEach(function (shopId) { assert.ok(data.shops.some(function (shop) { return shop.id === shopId; })); });
  assert.ok(fs.existsSync(path.join(__dirname, "..", port.tavern.portrait)));
});

test("the tavern shows heard story chapters and today's daily quests", function () {
  const player = rules.createPlayer(data.characters[0]);
  rules.refreshDailyQuests(player, "2026-12-15", data.quests, "profile-a");
  const ids = function () { return rules.tavernQuests(player, data.quests, data.conversations).map(function (quest) { return quest.id; }); };
  assert.deepEqual(ids(), player.dailyQuests.ids.slice().sort(function (a, b) {
    return data.quests.findIndex(function (q) { return q.id === a; }) - data.quests.findIndex(function (q) { return q.id === b; });
  }));
  player.heardConversations.push("welcome");
  assert.equal(ids()[0], "find-yarn");
  player.completedQuests.push("find-yarn");
  assert.ok(!ids().includes("find-yarn"), "claimed story quests leave the board");
});

test("daily quests are stable within a day and renewed the next day", function () {
  const player = rules.createPlayer(data.characters[0]);
  assert.ok(rules.refreshDailyQuests(player, "2026-12-15", data.quests, "profile-a"));
  const first = player.dailyQuests.ids.slice();
  assert.equal(first.length, 3);
  assert.equal(new Set(first).size, 3);
  assert.ok(!rules.refreshDailyQuests(player, "2026-12-15", data.quests, "profile-a"));
  assert.deepEqual(player.dailyQuests.ids, first);
  player.activeQuests = [
    { id: first[0], progress: 0, readyToClaim: false },
    { id: first[1], progress: 1, readyToClaim: true },
    { id: "find-yarn", progress: 0, readyToClaim: false }
  ];
  player.dailyQuests.claimed.push(first[2]);
  assert.equal(rules.questStatus(player, data.quests.find(function (q) { return q.id === first[2]; })).id, "done");
  rules.refreshDailyQuests(player, "2026-12-16", data.quests, "profile-a");
  assert.deepEqual(player.activeQuests.map(function (active) { return active.id; }), [first[1], "find-yarn"],
    "unfinished daily quests expire, completed ones stay claimable");
  assert.deepEqual(player.dailyQuests.claimed, []);
});

test("table tests unlock in order from 2 to 10", function () {
  assert.equal(rules.nextTable([]), 2);
  assert.equal(rules.nextTable([1, 2, 3]), 4);
  assert.equal(rules.nextTable([2, 4]), 3);
  assert.equal(rules.nextTable([2, 3, 4, 5, 6, 7, 8, 9, 10]), null);
});

test("negotiating takes a fifth off the price, or adds a tenth after a wrong answer", function () {
  assert.equal(rules.bargainPrice(30, true), 24);
  assert.equal(rules.bargainPrice(30, false), 33);
  assert.equal(rules.bargainPrice(15, true), 12);
  assert.equal(rules.bargainPrice(15, false), 16);
  data.items.filter(function (item) { return item.price; }).forEach(function (item) {
    assert.ok(rules.bargainPrice(item.price, true) < item.price && rules.bargainPrice(item.price, false) > item.price, item.id + " is worth negotiating, with a risk");
  });
});

test("every merchant answers the three questions of the Dialogue tab", function () {
  data.shops.forEach(function (shop) {
    ["craft", "village", "tip"].forEach(function (topic) { assert.ok(shop.talk[topic], shop.id + " answers " + topic); });
  });
});

test("equipment, items and badges share the same tiles and card on the kitten page", function () {
  const gameViews = {};
  const context = { window: { GameViews: gameViews } };
  ["common.js", "character.js"].forEach(function (file) {
    vm.runInNewContext(fs.readFileSync(path.join(__dirname, "..", "src", "views", file), "utf8"), context);
  });
  const player = rules.createPlayer(data.characters[0]);
  player.inventory = { claw: 1, hook: 1, potion: 2 };
  player.equipped = { weapon: "claw", armor: null, charm: null };
  player.badges = ["table-3", "savior"];
  function page(tab, selected) {
    return gameViews.character.renderCat({
      state: { area: "village" }, items: data.items, quests: data.quests, badges: data.badges, notebook: data.notebook, conversations: data.conversations,
      rules: rules, catPage: "bag", bagTab: tab, selectedItemId: selected, isEquipped: rules.isEquipped
    }, player);
  }
  const detail = function (html) { return /<article class="item-detail[\s\S]*?<\/article>/.exec(html)[0]; };

  const equipment = page("equipment", null);
  assert.equal((equipment.match(/data-action="select-item" data-item="claw"/g) || []).length, 1, "a worn item is shown once, in its slot");
  assert.doesNotMatch(equipment, /data-item="potion"/, "heals are in their own tab");
  assert.match(detail(equipment), /Arme portée[\s\S]*data-action="toggle-equip" data-item="claw">Retirer/);
  assert.match(detail(page("equipment", "hook")), /data-item="hook">Équiper[\s\S]*Remplace : Griffe acérée\./);
  assert.doesNotMatch(detail(page("equipment", "slot-armor")), /<button/, "an empty slot has nothing to take off");

  assert.match(detail(page("items", null)), /2 dans le sac[\s\S]*data-action="use-item" data-item="potion" disabled[\s\S]*tous tes PV/);

  const badgePage = page("badges", "table-3");
  const badgeCount = 9 + data.quests.filter(function (quest) { return quest.badge; }).length;
  assert.equal((badgePage.match(/class="bag-slot /g) || []).length, badgeCount);
  assert.match(badgePage, new RegExp("2 / " + badgeCount));
  assert.match(detail(badgePage), /Gagné<[\s\S]*Griffe Affûtée[\s\S]*\+1 au dé de critique/);
  assert.match(detail(page("badges", "table-7")), /À gagner<[\s\S]*épreuve de la table de 7/);
  assert.match(detail(page("badges", "guardian")), /Badge mystère/);
  assert.doesNotMatch(page("badges", "guardian"), /Arbre à Chat/, "a story badge keeps its name secret until it is won");
  Object.keys(data.badges).forEach(function (id) { assert.ok(badgePage.includes('data-item="' + id + '"'), id + " has a tile"); });
});

test("white text on a green or blue button stays readable", function () {
  const css = fs.readFileSync(path.join(__dirname, "..", "styles.css"), "utf8");
  ["action-green", "action-green-low", "action-blue", "action-blue-low"].forEach(function (name) {
    const hex = new RegExp("--" + name + ": #([0-9a-f]{6})").exec(css)[1];
    const light = [0, 2, 4].map(function (start) {
      const value = parseInt(hex.slice(start, start + 2), 16) / 255;
      return value <= 0.03928 ? value / 12.92 : Math.pow((value + 0.055) / 1.055, 2.4);
    });
    const contrast = 1.05 / (0.2126 * light[0] + 0.7152 * light[1] + 0.0722 * light[2] + 0.05);
    assert.ok(contrast >= 4.5, name + ": " + contrast.toFixed(2));
  });
  assert.match(css, /\.btn-green \{ background: linear-gradient\(180deg, var\(--action-green\), var\(--action-green-low\)\)/);
  assert.match(css, /\.btn-blue \{ background: linear-gradient\(180deg, var\(--action-blue\), var\(--action-blue-low\)\)/);
});

test("French punctuation never starts a line, and tags keep their spaces", function () {
  assert.equal(rules.keepPunctuation('<b class="a : b">Tu viens ? « Oui » ! 15 s</b>'), '<b class="a : b">Tu viens\u00a0? «\u00a0Oui\u00a0»\u00a0! 15\u00a0s</b>');
});

test("the quest log folds the finished quests under the current ones", function () {
  const gameViews = {};
  const context = { window: { GameViews: gameViews } };
  ["common.js", "quests.js"].forEach(function (file) {
    vm.runInNewContext(fs.readFileSync(path.join(__dirname, "..", "src", "views", file), "utf8"), context);
  });
  const player = rules.createPlayer(data.characters[0]);
  player.completedQuests = ["find-yarn"];
  player.activeQuests = [{ id: "first-hideouts", progress: 0, readyToClaim: false }];
  const ctx = {
    quests: data.quests, conversations: data.conversations, villages: data.villages, village: data.villages[4], dungeon: data.dungeons.foret || data.dungeons.arbre,
    rules: rules, state: { area: "village", challenge: null }, currentPlayer: function () { return player; }
  };
  const page = gameViews.quests.renderKittenQuests(ctx, player);
  const tab = gameViews.quests.renderQuestLog(ctx, player);
  assert.match(tab, /data-quest-id="first-hideouts"/);
  assert.doesNotMatch(tab, /<details|data-quest-id="find-yarn"/, "the quest tab keeps to the current quests");
  const folded = page.indexOf("<details");
  assert.ok(folded !== -1 && page.indexOf('data-quest-id="first-hideouts"') < folded && page.indexOf('data-quest-id="find-yarn"') > folded);
  const total = data.conversations.filter(function (entry) { return entry.questId && (entry.villageId || "chatons") === "chatons"; }).length;
  assert.match(page, new RegExp("Village des Chatons <small>1 / " + total + "<"), "finished quests are counted by village");
  assert.doesNotMatch(page, /Port des Moustaches/, "a village not reached yet stays secret");
  assert.ok(page.includes(ctx.dungeon.icon + "</span> Partir au donjon"), "the button shows the dungeon of the village");
  const finished = gameViews.quests.renderQuestDetail(ctx, data.quests.find(function (quest) { return quest.id === "find-yarn"; }));
  assert.match(finished, /Récompense reçue/);
  assert.doesNotMatch(finished, /<button[^>]*disabled/, "a finished quest has no dead button");
});

const saveFile = require("../src/save-file.js");

// A kitten with something in every saved field.
function fullProfile() {
  const profile = rules.createProfile("profile-abc", data.characters[1], "Zoé <3", true, "chatonne");
  profile.villageId = "port";
  Object.assign(profile.player, {
    hp: 70, maxHp: 105, gold: 321, xp: 260, level: 6, inventory: { claw: 1, potion: 3 }, equipped: { weapon: "claw", armor: null, charm: null },
    badges: ["table-2", "savior"], activeQuests: [{ id: "port-crab", progress: 0, readyToClaim: false }], completedQuests: ["find-yarn", "port-pearl"],
    unlockedTables: [2, 3, 4, 5], heardConversations: ["welcome"], heardStories: ["clawsmith:machine"], dungeonsCompleted: 2, completedDungeons: { arbre: 2 },
    completedMosaics: { coussin: 1 }, completedCargo: { barque: 2 }, completedDeliveries: { ferme: 1 }, completedCroquettes: { gamelle: 1 }, croquettesBest: { gamelle: 900 }, tavernRewards: { date: "2026-12-30", count: 1 },
    cardWins: { clawsmith: 3 }, cardCollection: { azur: 2 }, cardDeck: { azur: 2, milo: 1 }, riddleBest: { traversee: 23 }, riddleHints: { taquin: 2 }, salonSearched: ["books", "candle"],
    houseItems: ["sofa"], look: { fur: "gris", hat: "mage" }, wardrobe: ["hat:pirate"], houseLayout: { sofa: "salon:0" }, houseGuests: ["mitaine"], parrotRoutes: ["gustave"], parrotDone: ["mitaine"], dailyQuests: { date: "2026-12-30", ids: [data.quests.find(function (quest) { return quest.type === "daily"; }).id], claimed: [] }
  });
  return profile;
}

test("an exported save comes back whole, with its tavern", function () {
  const profile = fullProfile();
  const empty = rules.createPlayer(data.characters[1]);
  const notSaved = ["id", "image", "jobId", "jobName", "jobImage", "jobDescription", "skillUsed", "allyUsed", "roomId", "previousRoomId", "visitedRooms", "defeatedRooms", "rerollUsed"];
  Object.keys(empty).filter(function (key) { return notSaved.indexOf(key) === -1; }).forEach(function (key) {
    assert.notDeepEqual(profile.player[key], empty[key], key + " must be filled here and copied by src/save-file.js");
  });
  const imported = saveFile.readSaveFile(saveFile.buildSaveFile(profile, '{"version":1,"day":4}'), rules, data);
  assert.deepEqual(imported.profile.player, profile.player);
  assert.equal(imported.profile.villageId, "port");
  assert.equal(imported.profile.timedMode, true);
  assert.equal(imported.tavernSave, '{"version":1,"day":4}');
  assert.equal(saveFile.tavernKey("profile-abc"), require("../src/minijeux/taverne/rules.js").saveKey("profile-abc"));
});

test("a save exported in a dungeon or during a fight comes back at the village", function () {
  const profile = Object.assign(fullProfile(), { area: "dungeon", dungeonInProgress: true, combat: { hp: 1 }, challenge: { kind: "combat" } });
  const imported = saveFile.readSaveFile(saveFile.buildSaveFile(profile), rules, data).profile;
  assert.equal(imported.area, "village");
  assert.equal(imported.combat, null);
  assert.equal(imported.challenge, null);
  assert.equal(imported.player.roomId, 0);
});

test("a file that is not a save is refused, and a doctored save is cleaned", function () {
  ["", "null", "[]", "12", "{}", "pas du json", '{"version":2}'].forEach(function (text) {
    assert.equal(saveFile.readSaveFile(text, rules, data), null, text);
  });
  const unknownCat = fullProfile();
  unknownCat.player.id = "dragon";
  assert.equal(saveFile.readSaveFile(saveFile.buildSaveFile(unknownCat), rules, data), null);

  const html = "<img src=x onerror=alert(1)>";
  const doctored = fullProfile();
  doctored.villageId = html;
  Object.assign(doctored.player, {
    gold: html, level: html, maxHp: -5, inventory: { [html]: 1, potion: html, claw: 1.5 }, badges: [html, null, "savior"],
    activeQuests: [null, { id: html }, { id: "port-crab", progress: html }], completedQuests: [{}, "find-yarn"], image: html, jobImage: html,
    equipped: { weapon: html }, dailyQuests: { date: html, ids: [], claimed: [] }, extra: html
  });
  const imported = saveFile.readSaveFile(saveFile.buildSaveFile(doctored, JSON.stringify({ host: html })), rules, data);
  const player = imported.profile.player;
  assert.ok(!JSON.stringify(imported).includes("<img"));
  assert.equal(player.gold, 50);
  assert.deepEqual(player.inventory, {});
  assert.deepEqual(player.badges, ["savior"]);
  assert.deepEqual(player.activeQuests, [{ id: "port-crab", progress: 0, readyToClaim: false }]);
  assert.equal(imported.profile.villageId, "chatons");
  assert.ok(player.hp >= 1 && player.hp <= player.maxHp);
});

test("merchants keep memories that the story quests open one after the other", function () {
  const topics = ["craft", "village", "tip"];
  const order = data.quests.map(function (quest) { return quest.id; });
  data.shops.forEach(function (shop) {
    assert.ok(shop.stories.length >= 2, shop.id + " has memories");
    const ids = shop.stories.map(function (story) { return story.id; });
    assert.equal(new Set(ids.concat(topics)).size, ids.length + topics.length, shop.id + " has distinct topics");
    shop.stories.forEach(function (story, index) {
      const name = shop.id + ":" + story.id;
      assert.ok(order.indexOf(story.quest) !== -1, name + " waits for a real quest");
      assert.ok(index === 0 || order.indexOf(shop.stories[index - 1].quest) < order.indexOf(story.quest), name + " follows the story");
      assert.ok(story.icon && story.question.length <= 50, name + " has a short question");
      assert.ok(story.lines.length >= 2, name + " is told in several bubbles");
      story.lines.forEach(function (line) { assert.ok(line.length <= 170, name + " fits in the bubble: " + line.length); });
    });
  });
  const shop = data.shops.find(function (entry) { return entry.id === "clawsmith"; });
  const player = { completedQuests: ["forgotten-gears"], heardStories: [] };
  assert.equal(rules.merchantStories(shop, player).open.length, 1);
  assert.equal(rules.merchantStories(shop, player).unread, 1);
  assert.equal(rules.merchantStories(shop, player).next.quest, "mouse-king");
});

test("bargaining uses a mastered table, or the table of 2 at first", function () {
  assert.equal(rules.bargainTable([]), 2);
  assert.equal(rules.bargainTable([1]), 2);
  assert.equal(rules.bargainTable([2, 5], function () { return 0.99; }), 5);
  assert.equal(rules.bargainTable([2, 5], function () { return 0; }), 2);
});

test("dungeon gold is halved once that dungeon has been completed", function () {
  const player = rules.createPlayer(data.characters[0]);
  assert.equal(rules.dungeonGold(player, 15, "arbre"), 15);
  player.completedDungeons.arbre = 1;
  assert.equal(rules.dungeonGold(player, 15, "arbre"), 8);
  assert.equal(rules.dungeonGold(player, 80, "arbre"), 40);
  assert.equal(rules.dungeonGold(player, 80, "crique"), 80, "the first run of a new dungeon pays in full");
});

test("each playable kitten has a provisional cosmetic job cutout", function () {
  assert.equal(data.characters.length, 8);
  data.characters.forEach(function (character) {
    assert.ok(character.jobName);
    assert.ok(character.jobDescription);
    assert.ok(fs.existsSync(path.join(__dirname, "..", character.jobImage)), character.jobImage + " is missing.");
  });
  assert.equal(new Set(data.characters.map(function (character) { return character.jobImage; })).size, 8);
});

test("from the Port on, each village has a care shop and an equipment shop of its arc", function () {
  const shopById = function (id) { return data.shops.find(function (shop) { return shop.id === id; }); };
  let lastWeaponPrice = 0;
  let lastHeal = 0;
  data.villages.slice(1).forEach(function (village) {
    assert.equal(village.shopIds.length, 2, village.id);
    assert.ok(village.marketText, village.id + " describes its market");
    const care = shopById(village.shopIds[0]);
    const gear = shopById(village.shopIds[1]);
    assert.ok(care.itemIds.every(function (id) { return item(id).effect === "heal"; }), care.id + " only sells heals");
    assert.equal(care.itemIds.length, 3, care.id + " sells its heal and two earlier ones");
    const heal = item(care.itemIds[0]).amount;
    assert.ok(care.itemIds.slice(1).every(function (id) { return item(id).amount < heal; }), "the new heal is the strongest");
    assert.ok(heal > lastHeal, "heals grow from one arc to the next");
    lastHeal = heal;
    assert.ok(gear.itemIds.every(function (id) { return rules.slotOf(item(id)); }), gear.id + " only sells equipment");
    const weapon = gear.itemIds.map(item).find(function (entry) { return entry.slot === "weapon"; });
    assert.ok(weapon.attackDice === 1 && weapon.price > lastWeaponPrice, "one die at most, and a better weapon each arc");
    lastWeaponPrice = weapon.price;
  });
});

test("village merchants have distinct inventories referencing existing items", function () {
  const itemIds = new Set(data.items.map(function (item) { return item.id; }));
  const soldItems = new Set();
  const equipmentSellers = {};
  data.shops.forEach(function (shop) {
    assert.ok(shop.greeting);
    assert.ok(fs.existsSync(path.join(__dirname, "..", shop.portrait)), shop.portrait + " is missing.");
    assert.ok(shop.itemIds.length > 0);
    shop.itemIds.forEach(function (itemId) {
      assert.ok(itemIds.has(itemId), shop.name + " references an unknown item: " + itemId);
      soldItems.add(itemId);
      if (rules.slotOf(item(itemId))) {
        assert.ok(!equipmentSellers[itemId], itemId + " is sold by two merchants.");
        equipmentSellers[itemId] = shop.id;
      }
    });
  });
  assert.deepEqual(Array.from(soldItems).sort(), Array.from(itemIds).sort(), "every item is sold somewhere");
  const shopsInVillages = data.villages.flatMap(function (village) { return village.shopIds; });
  assert.deepEqual(shopsInVillages.slice().sort(), data.shops.map(function (shop) { return shop.id; }).sort(), "each shop stands in one village");
  data.villages.forEach(function (village) {
    assert.ok(village.tavern.greeting);
    assert.ok(fs.existsSync(path.join(__dirname, "..", village.tavern.portrait)), village.tavern.portrait + " is missing.");
  });
});

test("the village classroom has a named teacher and an existing portrait", function () {
  const treasureRoom = data.rooms.find(function (room) { return room.kind === "quest"; });
  assert.equal(treasureRoom.name, "Trésor Royal");
  assert.equal(data.classroom.name, "Salle de classe");
  assert.equal(data.classroom.teacher, "Professeure Miaouline");
  assert.ok(fs.existsSync(path.join(__dirname, "..", data.classroom.portrait)));
});

test("the about page shows the latest changelog version and supplied legal contact details", function () {
  const projectRoot = path.join(__dirname, "..");
  const aboutPage = fs.readFileSync(path.join(projectRoot, "a-propos.html"), "utf8");
  const homePage = fs.readFileSync(path.join(projectRoot, "index.html"), "utf8");
  const changelog = fs.readFileSync(path.join(projectRoot, "CHANGELOG.md"), "utf8");
  const latestVersion = changelog.match(/^## (\d+\.\d+\.\d+)/m)[1];
  assert.match(aboutPage, new RegExp("Version :</strong> " + latestVersion.replace(/\./g, "\\.") + "<"));
  assert.match(aboutPage, new RegExp("version " + latestVersion.replace(/\./g, "\\.") + "<"));
  assert.match(aboutPage, /Berger Nicolas/);
  assert.match(aboutPage, /mailto:berger\.n@hotmail\.fr/);
  assert.match(aboutPage, /Adresse postale/);
  assert.match(aboutPage, /GitHub Pages/);
  assert.match(aboutPage, /cache du navigateur/);
  assert.match(aboutPage, /localStorage/);
  const common = fs.readFileSync(path.join(projectRoot, "src", "views", "common.js"), "utf8");
  const setupView = fs.readFileSync(path.join(projectRoot, "src", "views", "setup.js"), "utf8");
  assert.match(common, /href="a-propos\.html"/, "the in-game menu links to the about page");
  assert.match(setupView, /href="a-propos\.html"/, "the profile screen links to the about page");
  assert.doesNotMatch(homePage, /a-propos\.html/, "no permanent footer under the game");
});

test("the music tracks compile with full-length parts", function () {
  const sound = require("../src/sound/index.js");
  assert.deepEqual(sound.tracks.map(function (track) { return track.id; }), ["village", "donjon", "combat", "boutique", "atelier", "cargaison", "livraison", "cartes", "taverne", "forge", "enigmes", "croquettes",
    "port", "grand-thon", "collines", "foret", "montagnes", "bibliotheque", "classe", "voyage",
    "taverne-chatons", "taverne-port", "taverne-grand-thon", "taverne-collines", "taverne-foret", "taverne-montagnes", "taverne-bibliotheque",
    "donjon-port", "donjon-grand-thon", "donjon-collines", "donjon-foret", "donjon-montagnes", "donjon-bibliotheque", "gardien"]);
  Object.keys(sound.TRACKS).forEach(function (id) {
    const track = sound.compileTrack(id, sound.TRACKS[id]);
    assert.equal(track.melody.length, track.length);
    assert.ok(track.melody.some(Boolean), id + " has melody notes");
    ["melody", "bass", "comp"].concat(track.arp ? "arp" : [], track.counter ? "counter" : []).forEach(function (part) { assert.ok(track.voices[part] && track.voices[part].gain, id + " has an instrument for " + part); });
    Object.keys(track.drums).forEach(function (kind) { assert.ok(track.drumLevels[kind], id + " has a level for " + kind); });
  });
});

test("every music track is loaded by the page and each standalone mini-game has its own", function () {
  const sound = require("../src/sound/index.js");
  const miniGames = require("../src/minijeux/launcher.js");
  const homePage = fs.readFileSync(path.join(__dirname, "../index.html"), "utf8");
  const trackIds = sound.tracks.map(function (track) { return track.id; });
  const soundFiles = Array.from(homePage.matchAll(/src\/sound\/((?:soundtracks\/)?[\w-]+\.js)/g), function (match) { return match[1]; });
  fs.readdirSync(path.join(__dirname, "../src/sound/soundtracks")).forEach(function (file) { assert.ok(soundFiles.includes("soundtracks/" + file), file + " is loaded"); });
  assert.ok(soundFiles.indexOf("instruments.js") < soundFiles.indexOf("soundtracks/lieux.js"), "the instruments come before the tracks that use them");
  const villageTracks = data.villages.flatMap(function (village) { return [village.music.square, village.music.tavern, village.music.dungeon]; });
  assert.equal(new Set(villageTracks).size, data.villages.length * 3, "every village, tavern and dungeon has its own track");
  villageTracks.forEach(function (id) { assert.ok(trackIds.includes(id), id + " is a known track"); });
  miniGames.GAMES.forEach(function (game) { assert.ok(trackIds.includes(game.music), game.id + " has a known track"); });
  assert.equal(miniGames.openMusic(), null, "no mini-game music while no page is open");
});

test("the tavern jukebox offers every track and follows the music setting", function () {
  const sound = require("../src/sound/index.js");
  const jukeboxIds = data.jukebox.flatMap(function (group) { return group.tracks.map(function (entry) { return entry.trackId; }); });
  assert.deepEqual(jukeboxIds.slice().sort(), sound.tracks.map(function (track) { return track.id; }).sort());
  const context = { window: { GameViews: { quests: { unheardCount: function () { return 0; } }, character: {} } } };
  ["common.js", "village.js"].forEach(function (file) {
    vm.runInNewContext(fs.readFileSync(path.join(__dirname, "../src/views", file), "utf8"), context);
  });
  const village = data.villages[0];
  const render = function (musicEnabled) {
    return context.window.GameViews.village({
      state: { villageLocation: "tavern" }, village: village, tavern: village.tavern, tavernTab: "jukebox", mobileView: "village",
      shops: data.shops, conversations: [], rules: rules, currentPlayer: function () { return {}; },
      jukebox: [{ name: "Les mini-jeux", tracks: [{ id: "forge", icon: "🔥", title: "Le violoncelle de Brindille", text: "La Forge" }] }], jukeboxTrackId: "forge", musicEnabled: musicEnabled
    }, rules.createPlayer(data.characters[0]));
  };
  assert.match(render(true), /data-track-id="forge" aria-pressed="true"/);
  assert.doesNotMatch(render(true), /toggle-music/);
  assert.match(render(false), /data-track-id="forge" aria-pressed="false" disabled/);
  assert.match(render(false), /data-action="toggle-music"/);
});

test("every sound effect used by the game exists", function () {
  const sound = require("../src/sound/index.js");
  const source = fs.readFileSync(path.join(__dirname, "../src/app.js"), "utf8");
  const used = Array.from(source.matchAll(/playEffect\((?:[^"]*\? )?"([^"]+)"(?: : "([^"]+)")?/g))
    .flatMap(function (match) { return match.slice(1).filter(Boolean); });
  assert.ok(used.length >= 10);
  used.forEach(function (name) { assert.ok(sound.effects.indexOf(name) !== -1, name + " is a known effect"); });
});

test("the small sounds of the mini-games exist and are all used", function () {
  const sound = require("../src/sound/index.js");
  const read = function (file) { return fs.readFileSync(path.join(__dirname, "..", file), "utf8"); };
  const sources = ["src/app.js", "src/minijeux/forge/game.js", "src/minijeux/taverne/ui.js"].map(read).join("");
  const used = Array.from(new Set(sources.match(/"mini-[a-z-]+"/g))).map(function (name) { return name.slice(1, -1); });
  used.forEach(function (name) { assert.ok(sound.effects.includes(name), name + " is a known effect"); });
  sound.effects.filter(function (name) { return name.startsWith("mini-"); }).forEach(function (name) { assert.ok(used.includes(name), name + " is used"); });
  ["index.html", "src/minijeux/forge/index.html", "src/minijeux/taverne/index.html"].forEach(function (page) { assert.match(read(page), /sound\/effects\/minijeux\.js/, page); });
  // The forge page loads only two effect files: every sound it plays must come from them.
  const forgeSounds = Array.from(read("src/minijeux/forge/game.js").matchAll(/sound\("([^"]+)"/g), function (match) { return match[1]; });
  const forgeFiles = read("src/sound/effects/combat.js") + read("src/sound/effects/minijeux.js");
  forgeSounds.forEach(function (name) { assert.ok(forgeFiles.includes('effects["' + name + '"]') || forgeFiles.includes("effects." + name + " ="), name + " is loaded by the forge"); });
});

test("profiles saved before the tavern update receive the new fields", function () {
  const saved = rules.createProfile("profile-a", data.characters[0]);
  delete saved.player.heardConversations;
  delete saved.player.heardStories;
  delete saved.player.dungeonsCompleted;
  delete saved.player.dailyQuests;
  delete saved.player.completedMosaics;
  saved.lastDungeonCompletedOn = "2026-12-14";
  const normalized = rules.normalizeSavedGame(JSON.parse(JSON.stringify(saved)), data.characters);
  assert.deepEqual(normalized.player.heardConversations, []);
  assert.deepEqual(normalized.player.heardStories, []);
  assert.equal(normalized.player.dungeonsCompleted, 1);
  assert.deepEqual(normalized.player.completedDungeons, { arbre: 1 });
  assert.equal(normalized.player.dailyQuests, null);
  assert.deepEqual(normalized.player.completedMosaics, {});
  delete saved.villageId;
  delete saved.dungeonId;
  const beforePort = rules.normalizeSavedGame(JSON.parse(JSON.stringify(saved)), data.characters);
  assert.equal(beforePort.villageId, "chatons");
  assert.equal(beforePort.dungeonId, "arbre");
});

test("the game is installable and its service worker matches the site build", function () {
  const projectRoot = path.join(__dirname, "..");
  const read = function (file) { return fs.readFileSync(path.join(projectRoot, file), "utf8"); };
  const manifest = JSON.parse(read("manifest.webmanifest"));
  assert.equal(manifest.display, "standalone");
  assert.equal(manifest.start_url, "./");
  manifest.icons.forEach(function (icon) {
    assert.ok(fs.existsSync(path.join(projectRoot, icon.src)), icon.src + " exists");
  });
  const homePage = read("index.html");
  assert.match(homePage, /<link rel="manifest" href="manifest\.webmanifest">/);
  assert.match(homePage, /src="src\/pwa\.js"/);
  const serviceWorker = read("sw.js");
  const buildScript = read("tools/build_site.py");
  assert.match(homePage, /class="loading-screen"[\s\S]*Chargement en cours/, "something shows while the scripts load");
  assert.match(serviceWorker, /type: "update-progress"/);
  assert.match(read("src/pwa.js"), /"update-progress"/, "the update screen listens to the service worker");
  ['const SITE_VERSION = "dev";', "const SITE_FILES = [];"].forEach(function (placeholder) {
    assert.ok(serviceWorker.includes(placeholder), "sw.js keeps " + placeholder);
    assert.ok(buildScript.includes(placeholder), "build_site.py replaces " + placeholder);
  });
  ["manifest.webmanifest", "sw.js", "build/icon-192.png", "build/icon.png"].forEach(function (file) {
    assert.ok(buildScript.includes('"' + file + '"'), file + " is published");
  });
});

test("entering a dungeon room shows the walk first, then the room action", function () {
  const source = fs.readFileSync(path.join(__dirname, "..", "src", "app.js"), "utf8");
  const styles = fs.readFileSync(path.join(__dirname, "..", "styles.css"), "utf8");
  const enterRoom = source.slice(source.indexOf("function enterRoom("), source.indexOf("function resolveRoomArrival("));
  assert.ok(enterRoom.length > 0, "enterRoom comes before resolveRoomArrival");
  assert.match(enterRoom, /state\.arrivingRoomId = room\.id/);
  assert.match(enterRoom, /setTimeout\([\s\S]*resolveRoomArrival\(\)/);
  assert.doesNotMatch(enterRoom, /startCombat|state\.challenge =/, "no action is triggered before the walk ends");
  const walkMs = Number(source.match(/const CAT_WALK_MS = (\d+);/)[1]);
  const walkCss = styles.match(/\.room-cat--walk-in \{ animation: cat-walk-in ([\d.]+)s/)[1];
  assert.equal(walkMs, Number(walkCss) * 1000, "the delay matches the walk animation");
});

test("a quest that keeps the dungeon closed sends the kitten back to the tavern", function () {
  const gameViews = {};
  const context = { window: { GameViews: gameViews } };
  ["common.js", "character.js", "dungeon.js"].forEach(function (file) {
    vm.runInNewContext(fs.readFileSync(path.join(__dirname, "..", "src", "views", file), "utf8"), context);
  });
  const village = data.villages[0];
  const player = rules.createPlayer(data.characters[0]);
  player.roomId = 3;
  player.visitedRooms = [0, 1, 3];
  const state = { area: "dungeon", dungeonId: "arbre", challenge: null, winner: false, arrivingRoomId: null, bossDefeated: false, log: [], player: player };
  function renderRoom(activeQuests) {
    player.activeQuests = activeQuests;
    return gameViews.dungeon({
      state: state, rooms: arbreRooms, quests: data.quests, tavern: village.tavern, village: village, dungeon: data.dungeons.arbre,
      rules: rules, mobileView: "room", catChatter: 0, enemies: data.enemies,
      currentPlayer: function () { return player; },
      roomById: function (id) { return data.rooms.find(function (room) { return room.id === id; }); }
    });
  }
  const searching = renderRoom([{ id: "find-yarn", progress: 0, readyToClaim: false }]);
  assert.doesNotMatch(searching, /room-return/);
  assert.equal((searching.match(/class="nav-tab /g) || []).length, 4, "plan, chaton, journal and quit tabs");
  assert.match(searching, /data-view="map"[^>]*aria-label="Afficher le plan du donjon"/, "the room page offers the plan");
  assert.match(searching, /data-action="return-village"[^>]*aria-label="Quitter le donjon/, "the quit tab goes back to the village");
  assert.match(searching, /Tavernier Moustache t'attend à la taverne/, "a locked door says who opens it");
  const found = renderRoom([{ id: "find-yarn", progress: 1, readyToClaim: true }]);
  assert.match(found, /data-action="return-village">🏡 Rentrer voir Tavernier Moustache/);
  assert.match(found, /room-speech__line">[^<]*Tavernier Moustache/, "the kitten says where to go");
  assert.doesNotMatch(renderRoom([{ id: "daily-quiz", progress: 1, readyToClaim: true }]), /room-return/, "only a blocking quest calls the kitten home");
});

test("notifications sit outside the rendered game and use a known sound", function () {
  const homePage = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
  const source = fs.readFileSync(path.join(__dirname, "..", "src", "app.js"), "utf8");
  assert.match(homePage, /<div id="toasts" class="toast-stack" aria-hidden="true"><\/div>/);
  assert.match(homePage, /src\/sound\/effects\/interface\.js/);
  const purchase = source.slice(source.indexOf("function receivePurchase("), source.indexOf("function resolveAttack("));
  assert.match(purchase, /notify\("Dans ton sac/);
  assert.match(purchase, /startShopCooldown\(\)/);
});

test("dungeons have no shop and a shop left open in a dungeon save is closed", function () {
  data.rooms.forEach(function (room) {
    assert.notEqual(room.kind, "shop", room.name);
    assert.equal(room.shopId, undefined, room.name);
  });
  const profile = rules.createProfile("p1", data.characters[0], "", false);
  profile.area = "dungeon";
  profile.challenge = { kind: "shop", itemId: null, shopId: "harbor" };
  assert.equal(rules.normalizeSavedGame(profile, data.characters).challenge, null);
});

// Ids of reserve mice whose croquettes add up exactly to the pixels of a color.
function exactMice(run, color, count) {
  const mice = run.mice.filter(function (mouse) { return mouse.color === color; });
  for (let mask = 1; mask < 1 << mice.length; mask += 1) {
    const picked = mice.filter(function (mouse, index) { return mask >> index & 1; });
    if (picked.reduce(function (sum, mouse) { return sum + mouse.left; }, 0) === count) return picked.map(function (mouse) { return mouse.id; });
  }
  return null;
}

// Plays a mosaic carefully with the exact mice: a mouse goes out only if it can move from its burrow.
function playExactly(level) {
  const run = mosaic.createRun(level);
  const counts = mosaic.pixelCounts(run.grid);
  const queue = [];
  mosaic.levelColors(level).forEach(function (color) { queue.push.apply(queue, exactMice(run, color, counts[color])); });
  let result = {};
  for (let turn = 0; turn < 800 && !result.finished && !result.lost; turn += 1) {
    const slot = run.slots.indexOf(null);
    const last = mosaic.BOARD_SIZE - 1;
    const entrance = { r: slot < 2 ? 0 : last, c: slot % 2 ? last : 0 };
    const ready = queue.findIndex(function (id) {
      return mosaic.canSend(run, id) && mosaic.nextMove(run.grid, Object.assign({}, run.mice[id], entrance)).action !== "wait";
    });
    if (slot !== -1 && ready !== -1) mosaic.sendMouse(run, queue.splice(ready, 1)[0]);
    result = mosaic.stepRun(run);
  }
  return { run: run, result: result };
}

test("every mosaic fits the board, hides a portrait and can be cleared without waste", function () {
  const workshopLevels = mosaic.LEVELS.slice(0, 10);
  assert.equal(new Set(mosaic.LEVELS.map(function (level) { return level.id; })).size, mosaic.LEVELS.length);
  assert.equal(new Set(workshopLevels.map(function (level) { return level.picture.src; })).size, 10, "ten different portraits at the Atelier");
  workshopLevels.forEach(function (level, index) {
    assert.equal(level.table, index < 9 ? index + 2 : null, level.id + " follows the tables");
  });
  assert.deepEqual(mosaic.LEVELS.slice(10).map(function (level) { return level.table; }), [6, 7, 9, null], "the mosaics of the Épave and the Bibliothèque");
  mosaic.LEVELS.forEach(function (level) {
    assert.ok(fs.existsSync(path.join(__dirname, "..", level.picture.src)), level.id + " portrait exists");
    const cells = new Set();
    level.blocks.forEach(function (block) {
      assert.ok(mosaic.COLORS[block[0]], level.id + " uses a known color");
      for (let r = block[1]; r < block[1] + block[3]; r += 1) {
        for (let c = block[2]; c < block[2] + block[4]; c += 1) {
          assert.ok(r < mosaic.MOSAIC_SIZE && c < mosaic.MOSAIC_SIZE, level.id + " stays on the board");
          assert.ok(!cells.has(r + "," + c), level.id + " has no overlapping blocks");
          cells.add(r + "," + c);
        }
      }
    });
    assert.deepEqual(Object.keys(level.reserve).sort(), mosaic.levelColors(level).slice().sort(), level.id + " has mice for its colors only");
    Object.keys(level.reserve).forEach(function (color) {
      level.reserve[color].forEach(function (factors) {
        assert.ok(factors.every(function (factor) { return factor >= 1 && factor <= 10; }), level.id + " uses factors up to 10");
      });
    });
    const run = mosaic.createRun(level);
    const counts = mosaic.pixelCounts(run.grid);
    mosaic.levelColors(level).forEach(function (color) {
      assert.ok(exactMice(run, color, counts[color]), level.id + " has an exact combination for " + color);
    });
    if (level.table) {
      const tableMice = run.mice.filter(function (mouse) { return mouse.a === level.table; }).length;
      assert.ok(tableMice * 2 >= run.mice.length, level.id + " mostly uses its table");
    }

    const played = playExactly(level);
    assert.ok(played.result.finished, level.id + " is cleared");
    assert.deepEqual(played.run.waste, {}, level.id + " can be cleared without wasting croquettes");
    assert.equal(mosaic.mosaicReward(level, played.run, 0).exactColors.length, mosaic.levelColors(level).length);
  });
});

test("a mouse walks to the nearest pixel of its color, removes it and stays there", function () {
  const level = { id: "test", table: 2, blocks: [["R", 0, 0, 1, 2]], reserve: { R: [[1, 2]] } };
  const run = mosaic.createRun(level);
  assert.ok(mosaic.sendMouse(run, 0));
  const mouse = run.mice[0];
  assert.deepEqual(mosaic.nextMove(run.grid, mouse), { action: "move", r: 1, c: 0 });
  mosaic.stepRun(run);
  assert.deepEqual(mosaic.nextMove(run.grid, mouse), { action: "remove", r: 1, c: 1 });
  mosaic.stepRun(run);
  assert.deepEqual([mouse.r, mouse.c, mouse.left], [1, 0, 1], "rule A: the mouse stays where it removed its pixel");
});

test("a mouse eats one croquette per pixel and goes home empty or with wasted croquettes", function () {
  const level = { id: "test", table: 2, blocks: [["R", 0, 0, 1, 4], ["B", 9, 9, 1, 1]], reserve: { R: [[1, 2], [2, 2]], B: [[1, 1]] } };
  const run = mosaic.createRun(level);
  assert.deepEqual(run.mice.map(function (mouse) { return mouse.left; }), [2, 4, 1], "smallest load first");
  mosaic.sendMouse(run, 0);
  let result = {};
  for (let turn = 0; turn < 20 && !result.returned; turn += 1) result = mosaic.stepRun(run);
  assert.equal(run.mice[0].place, "home", "a mouse with no croquette left goes home");
  assert.ok(result.waiting, "nobody is left on the board: the child must send a mouse");
  assert.equal(mosaic.pixelCounts(run.grid).R, 2);
  assert.ok(mosaic.sendMouse(run, 1));
  for (let turn = 0; turn < 20 && !result.returned; turn += 1) result = mosaic.stepRun(run);
  for (let turn = 0; turn < 20 && run.mice[1].place !== "home"; turn += 1) result = mosaic.stepRun(run);
  assert.deepEqual(run.waste, { R: 2 }, "the croquettes left when red is finished are wasted");
  assert.ok(!mosaic.canSend(run, 1), "a mouse back home cannot go out again");
  mosaic.sendMouse(run, 2);
  for (let turn = 0; turn < 40 && !result.finished; turn += 1) result = mosaic.stepRun(run);
  assert.ok(result.finished);
  assert.deepEqual(mosaic.mosaicReward(level, run, 0).exactColors, ["B"]);
});

test("pixels of any color block the way and four stuck mice lose the mosaic", function () {
  // A blue pixel inside a red frame: the blue mouse waits, even next to other pixels.
  const level = { id: "test", table: 3, blocks: [["R", 0, 0, 1, 3], ["R", 1, 0, 1, 1], ["B", 1, 1, 1, 1], ["R", 1, 2, 1, 1], ["R", 2, 0, 1, 3]], reserve: { R: [[2, 4]], B: [[1, 1], [1, 1], [1, 1], [1, 1]] } };
  const good = mosaic.createRun(level);
  const blue = good.mice.find(function (mouse) { return mouse.color === "B"; });
  mosaic.sendMouse(good, blue.id);
  assert.equal(mosaic.nextMove(good.grid, blue).action, "wait");
  const waiting = mosaic.stepRun(good);
  assert.ok(waiting.waiting && !waiting.lost, "one stuck mouse and a free burrow: the child can still send red");
  mosaic.sendMouse(good, good.mice.find(function (mouse) { return mouse.color === "R"; }).id);
  let result = {};
  for (let turn = 0; turn < 60 && !result.finished; turn += 1) result = mosaic.stepRun(good);
  assert.ok(result.finished, "the red mouse opens the way for the blue one");
  assert.deepEqual([result.removed, result.cleared], [1, ["R"]], "the last turn reports the pixel and the finished color");

  const bad = mosaic.createRun(level);
  bad.mice.filter(function (mouse) { return mouse.color === "B"; }).forEach(function (mouse) { mosaic.sendMouse(bad, mouse.id); });
  const lost = mosaic.stepRun(bad);
  assert.ok(lost.lost && bad.lost, "four blue mice take every burrow and are stuck for good");
});

test("mosaic burrows, unlocks and gold follow the tables", function () {
  const run = mosaic.createRun(mosaic.LEVELS[0]);
  [0, 1, 2, 3].forEach(function (id) { assert.ok(mosaic.sendMouse(run, id)); });
  assert.ok(!mosaic.canSend(run, 4), "four burrows at most");
  assert.ok(!mosaic.sendMouse(run, 0), "a mouse on the board cannot be sent twice");

  const player = rules.createPlayer(data.characters[0]);
  const first = mosaic.LEVELS[0];
  const last = mosaic.LEVELS[9];
  assert.ok(!mosaic.levelUnlocked(first, player));
  player.completedQuests.push("find-yarn");
  assert.ok(mosaic.levelUnlocked(first, player), "the first mosaic opens with the yarn quest");
  assert.ok(!mosaic.levelUnlocked(mosaic.LEVELS[1], player), "the others still wait for their table");
  player.completedQuests = [];
  assert.ok(!mosaic.levelUnlocked(first, player));
  player.unlockedTables.push(2);
  assert.ok(mosaic.levelUnlocked(first, player));
  assert.ok(!mosaic.levelUnlocked(last, player));
  player.completedMosaics.carte = 1;
  assert.ok(mosaic.levelUnlocked(last, player));

  const perfect = { waste: {} };
  assert.deepEqual(mosaic.mosaicReward(first, perfect, 0), { base: 12, exactColors: ["R", "B", "Y"], precision: 9, replay: false, gold: 21 });
  assert.equal(mosaic.mosaicReward(first, perfect, 1).gold, 11, "replays pay half, rounded up");
  assert.equal(mosaic.mosaicReward(last, { waste: { R: 1, B: 2, G: 3, Y: 4, P: 5 } }, 0).gold, 30);
  assert.ok(data.quests.some(function (quest) { return quest.trigger === "mosaic-complete" && quest.type === "daily"; }));
  assert.ok(fs.existsSync(path.join(__dirname, "..", data.workshop.portrait)));
});

test("errands are opened by a villager and ask correct multiplications", function () {
  const errands = data.quests.filter(function (quest) { return quest.errand; });
  assert.deepEqual(errands.map(function (quest) { return quest.id; }).sort(), ["bibliotheque-review", "collines-flour", "collines-rabot", "foret-fox-seeds", "montagnes-snack", "montagnes-stones", "side-baskets", "side-board", "side-bread", "side-potion"]);
  errands.forEach(function (quest) {
    assert.equal(quest.trigger, "errand-" + quest.id);
    assert.ok(quest.errand.questions.length >= 3);
    quest.errand.questions.forEach(function (question) {
      assert.ok(question.left >= 2 && question.left <= 10 && question.right >= 1 && question.right <= 10);
      assert.match(question.text, /\?|\.|!/);
    });
    const conversation = data.conversations.find(function (entry) { return entry.questId === quest.id; });
    assert.ok(conversation, quest.id + " needs a conversation");
    assert.equal(conversation.lines[0].speaker, quest.errand.speaker);
  });
  assert.ok(data.conversations.some(function (entry) { return entry.id === "forge-secrets"; }));
});

test("saves from the Épave move to the Crique des Moustaches", function () {
  const profile = rules.createProfile("p1", data.characters[0], "Plume", false);
  profile.player.completedDungeons = { arbre: 2, epave: 1 };
  profile.dungeonId = "epave";
  const saved = rules.normalizeSavedGame(JSON.parse(JSON.stringify(profile)), data.characters);
  assert.deepEqual(saved.player.completedDungeons, { arbre: 2, crique: 1 });
  assert.equal(saved.dungeonId, "crique");
  assert.ok(!JSON.stringify(data.rooms).includes("épave"), "the port dungeon no longer takes place in the Épave");
});

test("after the lighthouse, the lost ship and the small library open", function () {
  ["port-lost-ship", "small-library"].forEach(function (id) {
    const conversation = data.conversations.find(function (entry) { return entry.id === id; });
    assert.deepEqual(conversation.unlock, { quest: "port-captain" });
  });
  const lighthouse = data.conversations.find(function (entry) { return entry.id === "port-lighthouse"; });
  assert.ok(lighthouse.lines.some(function (line) { return /Forêt Interdite/.test(line.text); }));
});

test("the Carnet du héros fills itself from the progress already saved", function () {
  const player = rules.createPlayer(data.characters[0], "Plume");
  const empty = rules.notebookSections(player, data.notebook, data.conversations);
  assert.deepEqual(empty.map(function (section) { return section.id; }), ["stories", "tables", "discoveries", "characters", "pelotes"]);
  assert.ok(empty.every(function (section) { return section.entries.length === 0 && section.total > 0; }));
  player.completedQuests = ["find-yarn", "mouse-king"];
  player.unlockedTables = [2, 3];
  player.heardConversations = ["welcome"];
  const filled = rules.notebookSections(player, data.notebook, data.conversations);
  const titles = function (id) { return filled.find(function (section) { return section.id === id; }).entries.map(function (entry) { return entry.title; }); };
  assert.deepEqual(titles("stories"), ["{Un nouveau héros|Une nouvelle héroïne}", "Le Roi des Souris"]);
  assert.equal(titles("tables").length, 2);
  assert.ok(titles("characters").includes("Tavernier Moustache"));
  assert.ok(!titles("characters").includes("Madame Page"));
  assert.deepEqual(titles("pelotes"), ["Les Pelotes du village"]);
  const speakers = new Set(data.conversations.flatMap(function (conversation) { return conversation.lines.map(function (line) { return line.speaker; }); }));
  data.notebook.forEach(function (section) {
    section.entries.forEach(function (entry) {
      if (entry.when.met) assert.ok(speakers.has(entry.when.met), entry.when.met + " never speaks");
      if (entry.when.quest) assert.ok(data.quests.some(function (quest) { return quest.id === entry.when.quest; }), entry.when.quest);
    });
  });
  assert.equal(data.notebook[1].entries.filter(function (entry) { return entry.tip; }).length, 9);
});

test("every generated portrait and enemy image is on disk", function () {
  const files = Object.values(data.villagerPortraits)
    .concat(Object.values(data.enemies).map(function (enemy) { return enemy.image; }).filter(Boolean));
  files.forEach(function (file) {
    assert.ok(fs.existsSync(path.join(__dirname, "..", file)), file + " is missing");
  });
});

test("cargo boats follow the port tables and order a multiplication", function () {
  assert.deepEqual(cargo.LEVELS.map(function (level) { return level.table; }), [5, 6, 7, 8, 9, 10, 9, 10], "the port boats, then the Montagnes lifts");
  cargo.LEVELS.forEach(function (level) {
    assert.ok(level.lot >= 3 && level.lot <= 5, level.id + " lots fit the hold");
    assert.ok(level.colors <= cargo.COLOR_ORDER.length, level.id + " uses known colors");
  });
  const player = rules.createPlayer(data.characters[0]);
  assert.deepEqual(player.completedCargo, {});
  assert.ok(!cargo.levelUnlocked(cargo.LEVELS[0], player));
  player.unlockedTables = [2, 3, 4, 5];
  assert.ok(cargo.levelUnlocked(cargo.LEVELS[0], player));
  assert.ok(!cargo.levelUnlocked(cargo.LEVELS[1], player));
  assert.deepEqual(cargo.cargoReward(cargo.LEVELS[0], true, 0), { base: 13, bonus: 5, replay: false, gold: 18 });
  assert.equal(cargo.cargoReward(cargo.LEVELS[0], false, 1).gold, 7, "replays pay half, rounded up");
  assert.ok(data.quests.some(function (quest) { return quest.trigger === "cargo-complete" && quest.villageId === "port"; }));
});

test("cargo pairs fall, touch, and are packed by lots", function () {
  const level = cargo.LEVELS[0];
  const run = cargo.createRun(level, function () { return 0; });
  assert.deepEqual(run.piece.colors, ["R", "R"]);
  assert.ok(!cargo.moveRun(run, -3), "the hold has walls");
  assert.ok(cargo.moveRun(run, 1));
  assert.equal(run.piece.c, 3);
  let result = cargo.dropRun(run);
  assert.ok(result.locked);
  assert.equal(run.grid[9][3], "R");
  assert.equal(run.grid[8][3], "R");
  assert.equal(result.packed.length, 0, "two balls are not a lot of three");
  cargo.moveRun(run, 1);
  result = cargo.dropRun(run);
  assert.deepEqual(result.packed.map(function (group) { return [group.color, group.size, group.lots, group.chain]; }), [["R", 4, 1, 1]], "four touching red balls make one lot of three");
  assert.deepEqual(result.packed[0].cells.map(function (cell) { return cell.r + ":" + cell.c; }).sort(), ["6:3", "7:3", "8:3", "9:3"], "the packed balls say where they were, for the pop");
  assert.equal(run.lots, 1);
  assert.equal(cargo.ballCount(run.grid), 0);
  while (!run.finished && !run.lost) cargo.dropRun(run);
  assert.ok(run.finished, "the order is filled");
  assert.ok(run.lots >= level.lots);
  assert.ok(cargo.fallDelay(run) < cargo.fallDelay(cargo.createRun(level)), "the balls fall faster as the boat fills");
  assert.equal(cargo.fallDelay({ lots: 99 }), 450);
});

test("a cargo pair turns against the wall, splits when it lands, and a full hold is lost", function () {
  const level = cargo.LEVELS[0];
  const run = cargo.createRun(level, function () { return 0; });
  cargo.moveRun(run, 1);
  cargo.moveRun(run, 1);
  cargo.moveRun(run, 1);
  assert.equal(run.piece.c, 5);
  assert.ok(cargo.rotateRun(run), "the pair steps aside to turn");
  assert.deepEqual([run.piece.c, run.piece.o], [4, 1]);

  const grid = cargo.createGrid();
  grid[3][0] = "B";
  grid[9][1] = "Y";
  cargo.settle(grid);
  assert.equal(grid[9][0], "B", "a ball with nothing under it falls");
  assert.equal(grid[3][0], null);

  // Red under blue in every pair: one column never makes a group, and overflows after five pairs.
  let toggle = 0;
  const overflow = cargo.createRun(level, function () { toggle += 1; return toggle % 2 ? 0 : 0.4; });
  for (let i = 0; i < 5; i += 1) cargo.dropRun(overflow);
  assert.ok(overflow.lost, "no room for the next pair: the hold overflows");
  assert.equal(overflow.piece, null);
  assert.equal(cargo.stepRun(overflow).locked, false);
});

test("the Grand Thon dungeon is a connected, winnable layout with one boss and one victory", function () {
  const thonRooms = rules.dungeonRooms(data.rooms, "grand-thon");
  assert.equal(thonRooms.length, 10);
  const entrance = data.dungeons["grand-thon"].entranceRoomId;
  assert.equal(thonRooms.find(function (room) { return room.id === entrance; }).kind, "start");
  assert.equal(thonRooms.filter(function (room) { return room.kind === "boss"; }).length, 1);
  assert.equal(thonRooms.filter(function (room) { return room.kind === "victory"; }).length, 1);
  thonRooms.forEach(function (room) {
    rules.connectedRooms(room.id, thonRooms).forEach(function (neighborId) {
      assert.ok(rules.connectedRooms(neighborId, thonRooms).includes(room.id), "reciprocal door " + room.id + "-" + neighborId);
    });
    if (room.enemy) assert.ok(data.enemies[room.enemy], "enemy " + room.enemy + " exists");
  });
  const reachable = new Set([entrance]);
  const queue = [entrance];
  while (queue.length) {
    rules.connectedRooms(queue.shift(), thonRooms).forEach(function (id) {
      if (!reachable.has(id)) { reachable.add(id); queue.push(id); }
    });
  }
  assert.equal(reachable.size, thonRooms.length, "every room of the Grand Thon is reachable");
});

test("the Grand Thon uses its own id, so the old epave migration is untouched", function () {
  assert.notEqual("grand-thon", "epave");
  assert.ok(data.dungeons["grand-thon"]);
  assert.equal(data.enemies.octopus.boss, true);
});

test("Octave gives an invention plan as a trophy, not a usable item", function () {
  const octave = data.enemies.octopus;
  assert.equal(octave.rewardItem, "invention-plan");
  assert.ok(!data.items.some(function (item) { return item.id === octave.rewardItem; }), "a boss trophy must not overwrite a usable item");
  assert.match(octave.trophyName, /plan d'invention/);
});

test("the Épave du Grand Thon is a village opened by the lit lighthouse, with its three chapters", function () {
  const thon = data.villages.find(function (village) { return village.id === "grand-thon"; });
  assert.ok(thon);
  assert.equal(thon.dungeonId, "grand-thon");
  assert.equal(thon.shopIds.length, 2, "a care shop and an equipment shop in the Épave");
  assert.equal(thon.tavern.keeper, "Père Hublot");
  const player = rules.createPlayer(data.characters[0]);
  assert.ok(!rules.villageUnlocked(thon, player));
  player.completedDungeons = { crique: 1 };
  assert.ok(rules.villageUnlocked(thon, player));
  const story = data.quests.filter(function (quest) { return quest.type === "story" && quest.villageId === "grand-thon"; });
  assert.deepEqual(story.map(function (quest) { return quest.trigger; }), ["pass-table-6", "pass-table-7", "defeat-octopus"]);
  assert.ok(story.every(function (quest) { return quest.reward > 0; }));
  const thonRooms = rules.dungeonRooms(data.rooms, "grand-thon");
  thonRooms.filter(function (room) { return room.afterQuest; }).forEach(function (room) {
    assert.ok(story.some(function (quest) { return quest.id === room.afterQuest; }), room.name + " waits for a Grand Thon chapter");
  });
  assert.equal(thonRooms.find(function (room) { return room.kind === "boss"; }).afterQuest, "epave-mechanism");
});

test("the Épave village renders its market and its tavern keeper", function () {
  const gameViews = {};
  const context = { window: { GameViews: gameViews } };
  VILLAGE_VIEW_FILES.forEach(function (file) {
    vm.runInNewContext(fs.readFileSync(path.join(__dirname, "..", "src", file), "utf8"), context);
  });
  const player = rules.createPlayer(data.characters[0]);
  player.unlockedTables = [2, 3, 4, 5];
  player.completedDungeons = { arbre: 1, crique: 1 };
  player.completedQuests = ["port-captain"];
  const village = data.villages.find(function (entry) { return entry.id === "grand-thon"; });
  function render(location, tab, mobileView, questDetailId) {
    return gameViews.village({
      conversations: data.conversations, notebook: data.notebook, tavernTab: tab || "quests", conversationId: null, questDetailId: questDetailId || null,
      state: { area: "village", villageId: village.id, villageLocation: location || "square", villageShopId: null, player: player, log: [] },
      shops: data.shops, villages: data.villages, village: village, dungeon: data.dungeons[village.dungeonId],
      items: data.items, quests: data.quests, tavern: village.tavern, classroom: data.classroom, lessons: data.lessons,
      workshop: data.workshop, mosaic: null, mosaicRules: mosaic, quay: data.quay, cargo: null, cargoRules: cargo,
      post: data.post, delivery: null, deliveryRules: delivery,
      rules: rules, badges: data.badges, mobileView: mobileView || "village",
      currentPlayer: function () { return player; },
      inventoryCount: function (owner, itemId) { return owner.inventory[itemId] || 0; },
      isEquipment: function (item) { return Boolean(rules.slotOf(item)); },
      isEquipped: function (owner, itemId) { return rules.isEquipped(owner, itemId); },
      selectedItemId: null, selectedShopItemId: null, shopCooldown: false, playerDiscount: function () { return 0; }
    }, player);
  }
  const square = render();
  assert.match(square, /Épave du Grand Thon/);
  assert.match(square, /data-action="village-market"/, "every village has its market");
  assert.match(square, /data-action="village-tavern"/);
  assert.match(square, /<strong>La Cabane du Hublot<\/strong>/, "the tavern card names this village's tavern");
  assert.doesNotMatch(square, /place-tavern\.webp/, "the Village des Chatons tavern icon stays in its village");
  assert.match(render("square", null, "carte"), /data-action="world-open"/, "the way back stays open");
  assert.match(render("tavern"), /Père Hublot/);
  assert.match(render("map"), /data-action="village-market"/);

  player.completedDungeons["grand-thon"] = 1;
  assert.match(render("square", null, "quests", "epave-crates"), /Histoire · Épave · chapitre 1/);
});

// --- Compétences de métier (docs/systemes/metiers.md) ---

function skillSetup(jobId, roomId) {
  const profile = rules.createProfile("skills", data.characters.find(function (c) { return c.jobId === jobId; }), "", false);
  const rooms = rules.dungeonRooms(data.rooms, "arbre");
  rules.startDungeonRun(profile, data.dungeons.arbre);
  if (roomId != null) profile.player.roomId = roomId;
  return { profile: profile, player: profile.player, rooms: rooms, skill: rules.skillFor(profile.player, data.skills) };
}

function fightState(profile) {
  profile.combat = { enemy: { hp: 100, maxHp: 100 }, attack: { dice: [3, 4, 5], total: 12 }, critical: 3, damageMultiplier: 1, ward: false, hint: null, secondChance: false };
  profile.challenge = { kind: "combat" };
}

test("each of the 8 jobs has one skill, with a known role and context", function () {
  assert.equal(Object.keys(data.skills).length, 8);
  data.characters.forEach(function (character) {
    const skill = data.skills[character.jobId];
    assert.ok(skill, character.jobName + " has a skill");
    assert.ok(["combat", "calcul", "exploration"].indexOf(skill.context) !== -1);
    assert.ok(["Combat", "Soin", "Calcul", "Exploration"].indexOf(skill.role) !== -1);
  });
  assert.equal(new Set(data.characters.map(function (c) { return c.jobId; })).size, 8, "job ids are unique");
});

test("a skill can be used once per dungeon run and is available again on the next entry", function () {
  const s = skillSetup("clerc", 0);
  fightState(s.profile);
  s.player.hp = 40;
  assert.equal(rules.skillBlockedReason(s.player, s.profile, s.skill, s.rooms), null);
  const result = rules.applySkill(s.player, s.profile, s.skill, s.rooms);
  assert.equal(result.healed, 30);
  assert.equal(s.player.hp, 70);
  assert.equal(rules.skillBlockedReason(s.player, s.profile, s.skill, s.rooms), "used");
  rules.startDungeonRun(s.profile, data.dungeons.arbre);
  assert.equal(s.player.skillUsed, false);
  assert.deepEqual(s.profile.revealedRooms, []);
});

test("combat skills are only usable in a fight and the healer is blocked at full health", function () {
  const s = skillSetup("clerc", 0);
  assert.equal(rules.skillBlockedReason(s.player, s.profile, s.skill, s.rooms), "context", "not in a fight");
  fightState(s.profile);
  assert.equal(rules.skillBlockedReason(s.player, s.profile, s.skill, s.rooms), "full");
  const knight = skillSetup("chevalier", 0);
  fightState(knight.profile);
  assert.equal(rules.skillBlockedReason(knight.player, knight.profile, knight.skill, knight.rooms), null);
});

test("sword, axe and shield skills change the next hit and the next counter-attack", function () {
  const sword = skillSetup("epeiste", 0);
  fightState(sword.profile);
  rules.applySkill(sword.player, sword.profile, sword.skill, sword.rooms);
  assert.equal(rules.attackDamage(sword.profile.combat, true), 72, "12 x 3 doubled");
  assert.equal(rules.attackDamage(sword.profile.combat, false), 36, "half damage on a wrong answer, then doubled");
  const axe = skillSetup("guerrier", 0);
  fightState(axe.profile);
  const strike = rules.applySkill(axe.player, axe.profile, axe.skill, axe.rooms);
  assert.deepEqual(strike, { effect: "fixed-strike", amount: 50 });
  assert.equal(rules.attackDamage(axe.profile.combat, true, strike.amount), 50);
  const knight = skillSetup("chevalier", 0);
  fightState(knight.profile);
  rules.applySkill(knight.player, knight.profile, knight.skill, knight.rooms);
  assert.equal(knight.profile.combat.ward, true);
});

test("calculation skills give a hint or forgive one wrong answer, in a fight or a room quiz", function () {
  const mage = skillSetup("mage", 0);
  fightState(mage.profile);
  assert.match(rules.applySkill(mage.player, mage.profile, mage.skill, mage.rooms).hint, /3 dizaines/, "36 has 3 tens");
  const quiz = skillSetup("alchimiste", 1);
  quiz.profile.challenge = { kind: "quiz", roomId: 1, question: { left: 6, right: 7, answer: 42 } };
  assert.equal(rules.skillBlockedReason(quiz.player, quiz.profile, quiz.skill, quiz.rooms), null, "usable in a room quiz");
  rules.applySkill(quiz.player, quiz.profile, quiz.skill, quiz.rooms);
  assert.equal(rules.forgiveWrongAnswer(quiz.profile.challenge), true);
  assert.equal(rules.forgiveWrongAnswer(quiz.profile.challenge), false, "only once");
  assert.equal(rules.skillHint(7), "Le résultat est plus petit que 10.");
  assert.equal(rules.skillHint(10), "Le résultat contient 1 dizaine.");
  const tableTest = skillSetup("mage", 0);
  tableTest.profile.challenge = { kind: "quest-test", table: 6, questions: [], index: 0, correctCount: 0 };
  assert.equal(rules.skillBlockedReason(tableTest.player, tableTest.profile, tableTest.skill, tableTest.rooms), "context", "not in a table test");
});

test("exploration skills reveal the rooms one or two doors away, and only those not yet known", function () {
  const thon = rules.dungeonRooms(data.rooms, "grand-thon");
  assert.deepEqual(rules.roomsAtDistance(40, thon, 1), [41]);
  assert.deepEqual(rules.roomsAtDistance(40, thon, 2), [42]);
  const thief = skillSetup("voleur", 0);
  thief.profile.area = "dungeon";
  assert.equal(rules.skillBlockedReason(thief.player, thief.profile, thief.skill, thief.rooms), null);
  const result = rules.applySkill(thief.player, thief.profile, thief.skill, thief.rooms);
  assert.ok(result.revealed.length > 0);
  assert.deepEqual(thief.profile.revealedRooms, result.revealed);
  const archer = skillSetup("archer", 0);
  archer.profile.area = "dungeon";
  const far = rules.roomsAtDistance(0, archer.rooms, 2);
  assert.deepEqual(rules.applySkill(archer.player, archer.profile, archer.skill, archer.rooms).revealed, far);
  const busy = skillSetup("voleur", 0);
  busy.profile.area = "dungeon";
  busy.profile.challenge = { kind: "quiz" };
  assert.equal(rules.skillBlockedReason(busy.player, busy.profile, busy.skill, busy.rooms), "context", "not during a challenge");
});

test("older saves get their job id and an unused skill", function () {
  const saved = rules.createProfile("old", data.characters[1], "Mimi", false);
  delete saved.player.jobId;
  delete saved.player.skillUsed;
  const normalized = rules.normalizeSavedGame(JSON.parse(JSON.stringify(saved)), data.characters);
  assert.equal(normalized.player.jobId, "mage");
  assert.equal(normalized.player.skillUsed, false);
});

test("the plan hides unknown rooms until a skill reveals them, and fights show the skill button", function () {
  const gameViews = {};
  const context = { window: { GameViews: gameViews } };
  ["common.js", "character.js", "combat.js", "dungeon.js"].forEach(function (file) {
    vm.runInNewContext(fs.readFileSync(path.join(__dirname, "..", "src", "views", file), "utf8"), context);
  });
  const village = data.villages[0];
  const s = skillSetup("voleur", 0);
  const state = { area: "dungeon", dungeonId: "arbre", challenge: null, winner: false, arrivingRoomId: null, bossDefeated: false, log: [], player: s.player, revealedRooms: [] };
  function ctxFor(mobileView, extra) {
    return Object.assign({
      state: state, rooms: s.rooms, quests: data.quests, tavern: village.tavern, village: village, dungeon: data.dungeons.arbre,
      rules: rules, mobileView: mobileView, catChatter: 0, enemies: data.enemies, skill: s.skill,
      skillReason: rules.skillBlockedReason(s.player, state, s.skill, s.rooms),
      currentPlayer: function () { return s.player; },
      roomById: function (id) { return data.rooms.find(function (room) { return room.id === id; }); },
      hasBadge: function () { return false; }, inventoryCount: function () { return 0; }, isEquipment: function () { return false; },
      isEquipped: function () { return false; }
    }, extra || {});
  }
  const before = gameViews.dungeon(ctxFor("map"));
  const unknownBefore = (before.match(/map-tile--unknown/g) || []).length;
  assert.ok(unknownBefore > 0, "rooms that were not seen are hidden, neighbours included");
  const neighbourName = data.rooms.find(function (room) { return room.id === rules.connectedRooms(0, s.rooms)[0]; }).name;
  assert.ok(!before.includes(neighbourName + "."), "an unknown neighbour is not named on the plan");
  assert.match(gameViews.dungeon(ctxFor("room")), /data-action="use-skill"/, "the exploration skill is offered in the room");
  rules.applySkill(s.player, state, s.skill, s.rooms);
  const after = gameViews.dungeon(ctxFor("map"));
  assert.ok((after.match(/map-tile--unknown/g) || []).length < unknownBefore, "a revealed room is no longer unknown");
  assert.match(after, /map-reveal/);
  assert.ok(after.includes(neighbourName + "."), "the revealed neighbour is named on the plan");
  assert.match(gameViews.dungeon(ctxFor("room")), /disabled[^>]*>🗝️ Passage secret · déjà utilisée/, "the used skill is greyed out");

  const knight = skillSetup("chevalier", 0);
  fightState(knight.profile);
  knight.profile.combat.enemy = Object.assign({ name: "Souris", icon: "🐭", boss: false, lines: [] }, knight.profile.combat.enemy);
  knight.profile.combat.round = 1;
  const knightCtx = {
    state: knight.profile, combatAnimation: null, combatResult: null,
    skill: knight.skill, skillReason: rules.skillBlockedReason(knight.player, knight.profile, knight.skill, knight.rooms),
    currentPlayer: function () { return knight.player; },
    hasBadge: function () { return false; }, inventoryCount: function () { return 0; },
    isEquipment: function () { return false; }, isEquipped: function () { return false; }, items: data.items, rules: rules,
    common: gameViews.common
  };
  const closed = gameViews.combat(knightCtx);
  assert.match(closed, /data-popup="abilities"[^>]*>⚡ 1</, "the button counts the abilities that are ready");
  assert.ok(!closed.includes('data-action="use-skill"'), "the skill waits in the abilities popup");
  const combat = gameViews.combat(Object.assign({ combatPopup: "abilities" }, knightCtx));
  assert.match(combat, /data-action="use-skill"[^>]*>🛡️ Bouclier de pelote/);
});

// --- Alliés PNJ temporaires (docs/systemes/allies.md) ---

test("every ally accompanies one story chapter, with a coherent role and its arrival and departure texts", function () {
  const expected = { "first-hideouts": "Madame Page", "garden-croquettes": "Biscotte la boulangère", "master-table": "Mamie Mitaine", "mouse-king": "Brindille la forgeronne", "port-pearl": "Matelot Bigorneau", "port-crab": "Mina la poissonnière", "port-captain": "Capitaine Barbe-Grise", "epave-crates": "Père Hublot", "collines-mulots": "Rouille-Poil", "collines-plans": "Mécano Miaou", "foret-seeds": "Filou le renard", "foret-boss": "Père Sureau le jardinier", "montagnes-plans": "Flocon", "montagnes-bridge": "Papi Rabot", "montagnes-boss": "Les Marmottes bâtisseuses" };
  assert.deepEqual(Object.keys(data.allies).sort(), Object.keys(expected).sort());
  const contextOfEffect = { heal: "combat", "fixed-strike": "combat", hint: "calcul", "second-chance": "calcul", reveal: "exploration" };
  Object.keys(data.allies).forEach(function (questId) {
    const ally = data.allies[questId];
    const quest = data.quests.find(function (entry) { return entry.id === questId; });
    assert.ok(quest && quest.type === "story", questId + " is a story chapter");
    assert.equal(ally.name, expected[questId]);
    assert.equal(ally.context, contextOfEffect[ally.effect], ally.name + " has a role that fits its effect");
    assert.ok(ally.joinText.length > 20 && ally.leaveText.length > 20 && ally.abilityName && ally.description);
    if (ally.effect === "heal" || ally.effect === "fixed-strike") assert.ok(ally.amount > 0);
    if (ally.effect === "reveal") assert.ok(ally.distance >= 1);
  });
  data.villages.forEach(function (village) {
    const keepers = Object.keys(data.allies).filter(function (questId) {
      return (data.quests.find(function (quest) { return quest.id === questId; }).villageId || "chatons") === village.id;
    }).map(function (questId) { return data.allies[questId].name; });
    assert.ok(keepers.every(function (name) { return name !== village.tavern.keeper || village.id === "port" || village.id === "grand-thon"; }), "the tavern keeper is an ally only where planned");
  });
});

test("an ally joins when the chapter is accepted and leaves when it is claimed, in its own village only", function () {
  const player = rules.createPlayer(data.characters[0]);
  assert.equal(rules.allyFor(player, data.quests, data.allies, "chatons"), null);
  player.activeQuests.push({ id: "first-hideouts", progress: 0, readyToClaim: false });
  assert.equal(rules.allyFor(player, data.quests, data.allies, "chatons").name, "Madame Page");
  assert.equal(rules.allyFor(player, data.quests, data.allies, "port"), null, "not in another village");
  player.activeQuests[0].readyToClaim = true;
  assert.equal(rules.allyFor(player, data.quests, data.allies, "chatons").name, "Madame Page", "still there until the reward is claimed");
  player.activeQuests = [];
  player.completedQuests.push("first-hideouts");
  assert.equal(rules.allyFor(player, data.quests, data.allies, "chatons"), null, "gone once claimed");
  player.activeQuests.push({ id: "port-pearl", progress: 0, readyToClaim: false });
  assert.equal(rules.allyFor(player, data.quests, data.allies, "port").name, "Matelot Bigorneau");
  player.activeQuests = [{ id: "daily-fish", progress: 0, readyToClaim: false }];
  assert.equal(rules.allyFor(player, data.quests, data.allies, "chatons"), null, "daily quests bring no ally");
});

test("an ally helps once per dungeon run, independently of the job skill", function () {
  const s = skillSetup("epeiste", 0);
  s.player.activeQuests.push({ id: "garden-croquettes", progress: 0, readyToClaim: false });
  s.profile.villageId = "chatons";
  const ally = rules.allyFor(s.player, data.quests, data.allies, "chatons");
  fightState(s.profile);
  s.player.hp = 50;
  assert.equal(rules.skillBlockedReason(s.player, s.profile, ally, s.rooms, "allyUsed"), null);
  assert.equal(rules.applySkill(s.player, s.profile, ally, s.rooms, "allyUsed").healed, 25);
  assert.equal(s.player.hp, 75);
  assert.equal(rules.skillBlockedReason(s.player, s.profile, ally, s.rooms, "allyUsed"), "used");
  assert.equal(rules.skillBlockedReason(s.player, s.profile, s.skill, s.rooms), null, "the job skill is still available");
  rules.startDungeonRun(s.profile, data.dungeons.arbre);
  assert.equal(s.player.allyUsed, false, "available again on the next entry");
});

test("a reveal ally shows the neighbouring rooms and a damage ally strikes without a calculation", function () {
  const s = skillSetup("epeiste", 0);
  s.player.activeQuests.push({ id: "port-pearl", progress: 0, readyToClaim: false });
  s.profile.area = "dungeon";
  const scout = rules.allyFor(s.player, data.quests, data.allies, "port");
  const revealed = rules.applySkill(s.player, s.profile, scout, s.rooms, "allyUsed").revealed;
  assert.deepEqual(revealed, rules.roomsAtDistance(0, s.rooms, 1));
  const smith = data.allies["mouse-king"];
  fightState(s.profile);
  assert.deepEqual(rules.applySkill(s.player, s.profile, smith, s.rooms, "allyUsed"), { effect: "fixed-strike", amount: 30 });
  assert.equal(rules.attackDamage(s.profile.combat, true, 30), 30);
});

test("older saves get an unused ally help", function () {
  const saved = rules.createProfile("old2", data.characters[0], "Mimi", false);
  delete saved.player.allyUsed;
  const normalized = rules.normalizeSavedGame(JSON.parse(JSON.stringify(saved)), data.characters);
  assert.equal(normalized.player.allyUsed, false);
});

test("the ally button and banner appear where the ally helps", function () {
  const gameViews = {};
  const context = { window: { GameViews: gameViews } };
  ["common.js", "character.js", "combat.js", "dungeon.js"].forEach(function (file) {
    vm.runInNewContext(fs.readFileSync(path.join(__dirname, "..", "src", "views", file), "utf8"), context);
  });
  const s = skillSetup("chevalier", 0);
  s.player.activeQuests.push({ id: "mouse-king", progress: 0, readyToClaim: false });
  const ally = rules.allyFor(s.player, data.quests, data.allies, "chatons");
  fightState(s.profile);
  s.profile.combat.enemy = Object.assign({ name: "Souris", icon: "🐭", boss: false, lines: [] }, s.profile.combat.enemy);
  s.profile.combat.round = 1;
  function combatCtx(reason) {
    return {
      state: s.profile, combatPopup: "abilities", combatAnimation: null, combatResult: null,
      skill: s.skill, skillReason: null, ally: ally, allyReason: reason,
      currentPlayer: function () { return s.player; },
      hasBadge: function () { return false; }, inventoryCount: function () { return 0; },
      isEquipment: function () { return false; }, isEquipped: function () { return false; }, items: data.items, rules: rules,
      common: gameViews.common
    };
  }
  const html = gameViews.combat(combatCtx(null));
  assert.match(html, /data-action="use-skill"/);
  assert.match(html, /data-action="use-ally"[^>]*>🔨 Brindille la forgeronne : Coup de marteau/);
  assert.match(gameViews.combat(combatCtx("used")), /disabled[^>]*>🔨 Brindille la forgeronne : Coup de marteau · déjà utilisé/);
  const village = data.villages[0];
  const state = { area: "dungeon", dungeonId: "arbre", challenge: null, winner: false, arrivingRoomId: null, bossDefeated: false, log: [], player: s.player, revealedRooms: [] };
  const room = gameViews.dungeon({
    state: state, rooms: s.rooms, quests: data.quests, tavern: village.tavern, village: village, dungeon: data.dungeons.arbre,
    rules: rules, mobileView: "room", catChatter: 0, enemies: data.enemies, skill: s.skill, skillReason: "context", ally: ally, allyReason: "context",
    currentPlayer: function () { return s.player; },
    roomById: function (id) { return data.rooms.find(function (r) { return r.id === id; }); },
    hasBadge: function () { return false; }, inventoryCount: function () { return 0; }, isEquipment: function () { return false; },
    isEquipped: function () { return false; }
  });
  assert.match(room, /Brindille la forgeronne t'accompagne pour ce chapitre/);
});

test("the restaurant opens on the square of every village, each after its own chapter", function () {
  const miniGames = require("../src/minijeux/launcher.js");
  const restaurant = miniGames.GAMES.find(function (game) { return game.id === "taverne"; });
  const people = data.shops.map(function (shop) { return shop.merchant; }).concat(data.villages.map(function (village) { return village.tavern.keeper; }));
  const player = rules.createPlayer(data.characters[0]);
  data.villages.forEach(function (village) {
    const place = miniGames.villagePlace(restaurant, village);
    const chapter = data.quests.find(function (quest) { return quest.id === place.quest; });
    assert.equal(chapter.villageId || "chatons", village.id, village.id + " opens with one of its chapters");
    assert.ok(people.includes(place.merchant), place.merchant);
    assert.ok(!miniGames.gamesForVillage(village, player).includes(restaurant), village.id + " stays closed before its chapter");
    player.completedQuests.push(place.quest);
    assert.ok(miniGames.gamesForVillage(village, player).includes(restaurant), village.id);
    assert.equal(miniGames.pageUrl(restaurant, place, "p 1"), "src/minijeux/taverne/index.html#profil=p%201&hote=" + encodeURIComponent(place.merchant), "same save, another host");
  });
  data.shops.forEach(function (shop) { assert.ok(!miniGames.gamesForShop(shop, player).includes(restaurant), shop.id); });
});

test("mini-game places belong to their village and open with their chapter", function () {
  const defaults = { workshop: data.workshop, quay: data.quay, post: data.post };
  const village = function (id) { return data.villages.find(function (entry) { return entry.id === id; }); };
  const player = rules.createPlayer(data.characters[0]);
  const workshop = rules.villagePlace(village("chatons"), "workshop", player, defaults);
  assert.equal(workshop.name, data.workshop.name, "a place keeps the default name and keeper");
  assert.equal(workshop.keeper, data.workshop.keeper);
  assert.deepEqual(rules.placeLevels(workshop, mosaic.LEVELS).map(function (level) { return level.id; }), mosaic.LEVELS.slice(0, 10).map(function (level) { return level.id; }));
  assert.equal(rules.villagePlace(village("chatons"), "quay", player, defaults), null);
  assert.equal(rules.villagePlace(village("port"), "quay", player, defaults).keeper, data.quay.keeper);
  assert.equal(rules.villagePlace(village("collines"), "post", player, defaults).keeper, data.post.keeper);
  const locked = { id: "x", places: [{ kind: "quay", unlockQuest: "port-crab", name: "Quai secret" }] };
  assert.equal(rules.villagePlace(locked, "quay", player, defaults), null, "a place stays hidden before its chapter");
  player.completedQuests.push("port-crab");
  assert.equal(rules.villagePlace(locked, "quay", player, defaults).name, "Quai secret");
  assert.equal(rules.villagePlace(locked, "quay", player, defaults).keeper, data.quay.keeper);
  assert.deepEqual(rules.placeLevels({ levelIds: ["voilier", "barque"] }, cargo.LEVELS).map(function (level) { return level.id; }), ["voilier", "barque"]);
});

test("the Épave, the Forêt, the Montagnes and the Bibliothèque open their mini-game place with a chapter", function () {
  const defaults = { workshop: data.workshop, quay: data.quay, post: data.post };
  const village = function (id) { return data.villages.find(function (entry) { return entry.id === id; }); };
  const levels = { workshop: mosaic.LEVELS, quay: cargo.LEVELS, post: require("../src/minijeux/livraison/rules.js").LEVELS };
  [["grand-thon", "workshop", "epave-crates", [6, 7]], ["foret", "post", "foret-seeds", [8, 9]],
    ["montagnes", "quay", "montagnes-plans", [9, 10]], ["bibliotheque", "workshop", "bibliotheque-pages", [9, null]]].forEach(function (entry) {
    const player = rules.createPlayer(data.characters[0]);
    assert.equal(rules.villagePlace(village(entry[0]), entry[1], player, defaults), null, entry[0] + " is closed before its chapter");
    player.completedQuests.push(entry[2]);
    const place = rules.villagePlace(village(entry[0]), entry[1], player, defaults);
    assert.notEqual(place.name, defaults[entry[1]].name, entry[0] + " has its own place");
    assert.deepEqual(rules.placeLevels(place, levels[entry[1]]).map(function (level) { return level.table; }), entry[3], entry[0] + " works the tables of its arc");
    const announce = data.conversations.find(function (conversation) {
      return conversation.villageId === entry[0] && conversation.unlock.quest === entry[2] && !conversation.questId;
    });
    assert.ok(announce, entry[0] + " announces its mini-game at that chapter");
    assert.ok(data.quests.some(function (quest) { return quest.type === "daily" && quest.villageId === entry[0] && /complete$/.test(quest.trigger); }), entry[0] + " has a daily quest for a mini-game");
  });
  const miniGames = require("../src/minijeux/launcher.js");
  const player = rules.createPlayer(data.characters[0]);
  player.completedQuests.push("mouse-king");
  const yard = data.shops.find(function (shop) { return shop.id === "builders-yard"; });
  assert.deepEqual(miniGames.gamesForShop(yard, player).map(function (game) { return game.id; }), ["forge"], "Papi Rabot has a forge too");
});

test("a tavern day pays the hero, half price after the first day of the same date", function () {
  const miniGames = require("../src/minijeux/launcher.js");
  assert.equal(miniGames.tavernReward({ served: 6, eventWon: false }, 0), 11);
  assert.equal(miniGames.tavernReward({ served: 30, eventWon: true }, 0), 25, "capped at 20 plus the event bonus");
  assert.equal(miniGames.tavernReward({ served: 6, eventWon: false }, 1), 6);
  assert.equal(miniGames.tavernReward({ served: "abc" }, 0), 5);
  assert.deepEqual(rules.createPlayer(data.characters[0]).tavernRewards, { date: "", count: 0 });
  const older = rules.createProfile("profile-a", data.characters[0]);
  delete older.player.tavernRewards;
  assert.deepEqual(rules.normalizeSavedGame(older, data.characters).player.tavernRewards, { date: "", count: 0 }, "older saves get the counter");
});

test("the card game and the forge open after the Mouse King, from the shops", function () {
  const miniGames = require("../src/minijeux/launcher.js");
  const projectRoot = path.join(__dirname, "..");
  const shop = function (id) { return data.shops.find(function (entry) { return entry.id === id; }); };
  const player = rules.createPlayer(data.characters[0]);
  assert.deepEqual(miniGames.gamesForShop(shop("clawsmith"), player), [], "nothing before the end of act 1");
  assert.equal(cards.unlocked(player), false);
  player.completedQuests.push("mouse-king");
  assert.equal(cards.unlocked(player), true);
  assert.deepEqual(miniGames.gamesForShop(shop("clawsmith"), player).map(function (game) { return game.id; }), ["forge"]);
  assert.deepEqual(miniGames.gamesForShop(shop("fishmonger"), player), []);
  const buildScript = fs.readFileSync(path.join(projectRoot, "tools", "build_site.py"), "utf8");
  assert.match(buildScript, /"src\/minijeux\/\*\/index\.html"/);
  assert.match(buildScript, /"src\/minijeux\/\*\*\/\*\.css"/);
  miniGames.GAMES.forEach(function (game) {
    const page = fs.readFileSync(path.join(projectRoot, game.page), "utf8");
    assert.match(page, /href="styles\.css"/);
    const scripts = Array.from(page.matchAll(/<script src="([^"]+)"/g), function (match) { return match[1]; });
    assert.ok(scripts.length, game.id + " loads its scripts");
    scripts.forEach(function (script) {
      assert.ok(fs.existsSync(path.join(projectRoot, path.dirname(game.page), script)), game.id + " loads " + script);
    });
  });
  const homePage = fs.readFileSync(path.join(projectRoot, "index.html"), "utf8");
  ["src/minijeux/cartes/catalog.js", "src/minijeux/cartes/collection.js", "src/minijeux/cartes/rules.js", "src/minijeux/cartes/view.js", "src/minijeux/cartes/album.js", "src/minijeux/cartes/fx.js", "src/minijeux/cartes/styles.css"].forEach(function (file) {
    assert.ok(homePage.includes('"' + file + '"'), file + " is loaded by the game");
  });
  const gameViews = {};
  const context = { window: { GameViews: gameViews } };
  ["views/common.js", "views/shop.js", "minijeux/cartes/view.js"].forEach(function (file) {
    vm.runInNewContext(fs.readFileSync(path.join(projectRoot, "src", file), "utf8"), context);
  });
  const shopContext = {
    items: data.items, quests: data.quests, rules: rules, shopTab: "games", miniGames: miniGames, cardsRules: cards, cardsCollection: cardsCollection, shopCooldown: false, state: { challenge: null },
    currentPlayer: function () { return player; }, playerDiscount: function () { return 0; },
    inventoryCount: function () { return 0; }, isEquipment: function (entry) { return Boolean(rules.slotOf(entry)); }
  };
  const page = gameViews.shop.renderVillageShop(shopContext, shop("clawsmith"));
  assert.match(page, /data-action="cards-open" data-shop-id="clawsmith">/);
  shopContext.state.challenge = { kind: "shop" };
  assert.match(gameViews.shop.renderVillageShop(shopContext, shop("clawsmith")), /data-action="cards-open" data-shop-id="clawsmith" disabled/, "no card game during a purchase calculation");
  assert.match(page, /Forger avec Brindille la forgeronne/);
  player.completedQuests = [];
  assert.match(gameViews.shop.renderVillageShop(shopContext, shop("clawsmith")), /Bats le Roi des Souris/, "the tab says how to open the games");
  shopContext.shopTab = "talk";
  shopContext.shopTopic = "tip";
  const talkPage = gameViews.shop.renderVillageShop(shopContext, shop("clawsmith"));
  assert.match(talkPage, /data-topic="tip" aria-pressed="true"/);
  assert.doesNotMatch(talkPage, /réfléchis avant de frapper/, "the answer is not under the question");
  assert.match(gameViews.shop.merchantLine(shopContext, shop("clawsmith")), /réfléchis avant de frapper/, "the answer replaces the greeting in the bubble");
  shopContext.shopTopic = null;
  assert.equal(gameViews.shop.merchantLine(shopContext, shop("clawsmith")), shop("clawsmith").greeting);

  assert.doesNotMatch(talkPage, /data-topic="machine"/, "a memory stays closed until its quest is claimed");
  assert.match(talkPage, /s'ouvre avec la quête « Les rouages oubliés »/);
  assert.doesNotMatch(talkPage, /count-badge/);
  player.completedQuests = ["forgotten-gears"];
  shopContext.shopTopic = "machine";
  shopContext.shopStoryLine = 0;
  const storyPage = gameViews.shop.renderVillageShop(shopContext, shop("clawsmith"));
  const machine = shop("clawsmith").stories[0];
  assert.match(storyPage, /data-topic="machine" aria-pressed="true"/);
  assert.match(storyPage, /Touche encore pour la suite/);
  assert.match(storyPage, /aria-label="1 nouveau souvenir"/);
  assert.equal(gameViews.shop.merchantLine(shopContext, shop("clawsmith")), machine.lines[0]);
  shopContext.shopStoryLine = 1;
  assert.equal(gameViews.shop.merchantLine(shopContext, shop("clawsmith")), machine.lines[1]);
  player.heardStories = [rules.storyKey(shop("clawsmith"), machine)];
  assert.doesNotMatch(gameViews.shop.renderVillageShop(shopContext, shop("clawsmith")), /count-badge/, "a memory already read is no longer new");
});

// Same sequence on every run: a seeded generator.
function seeded(seed) {
  let value = seed;
  return function () {
    value = (value * 16807) % 2147483647;
    return (value - 1) / 2147483646;
  };
}

test("a side with no cards left gets its whole deck again", function () {
  const match = cards.createMatch(seeded(5));
  const merchant = match.players[1];
  merchant.deck = [];
  merchant.discard = [];
  merchant.hand = [];
  cards.endTurn(match);
  assert.equal(match.current, 1);
  assert.equal(merchant.hand.length, cards.HAND_SIZE);
  merchant.hand.forEach(function (id) { assert.ok(merchant.cards.indexOf(id) !== -1, id + " comes from the deck"); });
});

test("a card match starts with five cards each and both families in the village", function () {
  const match = cards.createMatch(seeded(7));
  assert.equal(match.players[0].hand.length, cards.HAND_SIZE);
  assert.equal(match.players[1].hand.length, cards.HAND_SIZE);
  assert.equal(match.players[0].actions, cards.ACTIONS_PER_TURN);
  assert.equal(cards.TERRITORIES.length, 5);
  assert.equal(cards.territory(match, "village").owner, null, "2 against 2: nobody holds the village");
  assert.deepEqual(cards.reachable(match, 0), ["village", "jardin", "arbre"]);
  assert.deepEqual(cards.reachable(match, 0, "capitaine"), ["village", "port", "jardin", "arbre", "tresor"], "the ÷ family goes two paths away");
  cards.PATHS.forEach(function (pathEnds) {
    assert.ok(cards.territoryInfo(pathEnds[0]) && cards.territoryInfo(pathEnds[1]), pathEnds.join("-") + " joins two places");
  });
  cards.CARDS.forEach(function (entry) {
    assert.equal(entry.text, cards.EFFECTS[entry.effect].text, entry.id + " says what its effect does");
  });
});

test("a card placed past the defence takes the place, and held places score at the end of the round", function () {
  const match = cards.createMatch(seeded(3));
  const side = match.players[0];
  side.hand = ["divina", "grisette"];
  side.food = 10;
  assert.deepEqual(cards.preview(match, 0, "divina", "jardin"), { before: 0, after: 3, chain: 0, bonus: 0, def: 5, enemyBefore: 0, enemyAfter: 0, takes: false, takesWithBonus: false, missing: 2 });
  const played = cards.playCard(match, 0, 0, "jardin");
  assert.equal(played.kind, "play");
  assert.equal(side.food, 7, "Divina costs 3");
  assert.equal(cards.territory(match, "jardin").owner, null, "3 is under the garden's defence of 5");
  assert.equal(cards.playCard(match, 0, 0, "tresor"), null, "out of reach");
  assert.equal(cards.preview(match, 0, "grisette", "jardin").takes, true, "the preview says the place would be taken");
  const second = cards.playCard(match, 0, 0, "jardin");
  assert.equal(cards.influence(match, "jardin", 0), 5);
  assert.ok(second.captured);
  assert.equal(cards.territory(match, "jardin").owner, 0);
  assert.equal(side.actions, 0);
  assert.equal(cards.canAct(match, 0), false);
  cards.endTurn(match);
  assert.equal(match.current, 1);
  match.players[1].food = 0;
  const result = cards.endTurn(match);
  assert.deepEqual(result.scored, [3, 0]);
  assert.equal(side.score, 3);
  assert.equal(match.round, 2);
  assert.equal(cards.income(match, 0), 4, "2 a turn, +2 for the garden");
  assert.equal(side.food, 10 - 3 - 2 + 4);
  assert.equal(side.hand.length, cards.HAND_SIZE, "the hand fills up again at the start of the turn");
});

test("the preview counts the × bonus and the − weakening", function () {
  const match = cards.createMatch(seeded(9));
  const boost = cards.preview(match, 0, "miaouline", "village");
  assert.deepEqual([boost.before, boost.after, boost.chain, boost.bonus, boost.takes, boost.takesWithBonus], [2, 7, 2, 2, true, true], "Milo and Miaouline are both from the village: +2");
  const weaken = cards.preview(match, 0, "grisette", "village");
  assert.deepEqual([weaken.enemyBefore, weaken.enemyAfter, weaken.takes], [2, 1, true]);
});

test("the card preview counts the influence of the other side, and says how much is missing", function () {
  const match = cards.createMatch(seeded(9));
  cards.territory(match, "village").units = [{ owner: 1, card: "capitaine", bonus: 0 }];
  assert.equal(cards.preview(match, 0, "divina", "village").missing, 2, "3 must go past 4, although the defence is only 2");
  assert.equal(cards.preview(match, 0, "ombre", "village").missing, 1, "the − family lowers the other side first");
  cards.territory(match, "village").owner = 0;
  assert.equal(cards.preview(match, 0, "divina", "village").missing, 0, "a held place needs nothing more");
});

test("moving a cat away can give its place to the merchant, and the preview warns about it", function () {
  const match = cards.createMatch(seeded(9));
  const village = cards.territory(match, "village");
  village.units = [{ owner: 0, card: "divina", bonus: 0 }, { owner: 1, card: "grisette", bonus: 0 }];
  village.owner = 0;
  const look = cards.movePreview(match, 0, "village", 0, "jardin");
  assert.equal(look.after, 3);
  assert.equal(look.missing, 2);
  assert.equal(look.loses, true);
  const move = cards.moveUnit(match, 0, "village", 0, "jardin");
  assert.equal(move.lost, true);
  assert.equal(village.owner, 1);
  const alone = cards.createMatch(seeded(9));
  cards.territory(alone, "village").units = [{ owner: 0, card: "divina", bonus: 0 }];
  cards.territory(alone, "village").owner = 0;
  assert.equal(cards.moveUnit(alone, 0, "village", 0, "jardin").lost, false);
  assert.equal(cards.territory(alone, "village").owner, 0, "a place left empty stays held");
});

test("the card effects animate only what changed on the board", function () {
  const match = cards.createMatch(seeded(3));
  match.players[0].hand = ["divina"];
  const start = cardsFx.snapshot(match, cards);
  const still = cardsFx.changes(start, cardsFx.snapshot(match, cards));
  assert.deepEqual([still.influence, still.owners, still.food, still.scores, still.turn, still.won], [[], [], [], [], null, false]);
  cards.playCard(match, 0, 0, "village");
  const played = cardsFx.snapshot(match, cards);
  const play = cardsFx.changes(start, played);
  assert.deepEqual(play.influence, [{ place: "village", who: 0, delta: 3 }]);
  assert.deepEqual(play.owners, [{ place: "village", who: 0 }]);
  assert.deepEqual(play.food, [{ who: 0, delta: -3 }]);
  cards.endTurn(match);
  assert.equal(cardsFx.changes(played, cardsFx.snapshot(match, cards)).turn, 1);
  match.players[0].score = cards.GOAL - 2;
  const before = cardsFx.snapshot(match, cards);
  cards.endTurn(match);
  const end = cardsFx.changes(before, cardsFx.snapshot(match, cards));
  assert.deepEqual(end.scores, [{ who: 0, from: cards.GOAL - 2, to: cards.GOAL, places: ["village"] }]);
  assert.equal(end.won, true);
  assert.equal(end.turn, null, "no turn banner after the last round");
});

test("nobody harvests with a full pantry, and the merchant ends its turn instead", function () {
  const match = cards.createMatch(seeded(4));
  match.players[0].food = cards.FOOD_MAX;
  assert.equal(cards.canHarvest(match, 0), false);
  assert.equal(cards.harvest(match, 0), null);
  assert.equal(match.players[0].actions, cards.ACTIONS_PER_TURN, "no action is spent");
  cards.endTurn(match);
  match.players[1].hand = [];
  match.players[1].food = cards.FOOD_MAX;
  assert.equal(cards.merchantStep(match).kind, "end");
  assert.equal(match.current, 0, "the kitten plays again");
});

test("the card screen shows the whole hand, explains a card and keeps expensive ones readable", function () {
  const gameViews = {};
  const context = { window: { GameViews: gameViews } };
  ["views/common.js", "minijeux/cartes/view.js"].forEach(function (file) {
    vm.runInNewContext(fs.readFileSync(path.join(__dirname, "..", "src", file), "utf8"), context);
  });
  const match = cards.createMatch(seeded(7));
  match.players[0].hand = ["milo", "etoile", "ombre", "divina", "mina"];
  match.players[0].food = 3;
  const player = rules.createPlayer(data.characters[0]);
  const screen = { shop: data.shops[0], match: match, phase: "play", selectedCard: null, selectedPlace: null, moveFrom: null, flash: null, notice: null, merchantMove: null, reward: 0 };
  const show = function () { return gameViews.cards.renderMatch({ cards: screen, cardsRules: cards, currentPlayer: function () { return player; } }); };
  assert.equal((show().match(/data-action="cards-card"/g) || []).length, 5);
  assert.doesNotMatch(show(), /data-action="cards-card"[^>]*disabled/);
  screen.selectedCard = 1;
  assert.match(show(), /Il te manque 1 🍗 pour Étoile/);
  assert.doesNotMatch(show(), /is-target/, "an expensive card has nowhere to go");
  screen.selectedCard = 3;
  assert.match(show(), /is-target/);
  assert.match(show(), /encore 2/, "divina on the garden: 3 out of 5");
  cards.CARDS.concat(cards.TERRITORIES).forEach(function (entry) {
    assert.ok(fs.existsSync(path.join(__dirname, "..", entry.image)), entry.id + " has its picture");
  });
  assert.match(fs.readFileSync(path.join(__dirname, "..", "tools", "build_site.py"), "utf8"), /"src\/minijeux\/\*\/images\/\*\.svg"/, "the drawings are published");
});

test("a card bonus and the harvest wait for the answer on the paw keypad", function () {
  const match = cards.createMatch(seeded(5));
  const side = match.players[0];
  side.hand = ["mina"];
  side.food = 2;
  cards.playCard(match, 0, 0, "village", [7]);
  assert.equal(match.pending.kind, "card");
  assert.equal(match.pending.question.left, 7, "questions come from the kitten's tables");
  assert.equal(cards.canAct(match, 0), false, "nothing else until the answer");
  const question = match.pending.question;
  assert.equal(cards.answerPending(match, question.left * question.right).correct, true);
  assert.equal(side.food, 1, "2 − 2 + 1");
  cards.harvest(match, 0, [4]);
  assert.equal(cards.answerPending(match, -1).correct, false);
  assert.equal(side.food, 1 + cards.HARVEST_WRONG);
});

test("the merchant always finishes its turn and every match ends", function () {
  for (let seed = 1; seed <= 40; seed += 1) {
    const random = seeded(seed);
    const match = cards.createMatch(random);
    let steps = 0;
    while (!match.over) {
      steps += 1;
      assert.ok(steps < 400, "seed " + seed + " ends");
      if (match.current === 0) {
        if (!cards.harvest(match, 0)) cards.endTurn(match);
        if (match.pending) cards.answerPending(match, match.pending.question.left * match.pending.question.right);
      } else {
        cards.merchantStep(match);
      }
    }
    assert.ok(match.round <= cards.ROUNDS + 1);
  }
});

test("only a win against the merchant pays, less after the first one", function () {
  assert.equal(cards.reward({ winner: 0 }, 0), 30);
  assert.equal(cards.reward({ winner: 0 }, 2), 12);
  assert.equal(cards.reward({ winner: 1 }, 0), 0);
  assert.equal(cards.reward({ winner: null }, 0), 0);
  assert.deepEqual(rules.createPlayer(data.characters[0]).cardWins, {});
});

// --- Arc 4 : les Collines des Moulins ---

test("the Moulin des Engrenages uses rooms 60 to 69 and opens past the Remise des Ailes after the first chapter", function () {
  const millRooms = rules.dungeonRooms(data.rooms, "collines-moulin");
  assert.deepEqual(millRooms.map(function (room) { return room.id; }), [60, 61, 62, 63, 64, 65, 66, 67, 68, 69]);
  assert.equal(data.dungeons["collines-moulin"].entranceRoomId, 60);
  const player = rules.createPlayer(data.characters[0]);
  const state = { bossDefeated: false, player: player };
  const open = function () { return millRooms.filter(function (room) { return rules.canEnter(room, state); }).map(function (room) { return room.id; }); };
  assert.deepEqual(open(), [60, 61, 62]);
  assert.equal(millRooms.find(function (room) { return room.id === 62; }).treasure.trigger, "find-mill-gear");
  player.completedQuests.push("collines-wings");
  assert.deepEqual(open(), [60, 61, 62, 63, 64, 65, 66, 67]);
  player.completedQuests.push("collines-mulots", "collines-plans");
  assert.deepEqual(open(), [60, 61, 62, 63, 64, 65, 66, 67, 68]);
  state.bossDefeated = true;
  assert.ok(open().includes(69), "the secret room opens once the Grand Grincheux is defeated");
  const boss = millRooms.find(function (room) { return room.kind === "boss"; });
  assert.equal(boss.enemy, "grumbler");
  assert.equal(data.enemies.grumbler.boss, true);
  assert.equal(data.enemies.vole.boss, false);
  assert.ok(!data.items.some(function (item) { return item.id === data.enemies.grumbler.rewardItem; }), "the boss trophy is not a usable item");
  assert.ok(data.items.some(function (item) { return item.id === data.enemies.vole.rewardItem; }));
});

test("the Collines des Moulins open with the Grand Thon and tell four chapters up to the Grand Grincheux", function () {
  const hills = data.villages.find(function (village) { return village.id === "collines"; });
  assert.equal(hills.dungeonId, "collines-moulin");
  assert.equal(hills.shopIds.length, 2);
  assert.equal(hills.tavern.keeper, "Gustave le meunier");
  const player = rules.createPlayer(data.characters[0]);
  const daily = data.quests.find(function (quest) { return quest.id === "collines-daily-vole"; });
  const oldPlan = data.conversations.find(function (entry) { return entry.id === "collines-old-plan"; });
  assert.ok(!rules.villageUnlocked(hills, player));
  assert.ok(!rules.questAvailable(daily, player, data.villages));
  assert.ok(!rules.conversationUnlocked(oldPlan, player));
  player.completedDungeons = { crique: 1 };
  assert.ok(!rules.villageUnlocked(hills, player), "the lighthouse is not enough");
  player.completedDungeons["grand-thon"] = 1;
  assert.ok(rules.villageUnlocked(hills, player));
  assert.ok(rules.questAvailable(daily, player, data.villages));
  assert.ok(rules.conversationUnlocked(oldPlan, player), "Papi Rabot shows his old plan at the village once the Collines open");
  assert.equal(oldPlan.villageId, undefined);
  const story = data.quests.filter(function (quest) { return quest.type === "story" && quest.villageId === "collines"; });
  assert.deepEqual(story.map(function (quest) { return quest.id; }), ["collines-wings", "collines-mulots", "collines-plans", "collines-boss"]);
  assert.deepEqual(story.map(function (quest) { return quest.trigger; }), ["find-mill-gear", "defeat-vole", "pass-table-8", "defeat-grumbler"]);
  assert.equal(story[3].badge, "collines-inventor");
  const millRooms = rules.dungeonRooms(data.rooms, "collines-moulin");
  millRooms.filter(function (room) { return room.afterQuest; }).forEach(function (room) {
    assert.ok(story.some(function (quest) { return quest.id === room.afterQuest; }), room.name + " waits for a Collines chapter");
  });
  const secret = data.conversations.find(function (entry) { return entry.id === "collines-secret"; });
  assert.deepEqual(secret.unlock, { quest: "collines-boss" });
  assert.ok(secret.lines.some(function (line) { return /Forêt Interdite/.test(line.text); }), "the plan leads to the forest");
  const cog = data.quests.find(function (quest) { return quest.id === "collines-cog"; });
  assert.equal(millRooms.find(function (room) { return room.visit; }).visit.trigger, cog.trigger);
  const prefixed = data.quests.map(function (quest) { return quest.id; }).concat(data.conversations.map(function (entry) { return entry.id; }))
    .filter(function (id) { return /collines/.test(id); });
  assert.ok(prefixed.length >= 15 && prefixed.every(function (id) { return id.indexOf("collines-") === 0; }));
});

test("the Collines village renders its market and its tavern, with the way back to the Épave", function () {
  const gameViews = {};
  const context = { window: { GameViews: gameViews } };
  VILLAGE_VIEW_FILES.forEach(function (file) {
    vm.runInNewContext(fs.readFileSync(path.join(__dirname, "..", "src", file), "utf8"), context);
  });
  const player = rules.createPlayer(data.characters[0]);
  player.unlockedTables = [2, 3, 4, 5, 6, 7];
  player.completedDungeons = { arbre: 1, crique: 1, "grand-thon": 1 };
  const village = data.villages.find(function (entry) { return entry.id === "collines"; });
  function render(location, mobileView, tab) {
    return gameViews.village({
      conversations: data.conversations, notebook: data.notebook, tavernTab: tab || "quests", conversationId: null,
      state: { area: "village", villageId: village.id, villageLocation: location || "square", villageShopId: null, player: player, log: [] },
      shops: data.shops, villages: data.villages, village: village, dungeon: data.dungeons[village.dungeonId],
      items: data.items, quests: data.quests, tavern: village.tavern, classroom: data.classroom, lessons: data.lessons,
      workshop: data.workshop, mosaic: null, mosaicRules: mosaic, quay: data.quay, cargo: null, cargoRules: cargo,
      post: data.post, delivery: null, deliveryRules: delivery,
      rules: rules, badges: data.badges, mobileView: mobileView || "village",
      currentPlayer: function () { return player; },
      inventoryCount: function (owner, itemId) { return owner.inventory[itemId] || 0; },
      isEquipment: function (item) { return Boolean(rules.slotOf(item)); },
      isEquipped: function (owner, itemId) { return rules.isEquipped(owner, itemId); },
      selectedItemId: null, selectedShopItemId: null, shopCooldown: false, playerDiscount: function () { return 0; }
    }, player);
  }
  const square = render();
  assert.match(square, /Collines des Moulins/);
  assert.match(square, /data-action="village-market"/);
  assert.match(square, /data-action="village-tavern"/);
  assert.match(render("square", "carte"), /data-action="world-open"/);
  assert.match(render("tavern"), /Gustave le meunier/);
  assert.match(square, /data-action="village-post"/, "the Collines have the courier relay");
  assert.match(render("square", "carte"), /map-place--post/);
  const relay = render("post");
  assert.match(relay, /Pistache la coursière/);
  assert.equal((relay.match(/data-action="delivery-open"/g) || []).length, 8);
  assert.match(relay, /data-level-id="colline" disabled/, "the table of 8 is not won yet");
  assert.deepEqual(player.completedDeliveries, {});
  assert.ok(data.quests.some(function (quest) { return quest.trigger === "delivery-complete" && quest.villageId === "collines"; }));
  assert.match(render("tavern", "village", "talk"), /data-conversation-id="collines-welcome"/);
});

// --- Arc 5 : la Forêt Interdite ---

test("the Sanctuaire des Racines uses rooms 80 to 89, with one boss and one victory, all reachable", function () {
  const foretRooms = rules.dungeonRooms(data.rooms, "foret-sanctuaire");
  assert.equal(foretRooms.length, 10);
  assert.ok(foretRooms.every(function (room) { return room.id >= 80 && room.id <= 89; }));
  const entrance = data.dungeons["foret-sanctuaire"].entranceRoomId;
  assert.equal(foretRooms.find(function (room) { return room.id === entrance; }).kind, "start");
  assert.equal(foretRooms.filter(function (room) { return room.kind === "boss"; }).length, 1);
  assert.equal(foretRooms.filter(function (room) { return room.kind === "victory"; }).length, 1);
  foretRooms.forEach(function (room) {
    if (room.enemy) assert.ok(data.enemies[room.enemy], "enemy " + room.enemy + " exists");
  });
  const reachable = new Set([entrance]);
  const queue = [entrance];
  while (queue.length) {
    rules.connectedRooms(queue.shift(), foretRooms).forEach(function (id) {
      if (!reachable.has(id)) { reachable.add(id); queue.push(id); }
    });
  }
  assert.equal(reachable.size, foretRooms.length, "every room of the sanctuary is reachable");
  assert.equal(data.enemies["moss-guardian"].boss, true);
  assert.ok(data.enemies["moss-guardian"].lines.length >= 3 && data.enemies["moss-guardian"].defeatLine);
});

test("the Forêt Interdite opens once the mill of the Collines is completed, with its four chapters", function () {
  const foret = data.villages.find(function (village) { return village.id === "foret"; });
  assert.ok(foret);
  assert.equal(foret.dungeonId, "foret-sanctuaire");
  assert.equal(foret.shopIds.length, 2, "two shops in the forest");
  assert.equal(foret.tavern.keeper, "Sylve la gardienne");
  const player = rules.createPlayer(data.characters[0]);
  assert.ok(!rules.villageUnlocked(foret, player));
  player.completedDungeons = { crique: 1, "grand-thon": 1 };
  assert.ok(!rules.villageUnlocked(foret, player));
  player.completedDungeons["collines-moulin"] = 1;
  assert.ok(rules.villageUnlocked(foret, player));
  assert.ok(rules.questAvailable(data.quests.find(function (quest) { return quest.id === "foret-daily-squirrel"; }), player, data.villages));
  const story = data.quests.filter(function (quest) { return quest.type === "story" && quest.villageId === "foret"; });
  assert.deepEqual(story.map(function (quest) { return quest.trigger; }), ["pass-table-8", "find-foret-seeds", "pass-table-9", "defeat-moss-guardian"]);
  assert.deepEqual(story.map(function (quest) { return quest.chapter; }), [1, 2, 3, 4]);
  assert.equal(story[3].id, "foret-boss");
  assert.ok(data.badges[story[3].badge]);
  const foretRooms = rules.dungeonRooms(data.rooms, "foret-sanctuaire");
  foretRooms.filter(function (room) { return room.afterQuest; }).forEach(function (room) {
    assert.ok(story.some(function (quest) { return quest.id === room.afterQuest; }), room.name + " waits for a forest chapter");
  });
  assert.equal(foretRooms.find(function (room) { return room.kind === "boss"; }).afterQuest, "foret-bridge");
  assert.ok(foretRooms.some(function (room) { return room.treasure && room.treasure.trigger === "find-foret-seeds"; }));
});

test("the sanctuary opens chapter by chapter", function () {
  const foretRooms = rules.dungeonRooms(data.rooms, "foret-sanctuaire");
  const player = rules.createPlayer(data.characters[0]);
  const state = { bossDefeated: false, player: player };
  const open = function () { return foretRooms.filter(function (room) { return rules.canEnter(room, state); }).map(function (room) { return room.id; }); };
  assert.deepEqual(open(), [80, 81, 82, 83, 85]);
  player.completedQuests.push("foret-path");
  assert.ok(open().includes(84), "the Jardin Oublié opens after the first chapter");
  player.completedQuests.push("foret-seeds");
  assert.ok(open().includes(86) && open().includes(87));
  assert.ok(!open().includes(88));
  player.completedQuests.push("foret-bridge");
  assert.ok(open().includes(88));
  assert.ok(!open().includes(89), "the exit waits for the Gardien Mousseux");
  state.bossDefeated = true;
  assert.ok(open().includes(89));
});

test("the forest uses its own ids and its story leads to the Montagnes des Bâtisseurs", function () {
  data.quests.filter(function (quest) { return quest.villageId === "foret"; }).forEach(function (quest) {
    assert.match(quest.id, /^foret-/);
  });
  const talks = data.conversations.filter(function (conversation) { return conversation.villageId === "foret"; });
  talks.forEach(function (conversation) { assert.match(conversation.id, /^foret-/); });
  const welcome = talks.find(function (conversation) { return conversation.unlock === "start"; });
  assert.equal(welcome.title, "Les racines anciennes");
  assert.equal(welcome.lines[0].speaker, "Sylve la gardienne");
  assert.ok(welcome.lines.some(function (line) { return /pas dangereuse/.test(line.text); }), "the forest is not dangerous");
  const last = talks.find(function (conversation) { return conversation.id === "foret-mountains"; });
  assert.deepEqual(last.unlock, { quest: "foret-boss" });
  assert.ok(last.lines.some(function (line) { return /Montagnes des Bâtisseurs/.test(line.text); }));
  talks.forEach(function (conversation) {
    conversation.lines.forEach(function (line) { assert.doesNotMatch(line.text, /—/); });
  });
});

test("the forest village renders its market and Sylve at the tavern", function () {
  const gameViews = {};
  const context = { window: { GameViews: gameViews } };
  VILLAGE_VIEW_FILES.forEach(function (file) {
    vm.runInNewContext(fs.readFileSync(path.join(__dirname, "..", "src", file), "utf8"), context);
  });
  const player = rules.createPlayer(data.characters[0]);
  player.completedDungeons = { arbre: 1, crique: 1, "grand-thon": 1, "collines-moulin": 1 };
  const village = data.villages.find(function (entry) { return entry.id === "foret"; });
  function render(location, mobileView) {
    return gameViews.village({
      conversations: data.conversations, notebook: data.notebook, tavernTab: "quests", conversationId: null,
      state: { area: "village", villageId: village.id, villageLocation: location || "square", villageShopId: null, player: player, log: [] },
      shops: data.shops, villages: data.villages, village: village, dungeon: data.dungeons[village.dungeonId],
      items: data.items, quests: data.quests, tavern: village.tavern, classroom: data.classroom, lessons: data.lessons,
      workshop: data.workshop, mosaic: null, mosaicRules: mosaic, quay: data.quay, cargo: null, cargoRules: cargo,
      post: data.post, delivery: null, deliveryRules: delivery,
      rules: rules, badges: data.badges, mobileView: mobileView || "village",
      currentPlayer: function () { return player; },
      inventoryCount: function (owner, itemId) { return owner.inventory[itemId] || 0; },
      isEquipment: function (item) { return Boolean(rules.slotOf(item)); },
      isEquipped: function (owner, itemId) { return rules.isEquipped(owner, itemId); },
      selectedItemId: null, selectedShopItemId: null, shopCooldown: false, playerDiscount: function () { return 0; }
    }, player);
  }
  const square = render();
  assert.match(square, /Forêt Interdite/);
  assert.match(square, /data-action="village-market"/);
  assert.match(render("square", "carte"), /data-action="world-open"/);
  assert.match(render("tavern"), /Sylve la gardienne/);
});

// --- Arc 6 : les Montagnes des Bâtisseurs ---

test("the Grands Ouvrages dungeon uses rooms 100 to 109, with one boss, one victory and every room reachable", function () {
  const mountainRooms = rules.dungeonRooms(data.rooms, "montagnes-ouvrages");
  assert.equal(mountainRooms.length, 10);
  assert.ok(mountainRooms.every(function (room) { return room.id >= 100 && room.id <= 109; }));
  const entrance = data.dungeons["montagnes-ouvrages"].entranceRoomId;
  assert.equal(mountainRooms.find(function (room) { return room.id === entrance; }).kind, "start");
  assert.equal(mountainRooms.filter(function (room) { return room.kind === "boss"; }).length, 1);
  assert.equal(mountainRooms.filter(function (room) { return room.kind === "victory"; }).length, 1);
  assert.equal(data.enemies.ibex.boss, true);
  assert.equal(data.enemies.ibex.name, "Rocambole le Gardien");
  assert.match(data.enemies.ibex.defeatLine, /Grande Bibliothèque/);
  const reachable = new Set([entrance]);
  const queue = [entrance];
  while (queue.length) {
    rules.connectedRooms(queue.shift(), mountainRooms).forEach(function (id) {
      if (!reachable.has(id)) { reachable.add(id); queue.push(id); }
    });
  }
  assert.equal(reachable.size, mountainRooms.length);
});

test("the Montagnes des Bâtisseurs open once the Sanctuaire des Racines is completed, with four chapters", function () {
  const mountains = data.villages.find(function (village) { return village.id === "montagnes"; });
  assert.equal(mountains.dungeonId, "montagnes-ouvrages");
  assert.equal(mountains.shopIds.length, 2);
  assert.ok(fs.existsSync(path.join(__dirname, "..", mountains.tavern.portrait)));
  const player = rules.createPlayer(data.characters[0]);
  assert.ok(!rules.villageUnlocked(mountains, player));
  const daily = data.quests.find(function (quest) { return quest.id === "montagnes-daily-ram"; });
  assert.ok(!rules.questAvailable(daily, player, data.villages));
  player.completedDungeons = { "foret-sanctuaire": 1 };
  assert.ok(rules.villageUnlocked(mountains, player));
  assert.ok(rules.questAvailable(daily, player, data.villages));
  const story = data.quests.filter(function (quest) { return quest.type === "story" && quest.villageId === "montagnes"; });
  assert.deepEqual(story.map(function (quest) { return quest.id; }), ["montagnes-plans", "montagnes-bridge", "montagnes-quarry", "montagnes-boss"]);
  assert.deepEqual(story.map(function (quest) { return quest.trigger; }), ["find-montagnes-plans", "pass-table-9", "pass-table-10", "defeat-ibex"]);
  assert.equal(story[3].badge, "montagnes-builder");
  assert.ok(data.badges["montagnes-builder"]);
  assert.ok(data.conversations.some(function (entry) { return entry.id === "montagnes-library" && entry.unlock.quest === "montagnes-boss"; }));
  ["quests", "conversations"].forEach(function (key) {
    data[key].filter(function (entry) { return entry.villageId === "montagnes"; }).forEach(function (entry) {
      assert.match(entry.id, /^montagnes-/);
    });
  });
});

test("the mountain rooms open chapter after chapter: the bridge, then the fortress", function () {
  const mountainRooms = rules.dungeonRooms(data.rooms, "montagnes-ouvrages");
  const player = rules.createPlayer(data.characters[0]);
  const state = { bossDefeated: false, player: player };
  const open = function () {
    return mountainRooms.filter(function (room) { return rules.canEnter(room, state); }).map(function (room) { return room.id; });
  };
  assert.deepEqual(open(), [100, 101, 102, 103, 104]);
  assert.equal(mountainRooms.find(function (room) { return room.id === 102; }).treasure.trigger, "find-montagnes-plans");
  player.completedQuests.push("montagnes-plans", "montagnes-bridge");
  assert.deepEqual(open(), [100, 101, 102, 103, 104, 105, 106, 107]);
  player.completedQuests.push("montagnes-quarry");
  assert.deepEqual(open(), [100, 101, 102, 103, 104, 105, 106, 107, 108]);
  state.bossDefeated = true;
  assert.equal(open().length, 10);
  const veteran = rules.createPlayer(data.characters[0]);
  veteran.completedDungeons = { "montagnes-ouvrages": 1 };
  assert.ok(rules.canEnter(mountainRooms.find(function (room) { return room.id === 108; }), { player: veteran }));
});

test("the mountain notebook entries appear with their chapters", function () {
  const player = rules.createPlayer(data.characters[0]);
  player.completedQuests = ["montagnes-plans", "montagnes-bridge", "montagnes-quarry", "montagnes-boss"];
  player.completedDungeons = { "foret-sanctuaire": 1, "montagnes-ouvrages": 1 };
  player.heardConversations = ["montagnes-welcome", "montagnes-snack"];
  const sections = rules.notebookSections(player, data.notebook, data.conversations);
  const titles = function (id) { return sections.find(function (section) { return section.id === id; }).entries.map(function (entry) { return entry.title; }); };
  assert.ok(titles("stories").includes("La Forteresse des Sommets"));
  assert.ok(titles("discoveries").includes("La Grande Bibliothèque"));
  assert.ok(titles("discoveries").includes("Les Montagnes des Bâtisseurs"));
  ["Maître Rocaille", "Flocon", "Les Marmottes bâtisseuses", "Rocambole le Gardien"].forEach(function (name) {
    assert.ok(titles("characters").includes(name), name);
  });
  assert.ok(titles("pelotes").includes("La Pelote de la forteresse"));
});

// --- Arc 7 : la Grande Bibliothèque ---

const bibliothequeRooms = rules.dungeonRooms(data.rooms, "bibliotheque-archives");

test("a review quiz room draws only its own tables, other quiz rooms keep 1 to 10", function () {
  const review = bibliothequeRooms.filter(function (room) { return room.kind === "quiz"; });
  assert.ok(review.length >= 2);
  review.forEach(function (room) { assert.deepEqual(room.quizTables, [2, 3, 4, 5, 6, 7, 8, 9, 10]); });
  const drawn = new Set();
  for (let step = 0; step < 9; step += 1) {
    drawn.add(rules.quizTable(review[0], function () { return step / 9; }));
  }
  assert.deepEqual(Array.from(drawn).sort(function (a, b) { return a - b; }), [2, 3, 4, 5, 6, 7, 8, 9, 10]);
  assert.equal(rules.quizTable(arbreRooms.find(function (room) { return room.kind === "quiz"; }), function () { return 0; }), 1);
  assert.equal(rules.quizTable(arbreRooms.find(function (room) { return room.kind === "quiz"; }), function () { return 0.99; }), 10);
  const app = fs.readFileSync(path.join(__dirname, "..", "src", "app.js"), "utf8");
  assert.match(app, /rules\.createQuestion\(rules\.quizTable\(room\), undefined, askedInRun\(\)\)/);
});

test("the Grande Bibliothèque dungeon uses rooms 120 to 129 and leads chapter by chapter to the Mouse King", function () {
  assert.equal(bibliothequeRooms.length, 10);
  bibliothequeRooms.forEach(function (room) { assert.ok(room.id >= 120 && room.id <= 129, room.name); });
  assert.equal(data.dungeons["bibliotheque-archives"].entranceRoomId, 120);
  const byKind = function (kind) { return bibliothequeRooms.filter(function (room) { return room.kind === kind; }); };
  assert.equal(byKind("treasure").length, 3, "three pages to find for the first chapter");
  assert.ok(byKind("treasure").every(function (room) { return room.treasure.trigger === "bibliotheque-find-page"; }));
  const boss = byKind("boss")[0];
  assert.equal(boss.enemy, "mouse-king-final");
  assert.equal(boss.afterQuest, "bibliotheque-secret");
  const player = rules.createPlayer(data.characters[0]);
  const state = { bossDefeated: false, player: player };
  const open = function () { return bibliothequeRooms.filter(function (room) { return rules.canEnter(room, state); }).map(function (room) { return room.id; }); };
  assert.deepEqual(open(), [120, 121, 122, 123, 124, 125]);
  player.completedQuests.push("bibliotheque-pages");
  assert.ok(open().includes(126) && !open().includes(127), "the bookworm opens with the second chapter");
  player.completedQuests.push("bibliotheque-book");
  assert.ok(open().includes(127) && !open().includes(128), "the secret room opens with the third chapter");
  player.completedQuests.push("bibliotheque-secret");
  assert.ok(open().includes(128));
  assert.ok(!open().includes(129), "the exit waits for the Mouse King");
  state.bossDefeated = true;
  assert.ok(open().includes(129));
});

test("the Grande Bibliothèque opens after the Montagnes des Bâtisseurs, with four chapters and a final badge", function () {
  const library = data.villages.find(function (village) { return village.id === "bibliotheque"; });
  assert.equal(library.dungeonId, "bibliotheque-archives");
  assert.deepEqual(library.shopIds, ["archive-remedies", "archive-treasures"]);
  assert.equal(library.tavern.keeper, "Dame Sépia");
  assert.equal(library.unlock.dungeon, "montagnes-ouvrages");
  const player = rules.createPlayer(data.characters[0]);
  const daily = data.quests.find(function (quest) { return quest.id === "bibliotheque-daily-worm"; });
  assert.ok(!rules.villageUnlocked(library, player));
  assert.ok(!rules.questAvailable(daily, player, data.villages));
  player.completedDungeons = { "montagnes-ouvrages": 1 };
  assert.ok(rules.villageUnlocked(library, player));
  assert.ok(rules.questAvailable(daily, player, data.villages));
  const story = data.quests.filter(function (quest) { return quest.type === "story" && quest.villageId === "bibliotheque"; });
  assert.deepEqual(story.map(function (quest) { return quest.id; }), ["bibliotheque-pages", "bibliotheque-book", "bibliotheque-secret", "bibliotheque-boss"]);
  assert.deepEqual(story.map(function (quest) { return quest.trigger; }), ["bibliotheque-find-page", "defeat-bookworm", "bibliotheque-find-letter", "defeat-mouse-king-final"]);
  const final = story[3];
  assert.equal(rules.agree(rules.badgeName(final.badge, data.badges), "chatonne"), "Héritière d'Ariane");
  data.quests.filter(function (quest) { return /^bibliotheque-/.test(quest.id); }).forEach(function (quest) {
    assert.equal(quest.villageId, "bibliotheque", quest.id);
  });
  assert.ok(data.rooms.some(function (room) { return room.visit && room.visit.trigger === "bibliotheque-find-recipes"; }));
});

test("the letter of Ariane, the Mouse King's change of heart and the Fête des étoiles end the adventure", function () {
  const byId = function (id) { return data.conversations.find(function (entry) { return entry.id === id; }); };
  const letter = byId("bibliotheque-letter");
  assert.equal(letter.title, "La lettre d'Ariane");
  assert.equal(letter.lines[0].speaker, "Madame Page");
  assert.ok(letter.lines.some(function (line) { return /Le plus beau des savoirs est celui que l'on transmet/.test(line.text); }));
  assert.ok(letter.lines.some(function (line) { return /artisans, les marchands, les jardiniers, les pêcheurs et les enfants/.test(line.text); }));
  const feast = byId("bibliotheque-fete");
  assert.equal(feast.villageId, undefined, "the feast is told at the village of the kittens");
  assert.deepEqual(feast.unlock, { quest: "bibliotheque-boss" });
  assert.ok(feast.lines.some(function (line) { return line.speaker === "Roi des Souris" && /participer/.test(line.text); }));
  const king = data.enemies["mouse-king-final"];
  assert.ok(king.boss && king.lines.length >= 3);
  assert.match(king.defeatLine, /m'apprendre/);
  assert.equal(data.enemies.boss.name, king.name, "the same Mouse King comes back");
  assert.match(data.enemies.boss.defeatLine, /je garde ma couronne/, "the first king is unchanged");
  data.conversations.filter(function (entry) { return /^bibliotheque-/.test(entry.id); }).forEach(function (conversation) {
    conversation.lines.forEach(function (line) { assert.doesNotMatch(line.text, /—/, conversation.id); });
  });
  const player = rules.createPlayer(data.characters[0]);
  player.completedQuests = ["bibliotheque-pages", "bibliotheque-book", "bibliotheque-secret", "bibliotheque-boss"];
  player.completedDungeons = { "bibliotheque-archives": 1 };
  assert.ok(rules.conversationUnlocked(feast, player));
  const sections = rules.notebookSections(player, data.notebook, data.conversations);
  const titles = function (id) { return sections.find(function (section) { return section.id === id; }).entries.map(function (entry) { return entry.title; }); };
  assert.ok(titles("stories").includes("La Fête des étoiles"));
  assert.ok(titles("discoveries").includes("La Grande Bibliothèque"));
  assert.ok(titles("pelotes").includes("La Pelote Argentée"));
});

test("the Grande Bibliothèque renders its market and its keeper", function () {
  const gameViews = {};
  const context = { window: { GameViews: gameViews } };
  VILLAGE_VIEW_FILES.forEach(function (file) {
    vm.runInNewContext(fs.readFileSync(path.join(__dirname, "..", "src", file), "utf8"), context);
  });
  const player = rules.createPlayer(data.characters[0]);
  player.unlockedTables = [2, 3, 4, 5, 6, 7, 8, 9, 10];
  player.completedDungeons = { arbre: 1, crique: 1, "grand-thon": 1, "montagnes-ouvrages": 1 };
  const village = data.villages.find(function (entry) { return entry.id === "bibliotheque"; });
  function render(location) {
    return gameViews.village({
      conversations: data.conversations, notebook: data.notebook, tavernTab: "quests", conversationId: null,
      state: { area: "village", villageId: village.id, villageLocation: location, villageShopId: null, player: player, log: [] },
      shops: data.shops, villages: data.villages, village: village, dungeon: data.dungeons[village.dungeonId],
      items: data.items, quests: data.quests, tavern: village.tavern, classroom: data.classroom, lessons: data.lessons,
      workshop: data.workshop, mosaic: null, mosaicRules: mosaic, quay: data.quay, cargo: null, cargoRules: cargo,
      post: data.post, delivery: null, deliveryRules: delivery,
      rules: rules, badges: data.badges, mobileView: "village",
      currentPlayer: function () { return player; },
      inventoryCount: function (owner, itemId) { return owner.inventory[itemId] || 0; },
      isEquipment: function (item) { return Boolean(rules.slotOf(item)); },
      isEquipped: function (owner, itemId) { return rules.isEquipped(owner, itemId); },
      selectedItemId: null, selectedShopItemId: null, shopCooldown: false, playerDiscount: function () { return 0; }
    }, player);
  }
  const square = render("square");
  assert.match(square, /La Grande Bibliothèque/);
  assert.match(square, /data-action="village-market"/);
  assert.match(render("tavern"), /Dame Sépia/);
});

test("a story chapter accepted late counts the rooms already searched, not the whole objective", function () {
  const quest = data.quests.find(function (entry) { return entry.id === "bibliotheque-pages"; });
  const player = { unlockedTables: [], visitedRooms: [], defeatedRooms: [] };
  const runState = { bossDefeated: false, dungeonId: "bibliotheque-archives" };
  assert.equal(rules.storyObjectiveProgress(quest, player, data.rooms, runState), 0);
  player.visitedRooms = [122];
  assert.equal(rules.storyObjectiveProgress(quest, player, data.rooms, runState), 1, "one page out of three");
  player.visitedRooms = [122, 123, 124];
  assert.equal(rules.storyObjectiveProgress(quest, player, data.rooms, runState), 3);
  const tableQuest = data.quests.find(function (entry) { return entry.trigger === "pass-table-8"; });
  assert.equal(rules.storyObjectiveProgress(tableQuest, { unlockedTables: [2, 8], visitedRooms: [], defeatedRooms: [] }, data.rooms, runState), tableQuest.target);
});

test("every mini-game level renders in every phase, in every village place", function () {
  const gameViews = {};
  const context = { window: { GameViews: gameViews, setTimeout: setTimeout, clearTimeout: clearTimeout, devicePixelRatio: 1 } };
  ["views/common.js", "minijeux/mosaique/view.js", "minijeux/cargaison/view.js", "minijeux/livraison/view.js", "minijeux/enigmes/drawings.js", "minijeux/enigmes/view.js", "minijeux/enigmes/moves-view.js", "minijeux/maison/view.js", "minijeux/croquettes/view.js"].forEach(function (file) {
    vm.runInNewContext(fs.readFileSync(path.join(__dirname, "..", "src", file), "utf8"), context);
  });
  const player = rules.createPlayer(data.characters[0]);
  player.unlockedTables = [2, 3, 4, 5, 6, 7, 8, 9, 10];
  player.completedQuests = data.quests.map(function (quest) { return quest.id; });
  const kinds = {
    workshop: { view: gameViews.mosaic.renderWorkshop, rules: mosaic, key: "mosaic", phases: ["play", "result", "lost"],
      reward: function (level, run) { return mosaic.mosaicReward(level, run, 0); } },
    quay: { view: gameViews.cargo.renderQuay, rules: cargo, key: "cargo", phases: ["play", "question", "result", "lost"],
      reward: function (level) { return cargo.cargoReward(level, true, 0); } },
    post: { view: gameViews.delivery.renderPlace, rules: delivery, key: "delivery", phases: ["start", "play", "result", "lost"],
      reward: function (level, run) { return delivery.deliveryReward(level, run, 0); } },
    silo: { view: gameViews.croquettes.renderPlace, rules: croquettes, key: "croquettes", phases: ["start", "play", "result", "lost"],
      reward: function (level, run) { return croquettes.croquettesReward(level, run, 0); } },
    salon: { view: gameViews.riddles.renderSalon, rules: riddles, key: "riddle", phases: ["play", "result"],
      reward: function (level, run) { const yarn = riddles.currentYarn(level, run); return { yarn: yarn, best: yarn, gained: yarn }; } }
  };
  let rendered = 0;
  data.villages.forEach(function (village) {
    (village.places || []).forEach(function (place) {
      // The house has no levels: see tests/maison.test.js.
      if (place.kind === "house") return;
      const kind = kinds[place.kind];
      const levels = rules.placeLevels(place, kind.rules.LEVELS);
      assert.equal(levels.length, place.levelIds.length, village.id + " " + place.kind + " lists only known levels");
      const ctx = { rules: rules, quests: data.quests, mosaicRules: mosaic, cargoRules: cargo, deliveryRules: delivery, workshop: place, quay: place, post: place, silo: place, croquettesRules: croquettes, salon: place, riddleRules: riddles, riddleMoves: riddleMoves };
      ctx[kind.key] = null;
      assert.ok(kind.view(ctx, player).length > 0, village.id + " " + place.kind + " list");
      levels.forEach(function (level) {
        const run = kind.rules.createRun(level, function () { return 0.4; });
        kind.phases.forEach(function (phase) {
          ctx[kind.key] = { levelId: level.id, phase: phase, run: run, running: false, notice: null, reward: phase === "result" ? kind.reward(level, run) : null };
          const html = kind.view(ctx, player);
          assert.ok(html.length > 100 && !/undefined|NaN/.test(html), village.id + " " + level.id + " " + phase);
          rendered += 1;
        });
      });
    });
  });
  assert.ok(rendered > 60);
});

test("the cargo shows where the falling pair would land and warns before the hold is full", function () {
  const run = cargo.createRun(cargo.LEVELS[0], function () { return 0; });
  assert.equal(cargo.inDanger(run), false);
  const upright = cargo.pieceCells(run.piece);
  const landing = cargo.landingCells(run);
  assert.deepEqual(landing.map(function (cell) { return cell.r; }).sort(function (a, b) { return a - b; }), [cargo.ROWS - 2, cargo.ROWS - 1]);
  assert.ok(landing.every(function (cell) { return cell.c === upright[0].c; }));
  run.grid[cargo.ROWS - 1][upright[0].c] = "R";
  assert.equal(Math.max.apply(null, cargo.landingCells(run).map(function (cell) { return cell.r; })), cargo.ROWS - 2, "one row higher over a ball");
  run.grid[3][0] = "R";
  assert.equal(cargo.inDanger(run), true);
  run.piece = null;
  assert.deepEqual(cargo.landingCells(run), []);
});

test("the forge goes through its five steps, from the bar to the stars", function () {
  const run = forge.createRun(function () { return 0.5; });
  assert.equal(forge.finishHeat(run), false, "cold steel stays in the fire");
  while (run.temp < 820) forge.heat(run, 0.02, true);
  assert.equal(forge.finishHeat(run), true);
  assert.equal(run.scores.heat, 100);
  assert.equal(forge.blowQuality(50), "perfect");
  assert.equal(forge.blowQuality(65), "good");
  assert.equal(forge.blowQuality(90), "weak");
  let blow = null;
  while (run.step === "hammer") {
    run.temp = 820;
    blow = forge.strike(run, 50);
  }
  assert.equal(run.blows.length, 6, "two perfect blows for each part");
  assert.deepEqual([blow.finished, run.scores.hammer], [true, 100]);
  assert.deepEqual(forge.outline(run).top, run.object.top, "the bar has taken the shape of the object");
  assert.equal(run.quench.answer, run.quench.left * run.quench.right);
  assert.equal(new Set(run.quench.choices).size, 3);
  assert.ok(run.quench.choices.includes(run.quench.answer));
  assert.equal(forge.answerQuench(run, run.quench.answer), true);
  assert.equal(forge.releaseTemper(run), "low");
  run.temp = 400;
  assert.equal(forge.releaseTemper(run), "high");
  run.temp = 250;
  assert.equal(forge.releaseTemper(run), "done");
  assert.equal(run.scores.temper, 75);
  assert.equal(forge.polish(run, 60), false);
  assert.equal(forge.polish(run, 60), true);
  assert.deepEqual([run.step, forge.result(run)], ["result", { quality: 95, stars: 3 }]);
});

test("the forge lowers the marks of cold blows, burnt steel and wrong sums, without blocking the child", function () {
  const run = forge.createRun(function () { return 0; }, "poisson");
  assert.notEqual(run.object.id, "poisson", "another object after the last one");
  while (run.temp <= forge.BURN) forge.heat(run, 0.02, true);
  assert.equal(run.burns, 1);
  forge.finishHeat(run);
  assert.equal(run.scores.heat, 55);
  run.temp = 300;
  assert.equal(forge.strike(run, 50).kind, "cold");
  run.step = "quench";
  assert.equal(forge.answerQuench(run, run.quench.answer + 1), false);
  assert.deepEqual([run.step, run.scores.quench], ["temper", 40]);
});
