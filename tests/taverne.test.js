"use strict";

// Règles et service de La Taverne des Moustaches (src/minijeux/taverne).
const test = require("node:test");
const assert = require("node:assert/strict");
const data = require("../src/minijeux/taverne/data.js");
const rules = require("../src/minijeux/taverne/rules.js");
const { createService } = require("../src/minijeux/taverne/service.js");

// Générateur pseudo-aléatoire reproductible.
function seeded(seed) {
  let value = seed;
  return function () {
    value = (value * 16807) % 2147483647;
    return (value - 1) / 2147483646;
  };
}

// Joue une journée comme un joueur attentif : commandes, cuisson, service et calculs justes.
function playDay(state, seed) {
  const service = createService(state, { random: seeded(seed) });
  for (let step = 0; step < 20000 && !service.finished; step++) {
    service.tables.forEach(function (table, index) {
      if (table.status === "dirty") service.cleanTable(index);
      const customer = table.customer;
      if (!customer) return;
      if (customer.phase === "ordering") service.takeOrder(index);
      if (customer.phase === "waiting") {
        const order = customer.order;
        if ((service.counter[order.recipeId] || 0) >= order.quantity) {
          service.selected = order.recipeId;
          service.serve(index);
        } else {
          service.cook(order.recipeId);
        }
      }
    });
    if (service.mouse) service.chaseMouse();
    if (service.pendingCalculation) service.answerCalculation(service.pendingCalculation.answer);
    service.tick(0.1);
  }
  assert.ok(service.finished, "the day should end");
  return service;
}

test("each recipe keeps its number of ingredients, split into known families", function () {
  const totals = { soupe: 1, croquettes: 2, poisson: 2, gateau: 3, the: 1, tarte: 2, brochettes: 3, ragout: 4, veloute: 2, pudding: 3 };
  data.RECIPES.forEach(function (recipe) {
    Object.keys(recipe.ingredients).forEach(function (id) { assert.ok(rules.INGREDIENT_IDS.indexOf(id) !== -1, recipe.id + " uses " + id); });
    assert.equal(rules.recipeIngredientCount(recipe), totals[recipe.id], recipe.id);
  });
});

test("cooking needs every ingredient of the recipe, and says which one is missing", function () {
  const state = rules.newGame();
  state.ingredients = rules.stockOf({ poisson: 1, farine: 0 });
  const service = createService(state, { random: seeded(4) });
  const result = service.cook("croquettes");
  assert.equal(result.ok, false);
  assert.match(result.message, /🌾 Farine/);
  assert.equal(service.ingredients.poisson, 1, "nothing is taken when cooking fails");
  service.ingredients.farine = 1;
  assert.equal(service.cook("croquettes").ok, true);
  assert.deepEqual(service.ingredients, { poisson: 0, farine: 0, legumes: 0, lait: 0 });
  assert.equal(state.ingredients.poisson, 1, "the day works on a copy");
});

test("the pantry fills what is missing for the day in one purchase", function () {
  const state = rules.newGame();
  state.coins = 500;
  state.ingredients = rules.stockOf({});
  const missing = rules.missingIngredients(state);
  const price = rules.fillPrice(state);
  assert.ok(price > 0);
  assert.equal(price, Math.round(rules.stockTotal(missing) * data.INGREDIENT_UNIT_PRICE));
  assert.equal(rules.buyMissing(state).ok, true);
  assert.equal(state.coins, 500 - price);
  assert.deepEqual(rules.missingIngredients(state), { poisson: 0, farine: 0, legumes: 0, lait: 0 });
  assert.equal(rules.fillPrice(state), 0);
  assert.equal(rules.buyMissing(state).ok, false);
  const poor = rules.newGame();
  poor.coins = 1;
  poor.ingredients = rules.stockOf({});
  assert.equal(rules.buyMissing(poor).ok, false);
  assert.equal(poor.coins, 1);
});

test("a mouse left alone steals one ingredient of a family in stock", function () {
  const state = rules.newGame();
  state.ingredients = rules.stockOf({ lait: 3 });
  const service = createService(state, { random: seeded(9) });
  service.queue = 0;
  service.tables.forEach(function (table) { table.status = "occupied"; table.customer = { phase: "eating", timer: 999 }; });
  for (let step = 0; step < 1000 && service.mouseThefts === 0; step++) service.tick(0.1);
  assert.equal(service.mouseThefts, 1);
  assert.deepEqual(service.ingredients, { poisson: 0, farine: 0, legumes: 0, lait: 2 });
});

