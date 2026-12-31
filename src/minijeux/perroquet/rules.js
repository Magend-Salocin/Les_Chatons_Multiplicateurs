// Le Perroquet messager: ropes are stretched between pegs, then Papaye drops from the perch and bounces on them to the recipient.
// A flight is computed at once from the ropes: the same ropes always give the same flight. Pure rules, shared by the game and the tests.
(function (root) {
  "use strict";

  // The sky is 100 wide and 120 high, y goes down. Speeds are per second.
  const WIDTH = 100;
  const HEIGHT = 120;
  const PARROT_RADIUS = 4;
  const GOAL_RADIUS = 7;
  const THING_RADIUS = 5;
  const GRAVITY = 90;
  // Every rope sends the parrot back with the same strength, whatever the height of the fall.
  const BOUNCE_SPEED = 80;
  const MAX_ROPE = 45;
  const STEP = 1 / 120;
  const MAX_TIME = 9;
  // The path keeps one point out of this many steps: 60 points per second.
  const PATH_EVERY = 2;
  const TRIES_BEFORE_HELP = 3;

  // price: golden yarn balls to buy the ropes of the route, once. ropes: how many can be stretched at the same time; the level needs them all.
  // start and speed: where the parrot leaves the perch, and how fast it goes sideways. storms: to avoid. things: the parcel to pick up on the way.
  // When there is no thing, the parrot carries the parcel from the start. solution: ropes that work, used by the help and by the tests.
  const LEVELS = [
    {
      id: "mitaine", name: "Le fil de Mamie Mitaine", recipient: "Mamie Mitaine", portrait: "pnj-mamie-mitaine.webp", parcel: "🧶", price: 0, ropes: 1,
      start: [88, 10], speed: -10, goal: [16, 71], storms: [], things: [],
      pegs: [[90, 70], [51, 84], [40, 67], [76, 79], [64, 99]],
      solution: [[0, 3]], thanks: "Mon fil doré ! Merci, petit messager."
    },
    {
      id: "biscotte", name: "La levure de Biscotte", recipient: "Biscotte la boulangère", portrait: "pnj-biscotte.webp", parcel: "🥐", price: 0, ropes: 1,
      start: [69, 10], speed: -13, goal: [28, 54], storms: [[32, 81]], things: [],
      pegs: [[87, 99], [44, 64], [61, 64], [62, 42], [21, 93], [78, 37]],
      solution: [[1, 2]], thanks: "Juste à temps pour la fournée !"
    },
    {
      id: "gustave", name: "Le chapeau de Gustave", recipient: "Gustave le meunier", portrait: "pnj-gustave.webp", parcel: "🎩", price: 10, ropes: 2,
      start: [71, 10], speed: -16, goal: [27, 51], storms: [], things: [],
      pegs: [[36, 72], [76, 77], [44, 102], [22, 91], [65, 94], [53, 68]],
      solution: [[3, 4], [4, 5]], thanks: "Le vent me l'avait encore volé."
    },
    {
      id: "rocaille", name: "La clé de Maître Rocaille", recipient: "Maître Rocaille", portrait: "pnj-maitre-rocaille.webp", parcel: "🔑", price: 10, ropes: 2,
      start: [24, 10], speed: 14, goal: [29, 70], storms: [], things: [[32, 46]],
      pegs: [[43, 93], [91, 71], [55, 79], [47, 58], [73, 59], [67, 96], [14, 78]],
      solution: [[0, 6], [4, 5]], thanks: "Ma clé ! Le chantier peut rouvrir."
    },
    {
      id: "ronron", name: "Le sirop du Docteur Ronron", recipient: "Docteur Ronron", portrait: "pnj-docteur-ronron.webp", parcel: "🧴", price: 15, ropes: 2,
      start: [72, 10], speed: -18, goal: [81, 78], storms: [[33, 26]], things: [],
      pegs: [[63, 99], [35, 106], [18, 99], [34, 61], [69, 50], [15, 73], [54, 72]],
      solution: [[1, 5], [2, 6]], thanks: "Pas une goutte renversée, bravo."
    },
    {
      id: "sureau", name: "Les graines du Père Sureau", recipient: "Père Sureau le jardinier", portrait: "pnj-pere-sureau.webp", parcel: "🌻", price: 15, ropes: 2,
      start: [76, 10], speed: -12, goal: [82, 81], storms: [[22, 56]], things: [[63, 71]],
      pegs: [[64, 94], [14, 91], [49, 41], [80, 53], [45, 95], [51, 111], [32, 82]],
      solution: [[0, 5], [5, 6]], thanks: "De beaux tournesols en perspective !"
    },
    {
      id: "mecano", name: "Le boulon de Mécano Miaou", recipient: "Mécano Miaou", portrait: "pnj-mecano-miaou.webp", parcel: "🔩", price: 20, ropes: 3,
      start: [81, 10], speed: -18, goal: [38, 46], storms: [], things: [[74, 37]],
      pegs: [[57, 96], [69, 77], [20, 62], [83, 61], [33, 96], [59, 46], [90, 40]],
      solution: [[1, 4], [1, 6], [2, 4]], thanks: "Le boulon qui manquait à ma machine !"
    },
    {
      id: "sylve", name: "La lettre de Sylve", recipient: "Sylve la gardienne", portrait: "pnj-sylve.webp", parcel: "💌", price: 20, ropes: 3,
      start: [74, 10], speed: -16, goal: [46, 51], storms: [[74, 30]], things: [[62, 81]],
      pegs: [[77, 62], [15, 65], [54, 104], [82, 111], [32, 96], [17, 82], [28, 43], [91, 74]],
      solution: [[2, 4], [3, 7], [4, 5]], thanks: "Des nouvelles de la forêt, enfin."
    },
    {
      id: "capitaine", name: "La boussole du Capitaine", recipient: "Capitaine Barbe-Grise", portrait: "pnj-capitaine.webp", parcel: "🧭", price: 20, ropes: 3,
      start: [90, 10], speed: -20, goal: [16, 106], storms: [[87, 101], [86, 46]], things: [[53, 48]],
      pegs: [[52, 106], [76, 89], [66, 65], [89, 66], [42, 86], [18, 41], [28, 76], [10, 78]],
      solution: [[0, 1], [0, 4], [1, 3]], thanks: "Cap sur l'aventure, moussaillon !"
    },
    {
      id: "page", name: "Le marque-page de Madame Page", recipient: "Madame Page", portrait: "pnj-madame-page.webp", parcel: "🔖", price: 20, ropes: 4,
      start: [31, 10], speed: 11, goal: [78, 44], storms: [[63, 69]], things: [[14, 58]],
      pegs: [[71, 93], [27, 92], [23, 38], [55, 84], [10, 74], [90, 64], [49, 50], [38, 70]],
      solution: [[0, 1], [0, 5], [1, 3], [2, 4]], thanks: "Je retrouve ma page. Quel vol magnifique !"
    }
  ];

  function levelById(id) {
    return LEVELS.find(function (level) { return level.id === id; });
  }

  // --- Ropes: a rope is [first peg, second peg], smallest number first ---

  function sameRope(first, second) {
    return first[0] === second[0] && first[1] === second[1];
  }

  function ropeBetween(first, second) {
    return first < second ? [first, second] : [second, first];
  }

  function ropeFits(level, rope) {
    const from = level.pegs[rope[0]];
    const to = level.pegs[rope[1]];
    return rope[0] !== rope[1] && Boolean(from) && Boolean(to) && Math.hypot(to[0] - from[0], to[1] - from[1]) <= MAX_ROPE;
  }

  // --- Flight ---

  function touches(parrot, point, radius) {
    return Math.hypot(parrot.x - point[0], parrot.y - point[1]) < PARROT_RADIUS + radius;
  }

  // Sends the parrot back when it reaches the rope from either side.
  function bounce(parrot, from, to) {
    const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
    const alongX = (to[0] - from[0]) / length;
    const alongY = (to[1] - from[1]) / length;
    const along = (parrot.x - from[0]) * alongX + (parrot.y - from[1]) * alongY;
    const side = (parrot.y - from[1]) * alongX - (parrot.x - from[0]) * alongY;
    const speed = parrot.vy * alongX - parrot.vx * alongY;
    if (along < 0 || along > length || Math.abs(side) >= PARROT_RADIUS || side * speed >= 0) return false;
    const vx = parrot.vx + 2 * speed * alongY;
    const vy = parrot.vy - 2 * speed * alongX;
    const scale = BOUNCE_SPEED / Math.hypot(vx, vy);
    parrot.vx = vx * scale;
    parrot.vy = vy * scale;
    return true;
  }

  // { end, path, bounces, picked }. end: "delivered", "missing" (recipient reached without every parcel), "storm", "lost" (out of the sky)
  // or "tired" (too long). path: [x, y] 60 times per second. bounces and picked: { at: index in the path }, plus the index of the thing.
  function fly(level, ropes) {
    const parrot = { x: level.start[0], y: level.start[1], vx: level.speed, vy: 0 };
    const segments = ropes.map(function (rope) { return [level.pegs[rope[0]], level.pegs[rope[1]]]; });
    const things = level.things;
    const storms = level.storms;
    const flight = { end: "tired", path: [level.start.slice()], bounces: [], picked: [] };
    const steps = Math.round(MAX_TIME / STEP);
    for (let step = 1; step <= steps; step += 1) {
      parrot.vy += GRAVITY * STEP;
      parrot.x += parrot.vx * STEP;
      parrot.y += parrot.vy * STEP;
      if (step % PATH_EVERY === 0) flight.path.push([parrot.x, parrot.y]);
      const at = flight.path.length - 1;
      segments.forEach(function (segment) {
        if (bounce(parrot, segment[0], segment[1])) flight.bounces.push({ at: at });
      });
      things.forEach(function (thing, index) {
        const known = flight.picked.some(function (entry) { return entry.thing === index; });
        if (!known && touches(parrot, thing, THING_RADIUS)) flight.picked.push({ at: at, thing: index });
      });
      if (storms.some(function (storm) { return touches(parrot, storm, THING_RADIUS); })) flight.end = "storm";
      else if (touches(parrot, level.goal, GOAL_RADIUS)) flight.end = flight.picked.length === things.length ? "delivered" : "missing";
      else if (parrot.x < -PARROT_RADIUS || parrot.x > WIDTH + PARROT_RADIUS || parrot.y > HEIGHT + PARROT_RADIUS) flight.end = "lost";
      if (flight.end !== "tired") break;
    }
    return flight;
  }

  // --- Routes: the yarn left by the house buys them, the first ones are free ---

  function routeOpen(player, level) {
    return level.price === 0 || (player.parrotRoutes || []).indexOf(level.id) !== -1;
  }

  function delivered(player, level) {
    return (player.parrotDone || []).indexOf(level.id) !== -1;
  }

  // houseYarn: yarn left once the furniture is paid.
  function yarnLeft(player, houseYarn) {
    return Math.max(0, houseYarn - LEVELS.reduce(function (sum, level) { return sum + (routeOpen(player, level) ? level.price : 0); }, 0));
  }

  function canOpenRoute(player, level, houseYarn) {
    return !routeOpen(player, level) && yarnLeft(player, houseYarn) >= level.price;
  }

  function openRoute(player, level, houseYarn) {
    if (!canOpenRoute(player, level, houseYarn)) return false;
    player.parrotRoutes.push(level.id);
    return true;
  }

  // --- Preparing a flight ---

  // peg: peg already touched, waiting for the second one. flight: last flight, whose path stays drawn.
  function createRun() {
    return { ropes: [], peg: null, tries: 0, helped: 0, flight: null };
  }

  // Touches a peg. Returns what happened: "picked", "dropped" (same peg again), "tied", "cut" (the rope was already there),
  // "far" (rope too long) or "full" (no rope left).
  function touchPeg(level, run, peg) {
    if (!level.pegs[peg]) return null;
    if (run.peg === null) {
      run.peg = peg;
      return "picked";
    }
    const first = run.peg;
    run.peg = null;
    if (first === peg) return "dropped";
    const rope = ropeBetween(first, peg);
    if (cutRope(run, rope)) return "cut";
    if (!ropeFits(level, rope)) return "far";
    if (run.ropes.length >= level.ropes) return "full";
    run.ropes.push(rope);
    return "tied";
  }

  function cutRope(run, rope) {
    const index = run.ropes.findIndex(function (entry) { return sameRope(entry, rope); });
    if (index === -1) return false;
    run.ropes.splice(index, 1);
    return true;
  }

  function launch(level, run) {
    run.peg = null;
    run.flight = fly(level, run.ropes);
    run.tries += 1;
    return run.flight;
  }

  function canHelp(level, run) {
    return run.tries >= TRIES_BEFORE_HELP && run.helped < level.ropes;
  }

  // Stretches one more rope of the solution and removes the others.
  function help(level, run) {
    if (!canHelp(level, run)) return false;
    run.helped += 1;
    run.peg = null;
    run.ropes = level.solution.slice(0, run.helped).map(function (rope) { return rope.slice(); });
    return true;
  }

  const api = {
    WIDTH: WIDTH, HEIGHT: HEIGHT, MAX_ROPE: MAX_ROPE, PATH_RATE: 1 / (STEP * PATH_EVERY), LEVELS: LEVELS, levelById: levelById, ropeFits: ropeFits, fly: fly,
    routeOpen: routeOpen, delivered: delivered, yarnLeft: yarnLeft, canOpenRoute: canOpenRoute, openRoute: openRoute,
    createRun: createRun, touchPeg: touchPeg, cutRope: cutRope, launch: launch, canHelp: canHelp, help: help
  };
  root.GameParrot = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
