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
  if (passengerId) assert.equal(riddles.boardPassenger(run, passengerId), true);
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
  assert.equal(riddles.boardPassenger(run, "mouse"), false);
});

test("the sliding portrait is always shuffled and solvable", function () {
  for (let game = 0; game < 200; game += 1) {
    const tiles = riddles.createRun(sliding).tiles;
    assert.ok(tiles.some(function (tile, position) { return tile !== position; }));
    // On a grid three tiles wide, an even number of inversions means that the puzzle can be solved.
    const order = tiles.filter(function (tile) { return tile !== riddles.EMPTY_TILE; });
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
  assert.equal(main.length, 19);
  assert.equal(open(), 10);
  assert.deepEqual(riddles.nextOpening(player, riddles.LEVELS), { riddles: 5, solve: 5 });
  main.slice(0, 4).forEach(function (level) { player.riddleBest[level.id] = 5; });
  assert.equal(open(), 10);
  assert.deepEqual(riddles.nextOpening(player, riddles.LEVELS), { riddles: 5, solve: 1 });
  player.riddleBest[main[7].id] = 5;
  assert.equal(open(), 15);
  main.slice(8, 13).forEach(function (level) { player.riddleBest[level.id] = 5; });
  assert.equal(open(), 19);
  assert.equal(riddles.nextOpening(player, riddles.LEVELS), null);
  player.houseGuests.push("page");
  assert.equal(open(), 20, "a guest of the house gives a bonus riddle");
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
