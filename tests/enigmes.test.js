"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const data = require("../src/data.js");
const rules = require("../src/game.js");
const riddles = require("../src/minijeux/enigmes/rules.js");
const moves = require("../src/minijeux/enigmes/moves.js");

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

// Fewest moves of a corridor or sliding walk, trying every direction.
function fewestMoves(level) {
  const seen = new Set();
  let runs = [riddles.createRun(level)];
  while (runs.length) {
    const next = runs.flatMap(function (run) {
      return ["up", "right", "down", "left"].map(function (direction) {
        const copy = structuredClone(run);
        return riddles.walk(level, copy, direction) ? copy : null;
      }).filter(Boolean);
    });
    const solved = next.find(function (run) { return run.solved; });
    if (solved) return solved.moves;
    runs = next.filter(function (run) {
      const key = riddles.position(run).join();
      return !seen.has(key) && seen.add(key);
    });
  }
  return null;
}

test("the maze and the waxed floor can be solved for the whole reward", function () {
  [["rayonnages", 13], ["cire", 7]].forEach(function (entry) {
    const level = riddles.levelById(entry[0]);
    assert.equal(fewestMoves(level), entry[1], level.id);
    assert.equal(riddles.currentYarn(level, { moves: entry[1] }), level.reward);
  });
});

test("on the waxed floor, passing over the basket is not enough", function () {
  const level = riddles.levelById("cire");
  const run = riddles.createRun(level);
  ["right", "up", "right", "down"].forEach(function (direction) { assert.equal(riddles.walk(level, run, direction), true); });
  assert.equal(riddles.visited(run, [6, 2]), true);
  assert.deepEqual([riddles.position(run), run.solved], [[6, 4], false]);
});

test("the night round closes each room, and can be finished", function () {
  const level = riddles.levelById("nuit");
  const run = riddles.createRun(level);
  assert.equal(riddles.walk(level, run, "right"), true);
  assert.equal(riddles.walk(level, run, "left"), false, "the first room is closed");
  riddles.walk(level, run, "up");
  assert.equal(riddles.isStuck(level, run), true);
  assert.equal(riddles.startAgain(level, run), true);
  assert.equal(riddles.stepBack(level, run), false);
  assert.equal(run.moves, 2, "the moves taken back still count");
  ["down", "left", "up", "up", "left", "down", "down", "down", "right", "right", "right", "up", "right", "up", "left", "up"].forEach(function (direction) {
    assert.equal(riddles.walk(level, run, direction), true);
  });
  assert.equal(run.solved, true);
  assert.equal(riddles.roomsLeft(level, run), 0);
  assert.equal(riddles.currentYarn(level, run), 20);
});

test("the house in one line is solved from the bottom corners only", function () {
  const level = riddles.levelById("trait");
  const solvable = function (run) {
    if (run.solved) return true;
    return level.points.some(function (unused, point) {
      const next = structuredClone(run);
      return riddles.trace(level, next, point) && solvable(next);
    });
  };
  const starts = level.points.map(function (unused, point) {
    const run = riddles.createRun(level);
    riddles.trace(level, run, point);
    return solvable(run);
  });
  assert.deepEqual(starts, [true, true, false, false, false]);
  const run = riddles.createRun(level);
  riddles.trace(level, run, 0);
  riddles.trace(level, run, 1);
  assert.equal(riddles.trace(level, run, 0), false, "a line is drawn once");
  assert.equal(riddles.trace(level, run, 4), false, "no line between these points");
});

test("the shelves have a single solution, and the given objects do not move", function () {
  const level = riddles.levelById("etageres");
  const signs = Object.keys(level.signs);
  const given = level.given.join("");
  const found = [];
  (function fill(grid) {
    const cell = grid.length;
    if (cell === 16) return found.push(grid);
    signs.forEach(function (sign) {
      const row = grid.slice(cell - cell % 4);
      const column = grid.filter(function (unused, index) { return index % 4 === cell % 4; });
      if ((given[cell] === "." || given[cell] === sign) && !row.includes(sign) && !column.includes(sign)) fill(grid.concat(sign));
    });
  })([]);
  assert.deepEqual(found, [level.answer]);
  const run = riddles.createRun(level);
  assert.equal(riddles.changeCell(level, run, 3), false);
  level.answer.forEach(function (sign, cell) {
    while (run.placed[cell] !== sign) riddles.changeCell(level, run, cell);
  });
  riddles.changeCell(level, run, 0);
  assert.equal(riddles.checkOrder(level, run), true);
  assert.deepEqual([run.solved, run.mistakes], [false, 1]);
  while (run.placed[0] !== level.answer[0]) riddles.changeCell(level, run, 0);
  riddles.checkOrder(level, run);
  assert.equal(run.solved, true);
});

