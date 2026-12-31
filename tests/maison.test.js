"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const data = require("../src/data.js");
const rules = require("../src/game.js");
const riddles = require("../src/minijeux/enigmes/rules.js");
const house = require("../src/minijeux/maison/rules.js");
const parrot = require("../src/minijeux/perroquet/rules.js");
const saveFile = require("../src/save-file.js");

const ROOT = path.join(__dirname, "..");
const RICH = 1000;

function kitten() {
  return rules.createPlayer(data.characters[0]);
}

// Finds a place for the furniture of a room so that all its guests are happy together; returns { itemId: cell } or null.
function arrange(player, room) {
  const guests = house.guestsOf(room.id);
  const items = Array.from(new Set(guests.flatMap(function (guest) { return guest.wishes; }).flatMap(function (wish) { return [wish.item, wish.target]; })))
    .filter(function (id) { return id && house.itemById(id) && !(room.id !== "salon" && id === "clock"); });
  const placed = new Set();
  // A wish is checked as soon as its furniture stands in the room.
  function possible() {
    return guests.every(function (guest) {
      return guest.wishes.every(function (wish) {
        const ready = [wish.item, wish.target].every(function (id) { return !id || !items.includes(id) || placed.has(id); });
        return !ready || house.wishGranted(player, guest, wish);
      });
    });
  }
  function search(index) {
    if (index === items.length) return true;
    house.store(player, items[index]);
    for (let cell = 0; cell < house.CELLS; cell += 1) {
      if (!house.place(player, items[index], room.id, cell)) continue;
      placed.add(items[index]);
      if (possible() && search(index + 1)) return true;
      placed.delete(items[index]);
      house.store(player, items[index]);
    }
    return false;
  }
  return search(0);
}

test("the whole house can be finished, room after room, with the yarn of the riddles", function () {
  const player = kitten();
  const main = riddles.LEVELS.filter(function (level) { return !level.bonusGuest; });
  const available = main.reduce(function (sum, level) { return sum + level.reward; }, 0);
  house.ROOMS.forEach(function (room, index) {
    assert.equal(house.roomOpen(player, room.id), true, room.id + " is open");
    house.ROOMS.slice(index + 1).forEach(function (later) { assert.equal(house.roomOpen(player, later.id), false); });
    house.FURNITURE.filter(function (item) { return item.room === room.id && !item.treasure; }).forEach(function (item) {
      assert.equal(house.buy(player, item.id, available), true, item.id + " can be paid");
    });
    assert.equal(arrange(player, room), true, "the guests of " + room.id + " can be happy together");
    assert.equal(house.welcomeGuests(player).length, 3);
    assert.equal(house.roomDone(player, room.id), true);
  });
  assert.equal(house.houseDone(player), true);
  assert.equal(player.houseGuests.length, 12);
});

test("furniture is bought once, in an open room, with enough yarn", function () {
  const player = kitten();
  assert.equal(house.buy(player, "sofa", 9), false);
  assert.equal(house.buy(player, "bed", RICH), false, "the bedroom is closed");
  assert.equal(house.buy(player, "sofa", 25), true);
  assert.equal(house.buy(player, "sofa", 25), false);
  assert.equal(house.yarnLeft(player, 25), 15);
  assert.equal(house.buy(player, "unknown", RICH), false);
});

test("the treasures wait for the finished house, and share the yarn with the parrot routes", function () {
  const player = kitten();
  const treasures = house.FURNITURE.filter(function (item) { return item.treasure; });
  assert.equal(house.buy(player, "painting", RICH), false, "the house is not finished");
  player.houseGuests = house.GUESTS.map(function (guest) { return guest.id; });
  player.parrotRoutes = ["gustave"];
  assert.equal(house.buy(player, "painting", parrot.yarnLeft(player, 29)), false, "the route is already paid");
  assert.equal(house.buy(player, "painting", parrot.yarnLeft(player, 30)), true);
  house.ROOMS.forEach(function (room) {
    assert.equal(treasures.filter(function (item) { return item.room === room.id; }).length, 3, room.id);
  });
  house.GUESTS.forEach(function (guest) {
    guest.wishes.forEach(function (wish) { assert.ok(!house.itemById(wish.item).treasure, "no guest waits for a treasure"); });
  });
});

test("all the furniture fits in the house, with different ids and icons", function () {
  const player = kitten();
  player.houseGuests = house.GUESTS.map(function (guest) { return guest.id; });
  player.houseItems = house.FURNITURE.map(function (item) { return item.id; });
  ["id", "icon"].forEach(function (key) {
    assert.equal(new Set(house.FURNITURE.map(function (item) { return item[key]; })).size, house.FURNITURE.length, key);
  });
  const cells = house.ROOMS.flatMap(function (room) { return Array.from({ length: house.CELLS }, function (unused, cell) { return [room.id, cell]; }); })
    .filter(function (entry) { return !house.thingAt(player, entry[0], entry[1]); });
  assert.ok(cells.length >= house.FURNITURE.length);
  house.FURNITURE.forEach(function (item, index) { assert.equal(house.place(player, item.id, cells[index][0], cells[index][1]), true, item.id); });
  assert.equal(house.storedItems(player).length, 0);
});

