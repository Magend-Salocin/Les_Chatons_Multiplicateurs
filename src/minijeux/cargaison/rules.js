// La Cargaison de Pelotes: on the port quay, pairs of yarn balls fall into the hold of a boat.
// Same-colored balls that touch form a group; a group as big as a lot is packed and leaves the hold.
// The boat's order is a multiplication: 5 lots of 3 balls = 5 × 3 = 15 balls.
// Pure rules, shared by the game and the tests.
(function (root) {
  "use strict";

  const COLS = 6;
  const ROWS = 10;
  const COLORS = {
    R: { id: "R", name: "Rouge", balls: "rouges" },
    B: { id: "B", name: "Bleue", balls: "bleues" },
    Y: { id: "Y", name: "Jaune", balls: "jaunes" },
    G: { id: "G", name: "Verte", balls: "vertes" }
  };
  const COLOR_ORDER = ["R", "B", "Y", "G"];
  // Where the second ball of a pair sits around the first one: up, right, down, left.
  const ORIENTATIONS = [[-1, 0], [0, 1], [1, 0], [0, -1]];
  const SPAWN = { r: 1, c: 2, o: 0 };
  const STEPS = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  // Fall delay in ms: slow at first, a little faster with each lot packed.
  const FALL_START_MS = 1000;
  const FALL_STEP_MS = 50;
  const FALL_MIN_MS = 450;

  // lift: the hold is a mountain lift, not a boat (picture only).
  // One level per table of the port (5 to 10), then the levels of the Montagnes (9 and 10). lot: balls per group; lots: groups ordered; colors: colors in play.
  const LEVELS = [
    { id: "barque", name: "La barque de Bigorneau", icon: "🛶", table: 5, lot: 3, lots: 5, colors: 3 },
    { id: "canot", name: "Le canot du phare", icon: "🚣", table: 6, lot: 3, lots: 6, colors: 3 },
    { id: "goelette", name: "La goélette", icon: "⛵", table: 7, lot: 4, lots: 7, colors: 3 },
    { id: "chalutier", name: "Le chalutier", icon: "🚤", table: 8, lot: 4, lots: 8, colors: 4 },
    { id: "marchand", name: "Le navire marchand", icon: "🚢", table: 9, lot: 4, lots: 9, colors: 4 },
    { id: "voilier", name: "Le Grand Voilier", icon: "🏴‍☠️", table: 10, lot: 5, lots: 10, colors: 4 },
    // Montagnes des Bâtisseurs : le Monte-charge (noms provisoires).
    { id: "monte-charge", name: "Le monte-charge des marmottes", icon: "🛗", lift: true, table: 9, lot: 4, lots: 9, colors: 4 },
    { id: "grand-chantier", name: "Le grand chantier", icon: "🏗️", lift: true, table: 10, lot: 5, lots: 10, colors: 4 }
  ];

  function createGrid() {
    const grid = [];
    for (let r = 0; r < ROWS; r += 1) grid.push(new Array(COLS).fill(null));
    return grid;
  }

  function levelColors(level) {
    return COLOR_ORDER.slice(0, level.colors);
  }

  function drawPair(level, random) {
    const colors = levelColors(level);
    return [0, 1].map(function () { return colors[Math.floor(random() * colors.length)]; });
  }

  // The two cells of the falling pair: the pivot first, then the ball turning around it.
  function pieceCells(piece) {
    const offset = ORIENTATIONS[piece.o];
    return [
      { r: piece.r, c: piece.c, color: piece.colors[0] },
      { r: piece.r + offset[0], c: piece.c + offset[1], color: piece.colors[1] }
    ];
  }

  // Where the balls of the falling pair would settle if it were dropped now.
  function landingCells(run) {
    if (!run.piece) return [];
    const taken = {};
    return pieceCells(run.piece).sort(function (a, b) { return b.r - a.r; }).map(function (cell) {
      const row = run.grid.reduce(function (count, line) { return count + (line[cell.c] ? 0 : 1); }, 0) - 1 - (taken[cell.c] || 0);
      taken[cell.c] = (taken[cell.c] || 0) + 1;
      return { r: row, c: cell.c, color: cell.color };
    });
  }

  // The hold is about to overflow: balls in the rows where new pairs arrive, or just below.
  const DANGER_ROWS = 4;
  function inDanger(run) {
    return run.grid.slice(0, DANGER_ROWS).some(function (line) { return line.some(Boolean); });
  }

  function fits(grid, piece) {
    return pieceCells(piece).every(function (cell) {
      return cell.c >= 0 && cell.c < COLS && cell.r < ROWS && (cell.r < 0 || !grid[cell.r][cell.c]);
    });
  }

  // random: injectable for the tests; the run is not saved, leaving the quay drops it.
  function createRun(level, random) {
    const rng = random || Math.random;
    const run = { level: level, grid: createGrid(), random: rng, next: drawPair(level, rng), piece: null, lots: 0, packed: 0, drops: 0, finished: false, lost: false };
    spawn(run);
    return run;
  }

  function spawn(run) {
    const piece = { r: SPAWN.r, c: SPAWN.c, o: SPAWN.o, colors: run.next };
    run.next = drawPair(run.level, run.random);
    if (!fits(run.grid, piece)) {
      run.piece = null;
      run.lost = true;
      return false;
    }
    run.piece = piece;
    return true;
  }

  function tryPlace(run, changes) {
    if (!run.piece || run.finished || run.lost) return false;
    const moved = Object.assign({}, run.piece, changes);
    if (!fits(run.grid, moved)) return false;
    run.piece = moved;
    return true;
  }

  function moveRun(run, dx) {
    return tryPlace(run, { c: run.piece ? run.piece.c + dx : 0 });
  }

  // Turns clockwise; against a wall or a ball, the pair steps aside once to make room.
  function rotateRun(run) {
    if (!run.piece) return false;
    const o = (run.piece.o + 1) % 4;
    return tryPlace(run, { o: o }) || tryPlace(run, { o: o, c: run.piece.c - ORIENTATIONS[o][1] }) ||
      tryPlace(run, { o: o, r: run.piece.r - ORIENTATIONS[o][0] });
  }

  // Balls with nothing under them fall to the bottom of their column.
  function settle(grid) {
    for (let c = 0; c < COLS; c += 1) {
      const column = [];
      for (let r = ROWS - 1; r >= 0; r -= 1) if (grid[r][c]) column.push(grid[r][c]);
      for (let r = ROWS - 1, i = 0; r >= 0; r -= 1, i += 1) grid[r][c] = column[i] || null;
    }
  }

  function findGroups(grid) {
    const seen = createGrid();
    const groups = [];
    for (let r = 0; r < ROWS; r += 1) {
      for (let c = 0; c < COLS; c += 1) {
        if (!grid[r][c] || seen[r][c]) continue;
        const color = grid[r][c];
        const cells = [];
        const queue = [{ r: r, c: c }];
        seen[r][c] = true;
        while (queue.length) {
          const cell = queue.shift();
          cells.push(cell);
          STEPS.forEach(function (step) {
            const nr = cell.r + step[0];
            const nc = cell.c + step[1];
            if (nr < 0 || nr >= ROWS || nc < 0 || nc >= COLS || seen[nr][nc] || grid[nr][nc] !== color) return;
            seen[nr][nc] = true;
            queue.push({ r: nr, c: nc });
          });
        }
        groups.push({ color: color, cells: cells });
      }
    }
    return groups;
  }

  // Packs every group of at least one lot, lets the rest fall, and repeats while new groups form (chains).
  // A group of 7 with lots of 3 packs 2 lots: the extra ball goes with them.
  function packGroups(run) {
    const packed = [];
    let chain = 0;
    for (;;) {
      const ready = findGroups(run.grid).filter(function (group) { return group.cells.length >= run.level.lot; });
      if (!ready.length) break;
      chain += 1;
      ready.forEach(function (group) {
        group.cells.forEach(function (cell) { run.grid[cell.r][cell.c] = null; });
        const lots = Math.floor(group.cells.length / run.level.lot);
        run.lots += lots;
        run.packed += group.cells.length;
        // cells: where the balls were when packed, for the pop animation.
        packed.push({ color: group.color, size: group.cells.length, lots: lots, chain: chain, cells: group.cells });
      });
      settle(run.grid);
    }
    return packed;
  }

  // The pair lands: its balls fall apart if needed, groups are packed, then the next pair comes in.
  function lockPiece(run) {
    pieceCells(run.piece).forEach(function (cell) {
      if (cell.r >= 0) run.grid[cell.r][cell.c] = cell.color;
    });
    run.piece = null;
    run.drops += 1;
    settle(run.grid);
    const packed = packGroups(run);
    if (run.lots >= run.level.lots) run.finished = true;
    else spawn(run);
    return { locked: true, packed: packed, finished: run.finished, lost: run.lost };
  }

  // One tick of the fall: the pair goes down one row, or lands.
  function stepRun(run) {
    if (!run.piece || run.finished || run.lost) return { locked: false, packed: [], finished: run.finished, lost: run.lost };
    if (tryPlace(run, { r: run.piece.r + 1 })) return { locked: false, packed: [], finished: false, lost: false };
    return lockPiece(run);
  }

  // Drops the pair straight to the bottom.
  function dropRun(run) {
    if (!run.piece || run.finished || run.lost) return stepRun(run);
    while (tryPlace(run, { r: run.piece.r + 1 })) { /* fall */ }
    return lockPiece(run);
  }

  function fallDelay(run) {
    return Math.max(FALL_MIN_MS, FALL_START_MS - FALL_STEP_MS * run.lots);
  }

  function ballCount(grid) {
    return grid.reduce(function (sum, row) { return sum + row.filter(Boolean).length; }, 0);
  }

  function levelNumber(level) {
    return LEVELS.indexOf(level) + 1;
  }

  // A boat sails once its table is won: the port opens with the table of 5, so the first one is ready on arrival.
  function levelUnlocked(level, player) {
    return player.unlockedTables.indexOf(level.table) !== -1;
  }

  // Gold: 10 + 3 per boat number, +5 for the right count of balls at the end. Halved once the boat has sailed.
  function cargoReward(level, countCorrect, timesCompleted) {
    const base = 10 + 3 * levelNumber(level);
    const bonus = countCorrect ? 5 : 0;
    const total = base + bonus;
    return { base: base, bonus: bonus, replay: timesCompleted > 0, gold: timesCompleted > 0 ? Math.ceil(total / 2) : total };
  }

  const api = {
    COLS: COLS,
    ROWS: ROWS,
    COLORS: COLORS,
    COLOR_ORDER: COLOR_ORDER,
    LEVELS: LEVELS,
    createGrid: createGrid,
    levelColors: levelColors,
    pieceCells: pieceCells,
    landingCells: landingCells,
    inDanger: inDanger,
    createRun: createRun,
    moveRun: moveRun,
    rotateRun: rotateRun,
    stepRun: stepRun,
    dropRun: dropRun,
    settle: settle,
    findGroups: findGroups,
    fallDelay: fallDelay,
    ballCount: ballCount,
    levelNumber: levelNumber,
    levelUnlocked: levelUnlocked,
    cargoReward: cargoReward
  };

  root.GameCargo = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