test("the drawings have a single right answer", function () {
  const matching = function (id, isRight) {
    const level = riddles.levelById(id);
    const right = level.options.filter(function (option) { return isRight(option, level.drawing); }).map(function (option) { return option.id; });
    assert.deepEqual(right, [level.answer], id);
  };
  const mirror = function (row) { return row.split("").reverse().join(""); };
  matching("ombre", function (option, cat) { return ["ears", "tail", "hat"].every(function (key) { return option.drawing[key] === cat[key]; }); });
  matching("tampon", function (option, print) { return option.drawing.rows.map(mirror).join() === print.rows.join(); });
  matching("vitrail", function (option, glass) {
    let line = 0;
    const rows = glass.rows.map(function (row) { return row.includes("..") ? row.replace("..", option.drawing.rows[line++]) : row; });
    return line === 2 && rows.every(function (row) { return row === mirror(row); });
  });
  matching("fils", function (option, scene) {
    const end = scene.twists.reduce(function (lane, left) { return lane === left ? left + 1 : lane === left + 1 ? left : lane; }, option.id.charCodeAt(0) - 97);
    return scene.ends[end] === "🧶";
  });
  matching("facteur", function (option, map) {
    const headings = [[0, -1], [1, 0], [0, 1], [-1, 0]];
    let heading = 0;
    let at = [map.start, map.rows - 1];
    const stops = map.turns.map(function (turn) {
      heading = (heading + { straight: 0, right: 1, left: 3 }[turn]) % 4;
      at = [at[0] + headings[heading][0], at[1] + headings[heading][1]];
      return at.join();
    });
    const house = map.houses.find(function (entry) { return entry.name.toLowerCase() === option.id; }).at.join();
    assert.ok(stops.slice(0, -1).indexOf(house) === -1, "the postman never passes a house before the last one");
    return house === stops[stops.length - 1];
  });
});

// Every move a player can try in a riddle of moves.js, as { picked, move }.
function possibleMoves(level) {
  const directions = ["up", "right", "down", "left"];
  const list = {
    frogs: function () { return level.pads.map(function (unused, pad) { return { move: String(pad) }; }); },
    lamps: function () { return Array.from({ length: level.lamps }, function (unused, lamp) { return { move: String(lamp) }; }); },
    tower: function () { return [0, 1, 2].flatMap(function (from) { return [0, 1, 2].map(function (to) { return { move: from + "-" + to }; }); }); },
    jugs: function () { return ["fill", "empty", "pour"].flatMap(function (name) { return [0, 1].map(function (jug) { return { move: name + "-" + jug }; }); }); },
    crates: function () { return level.pieces.flatMap(function (unused, piece) { return directions.map(function (move) { return { picked: piece, move: move }; }); }); },
    sticks: function () {
      return level.slots.flatMap(function (unused, from) {
        return level.play === "move" ? level.slots.map(function (none, to) { return { move: from + "-" + to }; }) : [{ move: String(from) }];
      });
    },
    push: function () { return directions.map(function (move) { return { move: move }; }); }
  };
  return list[level.kind]();
}

test("the riddles of moves.js are solved in the fewest moves of the study, for the whole reward", function () {
  const expected = { grenouilles: 8, lampes: 2, tour: 7, cruches: 6, panier: 10, coussins: 30, tentes: 5, carres: 2, pelle: 2, "demi-tour": 3 };
  assert.deepEqual(riddles.LEVELS.filter(moves.hasMachine).map(function (level) { return level.id; }).sort(), Object.keys(expected).sort());
  Object.keys(expected).forEach(function (id) {
    const level = riddles.levelById(id);
    const seen = new Set();
    let states = [riddles.createRun(level).state];
    let count = 0;
    let solved = false;
    while (states.length && !solved) {
      count += 1;
      states = states.flatMap(function (state) {
        return possibleMoves(level).map(function (entry) {
          const run = { state: state, past: [], picked: entry.picked === undefined ? null : entry.picked, moves: 0, solved: false };
          if (!moves.play(level, run, entry.move)) return null;
          solved = solved || run.solved;
          return run.state;
        }).filter(function (next) { return next && !seen.has(JSON.stringify(next)) && seen.add(JSON.stringify(next)); });
      });
    }
    assert.deepEqual([solved, count], [true, expected[id]], id);
    assert.equal(riddles.currentYarn(level, { moves: count }), level.reward, id);
  });
});

