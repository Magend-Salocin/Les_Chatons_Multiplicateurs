"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const patrol = require("../src/minijeux/patrouille/rules.js");
const miniGames = require("../src/minijeux/launcher.js");
const saveFile = require("../src/save-file.js");
const rules = require("../src/game.js");
const data = require("../src/data.js");

const SECONDS = 1 / 30;

function seeded(seed) {
  let value = seed;
  return function () {
    value = (value * 1664525 + 1013904223) >>> 0;
    return value / 4294967296;
  };
}

function gear(level) {
  return { lance: level, casque: level, bouclier: level, bottes: level };
}

// Robot : il charge parfois à l'approche d'un chapardeur, boit quand sa vie est basse et répond juste 4 fois sur 5.
function play(routeId, difficulty, level, seed) {
  const random = seeded(seed);
  const run = patrol.createRun(routeId, difficulty, gear(level), random);
  while (run.status === "run" && run.time < 300) {
    if (run.question) {
      patrol.answer(run, random() < 0.8 ? run.question.answer : -1);
      continue;
    }
    if (patrol.nextFoe(run).x - run.hero.x < 180 && random() < 0.1) patrol.charge(run);
    if (run.hero.hp < run.hero.maxHp * 0.4) patrol.drink(run);
    patrol.step(run, SECONDS);
  }
  return run;
}

function winRate(routeId, difficulty, level) {
  let won = 0;
  for (let seed = 1; seed <= 40; seed += 1) won += play(routeId, difficulty, level, seed * 77).status === "won" ? 1 : 0;
  return won / 40;
}

// Avance jusqu'au premier événement de ce type.
function runUntil(run, type) {
  for (let i = 0; i < 3000; i += 1) {
    const event = patrol.step(run, SECONDS).find(function (entry) { return entry.type === type; });
    if (event) return event;
  }
  throw new Error(type + " never happened");
}

test("the first patrol can be won without equipment, the last one asks for a good one", function () {
  assert.ok(winRate("chatons", 0, 0) >= 0.95);
  assert.ok(winRate("epave", 0, 0) >= 0.8);
  assert.ok(winRate("montagnes", 2, 2) <= 0.1);
  assert.ok(winRate("montagnes", 2, 5) >= 0.9);
});

test("a patrol lasts about a minute and always ends", function () {
  patrol.ROUTES.forEach(function (route) {
    for (let level = 0; level <= 5; level += 1) {
      const run = play(route.id, 0, level, 5);
      assert.notEqual(run.status, "run");
      assert.ok(run.time < 90, route.id + " " + level);
    }
  });
});

test("the kitten and the enemy hurt each other, and a charge hits harder", function () {
  const steady = function () { return 0.5; };
  const run = patrol.createRun("epave", 0, gear(0), steady);
  const hit = runUntil(run, "hit");
  assert.equal(hit.damage, 8);
  assert.ok(run.hero.hp < run.hero.maxHp);
  const charged = patrol.createRun("epave", 0, gear(0), steady);
  while (charged.foes[0].x - charged.hero.x > 150) patrol.step(charged, SECONDS);
  assert.equal(patrol.charge(charged), true);
  assert.equal(patrol.charge(charged), false, "the charge needs a rest");
  assert.equal(runUntil(charged, "hit").damage, 16);
  assert.ok(charged.hero.hp > run.hero.hp);
});

test("the kitten runs back out of reach, turns round to charge and stops at the start of the road", function () {
  const run = patrol.createRun("epave", 0, gear(0), seeded(2));
  runUntil(run, "hurt");
  const life = run.hero.hp;
  assert.equal(patrol.turn(run, -1), true);
  assert.equal(patrol.turn(run, -1), false, "already running that way");
  const from = run.hero.x;
  const hurtFoe = run.foes[0].hp;
  for (let i = 0; i < 25; i += 1) patrol.step(run, SECONDS);
  assert.ok(run.hero.x < from);
  assert.ok(run.foes[0].hp > hurtFoe, "the enemy gets its breath back");
  assert.equal(run.hero.hp, life, "nobody can hit a kitten running away");
  assert.equal(patrol.charge(run), true);
  assert.equal(run.hero.way, 1);
  assert.equal(runUntil(run, "hit").charged, true);
  patrol.turn(run, -1);
  for (let i = 0; i < 600 && run.hero.way === -1; i += 1) {
    patrol.step(run, SECONDS);
    assert.ok(run.hero.x >= 0);
  }
  assert.equal(run.hero.way, 1, "back at the start, the kitten faces the road again");
});

// Robot qui recule dès que sa charge n'est pas prête.
function playRunningAway(routeId, difficulty, level, seed) {
  const random = seeded(seed);
  const run = patrol.createRun(routeId, difficulty, gear(level), random);
  while (run.status === "run" && run.time < 200) {
    if (run.question) patrol.answer(run, run.question.answer);
    const gap = patrol.nextFoe(run).x - run.hero.x;
    if (patrol.canCharge(run)) {
      if (gap < 170) patrol.charge(run);
      else patrol.turn(run, 1);
    } else if (run.hero.charge <= 0 && gap < 230) patrol.turn(run, -1);
    patrol.step(run, SECONDS);
  }
  return run.status;
}

test("running away all the time does not replace the equipment", function () {
  for (let seed = 1; seed <= 10; seed += 1) {
    assert.notEqual(playRunningAway("epave", 2, 0, seed * 77), "won");
    assert.notEqual(playRunningAway("montagnes", 2, 1, seed * 77), "won");
  }
});

