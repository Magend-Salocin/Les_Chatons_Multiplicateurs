"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const data = require("../src/data.js");
const rules = require("../src/game.js");
const riddles = require("../src/minijeux/enigmes/rules.js");

const crossing = riddles.levelById("traversee");
const sliding = riddles.levelById("taquin");
const liar = riddles.levelById("menteur");

function cross(run, passengerId) {
  if (passengerId) assert.equal(riddles.boardPassenger(crossing, run, passengerId), true);
  assert.equal(riddles.crossRiver(crossing, run), true);
}

test("the crossing is solved in seven trips, for the whole reward", function () {
  const run = riddles.createRun(crossing);
  ["mouse", null, "dog", "mouse", "cheese", null, "mouse"].forEach(function (passenger) {
    assert.equal(run.solved, false);
    cross(run, passenger);
    assert.equal(run.danger, null);
  });
  assert.equal(run.solved, true);
  assert.equal(riddles.currentYarn(crossing, run), 30);
  assert.equal(riddles.crossRiver(crossing, run), false, "the riddle is over");
});

test("a dangerous pair left alone stops the crossing until it restarts", function () {
  const run = riddles.createRun(crossing);
  cross(run, "cheese");
  assert.match(run.danger.text, /chien a chassé la souris/);
  assert.equal(riddles.currentYarn(crossing, run), 23);
  assert.equal(riddles.crossRiver(crossing, run), false);
  assert.equal(riddles.restartCrossing(crossing, run), true);
  assert.deepEqual(riddles.passengersOn(run, "left"), ["mouse", "cheese", "dog"]);
  assert.equal(run.mistakes, 1, "the mistake still counts after a restart");
});

test("a passenger on the other bank cannot board", function () {
  const run = riddles.createRun(crossing);
  cross(run, "mouse");
  cross(run, null);
  assert.equal(riddles.boardPassenger(crossing, run, "mouse"), false);
});

// Every trip from this state: groups that fit in the boat, or the kitten alone.
function trips(level, run) {
  const here = riddles.passengersOn(run, run.boat);
  const groups = [[]].concat(here.map(function (id) { return [id]; }));
  here.forEach(function (first, index) { here.slice(index + 1).forEach(function (second) { groups.push([first, second]); }); });
  return groups.map(function (group) {
    const next = structuredClone(run);
    group.forEach(function (id) { riddles.boardPassenger(level, next, id); });
    return next.aboard.length === group.length && riddles.crossRiver(level, next) && !next.danger ? next : null;
  }).filter(Boolean);
}

// Fewest trips to solve a crossing without any mistake, or null.
function fewestTrips(level) {
  const seen = new Set();
  let states = [riddles.createRun(level)];
  while (states.length) {
    if (states.some(function (run) { return run.solved; })) return states[0].moves;
    states = states.flatMap(function (run) { return trips(level, run); }).filter(function (run) {
      const key = JSON.stringify([run.boat, run.banks, run.time]);
      return !seen.has(key) && seen.add(key);
    });
  }
  return null;
}

test("every crossing can be solved, in the number of trips of the study", function () {
  const expected = { traversee: 7, matou: 5, pont: 3, "chats-souris": 11 };
  const levels = riddles.LEVELS.filter(function (level) { return level.kind === "crossing"; });
  assert.deepEqual(levels.map(function (level) { return level.id; }).sort(), Object.keys(expected).sort());
  levels.forEach(function (level) { assert.equal(fewestTrips(level), expected[level.id], level.id); });
});

test("the lantern leaves no spare minute", function () {
  const bridge = riddles.levelById("pont");
  assert.equal(fewestTrips(Object.assign({}, bridge, { maxTime: 7 })), null);
  const run = riddles.createRun(bridge);
  [["fast", "medium"], ["medium"], ["medium", "slow"]].forEach(function (group) {
    group.forEach(function (id) { riddles.boardPassenger(bridge, run, id); });
    riddles.crossRiver(bridge, run);
  });
  assert.equal(run.time, 9);
  assert.equal(run.solved, false);
  assert.equal(riddles.undoCrossing(run), false, "taking back the last trip would not help");
  assert.equal(riddles.restartCrossing(bridge, run), true);
  assert.equal(run.time, 0);
});

test("a full boat makes room for the last passenger, and never leaves empty without the kitten", function () {
  const level = riddles.levelById("matou");
  const run = riddles.createRun(level);
  assert.equal(riddles.crossRiver(level, run), false);
  riddles.boardPassenger(level, run, "kitten1");
  riddles.boardPassenger(level, run, "kitten2");
  riddles.boardPassenger(level, run, "tomcat");
  assert.deepEqual(run.aboard, ["tomcat"]);
  riddles.boardPassenger(level, run, "kitten1");
  assert.deepEqual(run.aboard, ["kitten1"]);
});

test("a trip that went wrong can be taken back, and still counts as a mistake", function () {
  const level = riddles.levelById("chats-souris");
  const run = riddles.createRun(level);
  riddles.boardPassenger(level, run, "mouse1");
  riddles.crossRiver(level, run);
  assert.match(run.danger.text, /Trop de chats/);
  assert.equal(riddles.undoCrossing(run), true);
  assert.deepEqual([run.boat, run.moves, run.mistakes, run.danger], ["left", 0, 1, null]);
  assert.equal(riddles.passengersOn(run, "left").length, 6);
});

