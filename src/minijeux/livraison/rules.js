// La Livraison de croquettes: in the Collines des Moulins, the kitten runs down a three-lane road.
// Each order is a multiplication; a row of three parcels comes down, one per lane, and only one carries
// the right result. Croquettes give a small bonus, mice and puddles cost time unless the turbo is on.
// Positions are fractions of the road: y = 0 at the top, 1 at the bottom. Pure rules, shared by the game and the tests.
(function (root) {
  "use strict";

  const LANES = 3;
  const PLAYER_Y = 0.78;
  // Half the height in which an object touches the kitten.
  const HIT_RANGE = 0.045;
  const SPAWN_Y = -0.06;
  const DESPAWN_Y = 1.08;
  // Lane change speed: share of the gap covered per second.
  const STEER_RATE = 13;
  const TIME_LIMIT = 60;
  // Seconds lost on a wrong parcel, a mouse or a puddle.
  const PENALTY = 3;
  const TURBO_TIME = 1.5;
  const TURBO_COOLDOWN = 6;
  const TURBO_SPEED = 1.25;

  // One round per table, 2 to 9, then the forest rounds (8 and 9); each opens with its table. orders: parcels to deliver.
  const LEVELS = [
    { id: "moulin", name: "La rue du Moulin", icon: "🌾", table: 2 },
    { id: "boulangerie", name: "La boulangerie", icon: "🥖", table: 3 },
    { id: "lavoir", name: "Le chemin du lavoir", icon: "🧺", table: 4 },
    { id: "verger", name: "Le verger", icon: "🍎", table: 5 },
    { id: "ferme", name: "La ferme des Collines", icon: "🐄", table: 6 },
    { id: "pont", name: "Le vieux pont", icon: "🌉", table: 7 },
    { id: "colline", name: "Le sommet de la colline", icon: "⛰️", table: 8 },
    { id: "grand-moulin", name: "Le Grand Moulin", icon: "🏰", table: 9 },
    // Forêt Interdite : le Relais des Sentiers (noms provisoires).
    { id: "sentier-fougeres", name: "Le sentier des fougères", icon: "🌿", table: 8 },
    { id: "pont-racines", name: "Le pont des racines", icon: "🌉", table: 9 }
  ].map(function (level, index) {
    const number = index + 1;
    return Object.assign(level, {
      orders: 5 + Math.floor(index / 2),
      speed: 0.28 + 0.015 * number,
      // Seconds between two objects on the road, before randomness.
      spawnGap: Math.max(0.7, 1.05 - 0.04 * number)
    });
  });

  function levelNumber(level) {
    return LEVELS.indexOf(level) + 1;
  }

  function levelUnlocked(level, player) {
    return player.unlockedTables.indexOf(level.table) !== -1;
  }

  function pick(list, random) {
    return list[Math.floor(random() * list.length)];
  }

  // factor × table, with a factor from 1 to 10 that differs from the previous order.
  function createOrder(level, random, previous) {
    let factor = 1 + Math.floor(random() * 10);
    if (previous && factor === previous.left) factor = factor % 10 + 1;
    return { left: factor, right: level.table, answer: factor * level.table };
  }

  // Two wrong results close to the right one: neighbours in the table first, then ±1.
  function wrongAnswers(order, random) {
    const near = [order.answer - order.right, order.answer + order.right, order.answer - 1, order.answer + 1];
    const candidates = near.filter(function (value, index) {
      return value > 0 && value !== order.answer && near.indexOf(value) === index;
    });
    const picked = [];
    while (picked.length < 2) {
      const value = pick(candidates, random);
      candidates.splice(candidates.indexOf(value), 1);
      picked.push(value);
    }
    return picked;
  }

  // random: injectable for the tests; the run is not saved, leaving the road drops it.
  function createRun(level, random) {
    const rng = random || Math.random;
    return {
      level: level, random: rng, order: createOrder(level, rng, null),
      lane: 1, x: 1, objects: [], spawnTimer: 0.6, elapsed: 0,
      // Road covered (in screen heights) and time played without the penalties: the picture follows them.
      distance: 0, distanceTime: 0,
      delivered: 0, mistakes: 0, bumps: 0, croquettes: 0, combo: 0,
      turbo: 0, turboCooldown: 0, finished: false, lost: false
    };
  }

  function timeLeft(run) {
    return Math.max(0, TIME_LIMIT - run.elapsed);
  }

  function moveRun(run, dx) {
    if (run.finished || run.lost) return false;
    const lane = Math.max(0, Math.min(LANES - 1, run.lane + dx));
    if (lane === run.lane) return false;
    run.lane = lane;
    return true;
  }

  // A short burst: faster, and mice and puddles no longer slow the kitten. Then it recharges.
  function turboRun(run) {
    if (run.finished || run.lost || run.turbo > 0 || run.turboCooldown > 0) return false;
    run.turbo = TURBO_TIME;
    run.turboCooldown = TURBO_TIME + TURBO_COOLDOWN;
    return true;
  }

  function hasParcels(run) {
    return run.objects.some(function (object) { return object.type === "parcel" && !object.taken; });
  }

  // A row of three parcels, the right result in a random lane.
  function spawnParcels(run) {
    const values = wrongAnswers(run.order, run.random);
    const rightLane = Math.floor(run.random() * LANES);
    values.splice(rightLane, 0, run.order.answer);
    values.forEach(function (value, lane) {
      run.objects.push({ type: "parcel", lane: lane, y: SPAWN_Y, value: value, right: value === run.order.answer });
    });
  }

  // Between rows of parcels: croquettes most of the time, sometimes a mouse or a puddle.
  function spawnSingle(run) {
    const roll = run.random();
    const type = roll < 0.6 ? "croquette" : roll < 0.8 ? "mouse" : "puddle";
    run.objects.push({ type: type, lane: Math.floor(run.random() * LANES), y: SPAWN_Y });
  }

  function spawnNext(run) {
    if (hasParcels(run)) spawnSingle(run);
    else spawnParcels(run);
    run.spawnTimer = run.level.spawnGap * (0.85 + run.random() * 0.35);
  }

  // Once one parcel of the row is taken, the other two leave with it.
  function removeParcels(run) {
    run.objects.forEach(function (object) { if (object.type === "parcel") object.taken = true; });
  }

  // What the kitten touches. Returns an event for the screen, or null.
  function collect(run, object) {
    object.taken = true;
    if (object.type === "parcel") {
      const order = run.order;
      removeParcels(run);
      if (!object.right) {
        run.mistakes += 1;
        run.combo = 0;
        run.elapsed += PENALTY;
        return { type: "wrong", value: object.value, order: order };
      }
      run.delivered += 1;
      run.combo += 1;
      if (run.delivered >= run.level.orders) run.finished = true;
      else run.order = createOrder(run.level, run.random, order);
      return { type: "delivered", order: order, combo: run.combo };
    }
    if (object.type === "croquette") {
      run.croquettes += 1;
      return { type: "croquette" };
    }
    if (run.turbo > 0) return { type: "dodge", obstacle: object.type };
    run.bumps += 1;
    run.combo = 0;
    run.elapsed += PENALTY;
    return { type: "bump", obstacle: object.type };
  }

  // Advances the road by dt seconds. Returns the events of this step, in order.
  function stepRun(run, dt) {
    const events = [];
    if (run.finished || run.lost) return events;
    run.elapsed += dt;
    run.distanceTime += dt;
    run.turbo = Math.max(0, run.turbo - dt);
    run.turboCooldown = Math.max(0, run.turboCooldown - dt);
    run.x += (run.lane - run.x) * Math.min(1, dt * STEER_RATE);
    run.spawnTimer -= dt;
    if (run.spawnTimer <= 0) spawnNext(run);
    const distance = run.level.speed * (run.turbo > 0 ? TURBO_SPEED : 1) * dt;
    run.distance += distance;
    run.objects.forEach(function (object) { object.y += distance; });
    for (const object of run.objects) {
      if (object.taken || Math.abs(object.y - PLAYER_Y) > HIT_RANGE || Math.abs(object.lane - run.x) >= 0.48) continue;
      const event = collect(run, object);
      if (event) events.push(event);
      if (run.finished) return events;
    }
    // A row of parcels that went by unopened comes back later with the same order.
    run.objects = run.objects.filter(function (object) { return !object.taken && object.y < DESPAWN_Y; });
    if (timeLeft(run) <= 0) run.lost = true;
    return events;
  }

  // Gold: 10 + 3 per round number, +5 without a wrong parcel, +1 per 5 croquettes. Halved once the round is done.
  function deliveryReward(level, run, timesCompleted) {
    const base = 10 + 3 * levelNumber(level);
    const bonus = run.mistakes === 0 ? 5 : 0;
    const croquettes = Math.floor(run.croquettes / 5);
    const total = base + bonus + croquettes;
    return { base: base, bonus: bonus, croquettes: croquettes, replay: timesCompleted > 0, gold: timesCompleted > 0 ? Math.ceil(total / 2) : total };
  }

  const api = {
    LANES: LANES,
    PLAYER_Y: PLAYER_Y,
    TIME_LIMIT: TIME_LIMIT,
    PENALTY: PENALTY,
    TURBO_TIME: TURBO_TIME,
    TURBO_COOLDOWN: TURBO_COOLDOWN,
    LEVELS: LEVELS,
    levelNumber: levelNumber,
    levelUnlocked: levelUnlocked,
    createOrder: createOrder,
    wrongAnswers: wrongAnswers,
    createRun: createRun,
    timeLeft: timeLeft,
    moveRun: moveRun,
    turboRun: turboRun,
    stepRun: stepRun,
    deliveryReward: deliveryReward
  };

  root.GameDelivery = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