test("a move can be taken back, but still counts", function () {
  const level = riddles.levelById("grenouilles");
  const run = riddles.createRun(level);
  assert.equal(moves.play(level, run, "0"), false, "no jump over a frog of the same colour");
  assert.equal(moves.play(level, run, "1"), true);
  assert.equal(moves.play(level, run, "0"), true);
  assert.equal(riddles.isStuck(level, run), true);
  assert.equal(riddles.stepBack(level, run), true);
  assert.deepEqual(run.state, ["g", null, "g", "b", "b"]);
  assert.equal(riddles.startAgain(level, run), true);
  assert.deepEqual([run.state, run.moves, riddles.canStepBack(level, run)], [level.pads, 2, false]);
});

test("a cushion never goes on a smaller one, and the kitten never pushes two cushions", function () {
  const tower = riddles.levelById("tour");
  const run = riddles.createRun(tower);
  assert.equal(moves.pick(tower, run, 1), false, "empty pile");
  moves.pick(tower, run, 0);
  moves.pick(tower, run, 2);
  assert.deepEqual([run.state, run.picked], [[[3, 2], [], [1]], null]);
  moves.pick(tower, run, 0);
  moves.pick(tower, run, 2);
  assert.deepEqual([run.state[2], run.picked, run.moves], [[1], 2, 1], "the refused pile is chosen instead");
  const room = { kind: "push", map: ["Soo.x"] };
  assert.equal(moves.play(room, riddles.createRun(room), "right"), false);
  assert.equal(moves.play({ kind: "push", map: ["So#x"] }, riddles.createRun({ kind: "push", map: ["So#x"] }), "right"), false);
});

// Can the player always be sure, whatever the scales answer? groups: size of each pan for this weighing.
function weighGroup(level, run, size, random) {
  const order = run.possible.concat(run.pans.map(function (unused, ball) { return ball; }).filter(function (ball) { return run.possible.indexOf(ball) === -1; }));
  order.slice(0, size).forEach(function (ball) { moves.moveBall(level, run, ball); });
  order.slice(size, size * 2).forEach(function (ball) { moves.moveBall(level, run, ball); moves.moveBall(level, run, ball); });
  assert.equal(moves.weigh(level, run, function () { return random; }), true);
}

test("the fish keeps its shape when it turns round, and so does the shovel", function () {
  // The shape of a set of slots, wherever it is on the board. change: what is done to each point.
  const shape = function (level, slots, change) {
    const lines = slots.map(function (slot) {
      const line = level.slots[slot];
      return [change([line[0], line[1]]), change([line[2], line[3]])];
    });
    const left = Math.min.apply(null, lines.flat().map(function (point) { return point[0]; }));
    const top = Math.min.apply(null, lines.flat().map(function (point) { return point[1]; }));
    return lines.map(function (line) { return line.map(function (point) { return (point[0] - left) + " " + (point[1] - top); }).sort().join("/"); }).sort();
  };
  const same = function (point) { return point; };
  const fish = riddles.levelById("demi-tour");
  assert.deepEqual(shape(fish, fish.goals[0], same), shape(fish, fish.start, function (point) { return [-point[0], point[1]]; }));
  const shovel = riddles.levelById("pelle");
  shovel.goals.forEach(function (goal) {
    assert.deepEqual(shape(shovel, goal, same), shape(shovel, shovel.start, function (point) { return [point[0], -point[1]]; }));
  });
});

test("two squares are left in one way only, seen from each corner", function () {
  const level = riddles.levelById("carres");
  const won = new Set();
  level.start.forEach(function (first) {
    level.start.forEach(function (second) {
      const run = riddles.createRun(level);
      moves.play(level, run, String(first));
      moves.play(level, run, String(second));
      if (run.solved) won.add(run.state.join());
    });
  });
  assert.equal(won.size, 4);
  const run = riddles.createRun(level);
  ["0", "1"].forEach(function (slot) { assert.equal(moves.play(level, run, slot), true); });
  assert.equal(moves.play(level, run, "2"), false, "only two sticks can be removed");
});

test("a stick is picked, then put down on a free line", function () {
  const level = riddles.levelById("pelle");
  const run = riddles.createRun(level);
  const free = level.slots.findIndex(function (unused, slot) { return level.start.indexOf(slot) === -1; });
  assert.equal(moves.pick(level, run, free), false);
  assert.equal(moves.pick(level, run, level.start[0]), true);
  assert.equal(moves.pick(level, run, level.start[1]), true);
  assert.equal(run.picked, level.start[1], "another stick is picked instead");
  assert.equal(moves.pick(level, run, free), true);
  assert.deepEqual([run.picked, run.moves, run.state.includes(free), run.state.includes(level.start[1])], [null, 1, true, false]);
});