function permutations(ids) {
  if (!ids.length) return [[]];
  return ids.flatMap(function (id) {
    return permutations(ids.filter(function (other) { return other !== id; })).map(function (rest) { return [id].concat(rest); });
  });
}

test("every order riddle has a single solution", function () {
  const levels = riddles.LEVELS.filter(function (level) { return level.kind === "order"; });
  assert.equal(levels.length, 4);
  levels.forEach(function (level) {
    assert.equal(level.slots.length, level.items.length, level.id);
    const possible = permutations(level.items.map(function (item) { return item.id; })).filter(function (order) {
      return level.clues.every(function (clue) { return clue.isTrue(function (id) { return order.indexOf(id); }); });
    });
    assert.deepEqual(possible, [level.answer], level.id);
  });
});

test("an order is checked once full, and the same mistake is never paid twice", function () {
  const level = riddles.levelById("banc");
  const run = riddles.createRun(level);
  assert.equal(riddles.putItem(level, run, "noisette"), true);
  assert.equal(riddles.putItem(level, run, "noisette"), false);
  assert.equal(riddles.checkOrder(level, run), false);
  riddles.putItem(level, run, "caramel");
  riddles.putItem(level, run, "reglisse");
  assert.equal(riddles.checkOrder(level, run), true);
  assert.deepEqual([run.mistakes, run.solved, riddles.canCheckOrder(run)], [1, false, false]);
  riddles.takeItem(run, 0);
  riddles.takeItem(run, 1);
  riddles.putItem(level, run, "caramel");
  riddles.putItem(level, run, "noisette");
  riddles.checkOrder(level, run);
  assert.equal(run.solved, true);
});

test("the small sliding puzzle is solvable, whatever the shuffle", function () {
  const level = riddles.levelById("poisson");
  assert.equal(level.picture.length, level.rows * 2);
  // Every position reached from the finished picture by real moves.
  const reached = new Set(["0,1,2,3,4,5"]);
  let states = [[0, 1, 2, 3, 4, 5]];
  while (states.length) {
    states = states.flatMap(function (tiles) {
      return tiles.map(function (unused, position) {
        const run = { tiles: tiles.slice(), columns: 3, empty: 5, moves: 0, solved: false };
        return riddles.slideTile(run, position) ? run.tiles : null;
      }).filter(function (next) { return next && !reached.has(next.join()) && reached.add(next.join()); });
    });
  }
  assert.equal(reached.size, 360);
  for (let game = 0; game < 200; game += 1) assert.ok(reached.has(riddles.createRun(level).tiles.join()));
});

test("the sliding portrait is always shuffled and solvable", function () {
  for (let game = 0; game < 200; game += 1) {
    const tiles = riddles.createRun(sliding).tiles;
    assert.ok(tiles.some(function (tile, position) { return tile !== position; }));
    // On a grid three tiles wide, an even number of inversions means that the puzzle can be solved.
    const order = tiles.filter(function (tile) { return tile !== 8; });
    const inversions = order.reduce(function (sum, tile, index) {
      return sum + order.slice(index + 1).filter(function (other) { return other < tile; }).length;
    }, 0);
    assert.equal(inversions % 2, 0);
  }
});

test("only a tile next to the hole slides, and the moves lower the reward", function () {
  const run = riddles.createRun(sliding);
  run.tiles = [0, 1, 2, 3, 4, 5, 6, 8, 7];
  assert.equal(riddles.slideTile(run, 0), false);
  assert.equal(riddles.slideTile(run, 6), true);
  assert.equal(riddles.slideTile(run, 7), true);
  assert.equal(riddles.slideTile(run, 8), true);
  assert.equal(run.solved, true);
  assert.equal(run.moves, 3);
  [[40, 20], [41, 15], [80, 15], [81, 10]].forEach(function (entry) {
    assert.equal(riddles.currentYarn(sliding, { moves: entry[0] }), entry[1]);
  });
});

test("a choice riddle: a tried option is closed and costs yarn", function () {
  const run = riddles.createRun(liar);
  assert.equal(riddles.chooseOption(liar, run, "pelote"), true);
  assert.equal(riddles.chooseOption(liar, run, "pelote"), false);
  assert.equal(riddles.chooseOption(liar, run, "inconnu"), false);
  assert.equal(run.mistakes, 1);
  assert.equal(riddles.chooseOption(liar, run, "mistigri"), true);
  assert.equal(run.solved, true);
  assert.equal(riddles.currentYarn(liar, run), 15);
});