test("a furniture stands alone on a free cell of an open room", function () {
  const player = kitten();
  player.houseItems = ["sofa", "shelf"];
  assert.equal(house.place(player, "candle", "salon", 0), false, "not owned");
  assert.equal(house.place(player, "sofa", "salon", 1), false, "the fireplace is there");
  assert.equal(house.place(player, "sofa", "chambre", 0), false, "closed room");
  assert.equal(house.place(player, "sofa", "salon", 12), false);
  assert.equal(house.place(player, "sofa", "salon", 0), true);
  assert.equal(house.place(player, "shelf", "salon", 0), false, "the sofa is there");
  assert.equal(house.place(player, "sofa", "salon", 5), true, "a furniture moves without being stored");
  assert.equal(house.thingAt(player, "salon", 0), null);
  assert.deepEqual(house.storedItems(player).map(function (item) { return item.id; }), ["shelf"]);
  assert.equal(house.store(player, "sofa"), true);
  assert.equal(house.store(player, "sofa"), false);
});

test("wishes: side by side is never in diagonal nor across two rows", function () {
  const player = kitten();
  const mitaine = house.GUESTS[0];
  player.houseItems = ["sofa", "yarn"];
  [[0, true], [2, true], [5, true], [4, false], [6, false], [3, false]].forEach(function (entry) {
    house.place(player, "sofa", "salon", entry[0]);
    assert.equal(house.wishGranted(player, mitaine, mitaine.wishes[0]), entry[1], "cell " + entry[0]);
  });
  house.place(player, "yarn", "salon", 4);
  assert.equal(house.wishGranted(player, mitaine, mitaine.wishes[1]), false, "end of a row and start of the next one");
});

test("a happy guest is counted once and stays happy", function () {
  const player = kitten();
  player.houseItems = ["sofa", "yarn"];
  house.place(player, "sofa", "salon", 0);
  house.place(player, "yarn", "salon", 4);
  assert.deepEqual(house.welcomeGuests(player).map(function (guest) { return guest.id; }), ["mitaine"]);
  assert.deepEqual(house.welcomeGuests(player), []);
  house.store(player, "sofa");
  assert.equal(house.isHappy(player, "mitaine"), true);
});

test("the guests know real furniture, real things and real portraits", function () {
  house.GUESTS.forEach(function (guest) {
    const fixed = house.roomById(guest.room).fixed.map(function (thing) { return thing.id; });
    guest.wishes.forEach(function (wish) {
      assert.ok(house.itemById(wish.item), wish.item);
      if (wish.kind !== "corner") assert.ok(fixed.includes(wish.target) || house.itemById(wish.target), wish.target);
    });
    assert.ok(fs.existsSync(path.join(ROOT, "assets/visuel/game/pnj", guest.portrait)), guest.portrait);
  });
  riddles.LEVELS.filter(function (level) { return level.bonusGuest; }).forEach(function (level) {
    assert.ok(house.GUESTS.some(function (guest) { return guest.id === level.bonusGuest; }), level.id);
  });
});

test("a damaged layout never breaks the house", function () {
  const player = kitten();
  player.houseItems = ["sofa", "shelf", "plant"];
  player.houseLayout = { sofa: "salon:1", shelf: "nowhere:3", plant: "salon:99", bed: "salon:0" };
  assert.equal(house.storedItems(player).length, 3);
  assert.equal(house.thingAt(player, "salon", 0), null);
  const profile = rules.createProfile("p1", data.characters[0], "Test", false, "chaton");
  profile.player.houseItems = ["sofa"];
  profile.player.houseLayout = { sofa: "salon:0", shelf: { x: 1 }, plant: "<b>" };
  const imported = saveFile.readSaveFile(saveFile.buildSaveFile(profile), rules, data);
  assert.deepEqual(imported.profile.player.houseLayout, { sofa: "salon:0" });
});

test("the house is drawn for every room, empty, in progress and finished", function () {
  const gameViews = {};
  const context = { window: { GameViews: gameViews } };
  ["views/common.js", "minijeux/enigmes/view.js", "minijeux/maison/view.js", "minijeux/perroquet/view.js"].forEach(function (file) {
    vm.runInNewContext(fs.readFileSync(path.join(ROOT, "src", file), "utf8"), context);
  });
  const player = kitten();
  const render = function (roomId, selectedId) {
    const html = gameViews.house.renderHouse({ house: { roomId: roomId, selectedId: selectedId }, houseRules: house, riddleRules: riddles, parrot: null, parrotRules: parrot }, player);
    assert.doesNotMatch(html, /undefined|NaN|null/);
    return html;
  };
  assert.match(render("salon", null), /data-room-id="chambre"[^>]*disabled/);
  assert.match(render("salon", null), /data-item-id="sofa" disabled/, "no yarn yet");
  player.riddleBest = { traversee: 30 };
  player.houseItems = ["sofa"];
  assert.match(render("salon", "sofa"), /house-cell is-target/);
  assert.match(render("salon", "sofa"), /20 pelotes d'or/);
  assert.doesNotMatch(render("salon", null), /data-item-id="painting"/);
  player.houseGuests = house.GUESTS.map(function (guest) { return guest.id; });
  assert.match(render("salon", null), /data-item-id="painting"/);
  house.ROOMS.forEach(function (room) { render(room.id, null); });
  assert.match(render("grenier", null), /Le Perroquet messager/);
});