test("beaten enemies give croquettes and levels", function () {
  const run = patrol.createRun("epave", 0, gear(3), seeded(3));
  runUntil(run, "beaten");
  assert.equal(run.croquettes, 2);
  const before = run.hero.atk;
  assert.equal(runUntil(run, "level").level, 2);
  assert.ok(run.hero.atk > before);
});

test("milk stops the road for a multiplication; a wrong answer still helps", function () {
  const run = patrol.createRun("foret", 0, gear(0), seeded(9));
  assert.equal(patrol.drink(run), false, "no milk with a full life");
  run.hero.hp = 10;
  assert.equal(patrol.drink(run), true);
  assert.deepEqual(patrol.step(run, SECONDS), [], "the road waits for the answer");
  const wrong = patrol.answer(run, -1);
  assert.ok(!wrong.right && wrong.healed > 0);
  run.hero.hp = 10;
  patrol.drink(run);
  const right = patrol.answer(run, run.question.answer);
  assert.ok(right.right && right.healed > wrong.healed);
  assert.equal(patrol.drink(run), false, "two bottles only");
});

test("every question has three different answers from a table of the route", function () {
  patrol.ROUTES.forEach(function (route, index) {
    const random = seeded(index + 1);
    for (let i = 0; i < 200; i += 1) {
      const run = patrol.createRun(route.id, 0, gear(0), random);
      run.hero.hp = 1;
      patrol.drink(run);
      assert.ok(route.tables.includes(run.question.left));
      assert.equal(new Set(run.question.choices).size, 3);
      assert.ok(run.question.choices.includes(run.question.left * run.question.right));
      assert.ok(run.question.choices.every(function (value) { return value > 0; }));
    }
  });
});

test("equipment is paid in croquettes and wins open the next difficulty", function () {
  const save = patrol.newSave();
  assert.equal(patrol.buy(save, "lance"), false);
  const run = play("epave", 0, 5, 1);
  assert.equal(run.status, "won");
  assert.equal(patrol.isOpen(save, "epave", 1), false);
  assert.equal(patrol.finish(save, run).opened, "Aventure");
  assert.equal(patrol.isOpen(save, "epave", 1), true);
  assert.equal(patrol.finish(save, run).opened, "", "the same win opens nothing twice");
  const before = save.croquettes;
  assert.equal(patrol.buy(save, "lance"), true);
  assert.equal(save.croquettes, before - patrol.PRICES[0]);
  assert.ok(patrol.heroStats(save.gear).atk > patrol.heroStats(gear(0)).atk);
  save.gear.lance = patrol.PRICES.length;
  save.croquettes = 9999;
  assert.equal(patrol.buy(save, "lance"), false, "nothing after the last level");
});

test("a lost patrol keeps its croquettes", function () {
  const save = patrol.newSave();
  const run = play("montagnes", 2, 1, 4);
  assert.equal(run.status, "lost");
  assert.ok(run.croquettes > 0);
  patrol.finish(save, run);
  assert.equal(save.croquettes, run.croquettes);
  assert.deepEqual(save.wins, {});
});

test("a save survives a round trip, a damaged one starts again", function () {
  const save = patrol.newSave();
  save.croquettes = 42;
  save.gear.casque = 2;
  save.wins.foret = 1;
  assert.deepEqual(patrol.readSave(JSON.stringify(save)), save);
  ["", "null", "pas du json", "[]"].forEach(function (text) { assert.deepEqual(patrol.readSave(text), patrol.newSave()); });
  assert.deepEqual(patrol.readSave('{"version":1,"croquettes":-5,"gear":{"lance":99,"casque":"<b>"},"wins":{"epave":"x"}}').gear, { lance: 5, casque: 0, bouclier: 0, bottes: 0 });
});

test("the patrol opens in four villages, each with its own road and host", function () {
  const game = miniGames.GAMES.find(function (entry) { return entry.id === "patrouille"; });
  const villageIds = Object.keys(game.villages);
  assert.equal(villageIds.length, patrol.ROUTES.length);
  villageIds.forEach(function (id, index) {
    const village = data.villages.find(function (entry) { return entry.id === id; });
    const player = rules.createPlayer(data.characters[0]);
    assert.deepEqual(miniGames.gamesForVillage(village, player), [game], id + " offers it on arrival");
    const route = patrol.routeForHost(miniGames.villagePlace(game, village).merchant);
    assert.equal(route, patrol.ROUTES[index], village.tavern.keeper);
    assert.equal("assets/visuel/game/pnj/" + route.portrait, village.tavern.portrait);
  });
});

test("the patrol follows the kitten in an exported save", function () {
  const profile = rules.createProfile("profile-abc", data.characters[0]);
  const text = JSON.stringify(patrol.newSave());
  const imported = saveFile.readSaveFile(saveFile.buildSaveFile(profile, null, text), rules, data);
  assert.equal(imported.patrolSave, text);
  assert.equal(imported.tavernSave, null);
  assert.equal(saveFile.patrolKey("profile-abc"), patrol.saveKey("profile-abc"));
});

test("every sound of the patrol is loaded by its page", function () {
  const read = function (file) { return fs.readFileSync(path.join(__dirname, "..", file), "utf8"); };
  const effects = read("src/sound/effects/combat.js") + read("src/sound/effects/minijeux.js");
  const names = Array.from(read("src/minijeux/patrouille/game.js").matchAll(/sound\(([^;]+)\);/g)).flatMap(function (match) { return match[1].match(/"[a-z-]+"/g) || []; });
  assert.ok(names.length > 8);
  names.forEach(function (name) { assert.ok(effects.includes("effects[" + name + "]") || effects.includes("effects." + name.slice(1, -1) + " ="), name); });
});