test("a touch finds the stick meant, even where lines overlap", function () {
  riddles.LEVELS.filter(function (level) { return level.kind === "sticks"; }).forEach(function (level) {
    const middle = function (slot) { const line = level.slots[slot]; return [(line[0] + line[2]) / 2, (line[1] + line[3]) / 2]; };
    const run = riddles.createRun(level);
    run.state.forEach(function (slot) { assert.equal(moves.nearestSlot(level, run, middle(slot)), slot, level.id); });
    if (level.play !== "remove") {
      run.picked = run.state[0];
      level.slots.forEach(function (unused, slot) { assert.equal(moves.nearestSlot(level, run, middle(slot)), slot, level.id); });
    }
    assert.equal(moves.nearestSlot(level, run, [-5, -5]), null);
  });
});

test("there are seven differences, and what is the same costs yarn once", function () {
  const level = riddles.levelById("differences");
  const run = riddles.createRun(level);
  const different = level.objects.filter(moves.isDifferent);
  assert.equal(different.length, 7);
  assert.equal(moves.touchObject(level, run, "rug"), true);
  assert.equal(moves.touchObject(level, run, "rug"), false);
  assert.equal(run.mistakes, 1);
  different.forEach(function (object) { assert.equal(moves.touchObject(level, run, object.id), true); });
  assert.equal(run.solved, true);
  level.objects.forEach(function (object, index) {
    assert.ok(object.at[2] >= 15 && object.at[3] >= 15 || object.id === "rug", object.id + " is large enough to touch");
    level.objects.slice(index + 1).forEach(function (other) {
      const apart = object.at[0] + object.at[2] <= other.at[0] || other.at[0] + other.at[2] <= object.at[0] || object.at[1] + object.at[3] <= other.at[1] || other.at[1] + other.at[3] <= object.at[1];
      assert.ok(apart, object.id + " / " + other.id);
    });
  });
});

test("the scales give the right ball to the right method only", function () {
  [0, 0.4, 0.99].forEach(function (first) {
    [0, 0.4, 0.99].forEach(function (second) {
      const heavy = riddles.levelById("lourde");
      const run = riddles.createRun(heavy);
      weighGroup(heavy, run, 3, first);
      assert.equal(run.possible.length, 3);
      weighGroup(heavy, run, 1, second);
      assert.equal(run.possible.length, 1);
      assert.equal(moves.answerBall(heavy, run, run.possible[0]), true);
      assert.deepEqual([run.solved, riddles.currentYarn(heavy, run)], [true, 30]);
      const lazy = riddles.createRun(heavy);
      weighGroup(heavy, lazy, 4, first);
      weighGroup(heavy, lazy, 1, second);
      assert.equal(lazy.possible.length, 2, "four against four is not enough");
      moves.answerBall(heavy, lazy, lazy.possible[0]);
      assert.deepEqual([lazy.solved, lazy.mistakes, lazy.weighings.length], [false, 1, 0]);
    });
    const light = riddles.levelById("creuse");
    const run = riddles.createRun(light);
    weighGroup(light, run, 1, first);
    assert.equal(run.possible.length, 1);
    const last = run.weighings[0];
    if (last.down) assert.equal(last[last.down].indexOf(run.possible[0]), -1, "the light ball goes up");
  });
});

test("the scales need as many balls on each side", function () {
  const level = riddles.levelById("creuse");
  const run = riddles.createRun(level);
  assert.equal(moves.weigh(level, run), false);
  moves.moveBall(level, run, 0);
  assert.equal(moves.canWeigh(level, run), false);
  moves.moveBall(level, run, 1);
  moves.moveBall(level, run, 1);
  assert.equal(moves.canWeigh(level, run), true);
  assert.equal(moves.answerBall(level, run, 0), false, "weigh first, or say that you know");
});

test("a trick question costs nothing", function () {
  const trick = riddles.levelById("mois");
  assert.equal(riddles.currentYarn(trick, { mistakes: 2 }), trick.reward);
});

test("ten riddles open first, then five more every five solved", function () {
  const player = rules.createPlayer(data.characters[0]);
  const main = riddles.LEVELS.filter(function (level) { return !level.bonusGuest; });
  const open = function () { return riddles.openLevels(player, riddles.LEVELS).length; };
  assert.equal(main.length, 50, "the fifty riddles of the study");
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
  assert.deepEqual(riddles.nextOpening(player, riddles.LEVELS), { riddles: 5, solve: 1 });
  main.slice(22, 45).forEach(function (level) { player.riddleBest[level.id] = 5; });
  assert.equal(open(), 50);
  assert.equal(riddles.nextOpening(player, riddles.LEVELS), null);
  player.houseGuests.push("page");
  assert.equal(open(), 51, "a guest of the house gives a bonus riddle");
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
