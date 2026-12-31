// La Pluie de Croquettes: the classic falling blocks game, 10 columns by 20 rows, where every square is a croquette.
// Seven shapes drawn from a bag, standard rotations and wall kicks, hold, soft and hard drop, short delay before a shape settles.
// Pure rules, shared by the game and the tests.
(function (root) {
  "use strict";

  const COLS = 10;
  // Two hidden rows above the bowl let a shape turn as soon as it arrives.
  const HIDDEN_ROWS = 2;
  const ROWS = 20 + HIDDEN_ROWS;
  const BURNT = "X";
  const NEXT_SHOWN = 3;
  const LOCK_DELAY = 0.5;
  // Moving a landed shape gives it a new delay, this many times at most.
  const MAX_LOCK_RESETS = 15;
  const CLEAR_TIME = 0.38;
  const LINES_PER_SPEED = 10;
  const MAX_SPEED = 12;
  const LINE_POINTS = [0, 100, 300, 500, 800];
  const FEAST_BONUS = 5;
  const ENDLESS_MAX_GOLD = 25;

  // cells: [x, y] in a box of `size`, before any rotation.
  const SHAPES = {
    I: { size: 4, cells: [[0, 1], [1, 1], [2, 1], [3, 1]] },
    J: { size: 3, cells: [[0, 0], [0, 1], [1, 1], [2, 1]] },
    L: { size: 3, cells: [[2, 0], [0, 1], [1, 1], [2, 1]] },
    O: { size: 2, cells: [[0, 0], [1, 0], [0, 1], [1, 1]] },
    S: { size: 3, cells: [[1, 0], [2, 0], [0, 1], [1, 1]] },
    T: { size: 3, cells: [[1, 0], [0, 1], [1, 1], [2, 1]] },
    Z: { size: 3, cells: [[0, 0], [1, 0], [1, 1], [2, 1]] }
  };
  const SHAPE_IDS = Object.keys(SHAPES);

  // Offsets tried when a clockwise turn is blocked, by starting orientation (y goes down). A turn the other way uses the opposite offsets.
  const KICKS = [
    [[0, 0], [-1, 0], [-1, -1], [0, 2], [-1, 2]],
    [[0, 0], [1, 0], [1, 1], [0, -2], [1, -2]],
    [[0, 0], [1, 0], [1, -1], [0, 2], [1, 2]],
    [[0, 0], [-1, 0], [-1, 1], [0, -2], [-1, -2]]
  ];
  const KICKS_I = [
    [[0, 0], [-2, 0], [1, 0], [-2, 1], [1, -2]],
    [[0, 0], [-1, 0], [2, 0], [-1, -2], [2, 1]],
    [[0, 0], [2, 0], [-1, 0], [2, -1], [-1, 2]],
    [[0, 0], [1, 0], [-2, 0], [1, 2], [-2, -1]]
  ];

  // goal: "lines" (eat `count` rows), "burnt" (clear the `count` burnt rows waiting at the bottom),
  // "feast" (`count` times at least `size` rows at once) or "endless". speed: 1 is slow, each step is faster.
  // mice: every `mice` shapes, the mice push a burnt row under the others.
  const LEVELS = [
    { id: "gamelle", name: "La première gamelle", icon: "🥣", goal: "lines", count: 5, speed: 1 },
    { id: "gouter", name: "Le goûter des chatons", icon: "🍪", goal: "lines", count: 8, speed: 1 },
    { id: "brulees", name: "Les croquettes brûlées", icon: "🔥", goal: "burnt", count: 3, speed: 1 },
    { id: "duo", name: "Deux d'un coup", icon: "✌️", goal: "feast", count: 3, size: 2, speed: 2 },
    { id: "farceuses", name: "Les souris farceuses", icon: "🐭", goal: "lines", count: 10, speed: 2, mice: 10 },
    { id: "grand-bol", name: "Le grand bol", icon: "🍲", goal: "lines", count: 15, speed: 3 },
    { id: "fournee", name: "La fournée ratée", icon: "🍳", goal: "burnt", count: 5, speed: 3 },
    { id: "banquet", name: "Le banquet du village", icon: "🎉", goal: "lines", count: 20, speed: 4 },
    { id: "sans-fond", name: "La gamelle sans fond", icon: "♾️", goal: "endless", speed: 1 },
    { id: "farine", name: "Le sac de farine", icon: "🌾", goal: "lines", count: 12, speed: 3 },
    { id: "four", name: "Le four trop chaud", icon: "🧱", goal: "burnt", count: 6, speed: 3 },
    { id: "trio", name: "Trois d'un coup", icon: "🥨", goal: "feast", count: 2, size: 3, speed: 3 },
    { id: "grenier", name: "Les souris du grenier", icon: "🐁", goal: "lines", count: 14, speed: 3, mice: 8 },
    { id: "ailes", name: "Le vent dans les ailes", icon: "🌬️", goal: "lines", count: 20, speed: 5 },
    { id: "cheminee", name: "La cheminée bouchée", icon: "🏭", goal: "burnt", count: 8, speed: 4 },
    { id: "quatuor", name: "Quatre d'un coup", icon: "🍀", goal: "feast", count: 1, size: 4, speed: 4 },
    { id: "grand-silo", name: "Le Grand Silo", icon: "🏆", goal: "lines", count: 30, speed: 5, mice: 12 },
    { id: "silo-sans-fond", name: "Le silo sans fond", icon: "♾️", goal: "endless", speed: 4 }
  ];

  function levelById(id) {
    return LEVELS.find(function (level) { return level.id === id; });
  }

  // --- Bowl and shapes ---

  function emptyRow() {
    return new Array(COLS).fill(null);
  }

  // A burnt row with one gap, never under the gap of the previous one.
  function burntRow(random, previousGap) {
    let gap = Math.floor(random() * COLS);
    if (gap === previousGap) gap = (gap + 1) % COLS;
    return emptyRow().map(function (unused, x) { return x === gap ? null : BURNT; });
  }

  function createGrid(level, random) {
    const grid = Array.from({ length: ROWS }, emptyRow);
    if (level.goal !== "burnt") return grid;
    let gap = -1;
    for (let y = ROWS - level.count; y < ROWS; y += 1) {
      grid[y] = burntRow(random, gap);
      gap = grid[y].indexOf(null);
    }
    return grid;
  }

  function shapeCells(shape, turns) {
    const size = SHAPES[shape].size;
    let cells = SHAPES[shape].cells;
    for (let turn = 0; turn < turns; turn += 1) cells = cells.map(function (cell) { return [size - 1 - cell[1], cell[0]]; });
    return cells;
  }

  function pieceCells(piece) {
    return shapeCells(piece.shape, piece.turns).map(function (cell) { return { x: piece.x + cell[0], y: piece.y + cell[1] }; });
  }

  function fits(grid, piece) {
    return pieceCells(piece).every(function (cell) {
      return cell.x >= 0 && cell.x < COLS && cell.y >= 0 && cell.y < ROWS && !grid[cell.y][cell.x];
    });
  }

  function moved(piece, dx, dy) {
    return Object.assign({}, piece, { x: piece.x + dx, y: piece.y + dy });
  }

  function landingPiece(run) {
    let piece = run.piece;
    while (fits(run.grid, moved(piece, 0, 1))) piece = moved(piece, 0, 1);
    return piece;
  }

  // --- Run ---

  // The bag holds the seven shapes once, shuffled: no long wait for any of them.
  function drawShape(run) {
    if (!run.bag.length) {
      run.bag = SHAPE_IDS.slice();
      for (let i = run.bag.length - 1; i > 0; i -= 1) {
        const j = Math.floor(run.random() * (i + 1));
        const shape = run.bag[i];
        run.bag[i] = run.bag[j];
        run.bag[j] = shape;
      }
    }
    return run.bag.pop();
  }

  // random: injectable for the tests. The run is not saved: leaving the place drops it.
  function createRun(level, random) {
    const rng = random || Math.random;
    const run = {
      level: level, random: rng, grid: createGrid(level, rng), bag: [], queue: [], piece: null, held: null, holdUsed: false,
      fallTime: 0, lockTime: 0, lockResets: 0, lowest: 0, clearing: null, lines: 0, pieces: 0, score: 0, feasts: 0, bestFeast: 0, finished: false, lost: false
    };
    while (run.queue.length < NEXT_SHOWN) run.queue.push(drawShape(run));
    spawnNext(run);
    return run;
  }

  function spawnNext(run) {
    run.queue.push(drawShape(run));
    run.holdUsed = false;
    spawn(run, run.queue.shift());
  }

  function spawn(run, shape) {
    const piece = { shape: shape, turns: 0, x: Math.floor((COLS - SHAPES[shape].size) / 2), y: 1 };
    run.fallTime = 0;
    run.lockTime = 0;
    run.lockResets = 0;
    run.piece = [piece, moved(piece, 0, -1)].find(function (place) { return fits(run.grid, place); }) || null;
    if (!run.piece) run.lost = true;
    else run.lowest = run.piece.y;
  }

  function currentSpeed(run) {
    return run.level.goal === "endless" ? Math.min(MAX_SPEED, run.level.speed + Math.floor(run.lines / LINES_PER_SPEED)) : run.level.speed;
  }

  // Seconds to go down one row: the usual curve of the genre, 1 s at speed 1 and about 0.35 s at speed 5.
  function rowTime(speed) {
    return Math.pow(0.8 - (speed - 1) * 0.007, speed - 1);
  }

  function burntRows(run) {
    return run.grid.filter(function (row) { return row.indexOf(BURNT) !== -1; }).length;
  }

  // What the goal counts so far, never above the target.
  function progress(run) {
    const level = run.level;
    if (level.goal === "endless") return run.lines;
    const done = level.goal === "lines" ? run.lines : level.goal === "feast" ? run.feasts : level.count - burntRows(run);
    return Math.min(level.count, done);
  }

  // The stack reaches the top quarter of the bowl.
  function inDanger(run) {
    return run.grid.slice(0, HIDDEN_ROWS + 5).some(function (row) { return row.some(Boolean); });
  }

  // --- Moves: each one answers true when the shape moved ---

  function place(run, piece) {
    if (!run.piece || !fits(run.grid, piece)) return false;
    if (piece.y > run.lowest) {
      run.lowest = piece.y;
      run.lockResets = 0;
      run.lockTime = 0;
    } else if (run.lockTime > 0 && run.lockResets < MAX_LOCK_RESETS) {
      run.lockResets += 1;
      run.lockTime = 0;
    }
    run.piece = piece;
    return true;
  }

  function moveRun(run, dx) {
    return Boolean(run.piece) && place(run, moved(run.piece, dx, 0));
  }

  // direction: 1 clockwise, -1 the other way.
  function rotateRun(run, direction) {
    const piece = run.piece;
    if (!piece || piece.shape === "O") return false;
    const way = direction || 1;
    const turns = (piece.turns + way + 4) % 4;
    const kicks = (piece.shape === "I" ? KICKS_I : KICKS)[way === 1 ? piece.turns : turns];
    return kicks.some(function (kick) {
      return place(run, Object.assign(moved(piece, kick[0] * way, kick[1] * way), { turns: turns }));
    });
  }

  function softDropRun(run) {
    if (!run.piece || !place(run, moved(run.piece, 0, 1))) return false;
    run.fallTime = 0;
    run.score += 1;
    return true;
  }

  // Drops the shape to the bottom, where it settles at once. Answers the events, like stepRun.
  function hardDropRun(run) {
    if (!run.piece) return [];
    const landing = landingPiece(run);
    run.score += 2 * (landing.y - run.piece.y);
    run.piece = landing;
    return settle(run);
  }

  // Puts the shape aside, or swaps it with the one already there. Once per falling shape.
  function holdRun(run) {
    if (!run.piece || run.holdUsed) return false;
    const shape = run.held;
    run.held = run.piece.shape;
    if (shape) spawn(run, shape);
    else spawnNext(run);
    run.holdUsed = true;
    return true;
  }

  // --- Time ---

  // Events: { type: "settle" }, { type: "lines", rows, points }, { type: "mice" }.
  function settle(run) {
    const cells = pieceCells(run.piece);
    cells.forEach(function (cell) { run.grid[cell.y][cell.x] = run.piece.shape; });
    run.piece = null;
    run.pieces += 1;
    const events = [{ type: "settle" }];
    if (cells.every(function (cell) { return cell.y < HIDDEN_ROWS; })) {
      run.lost = true;
      return events;
    }
    const rows = run.grid.map(function (row, y) { return row.every(Boolean) ? y : -1; }).filter(function (y) { return y !== -1; });
    if (!rows.length) return events.concat(nextTurn(run));
    const points = LINE_POINTS[rows.length] * currentSpeed(run);
    run.score += points;
    run.lines += rows.length;
    run.bestFeast = Math.max(run.bestFeast, rows.length);
    if (run.level.goal === "feast" && rows.length >= run.level.size) run.feasts += 1;
    run.clearing = { rows: rows, left: CLEAR_TIME };
    return events.concat({ type: "lines", rows: rows, points: points });
  }

  function removeRows(run) {
    const rows = run.clearing.rows;
    run.clearing = null;
    run.grid = run.grid.filter(function (unused, y) { return rows.indexOf(y) === -1; });
    while (run.grid.length < ROWS) run.grid.unshift(emptyRow());
  }

  // The goal is checked, the mice may push a row, then the next shape arrives.
  function nextTurn(run) {
    if (run.level.goal !== "endless" && progress(run) >= run.level.count) {
      run.finished = true;
      return [];
    }
    const events = [];
    if (run.level.mice && run.pieces % run.level.mice === 0) {
      const overflow = run.grid.shift().some(Boolean);
      run.grid.push(burntRow(run.random, run.grid[run.grid.length - 1].indexOf(null)));
      events.push({ type: "mice" });
      if (overflow) {
        run.lost = true;
        return events;
      }
    }
    spawnNext(run);
    return events;
  }

  // dt in seconds.
  function stepRun(run, dt) {
    if (run.finished || run.lost) return [];
    if (run.clearing) {
      run.clearing.left -= dt;
      if (run.clearing.left > 0) return [];
      removeRows(run);
      return nextTurn(run);
    }
    const delay = rowTime(currentSpeed(run));
    run.fallTime += dt;
    while (run.fallTime >= delay && place(run, moved(run.piece, 0, 1))) run.fallTime -= delay;
    if (fits(run.grid, moved(run.piece, 0, 1))) return [];
    run.fallTime = 0;
    run.lockTime += dt;
    return run.lockTime >= LOCK_DELAY ? settle(run) : [];
  }

  // --- Levels and reward ---

  // levels: those of the place. The first and the endless one are open; each of the others opens once the previous one is won.
  function levelUnlocked(level, player, levels) {
    const index = levels.indexOf(level);
    return index === 0 || level.goal === "endless" || (player.completedCroquettes || {})[levels[index - 1].id] > 0;
  }

  // Gold: 10 + 2 per level number, + 5 for four rows at once; halved once the level has been won.
  // An endless game gives 1 coin for 2 rows, up to 25.
  function croquettesReward(level, run, timesCompleted) {
    if (level.goal === "endless") {
      const gold = Math.min(ENDLESS_MAX_GOLD, Math.floor(run.lines / 2));
      return { base: gold, bonus: 0, replay: false, gold: gold };
    }
    const base = 10 + 2 * (LEVELS.indexOf(level) + 1);
    const bonus = run.bestFeast === 4 ? FEAST_BONUS : 0;
    const replay = timesCompleted > 0;
    return { base: base, bonus: bonus, replay: replay, gold: replay ? Math.ceil((base + bonus) / 2) : base + bonus };
  }

  const api = {
    COLS: COLS, ROWS: ROWS, HIDDEN_ROWS: HIDDEN_ROWS, BURNT: BURNT, CLEAR_TIME: CLEAR_TIME, LOCK_DELAY: LOCK_DELAY, SHAPE_IDS: SHAPE_IDS, LEVELS: LEVELS,
    levelById: levelById, shapeCells: shapeCells, pieceCells: pieceCells, landingPiece: landingPiece, createRun: createRun,
    currentSpeed: currentSpeed, rowTime: rowTime, burntRows: burntRows, progress: progress, inDanger: inDanger,
    moveRun: moveRun, rotateRun: rotateRun, softDropRun: softDropRun, hardDropRun: hardDropRun, holdRun: holdRun, stepRun: stepRun,
    levelUnlocked: levelUnlocked, croquettesReward: croquettesReward
  };
  root.GameCroquettes = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
