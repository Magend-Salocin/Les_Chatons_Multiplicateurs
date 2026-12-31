"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const rules = require("../src/minijeux/croquettes/rules.js");
const gameRules = require("../src/game.js");
const data = require("../src/data.js");

const BOTTOM = rules.ROWS - 1;

function seeded(seed) {
  let value = seed;
  return function () {
    value = (value * 16807) % 2147483647;
    return value / 2147483647;
  };
}

function newRun(id, seed) {
  return rules.createRun(rules.levelById(id), seeded(seed || 7));
}

function setPiece(run, shape, x, y, turns) {
  run.piece = { shape: shape, turns: turns || 0, x: x, y: y };
  run.lowest = y;
}

function fillRow(run, y, gaps) {
  run.grid[y] = run.grid[y].map(function (unused, x) { return gaps.indexOf(x) === -1 ? "O" : null; });
}

function waitForRows(run) {
  let events = [];
  while (run.clearing) events = events.concat(rules.stepRun(run, 0.05));
  return events;
}

test("the bag gives each of the seven shapes once before any comes back", function () {
  const run = newRun("sans-fond");
  const drawn = [run.piece.shape].concat(run.queue);
  while (drawn.length < 14) {
    run.grid.forEach(function (row) { row.fill(null); });
    rules.hardDropRun(run);
    drawn.push(run.queue[run.queue.length - 1]);
  }
  assert.deepEqual(drawn.slice(0, 7).sort(), rules.SHAPE_IDS.slice().sort());
  assert.deepEqual(drawn.slice(7, 14).sort(), rules.SHAPE_IDS.slice().sort());
});

test("a shape stays inside the bowl and turns back to its place after four turns", function () {
  const run = newRun("gamelle");
  rules.SHAPE_IDS.filter(function (shape) { return shape !== "O"; }).forEach(function (shape) {
    [1, -1].forEach(function (way) {
      setPiece(run, shape, 3, 8);
      for (let turn = 0; turn < 4; turn += 1) assert.equal(rules.rotateRun(run, way), true);
      assert.deepEqual(run.piece, { shape: shape, turns: 0, x: 3, y: 8 });
    });
    while (rules.moveRun(run, -1)) { /* to the wall */ }
    assert.equal(Math.min.apply(null, rules.pieceCells(run.piece).map(function (cell) { return cell.x; })), 0);
  });
});

test("against a wall, a turn pushes the shape aside", function () {
  const run = newRun("gamelle");
  setPiece(run, "I", -1, 8, 3);
  assert.equal(Math.min.apply(null, rules.pieceCells(run.piece).map(function (cell) { return cell.x; })), 0);
  assert.equal(rules.rotateRun(run, 1), true);
  assert.ok(rules.pieceCells(run.piece).every(function (cell) { return cell.x >= 0; }));
});

test("a full row is eaten, the rows above come down and the points follow the number of rows", function () {
  const run = newRun("gamelle");
  fillRow(run, BOTTOM, [4, 5]);
  fillRow(run, BOTTOM - 1, [4, 5]);
  run.grid[BOTTOM - 2][0] = "T";
  setPiece(run, "O", 4, BOTTOM - 1);
  const events = rules.hardDropRun(run);
  assert.deepEqual(events.map(function (event) { return event.type; }), ["settle", "lines"]);
  assert.equal(run.score, 300);
  assert.equal(run.piece, null, "nothing falls while the cat eats");
  assert.equal(rules.moveRun(run, 1), false);
  waitForRows(run);
  assert.equal(run.lines, 2);
  assert.equal(run.grid[BOTTOM][0], "T");
  assert.equal(run.grid.length, rules.ROWS);
  assert.ok(run.piece);
});

test("a landed shape waits half a second, and a move gives it time again, but not forever", function () {
  const run = newRun("gamelle");
  setPiece(run, "O", 4, BOTTOM - 1);
  assert.deepEqual(rules.stepRun(run, 0.4), []);
  rules.moveRun(run, 1);
  assert.deepEqual(rules.stepRun(run, 0.4), []);
  assert.equal(rules.stepRun(run, 0.2)[0].type, "settle");
  setPiece(run, "T", 4, BOTTOM - 1);
  run.lockTime = 0;
  let settled = false;
  for (let i = 0; i < 60 && !settled; i += 1) {
    rules.moveRun(run, i % 2 ? 1 : -1);
    settled = rules.stepRun(run, 0.1).length > 0;
  }
  assert.ok(settled);
});

test("hold swaps the shape once per fall", function () {
  const run = newRun("gamelle");
  const first = run.piece.shape;
  const second = run.queue[0];
  assert.equal(rules.holdRun(run), true);
  assert.equal(run.held, first);
  assert.equal(run.piece.shape, second);
  assert.equal(rules.holdRun(run), false);
  rules.hardDropRun(run);
  assert.equal(rules.holdRun(run), true);
  assert.equal(run.piece.shape, first);
});

test("burnt rows count until they are cleaned, and a feast needs enough rows at once", function () {
  const burnt = newRun("brulees");
  assert.equal(rules.burntRows(burnt), 3);
  assert.equal(rules.progress(burnt), 0);
  burnt.grid[BOTTOM].fill(null);
  assert.equal(rules.progress(burnt), 1);

  const feast = newRun("quatuor");
  [0, 1, 2, 3].forEach(function (up) { fillRow(feast, BOTTOM - up, [9]); });
  setPiece(feast, "I", 7, 5, 1);
  rules.hardDropRun(feast);
  waitForRows(feast);
  assert.equal(feast.finished, true);
  assert.equal(rules.croquettesReward(feast.level, feast, 0).bonus, 5);

  const single = newRun("quatuor");
  fillRow(single, BOTTOM, [4, 5]);
  setPiece(single, "O", 4, 5);
  rules.hardDropRun(single);
  waitForRows(single);
  assert.equal(rules.progress(single), 0);
});