test("every reference points to existing data", function () {
  const recipeIds = data.RECIPES.map(function (recipe) { return recipe.id; });
  data.CUSTOMERS.concat([data.ROYAL_CUSTOMER]).forEach(function (customer) {
    customer.likes.forEach(function (id) { assert.ok(recipeIds.indexOf(id) !== -1, customer.id + " likes " + id); });
    ["order", "happy", "angry"].forEach(function (kind) { assert.ok(customer.lines[kind].length, customer.id + " " + kind); });
  });
  data.EVENTS.forEach(function (event) {
    (event.focus || []).concat(event.goal.recipes || [], event.reward.recipe ? [event.reward.recipe] : []).forEach(function (id) {
      assert.ok(recipeIds.indexOf(id) !== -1, event.id + " uses " + id);
    });
  });
  const state = rules.newGame();
  data.OBJECTIVES.forEach(function (objective) {
    assert.equal(typeof rules.objectiveValue(state, objective.stat), "number", objective.id);
  });
});

test("a new game starts with the four starter recipes and a menu that fits the first level", function () {
  const state = rules.newGame();
  assert.deepEqual(state.unlockedRecipes, ["soupe", "croquettes", "poisson", "gateau"]);
  assert.ok(state.menu.length <= rules.tavernLevel(state).menuSlots);
  assert.equal(rules.toggleMenu(state, "gateau").ok, false, "the menu is full");
  assert.equal(rules.toggleMenu(state, "soupe").ok, true);
  assert.equal(rules.toggleMenu(state, "gateau").ok, true);
});

test("management actions spend coins and refuse what the player cannot afford", function () {
  const state = rules.newGame();
  assert.equal(rules.buyIngredients(state, "lait", "petit").ok, true);
  assert.equal(state.ingredients.lait, 6);
  assert.equal(state.coins, 31);
  assert.equal(state.ingredientSpendToday, 9);
  assert.equal(rules.hire(state, "minette").ok, false);
  state.coins = 40;
  assert.equal(rules.hire(state, "minette").ok, true);
  assert.equal(state.coins, 0);
  assert.equal(rules.hire(state, "felix").ok, false);
  assert.equal(rules.upgradeTavern(state).ok, false);
  assert.equal(rules.unlockRecipe(state, "veloute").ok, false, "event recipes cannot be bought");
});

test("staff and equipment change the service numbers", function () {
  const state = rules.newGame();
  const soup = rules.prepSeconds(state, "soupe");
  state.staff.minette = { level: 3, xp: 0 };
  state.equipment.push("marmite", "fourneau");
  assert.ok(Math.abs(rules.prepSeconds(state, "soupe") - soup * 0.35) < 1e-9);
  assert.equal(rules.burnerCount(state), 2);
  state.staff.gaston = { level: 2, xp: 0 };
  assert.equal(rules.packPrice(state, data.INGREDIENT_PACKS[0]), 7);
  assert.equal(rules.dailyWages(state), Math.round(5 * data.WAGE_PER_LEVEL * 0.8));
});

test("training needs experience and coins, up to level 3", function () {
  const state = rules.newGame();
  state.coins = 500;
  rules.hire(state, "plume");
  assert.equal(rules.train(state, "plume").ok, false);
  state.staff.plume.xp = 80;
  assert.equal(rules.train(state, "plume").ok, true);
  assert.equal(rules.train(state, "plume").ok, true);
  assert.equal(state.staff.plume.level, 3);
  assert.equal(rules.train(state, "plume").ok, false);
});

test("Bernique gives ingredients only when the player is stuck", function () {
  const state = rules.newGame();
  assert.equal(rules.takeCharity(state).ok, false);
  state.coins = 3;
  state.ingredients = rules.stockOf({ poisson: 1 });
  assert.equal(rules.takeCharity(state).ok, true);
  assert.deepEqual(state.ingredients, { poisson: 2, farine: 1, legumes: 1, lait: 1 });
});

test("events are scheduled, then come back every three days", function () {
  assert.equal(rules.eventForDay(1), null);
  assert.equal(rules.eventForDay(3).id, "soupes");
  assert.equal(rules.eventForDay(13).id, "royal");
  assert.equal(rules.eventForDay(14), null);
  assert.equal(rules.eventForDay(16).id, "soupes");
  assert.equal(rules.eventForDay(19).id, "poisson");
});

test("the cash register offers three different answers, including the right one", function () {
  const random = seeded(7);
  for (let quantity = 2; quantity <= 3; quantity++) {
    data.RECIPES.forEach(function (recipe) {
      const quiz = rules.calculationChoices(quantity, recipe.price, random);
      assert.equal(quiz.answer, quantity * recipe.price);
      assert.equal(quiz.choices.length, 3);
      assert.ok(quiz.choices.indexOf(quiz.answer) !== -1);
      assert.equal(new Set(quiz.choices).size, 3);
    });
  }
});

