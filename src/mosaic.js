// La Grande Dépixelisation: the mice of Rouille-Poil clear a pixel mosaic, one pixel at a time.
// Pure rules, shared by the game and the tests.
(function (root) {
  "use strict";

  const MOSAIC_SIZE = 10;
  // The mosaic sits inside a free ring of burrows: every edge pixel can be reached.
  const BOARD_SIZE = MOSAIC_SIZE + 2;
  const TEAM_SIZE = 4;
  const QUESTION_COUNT = 3;

  const COLORS = {
    R: { id: "R", name: "Rouge", pixels: "rouges" },
    B: { id: "B", name: "Bleue", pixels: "bleus" },
    G: { id: "G", name: "Verte", pixels: "verts" },
    Y: { id: "Y", name: "Jaune", pixels: "jaunes" },
    P: { id: "P", name: "Violette", pixels: "violets" }
  };
  const COLOR_ORDER = ["R", "B", "G", "Y", "P"];
  const MOUSE_STOCK = { R: 5, B: 5, G: 4, Y: 4, P: 2 };
  // Mice enter from the four corners of the ring, one corner per team slot.
  const ENTRANCES = [
    { r: 0, c: 0 },
    { r: 0, c: BOARD_SIZE - 1 },
    { r: BOARD_SIZE - 1, c: 0 },
    { r: BOARD_SIZE - 1, c: BOARD_SIZE - 1 }
  ];
  const STEPS = [[-1, 0], [1, 0], [0, -1], [0, 1]];

  // Blocks: [color, row, column, height, width] in mosaic coordinates (0-9), without overlap.
  // Counting questions are asked on blocks with one side equal to the table.
  const LEVELS = [
    { id: "coussin", name: "Le Coussin", icon: "🛋️", table: 2, blocks: [
      ["R", 1, 1, 2, 8], ["B", 3, 1, 4, 2], ["Y", 3, 3, 2, 4], ["Y", 5, 3, 2, 4], ["B", 3, 7, 4, 2], ["R", 7, 1, 2, 8]
    ] },
    { id: "pelote", name: "La Pelote de Milo", icon: "🧶", table: 3, blocks: [
      ["B", 0, 2, 3, 6], ["G", 3, 0, 3, 3], ["R", 3, 3, 3, 4], ["G", 3, 7, 3, 3], ["B", 6, 2, 3, 6]
    ] },
    { id: "poisson", name: "Le Poisson de Mina", icon: "🐟", table: 4, blocks: [
      ["R", 1, 3, 2, 4], ["G", 3, 0, 4, 2], ["B", 3, 2, 4, 5], ["Y", 3, 7, 4, 2], ["R", 7, 3, 2, 4]
    ] },
    { id: "tasse", name: "La Tasse de lait", icon: "🥛", table: 5, blocks: [
      ["B", 1, 1, 2, 5], ["Y", 3, 1, 5, 6], ["R", 3, 7, 5, 2], ["G", 8, 0, 2, 5], ["G", 8, 5, 2, 5]
    ] },
    { id: "chapeau", name: "Le Chapeau perdu", icon: "🎩", table: 6, blocks: [
      ["B", 0, 2, 6, 2], ["R", 0, 4, 6, 2], ["G", 0, 6, 6, 2], ["Y", 6, 2, 2, 6], ["G", 8, 2, 1, 6]
    ] },
    { id: "clochette", name: "La Clochette", icon: "🔔", table: 7, blocks: [
      ["G", 0, 3, 1, 4], ["B", 1, 1, 7, 2], ["Y", 1, 3, 7, 4], ["B", 1, 7, 7, 2], ["R", 8, 1, 1, 7], ["G", 9, 4, 1, 2]
    ] },
    { id: "fromage", name: "Le Fromage", icon: "🧀", table: 8, blocks: [
      ["G", 0, 1, 1, 8], ["R", 1, 0, 3, 1], ["Y", 1, 1, 3, 8], ["R", 1, 9, 3, 1], ["B", 4, 1, 1, 8],
      ["B", 6, 1, 1, 8], ["G", 7, 1, 2, 8], ["Y", 9, 1, 1, 8]
    ] },
    { id: "blason", name: "Le Blason du village", icon: "🛡️", table: 9, blocks: [
      ["B", 0, 0, 9, 2], ["R", 0, 2, 2, 6], ["B", 0, 8, 9, 2], ["Y", 2, 2, 5, 3], ["G", 2, 5, 5, 3],
      ["R", 7, 2, 2, 6], ["G", 9, 0, 1, 9]
    ] },
    { id: "carte", name: "La Carte du Port", icon: "🗺️", table: 10, blocks: [
      ["B", 0, 0, 2, 10], ["Y", 2, 0, 1, 10], ["G", 3, 0, 3, 4], ["P", 3, 4, 3, 2], ["G", 3, 6, 3, 4],
      ["R", 6, 0, 3, 10], ["B", 9, 0, 1, 10]
    ] },
    { id: "roi", name: "Le Portrait du Roi des Souris", icon: "👑", table: null, blocks: [
      ["Y", 0, 2, 1, 6], ["Y", 1, 2, 1, 2], ["P", 1, 4, 1, 2], ["Y", 1, 6, 1, 2], ["R", 2, 0, 3, 2], ["B", 2, 2, 3, 6],
      ["R", 2, 8, 3, 2], ["G", 5, 2, 2, 2], ["B", 5, 4, 2, 2], ["G", 5, 6, 2, 2], ["B", 7, 2, 2, 2], ["R", 7, 4, 2, 2],
      ["B", 7, 6, 2, 2], ["P", 9, 3, 1, 4]
    ] }
  ];

  function createGrid(level) {
    const grid = Array.from({ length: BOARD_SIZE }, function () { return Array(BOARD_SIZE).fill(null); });
    level.blocks.forEach(function (block) {
      for (let r = 0; r < block[3]; r += 1) {
        for (let c = 0; c < block[4]; c += 1) grid[block[1] + r + 1][block[2] + c + 1] = block[0];
      }
    });
    return grid;
  }

  function levelColors(level) {
    return COLOR_ORDER.filter(function (color) { return level.blocks.some(function (block) { return block[0] === color; }); });
  }

  function pixelCounts(grid) {
    const counts = {};
    grid.forEach(function (row) {
      row.forEach(function (color) { if (color) counts[color] = (counts[color] || 0) + 1; });
    });
    return counts;
  }

  function pixelsLeft(grid) {
    return grid.reduce(function (total, row) { return total + row.filter(Boolean).length; }, 0);
  }

  // The revision mosaic asks about any block of at least 2 × 2.
  function askableBlocks(level) {
    return level.blocks.filter(function (block) {
      return level.table ? block[3] === level.table || block[4] === level.table : block[3] > 1 && block[4] > 1;
    });
  }

  function pickQuestions(level, random) {
    const pool = askableBlocks(level).slice();
    const source = random || Math.random;
    const picked = [];
    while (picked.length < QUESTION_COUNT && pool.length) {
      const block = pool.splice(Math.floor(source() * pool.length), 1)[0];
      picked.push({ color: block[0], r: block[1], c: block[2], rows: block[3], columns: block[4], answer: block[3] * block[4] });
    }
    return picked;
  }

  function inBoard(r, c) {
    return r >= 0 && c >= 0 && r < BOARD_SIZE && c < BOARD_SIZE;
  }

  // Breadth-first search over empty cells: returns the first step towards the nearest
  // empty cell next to a pixel of the mouse's color, or the pixel to remove when already there.
  function nextMove(grid, mouse) {
    const key = function (r, c) { return r * BOARD_SIZE + c; };
    const previous = new Map([[key(mouse.r, mouse.c), null]]);
    const queue = [{ r: mouse.r, c: mouse.c }];
    for (let index = 0; index < queue.length; index += 1) {
      const cell = queue[index];
      const target = STEPS.map(function (step) { return { r: cell.r + step[0], c: cell.c + step[1] }; })
        .find(function (next) { return inBoard(next.r, next.c) && grid[next.r][next.c] === mouse.color; });
      if (target) {
        if (index === 0) return { action: "remove", r: target.r, c: target.c };
        let step = cell;
        while (previous.get(key(step.r, step.c)) !== key(mouse.r, mouse.c)) {
          const parent = previous.get(key(step.r, step.c));
          step = { r: Math.floor(parent / BOARD_SIZE), c: parent % BOARD_SIZE };
        }
        return { action: "move", r: step.r, c: step.c };
      }
      STEPS.forEach(function (offset) {
        const r = cell.r + offset[0];
        const c = cell.c + offset[1];
        if (!inBoard(r, c) || grid[r][c] || previous.has(key(r, c))) return;
        previous.set(key(r, c), key(cell.r, cell.c));
        queue.push({ r: r, c: c });
      });
    }
    const colorLeft = grid.some(function (row) { return row.indexOf(mouse.color) !== -1; });
    return { action: colorLeft ? "wait" : "done" };
  }

  function createMouse(color, slot) {
    return { color: color, r: ENTRANCES[slot].r, c: ENTRANCES[slot].c, status: "ready" };
  }

  function createRun(level, team) {
    return {
      levelId: level.id,
      grid: createGrid(level),
      mice: team.map(function (color, slot) { return color ? createMouse(color, slot) : null; }),
      turns: 0,
      blocked: false
    };
  }

  // One synchronized turn: each mouse moves one cell or removes one pixel of its color.
  // Rule A: after removing a pixel, the mouse stays where it is and looks for the next one.
  function stepRun(run) {
    let acted = false;
    run.mice.forEach(function (mouse) {
      if (!mouse) return;
      const move = nextMove(run.grid, mouse);
      mouse.status = move.action;
      if (move.action === "remove") run.grid[move.r][move.c] = null;
      if (move.action === "move") {
        mouse.r = move.r;
        mouse.c = move.c;
      }
      if (move.action === "remove" || move.action === "move") acted = true;
    });
    run.turns += 1;
    const finished = pixelsLeft(run.grid) === 0;
    const blocked = !finished && !acted;
    if (blocked) run.blocked = true;
    return { finished: finished, blocked: blocked };
  }

  // Colors still on the board that no mouse of the team can remove.
  function missingColors(run) {
    const counts = pixelCounts(run.grid);
    return COLOR_ORDER.filter(function (color) {
      return counts[color] && !run.mice.some(function (mouse) { return mouse && mouse.color === color; });
    });
  }

  function teamCount(team, color) {
    return team.filter(function (entry) { return entry === color; }).length;
  }

  // A color can join the team while the reserve still has a mouse of that color and a slot is free.
  function canAddMouse(team, color) {
    return Boolean(MOUSE_STOCK[color]) && team.indexOf(null) !== -1 && teamCount(team, color) < MOUSE_STOCK[color];
  }

  function levelNumber(level) {
    return LEVELS.indexOf(level) + 1;
  }

  // A mosaic opens once its table is won; the revision portrait opens after the ninth mosaic.
  function levelUnlocked(level, player) {
    if (level.table) return player.unlockedTables.indexOf(level.table) !== -1;
    const previous = LEVELS[LEVELS.indexOf(level) - 1];
    return ((player.completedMosaics || {})[previous.id] || 0) > 0;
  }

  // Gold: 10 + 2 per mosaic number, +2 per correct count, +5 if the team was never blocked.
  // Halved, like dungeon gold, once the mosaic has been completed.
  function mosaicReward(level, correctCount, blocked, timesCompleted) {
    const base = 10 + 2 * levelNumber(level);
    const counting = 2 * correctCount;
    const teamwork = blocked ? 0 : 5;
    const total = base + counting + teamwork;
    return { base: base, counting: counting, teamwork: teamwork, replay: timesCompleted > 0, gold: timesCompleted > 0 ? Math.ceil(total / 2) : total };
  }

  const api = {
    MOSAIC_SIZE: MOSAIC_SIZE,
    BOARD_SIZE: BOARD_SIZE,
    TEAM_SIZE: TEAM_SIZE,
    QUESTION_COUNT: QUESTION_COUNT,
    COLORS: COLORS,
    COLOR_ORDER: COLOR_ORDER,
    MOUSE_STOCK: MOUSE_STOCK,
    LEVELS: LEVELS,
    createGrid: createGrid,
    levelColors: levelColors,
    pixelCounts: pixelCounts,
    pixelsLeft: pixelsLeft,
    askableBlocks: askableBlocks,
    pickQuestions: pickQuestions,
    nextMove: nextMove,
    createMouse: createMouse,
    createRun: createRun,
    stepRun: stepRun,
    missingColors: missingColors,
    canAddMouse: canAddMouse,
    levelNumber: levelNumber,
    levelUnlocked: levelUnlocked,
    mosaicReward: mosaicReward
  };

  root.GameMosaic = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