test("every riddle is complete, and every choice riddle has one answer among its options", function () {
  assert.equal(new Set(riddles.LEVELS.map(function (level) { return level.id; })).size, riddles.LEVELS.length);
  riddles.LEVELS.forEach(function (level) {
    assert.equal(level.hints.length, 3, level.id);
    assert.ok(level.family && level.success && level.reward, level.id);
    if (level.kind !== "choice") return;
    const ids = level.options.map(function (option) { return option.id; });
    assert.equal(new Set(ids).size, ids.length, level.id);
    assert.ok(ids.includes(level.answer), level.id);
    if (!level.truths) return;
    const possible = ids.filter(function (id) { return level.clues.filter(function (clue) { return clue.isTrue(id); }).length === level.truths; });
    assert.deepEqual(possible, [level.answer], level.id + " has a single logical answer");
  });
});

test("a trick question costs nothing", function () {
  const trick = riddles.levelById("mois");
  assert.equal(riddles.currentYarn(trick, { mistakes: 2 }), trick.reward);
});

test("ten riddles open first, then five more every five solved", function () {
  const player = rules.createPlayer(data.characters[0]);
  const main = riddles.LEVELS.filter(function (level) { return !level.bonusGuest; });
  const open = function () { return riddles.openLevels(player, riddles.LEVELS).length; };
  assert.equal(main.length, 27);
  assert.equal(open(), 10);
  assert.deepEqual(riddles.nextOpening(player, riddles.LEVELS), { riddles: 5, solve: 5 });
  main.slice(0, 4).forEach(function (level) { player.riddleBest[level.id] = 5; });
  assert.equal(open(), 10);
  assert.deepEqual(riddles.nextOpening(player, riddles.LEVELS), { riddles: 5, solve: 1 });
  player.riddleBest[main[7].id] = 5;
  assert.equal(open(), 15);
  main.slice(8, 13).forEach(function (level) { player.riddleBest[level.id] = 5; });
  assert.equal(open(), 20);
  main.slice(13, 22).forEach(function (level) { player.riddleBest[level.id] = 5; });
  assert.equal(open(), 25);
  assert.deepEqual(riddles.nextOpening(player, riddles.LEVELS), { riddles: 2, solve: 1 });
  player.riddleBest[main[22].id] = 5;
  assert.equal(open(), 27);
  assert.equal(riddles.nextOpening(player, riddles.LEVELS), null);
  player.houseGuests.push("page");
  assert.equal(open(), 28, "a guest of the house gives a bonus riddle");
});

test("a solved riddle always gives some yarn", function () {
  assert.equal(riddles.currentYarn(crossing, { mistakes: 20 }), riddles.MIN_YARN);
});

test("coins come from the room, the solved riddles and the guests, and pay for the hints", function () {
  const player = rules.createPlayer(data.characters[0]);
  assert.equal(riddles.coins(player), 1);
  assert.equal(riddles.visibleObjects(player).length, 5, "the other objects come later");
  player.salonSearched = riddles.visibleObjects(player).map(function (object) { return object.id; });
  assert.equal(riddles.coins(player), 4);
  player.riddleHints = { traversee: 3, menteur: 1 };
  assert.equal(riddles.coins(player), 0);
  assert.equal(riddles.canBuyHint(player, sliding), false);
  player.riddleBest = { traversee: 30 };
  player.houseGuests = ["mitaine"];
  assert.equal(riddles.coins(player), 2);
  ["menteur", "intrus", "ronde", "famille"].forEach(function (id) { player.riddleBest[id] = 10; });
  assert.equal(riddles.visibleObjects(player).length, 8);
});

test("the total and the rank follow the best results", function () {
  const player = rules.createPlayer(data.characters[0]);
  assert.equal(riddles.rank(player), "{Curieux|Curieuse}");
  player.riddleBest = { traversee: 30, taquin: 999, unknown: 50 };
  assert.equal(riddles.totalYarn(player), 50, "a best result never exceeds the reward of its riddle");
  riddles.LEVELS.forEach(function (level) { player.riddleBest[level.id] = level.reward; });
  assert.equal(riddles.totalYarn(player), riddles.maxYarn());
  assert.match(riddles.rank(player), /Détective/);
});

test("the salon opens in the Bibliothèque with its chapter, announced by Madame Page", function () {
  const library = data.villages.find(function (village) { return village.id === "bibliotheque"; });
  const player = rules.createPlayer(data.characters[0]);
  const defaults = { salon: data.salon };
  assert.equal(rules.villagePlace(library, "salon", player, defaults), null);
  player.completedQuests.push("bibliotheque-book");
  const place = rules.villagePlace(library, "salon", player, defaults);
  assert.equal(place.keeper, "Madame Page");
  assert.equal(rules.placeLevels(place, riddles.LEVELS).length, riddles.LEVELS.length);
  assert.ok(data.conversations.some(function (entry) { return entry.id === "bibliotheque-salon" && entry.unlock.quest === "bibliotheque-book"; }));
});

test("an old save receives the fields of the salon", function () {
  const profile = rules.createProfile("old", data.characters[0], "Vieux", false, "chaton");
  ["riddleBest", "riddleHints", "salonSearched"].forEach(function (key) { delete profile.player[key]; });
  const player = rules.normalizeSavedGame(profile, data.characters, data.items).player;
  assert.deepEqual([player.riddleBest, player.riddleHints, player.salonSearched], [{}, {}, []]);
});