test("a well-played first day earns coins and reputation, then moves to day 2", function () {
  const state = rules.newGame();
  const service = playDay(state, 1);
  const total = service.served.length + service.left.length;
  assert.equal(total, rules.customerCount(rules.newGame(), null));
  const report = rules.settleDay(state, service.result());
  assert.equal(state.day, 2);
  assert.ok(report.served >= 4, "served " + report.served);
  assert.ok(state.coins > 40);
  assert.ok(state.reputation > 0);
  assert.equal(report.profit, report.revenue + report.tips + report.calculationBonus - report.wages - report.ingredientSpend);
});

test("a day without cooking ends with every customer gone and reputation lost", function () {
  const state = rules.newGame();
  state.reputation = 10;
  const service = createService(state, { random: seeded(3) });
  for (let step = 0; step < 20000 && !service.finished; step++) service.tick(0.1);
  assert.ok(service.finished);
  assert.equal(service.served.length, 0);
  const report = rules.settleDay(state, service.result());
  assert.equal(state.reputation, 0);
  assert.equal(report.perfect, false);
});

test("serving the wrong dish costs patience and keeps the dish", function () {
  const state = rules.newGame();
  const service = createService(state, { random: seeded(5) });
  while (!service.tables[0].customer) service.tick(0.1);
  service.takeOrder(0);
  const customer = service.tables[0].customer;
  const other = state.menu.find(function (id) { return id !== customer.order.recipeId; });
  service.counter[other] = 1;
  service.selected = other;
  const before = customer.remaining;
  assert.equal(service.serve(0).ok, false);
  assert.ok(customer.remaining < before);
  assert.equal(service.counter[other], 1);
});

test("the soup contest is won with five portions and unlocks the velouté", function () {
  const state = rules.newGame();
  state.day = 3;
  state.menu = ["soupe"];
  state.ingredients = rules.stockOf({ legumes: 40 });
  const service = playDay(state, 11);
  const report = rules.settleDay(state, service.result());
  assert.ok(report.eventProgress >= 5, "progress " + report.eventProgress);
  assert.equal(report.eventWon, true);
  assert.ok(state.unlockedRecipes.indexOf("veloute") !== -1);
});

test("the royal visitor comes on the day of the royal visit", function () {
  const state = rules.newGame();
  state.day = 13;
  state.ingredients = rules.stockOf({ poisson: 30, farine: 20, legumes: 20, lait: 20 });
  state.tavernLevel = 2;
  const service = playDay(state, 2);
  assert.ok(service.served.some(function (entry) { return entry.royal; }) || service.left.indexOf("hermine") !== -1);
});

test("objectives pay their reward once", function () {
  const state = rules.newGame();
  state.stats.servedTotal = 5;
  const coins = state.coins;
  const completed = rules.checkObjectives(state);
  assert.deepEqual(completed.map(function (objective) { return objective.id; }), ["serve5"]);
  assert.equal(state.coins, coins + 15);
  assert.deepEqual(rules.checkObjectives(state), []);
});

test("each profile of the main game keeps its own tavern", function () {
  assert.equal(rules.saveKey(""), "taverne-des-moustaches");
  assert.equal(rules.saveKey("abc"), "taverne-des-moustaches:abc");
});

test("a save survives a round trip and fills fields it did not have", function () {
  const state = rules.newGame();
  state.coins = 123;
  state.staff.felix = { level: 2, xp: 4 };
  const copy = rules.deserialize(rules.serialize(state));
  assert.deepEqual(copy, state);
  const old = JSON.parse(rules.serialize(state));
  delete old.regulars;
  delete old.stats.perfectDays;
  const restored = rules.deserialize(JSON.stringify(old));
  assert.deepEqual(restored.regulars, []);
  old.ingredients = 10;
  assert.deepEqual(rules.deserialize(JSON.stringify(old)).ingredients, { poisson: 3, farine: 3, legumes: 2, lait: 2 }, "a single stock is shared between the families");
  assert.equal(restored.stats.perfectDays, 0);
  assert.equal(rules.deserialize("not json"), null);
  assert.equal(rules.deserialize(""), null);
});

test("chaque restaurant a le portrait de son hôte", function () {
  const { GAMES } = require("../src/minijeux/launcher.js");
  const { villages, shops } = require("../src/data.js");
  const places = GAMES.find(function (game) { return game.id === "taverne"; }).villages;
  Object.keys(places).forEach(function (id) {
    const host = places[id].merchant;
    const tavern = villages.find(function (village) { return village.id === id; }).tavern;
    const portrait = tavern.keeper === host ? tavern.portrait : shops.find(function (shop) { return shop.merchant === host; }).portrait;
    assert.equal("assets/visuel/game/pnj/" + data.HOST_PORTRAITS[host], portrait, host);
  });
});