test("the mice push a burnt row from below, and the bowl overflows at the top", function () {
  const run = newRun("farceuses");
  run.pieces = run.level.mice - 1;
  setPiece(run, "O", 0, BOTTOM - 1);
  assert.deepEqual(rules.hardDropRun(run).map(function (event) { return event.type; }), ["settle", "mice"]);
  assert.equal(run.grid[BOTTOM].filter(Boolean).length, 9);
  assert.equal(run.grid[BOTTOM - 1][0], "O");

  const full = newRun("gamelle");
  while (!full.lost) rules.hardDropRun(full);
  assert.equal(full.finished, false);
  assert.deepEqual(rules.stepRun(full, 1), []);
});

test("the endless game speeds up every ten rows; the other levels keep their speed", function () {
  const run = newRun("sans-fond");
  run.lines = 25;
  assert.equal(rules.currentSpeed(run), 3);
  run.lines = 900;
  assert.equal(rules.currentSpeed(run), 12);
  for (let speed = 2; speed <= 12; speed += 1) assert.ok(rules.rowTime(speed) < rules.rowTime(speed - 1));
  const level = newRun("banquet");
  level.lines = 19;
  assert.equal(rules.currentSpeed(level), 4);
});

test("two villages offer the game, each level opens after the previous one", function () {
  const places = data.villages.filter(function (village) { return (village.places || []).some(function (place) { return place.kind === "silo"; }); });
  assert.deepEqual(places.map(function (village) { return village.id; }), ["chatons", "collines"]);
  const offered = [];
  places.forEach(function (village) {
    const player = gameRules.createPlayer(data.characters[0]);
    const levels = gameRules.placeLevels(gameRules.villagePlace(village, "silo", player, { silo: data.silo }), rules.LEVELS);
    offered.push.apply(offered, levels);
    const open = function () { return levels.filter(function (level) { return rules.levelUnlocked(level, player, levels); }).map(function (level) { return levels.indexOf(level); }); };
    assert.deepEqual(open(), [0, 8], "the first level and the endless one");
    player.completedCroquettes[levels[0].id] = 1;
    assert.deepEqual(open(), [0, 1, 8]);
  });
  assert.deepEqual(offered, rules.LEVELS, "every level is played somewhere");
});

test("a level won again gives half the gold, an endless game is capped", function () {
  const run = newRun("gamelle");
  assert.equal(rules.croquettesReward(run.level, run, 0).gold, 12);
  assert.equal(rules.croquettesReward(run.level, run, 1).gold, 6);
  const endless = newRun("sans-fond");
  endless.lines = 9;
  assert.equal(rules.croquettesReward(endless.level, endless, 0).gold, 4);
  endless.lines = 400;
  assert.equal(rules.croquettesReward(endless.level, endless, 3).gold, 25);
});

// A simple player: tries every turn and column, and keeps the flattest stack with the fewest holes.
function stackCost(grid) {
  let holes = 0;
  const heights = grid[0].map(function (unused, x) {
    const top = grid.findIndex(function (row) { return row[x]; });
    if (top === -1) return 0;
    for (let y = top; y < rules.ROWS; y += 1) if (!grid[y][x]) holes += 1;
    return rules.ROWS - top;
  });
  const bumps = heights.slice(1).reduce(function (sum, height, x) { return sum + Math.abs(height - heights[x]); }, 0);
  return 0.51 * heights.reduce(function (sum, height) { return sum + height; }, 0) + 0.9 * holes + 0.18 * bumps;
}

function playBest(run) {
  const start = run.piece;
  let best = null;
  for (let turns = 0; turns < 4; turns += 1) {
    for (let x = -2; x < rules.COLS; x += 1) {
      const piece = { shape: start.shape, turns: turns, x: x, y: start.y };
      const inside = rules.pieceCells(piece).every(function (cell) { return cell.x >= 0 && cell.x < rules.COLS && cell.y >= 0 && !run.grid[cell.y][cell.x]; });
      if (!inside) continue;
      run.piece = piece;
      const cells = rules.pieceCells(rules.landingPiece(run));
      const grid = run.grid.map(function (row) { return row.slice(); });
      cells.forEach(function (cell) { grid[cell.y][cell.x] = start.shape; });
      const left = grid.filter(function (row) { return !row.every(Boolean); });
      const cost = stackCost(Array.from({ length: rules.ROWS - left.length }, function () { return new Array(rules.COLS).fill(null); }).concat(left)) - 0.76 * (rules.ROWS - left.length);
      if (!best || cost < best.cost) best = { cost: cost, piece: piece };
    }
  }
  run.piece = best ? best.piece : start;
  rules.hardDropRun(run);
  waitForRows(run);
}

test("a careful player wins every level made of rows, burnt croquettes and mice", function () {
  rules.LEVELS.filter(function (level) { return level.goal === "lines" || level.goal === "burnt"; }).forEach(function (level) {
    [3, 11, 42].forEach(function (seed) {
      const run = rules.createRun(level, seeded(seed));
      while (!run.finished && !run.lost && run.pieces < 600) playBest(run);
      assert.equal(run.finished, true, level.id + " with seed " + seed + " after " + run.pieces + " shapes");
    });
  });
});
