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

const ROOT = path.join(__dirname, "..");

function kitten() {
  return rules.createPlayer(data.characters[0]);
}

function possibleRopes(level) {
  const ropes = [];
  level.pegs.forEach(function (unused, first) {
    for (let second = first + 1; second < level.pegs.length; second += 1) {
      if (parrot.ropeFits(level, [first, second])) ropes.push([first, second]);
    }
  });
  return ropes;
}

// Is there a delivery with exactly this number of ropes?
function solvableWith(level, count) {
  const ropes = possibleRopes(level);
  return (function look(start, chosen) {
    if (chosen.length === count) return parrot.fly(level, chosen).end === "delivered";
    for (let index = start; index < ropes.length; index += 1) {
      if (look(index + 1, chosen.concat([ropes[index]]))) return true;
    }
    return false;
  })(0, []);
}

parrot.LEVELS.forEach(function (level) {
  test("route " + level.id + ": the solution delivers the parcel, and every rope is needed", function () {
    assert.equal(level.solution.length, level.ropes);
    level.solution.forEach(function (rope) { assert.ok(rope[0] < rope[1] && parrot.ropeFits(level, rope), rope.join("-")); });
    const flight = parrot.fly(level, level.solution);
    assert.equal(flight.end, "delivered");
    assert.equal(flight.picked.length, level.things.length);
    for (let count = 0; count < level.ropes; count += 1) assert.equal(solvableWith(level, count), false, count + " ropes are not enough");
  });
});

test("the things of a sky stay inside and far enough apart to be touched", function () {
  parrot.LEVELS.forEach(function (level) {
    const others = level.storms.concat(level.things, [level.goal, level.start]);
    level.pegs.concat(others).forEach(function (point) {
      assert.ok(point[0] >= 8 && point[0] <= parrot.WIDTH - 8 && point[1] >= 8 && point[1] <= parrot.HEIGHT - 6, level.id + " " + point);
    });
    level.pegs.forEach(function (peg, index) {
      level.pegs.slice(index + 1).concat(others).forEach(function (point) {
        assert.ok(Math.hypot(peg[0] - point[0], peg[1] - point[1]) >= 14, level.id + " " + peg + " / " + point);
      });
    });
    assert.ok(fs.existsSync(path.join(ROOT, "assets/visuel/game/pnj", level.portrait)), level.portrait);
  });
});

test("a flat rope sends the parrot straight back, from above and from below", function () {
  const level = { start: [50, 10], speed: 0, goal: [5, 5], storms: [], things: [], pegs: [[35, 60], [65, 60]] };
  const flight = parrot.fly(level, [[0, 1]]);
  assert.equal(flight.end, "tired", "it bounces on the spot");
  assert.ok(flight.bounces.length > 3);
  flight.path.forEach(function (point) {
    assert.equal(point[0], 50);
    assert.ok(point[1] < 60);
  });
});

test("storms, a forgotten parcel and the edge of the sky end the flight", function () {
  const sky = { start: [50, 10], speed: 0, goal: [50, 100], storms: [], things: [], pegs: [] };
  assert.equal(parrot.fly(sky, []).end, "delivered");
  assert.equal(parrot.fly(Object.assign({}, sky, { storms: [[50, 50]] }), []).end, "storm");
  assert.equal(parrot.fly(Object.assign({}, sky, { things: [[20, 50]] }), []).end, "missing");
  assert.equal(parrot.fly(Object.assign({}, sky, { things: [[50, 50]] }), []).end, "delivered");
  assert.equal(parrot.fly(Object.assign({}, sky, { goal: [10, 100] }), []).end, "lost");
});

test("two pegs stretch a rope, the same two remove it", function () {
  const level = parrot.levelById("mitaine");
  const run = parrot.createRun();
  assert.equal(parrot.touchPeg(level, run, 3), "picked");
  assert.equal(parrot.touchPeg(level, run, 3), "dropped");
  parrot.touchPeg(level, run, 3);
  assert.equal(parrot.touchPeg(level, run, 0), "tied");
  assert.deepEqual(run.ropes, [[0, 3]]);
  parrot.touchPeg(level, run, 1);
  assert.equal(parrot.touchPeg(level, run, 2), "full");
  parrot.touchPeg(level, run, 0);
  assert.equal(parrot.touchPeg(level, run, 3), "cut");
  parrot.touchPeg(level, run, 0);
  assert.equal(parrot.touchPeg(level, run, 2), "far");
  assert.deepEqual(run.ropes, []);
  assert.equal(parrot.touchPeg(level, run, 9), null);
});

test("after three tries, the help stretches the solution rope by rope", function () {
  const level = parrot.levelById("page");
  const run = parrot.createRun();
  assert.equal(parrot.help(level, run), false);
  for (let tries = 0; tries < 3; tries += 1) assert.notEqual(parrot.launch(level, run).end, "delivered");
  for (let ropes = 1; ropes <= level.ropes; ropes += 1) {
    assert.equal(parrot.help(level, run), true);
    assert.equal(run.ropes.length, ropes);
  }
  assert.equal(parrot.help(level, run), false);
  assert.equal(parrot.launch(level, run).end, "delivered");
});

test("the yarn of the riddles pays the furniture and every route", function () {
  const player = kitten();
  const total = riddles.LEVELS.filter(function (level) { return !level.bonusGuest; }).reduce(function (sum, level) { return sum + level.reward; }, 0);
  player.houseItems = house.FURNITURE.map(function (item) { return item.id; });
  const afterHouse = house.yarnLeft(player, total);
  const paid = parrot.LEVELS.filter(function (level) { return level.price > 0; });
  assert.equal(parrot.openRoute(player, paid[0], paid[0].price - 1), false);
  paid.forEach(function (level) {
    assert.equal(parrot.openRoute(player, level, afterHouse), true, level.id);
    assert.equal(parrot.openRoute(player, level, afterHouse), false, "bought once");
  });
  assert.equal(parrot.yarnLeft(player, afterHouse), 140);
});

test("each parcel delivered gives one hint coin", function () {
  const player = kitten();
  const before = riddles.coins(player);
  player.parrotDone = ["mitaine", "biscotte"];
  assert.equal(riddles.coins(player), before + 2);
});

test("every route is drawn while preparing, flying and delivered", function () {
  const gameViews = {};
  const context = { window: { GameViews: gameViews } };
  ["views/common.js", "minijeux/enigmes/view.js", "minijeux/perroquet/view.js"].forEach(function (file) {
    vm.runInNewContext(fs.readFileSync(path.join(ROOT, "src", file), "utf8"), context);
  });
  const player = kitten();
  const ctx = { houseRules: house, riddleRules: riddles, parrotRules: parrot };
  assert.match(gameViews.parrot.renderRoutes(ctx, player), /data-action="parrot-buy" data-level-id="gustave" disabled/);
  parrot.LEVELS.forEach(function (level) {
    const run = parrot.createRun();
    run.ropes = level.solution;
    ["plan", "fly", "result"].forEach(function (phase) {
      ctx.parrot = { levelId: level.id, phase: phase, run: run, notice: null, first: true };
      const html = gameViews.parrot.renderFlight(ctx, player);
      assert.doesNotMatch(html, /undefined|NaN|null/, level.id + " " + phase);
    });
  });
  ["missing", "storm", "lost", "tired"].forEach(function (end) { assert.ok(gameViews.parrot.FLIGHT_TEXTS[end], end); });
});
