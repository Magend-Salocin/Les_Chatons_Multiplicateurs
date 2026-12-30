// La Grande Dépixelisation: the allied mice of Milo clear a pixel mosaic and uncover a hidden portrait.
// Pure rules, shared by the game and the tests.
(function (root) {
  "use strict";

  const MOSAIC_SIZE = 10;
  // The mosaic sits inside a free ring of burrows: every edge pixel can be reached.
  const BOARD_SIZE = MOSAIC_SIZE + 2;
  // Four burrows: four mice stuck at the same time lose the mosaic.
  const TEAM_SIZE = 4;

  const COLORS = {
    R: { id: "R", name: "Rouge", pixels: "rouges" },
    B: { id: "B", name: "Bleue", pixels: "bleus" },
    G: { id: "G", name: "Verte", pixels: "verts" },
    Y: { id: "Y", name: "Jaune", pixels: "jaunes" },
    P: { id: "P", name: "Violette", pixels: "violets" }
  };
  const COLOR_ORDER = ["R", "B", "G", "Y", "P"];
  // Mice enter from the four corners of the ring, one corner per burrow.
  const ENTRANCES = [
    { r: 0, c: 0 },
    { r: 0, c: BOARD_SIZE - 1 },
    { r: BOARD_SIZE - 1, c: 0 },
    { r: BOARD_SIZE - 1, c: BOARD_SIZE - 1 }
  ];
  const STEPS = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  // Square portraits made by tools/mosaic_portraits.py from the cutouts of atlas-metiers.
  const PORTRAITS = "src/minijeux/mosaique/images/";

  // blocks: [color, row, column, height, width] in mosaic coordinates (0-9), without overlap.
  // reserve: the mice of each color, as [a, b]: a mouse carries a × b croquettes and erases one pixel per croquette.
  // Each color has at least one exact combination, mostly with the table of the mosaic.
  // picture: the portrait hidden under the mosaic.
  const LEVELS = [
    { id: "coussin", name: "Le Coussin", icon: "🛋️", table: 2, afterQuest: "find-yarn",
      picture: { name: "Tavernier Moustache", src: PORTRAITS + "planche-04-haut-droite-tavernier.webp" },
      blocks: [["R", 1, 1, 2, 8], ["B", 3, 1, 4, 2], ["Y", 3, 3, 2, 4], ["Y", 5, 3, 2, 4], ["B", 3, 7, 4, 2], ["R", 7, 1, 2, 8]],
      reserve: { R: [[2, 8], [2, 8], [2, 6], [2, 10]], B: [[2, 8], [2, 5], [2, 3]], Y: [[2, 4], [2, 4], [2, 6], [2, 2]] } },
    { id: "pelote", name: "La Pelote de Milo", icon: "🧶", table: 3,
      picture: { name: "Milo le tricoteur", src: PORTRAITS + "planche-03-bas-gauche-barde.webp" },
      blocks: [["B", 0, 2, 3, 6], ["G", 3, 0, 3, 3], ["R", 3, 3, 3, 4], ["G", 3, 7, 3, 3], ["B", 6, 2, 3, 6]],
      reserve: { R: [[3, 4], [3, 3], [3, 1]], B: [[3, 6], [3, 6], [3, 5], [3, 7]], G: [[3, 6], [3, 4], [3, 2]] } },
    { id: "poisson", name: "Le Poisson de Mina", icon: "🐟", table: 4,
      picture: { name: "Mina la poissonnière", src: PORTRAITS + "planche-05-haut-droite-cuisinier.webp" },
      blocks: [["R", 1, 3, 2, 4], ["G", 3, 0, 4, 2], ["B", 3, 2, 4, 5], ["Y", 3, 7, 4, 2], ["R", 7, 3, 2, 4]],
      reserve: { R: [[4, 4], [4, 3], [4, 2], [4, 2]], B: [[4, 5], [4, 4], [4, 3], [4, 2]], G: [[4, 2], [4, 3]], Y: [[4, 3], [4, 2], [4, 1], [4, 1]] } },
    { id: "tasse", name: "La Tasse de lait", icon: "🥛", table: 5,
      picture: { name: "l'Apothicaire", src: PORTRAITS + "planche-04-haut-gauche-apothicaire.webp" },
      blocks: [["B", 1, 1, 2, 5], ["Y", 3, 1, 5, 6], ["R", 3, 7, 5, 2], ["G", 8, 0, 2, 5], ["G", 8, 5, 2, 5]],
      reserve: { R: [[5, 2], [5, 1], [5, 1]], B: [[5, 2], [5, 3]], G: [[5, 4], [5, 3], [5, 2], [5, 1]], Y: [[5, 6], [5, 5], [5, 4], [5, 2]] } },
    { id: "chapeau", name: "Le Chapeau perdu", icon: "🎩", table: 6,
      picture: { name: "Professeure Miaouline", src: PORTRAITS + "planche-01-haut-droite-mage.webp" },
      blocks: [["B", 0, 2, 6, 2], ["R", 0, 4, 6, 2], ["G", 0, 6, 6, 2], ["Y", 6, 2, 2, 6], ["G", 8, 2, 1, 6]],
      reserve: { R: [[6, 2], [6, 1], [6, 1]], B: [[6, 3], [6, 2], [6, 1]], G: [[6, 4], [6, 3], [6, 2], [6, 1]], Y: [[6, 2], [6, 3]] } },
    { id: "clochette", name: "La Clochette", icon: "🔔", table: 7,
      picture: { name: "le Barde", src: PORTRAITS + "planche-04-bas-gauche-barde.webp" },
      blocks: [["G", 0, 3, 1, 4], ["B", 1, 1, 7, 2], ["Y", 1, 3, 7, 4], ["B", 1, 7, 7, 2], ["R", 8, 1, 1, 7], ["G", 9, 4, 1, 2]],
      reserve: { R: [[7, 1], [7, 2]], B: [[7, 4], [7, 3], [7, 2], [7, 2]], G: [[2, 3], [3, 3]], Y: [[7, 5], [7, 4], [7, 3], [7, 1]] } },
    { id: "fromage", name: "Le Fromage", icon: "🧀", table: 8,
      picture: { name: "l'Explorateur", src: PORTRAITS + "planche-03-bas-droite-explorateur.webp" },
      blocks: [["G", 0, 1, 1, 8], ["R", 1, 0, 3, 1], ["Y", 1, 1, 3, 8], ["R", 1, 9, 3, 1], ["B", 4, 1, 1, 8],
        ["B", 6, 1, 1, 8], ["G", 7, 1, 2, 8], ["Y", 9, 1, 1, 8]],
      reserve: { R: [[2, 3], [3, 3]], B: [[8, 3], [8, 2], [8, 1], [8, 1]], G: [[8, 4], [8, 3], [8, 2], [8, 1]], Y: [[8, 5], [8, 4], [8, 2], [8, 2]] } },
    { id: "blason", name: "Le Blason du village", icon: "🛡️", table: 9,
      picture: { name: "Brindille la forgeronne", src: PORTRAITS + "planche-05-bas-gauche-forgeron.webp" },
      blocks: [["B", 0, 0, 9, 2], ["R", 0, 2, 3, 6], ["B", 0, 8, 9, 2], ["Y", 3, 2, 3, 3], ["G", 3, 5, 3, 3],
        ["R", 6, 2, 3, 6], ["G", 9, 0, 1, 9]],
      reserve: { R: [[9, 4], [9, 3], [9, 2], [9, 1]], B: [[9, 5], [9, 3], [9, 2], [9, 2]], G: [[9, 3], [9, 2], [9, 1], [9, 1]], Y: [[9, 2], [9, 1], [3, 3]] } },
    { id: "carte", name: "La Carte du Port", icon: "🗺️", table: 10,
      picture: { name: "Bernique la marchande", src: PORTRAITS + "planche-05-haut-gauche-cartographe.webp" },
      blocks: [["B", 0, 0, 2, 10], ["Y", 2, 0, 1, 10], ["G", 3, 0, 3, 4], ["P", 3, 4, 3, 2], ["G", 3, 6, 3, 4],
        ["R", 6, 0, 3, 10], ["B", 9, 0, 1, 10]],
      reserve: { R: [[10, 4], [10, 3], [10, 2], [10, 1]], B: [[10, 4], [10, 3], [10, 2], [10, 1]], G: [[4, 6], [3, 4], [3, 4], [2, 5]],
        Y: [[10, 2], [10, 1]], P: [[2, 3], [1, 6], [2, 4]] } },
    { id: "roi", name: "Le Portrait du Roi des Souris", icon: "👑", table: null,
      picture: { name: "Capitaine Barbe-Grise", src: PORTRAITS + "planche-03-haut-droite-pirate.webp" },
      blocks: [["Y", 0, 2, 1, 6], ["Y", 1, 2, 1, 2], ["P", 1, 4, 1, 2], ["Y", 1, 6, 1, 2], ["R", 2, 0, 3, 2], ["B", 2, 2, 3, 6],
        ["R", 2, 8, 3, 2], ["G", 5, 2, 2, 2], ["B", 5, 4, 2, 2], ["G", 5, 6, 2, 2], ["B", 7, 2, 2, 2], ["R", 7, 4, 2, 2],
        ["B", 7, 6, 2, 2], ["P", 9, 3, 1, 4]],
      reserve: { R: [[4, 4], [2, 6], [3, 5], [2, 2]], B: [[5, 6], [3, 10], [4, 5], [2, 5]], G: [[2, 4], [3, 3], [2, 2]],
        Y: [[2, 5], [3, 4], [2, 3]], P: [[2, 3], [3, 3]] } }
  ];

  // Mosaics of the other villages: an existing mosaic seen in a mirror, with its colors swapped
  // (red to blue, blue to green, green to yellow, yellow to red). Each color keeps its pixels and its mice,
  // so the exact combinations of the original stay valid. Names and portraits are provisional.
  const COLOR_SWAP = { R: "B", B: "G", G: "Y", Y: "R", P: "P" };
  function mirrorVariant(baseId, fields) {
    const base = LEVELS.find(function (level) { return level.id === baseId; });
    const reserve = {};
    Object.keys(base.reserve).forEach(function (color) {
      reserve[COLOR_SWAP[color]] = base.reserve[color].map(function (mouse) { return mouse.slice(); });
    });
    return Object.assign({
      table: base.table,
      blocks: base.blocks.map(function (block) { return [COLOR_SWAP[block[0]], block[1], MOSAIC_SIZE - block[2] - block[4], block[3], block[4]]; }),
      reserve: reserve
    }, fields);
  }

  LEVELS.push(
    // Épave du Grand Thon : Atelier des Hublots.
    mirrorVariant("chapeau", { id: "hublot", name: "Le Hublot du Grand Thon", icon: "🪟",
      picture: { name: "Père Hublot", src: PORTRAITS + "planche-03-bas-droite-explorateur.webp" } }),
    mirrorVariant("clochette", { id: "cale", name: "La Cale aux caisses", icon: "📦",
      picture: { name: "Coquillette la cuisinière", src: PORTRAITS + "planche-04-haut-droite-tavernier.webp" } }),
    // Grande Bibliothèque : Atelier des Vitraux, révision.
    mirrorVariant("blason", { id: "vitrail-batisseurs", name: "Le Vitrail des bâtisseurs", icon: "🏛️",
      picture: { name: "Maître Rocaille", src: PORTRAITS + "planche-05-bas-gauche-forgeron.webp" } }),
    mirrorVariant("roi", { id: "vitrail-ariane", name: "Le Vitrail d'Ariane", icon: "🌟", afterQuest: "bibliotheque-pages",
      picture: { name: "Dame Sépia", src: PORTRAITS + "planche-05-haut-gauche-cartographe.webp" } })
  );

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

  // Every mouse of the level starts in the reserve with a full load of croquettes, smallest load first.
  function createRun(level) {
    const mice = [];
    COLOR_ORDER.forEach(function (color) {
      (level.reserve[color] || []).slice().sort(function (x, y) { return x[0] * x[1] - y[0] * y[1]; }).forEach(function (factors) {
        mice.push({ id: mice.length, color: color, a: factors[0], b: factors[1], left: factors[0] * factors[1], place: "reserve", slot: null, r: null, c: null, status: "ready" });
      });
    });
    return { levelId: level.id, grid: createGrid(level), mice: mice, slots: Array(TEAM_SIZE).fill(null), waste: {}, turns: 0, lost: false };
  }

  function boardMice(run) {
    return run.slots.filter(function (id) { return id !== null; }).map(function (id) { return run.mice[id]; });
  }

  function colorLeft(run, color) {
    return run.grid.some(function (row) { return row.indexOf(color) !== -1; });
  }

  // A reserve mouse can go out while a burrow is free and its color still has pixels.
  function canSend(run, id) {
    const mouse = run.mice[id];
    return Boolean(mouse) && mouse.place === "reserve" && run.slots.indexOf(null) !== -1 && colorLeft(run, mouse.color);
  }

  function sendMouse(run, id) {
    if (!canSend(run, id)) return false;
    const mouse = run.mice[id];
    const slot = run.slots.indexOf(null);
    run.slots[slot] = id;
    Object.assign(mouse, { place: "board", slot: slot, r: ENTRANCES[slot].r, c: ENTRANCES[slot].c, status: "ready" });
    return true;
  }

  // A mouse goes home for good once it has eaten all its croquettes, or when its color is finished:
  // the croquettes it still carries are then wasted.
  function sendHome(run, mouse) {
    if (mouse.left > 0) run.waste[mouse.color] = (run.waste[mouse.color] || 0) + mouse.left;
    run.slots[mouse.slot] = null;
    Object.assign(mouse, { place: "home", slot: null, status: "home" });
  }

  // One synchronized turn: each mouse moves one cell or eats one croquette to remove one pixel of its color.
  // Rule A: after removing a pixel, the mouse stays where it is and looks for the next one.
  function stepRun(run) {
    let acted = false;
    const removed = [];
    const active = boardMice(run);
    active.forEach(function (mouse) {
      const move = nextMove(run.grid, mouse);
      mouse.status = move.action;
      if (move.action === "remove") {
        run.grid[move.r][move.c] = null;
        mouse.left -= 1;
        removed.push(mouse.color);
      }
      if (move.action === "move") {
        mouse.r = move.r;
        mouse.c = move.c;
      }
      if (move.action === "remove" || move.action === "move") acted = true;
    });
    let returned = 0;
    active.forEach(function (mouse) {
      if (mouse.left === 0 || !colorLeft(run, mouse.color)) {
        sendHome(run, mouse);
        returned += 1;
      }
    });
    run.turns += 1;
    const finished = pixelsLeft(run.grid) === 0;
    const full = run.slots.indexOf(null) === -1;
    // Nobody moved: with every burrow taken the mice are stuck for good. With a free burrow,
    // or once every mouse is home, the game waits for the child to send another mouse.
    const lost = !finished && !acted && full;
    const waiting = !finished && !full && (!acted || boardMice(run).length === 0);
    if (lost) run.lost = true;
    // Colors whose last pixel was removed during this turn.
    const cleared = COLOR_ORDER.filter(function (color) { return removed.indexOf(color) !== -1 && !colorLeft(run, color); });
    return { finished: finished, lost: lost, waiting: waiting, returned: returned, removed: removed.length, cleared: cleared };
  }

  // Croquettes of a color still out on the board.
  function croquettesOut(run, color) {
    return boardMice(run).reduce(function (sum, mouse) { return mouse.color === color ? sum + mouse.left : sum; }, 0);
  }

  function levelNumber(level) {
    return LEVELS.indexOf(level) + 1;
  }

  // A mosaic opens once its table is won, or once its afterQuest is claimed (the first one, so that
  // a new kitten can play before winning a table); the revision portrait opens after the ninth mosaic.
  function levelUnlocked(level, player) {
    if (level.afterQuest && (player.completedQuests || []).indexOf(level.afterQuest) !== -1) return true;
    if (level.table) return player.unlockedTables.indexOf(level.table) !== -1;
    const previous = LEVELS[LEVELS.indexOf(level) - 1];
    return ((player.completedMosaics || {})[previous.id] || 0) > 0;
  }

  // Gold: 10 + 2 per mosaic number, +3 per color cleared without wasting a croquette.
  // Halved, like dungeon gold, once the mosaic has been completed. A lost mosaic pays nothing.
  function mosaicReward(level, run, timesCompleted) {
    const base = 10 + 2 * levelNumber(level);
    const exactColors = levelColors(level).filter(function (color) { return !run.waste[color]; });
    const precision = 3 * exactColors.length;
    const total = base + precision;
    return {
      base: base, exactColors: exactColors, precision: precision,
      replay: timesCompleted > 0, gold: timesCompleted > 0 ? Math.ceil(total / 2) : total
    };
  }

  const api = {
    MOSAIC_SIZE: MOSAIC_SIZE,
    BOARD_SIZE: BOARD_SIZE,
    TEAM_SIZE: TEAM_SIZE,
    ENTRANCES: ENTRANCES,
    COLORS: COLORS,
    COLOR_ORDER: COLOR_ORDER,
    LEVELS: LEVELS,
    createGrid: createGrid,
    levelColors: levelColors,
    pixelCounts: pixelCounts,
    pixelsLeft: pixelsLeft,
    nextMove: nextMove,
    createRun: createRun,
    boardMice: boardMice,
    canSend: canSend,
    sendMouse: sendMouse,
    stepRun: stepRun,
    croquettesOut: croquettesOut,
    levelNumber: levelNumber,
    levelUnlocked: levelUnlocked,
    mosaicReward: mosaicReward
  };

  root.GameMosaic = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
