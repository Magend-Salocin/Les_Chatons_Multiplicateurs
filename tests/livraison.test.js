"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const delivery = require("../src/minijeux/livraison/rules.js");

function fixed(value) {
  return function () { return value; };
}

// Steps the road until something happens, at 25 frames a second.
function stepUntil(run, done) {
  const events = [];
  for (let i = 0; i < 2000 && !done(events); i += 1) events.push.apply(events, delivery.stepRun(run, 0.04));
  return events;
}

function parcelRow(run) {
  return run.objects.filter(function (object) { return object.type === "parcel"; });
}

test("delivery rounds follow the tables 2 to 9, then the forest rounds, and open with their table", function () {
  assert.deepEqual(delivery.LEVELS.map(function (level) { return level.table; }), [2, 3, 4, 5, 6, 7, 8, 9, 8, 9]);
  assert.deepEqual(delivery.LEVELS.map(function (level) { return level.orders; }), [5, 5, 6, 6, 7, 7, 8, 8, 9, 9]);
  delivery.LEVELS.slice(1).forEach(function (level, index) {
    assert.ok(level.speed > delivery.LEVELS[index].speed, level.id + " runs faster than the round before");
  });
  const player = { unlockedTables: [2, 3] };
  assert.ok(delivery.levelUnlocked(delivery.LEVELS[1], player));
  assert.ok(!delivery.levelUnlocked(delivery.LEVELS[2], player));
});

test("an order is a multiplication of the round's table, never twice the same in a row", function () {
  const level = delivery.LEVELS[5];
  [0, 0.5, 0.999].forEach(function (value) {
    const order = delivery.createOrder(level, fixed(value), null);
    assert.equal(order.right, 7);
    assert.ok(order.left >= 1 && order.left <= 10);
    assert.equal(order.answer, order.left * 7);
    assert.notEqual(delivery.createOrder(level, fixed(value), order).left, order.left);
  });
});

test("the two wrong parcels are close, positive and different from the right result", function () {
  delivery.LEVELS.forEach(function (level) {
    for (let left = 1; left <= 10; left += 1) {
      const order = { left: left, right: level.table, answer: left * level.table };
      [0, 0.5, 0.999].forEach(function (value) {
        const wrong = delivery.wrongAnswers(order, fixed(value));
        assert.equal(new Set(wrong).size, 2);
        wrong.forEach(function (answer) {
          assert.ok(answer > 0 && answer !== order.answer);
          assert.ok(Math.abs(answer - order.answer) <= level.table, answer + " is close to " + order.answer);
        });
      });
    }
  });
});

test("the right parcel is delivered and the next order comes", function () {
  const run = delivery.createRun(delivery.LEVELS[0], fixed(0));
  stepUntil(run, function () { return parcelRow(run).length > 0; });
  const row = parcelRow(run);
  assert.equal(row.length, 3, "one parcel per lane");
  const right = row.find(function (parcel) { return parcel.right; });
  assert.equal(right.value, run.order.answer);
  assert.equal(row.filter(function (parcel) { return parcel.right; }).length, 1);
  const first = run.order;
  delivery.moveRun(run, right.lane - run.lane);
  const events = stepUntil(run, function (list) { return list.some(function (event) { return event.type === "delivered"; }); });
  assert.equal(run.delivered, 1);
  assert.equal(run.mistakes, 0);
  assert.deepEqual(events.pop().order, first);
  assert.notDeepEqual(run.order, first);
  assert.equal(parcelRow(run).length, 0, "the other two parcels of the row leave");
});

test("a wrong parcel costs time and keeps the order", function () {
  const run = delivery.createRun(delivery.LEVELS[0], fixed(0.5));
  stepUntil(run, function () { return parcelRow(run).length > 0; });
  const wrong = parcelRow(run).find(function (parcel) { return !parcel.right; });
  const order = run.order;
  delivery.moveRun(run, wrong.lane - run.lane);
  const before = delivery.timeLeft(run);
  const events = stepUntil(run, function (list) { return list.some(function (event) { return event.type === "wrong"; }); });
  const event = events.pop();
  assert.equal(event.value, wrong.value);
  assert.equal(run.mistakes, 1);
  assert.equal(run.combo, 0);
  assert.equal(run.order, order, "the same order comes back");
  assert.ok(delivery.timeLeft(run) < before - delivery.PENALTY + 0.5);
  assert.equal(parcelRow(run).length, 0);
});

test("mice cost time, except under the turbo, which then recharges", function () {
  const run = delivery.createRun(delivery.LEVELS[0], fixed(0));
  run.objects.push({ type: "mouse", lane: 1, y: delivery.PLAYER_Y - 0.01 });
  assert.deepEqual(delivery.stepRun(run, 0.01).map(function (event) { return event.type; }), ["bump"]);
  assert.equal(run.bumps, 1);
  assert.ok(delivery.turboRun(run));
  assert.ok(!delivery.turboRun(run), "the turbo recharges first");
  run.objects.push({ type: "puddle", lane: 1, y: delivery.PLAYER_Y - 0.01 });
  assert.deepEqual(delivery.stepRun(run, 0.01).map(function (event) { return event.type; }), ["dodge"]);
  assert.equal(run.bumps, 1);
  stepUntil(run, function () { return run.turboCooldown === 0 || run.lost; });
  assert.ok(delivery.turboRun(run));
});

test("lanes stop at the edges of the road", function () {
  const run = delivery.createRun(delivery.LEVELS[0], fixed(0));
  assert.ok(delivery.moveRun(run, 1));
  assert.ok(!delivery.moveRun(run, 1));
  assert.ok(delivery.moveRun(run, -2) || run.lane === 0);
  assert.ok(!delivery.moveRun(run, -1));
});

test("a round is won by delivering every order, and lost when the time is up", function () {
  const won = delivery.createRun(delivery.LEVELS[0], Math.random);
  stepUntil(won, function () {
    const right = parcelRow(won).find(function (parcel) { return parcel.right; });
    if (right) won.lane = right.lane;
    return won.finished || won.lost;
  });
  assert.ok(won.finished, "following the right parcels fills the round");
  assert.equal(won.delivered, won.level.orders);

  // With random() = 0 the right parcel is always in the left lane: staying on the right misses them all.
  const lost = delivery.createRun(delivery.LEVELS[0], fixed(0));
  delivery.moveRun(lost, 1);
  stepUntil(lost, function () { return lost.lost; });
  assert.equal(lost.delivered, 0);
  assert.ok(lost.mistakes > 0);
  assert.ok(lost.lost);
  assert.equal(delivery.timeLeft(lost), 0);
  assert.deepEqual(delivery.stepRun(lost, 0.04), [], "nothing moves once the round is over");
});

test("gold: 10 + 3 per round, +5 without mistakes, +1 per 5 croquettes, halved on replay", function () {
  const level = delivery.LEVELS[0];
  assert.deepEqual(delivery.deliveryReward(level, { mistakes: 0, croquettes: 11 }, 0), { base: 13, bonus: 5, croquettes: 2, replay: false, gold: 20 });
  assert.equal(delivery.deliveryReward(level, { mistakes: 1, croquettes: 4 }, 2).gold, 7, "replays pay half, rounded up");
});

test("the delivery screen lists the rounds, then shows the road, the result or the defeat", function () {
  const gameViews = {};
  const context = { window: { GameViews: gameViews, setTimeout: setTimeout, clearTimeout: clearTimeout } };
  ["views/common.js", "minijeux/livraison/view.js"].forEach(function (file) {
    vm.runInNewContext(fs.readFileSync(path.join(__dirname, "..", "src", file), "utf8"), context);
  });
  const view = gameViews.delivery;
  const player = { unlockedTables: [2], completedDeliveries: { moulin: 1 } };
  const collines = require("../src/data.js").villages.find(function (village) { return village.id === "collines"; });
  const ctx = { deliveryRules: delivery, delivery: null, rules: require("../src/game.js"), post: collines.places[0] };

  const list = view.renderPlace(ctx, player);
  assert.equal((list.match(/data-action="delivery-open"/g) || []).length, 8);
  assert.match(list, /data-level-id="moulin" >/, "the first round opens with the table of 2");
  assert.match(list, /data-level-id="boulangerie" disabled/);
  assert.match(list, /1 tournée faite/);

  ctx.delivery = { levelId: "moulin", phase: "start", run: delivery.createRun(delivery.LEVELS[0], fixed(0)), running: false, reward: null };
  const start = view.renderPlace(ctx, player);
  assert.match(start, /data-action="delivery-start" autofocus>En route !/);
  assert.match(start, /data-action="delivery-close">Autres tournées/);
  assert.doesNotMatch(start, /data-delivery-canvas/, "the road waits for the start");

  ctx.delivery.phase = "play";
  const road = view.renderPlace(ctx, player);
  assert.match(road, /data-delivery-canvas/);
  assert.match(road, /1 × 2 = \?/);
  assert.match(road, /data-action="delivery-close">Terminé/);
  assert.match(road, /data-action="delivery-toggle">Reprendre/);
  assert.match(road, /data-action="delivery-move" data-dx="-1" aria-label="Voie de gauche" disabled/, "the paws wait during a pause");
  ctx.delivery.running = true;
  assert.doesNotMatch(view.renderPlace(ctx, player), /Reprendre/);

  ctx.delivery.phase = "result";
  ctx.delivery.reward = delivery.deliveryReward(delivery.LEVELS[0], ctx.delivery.run, 0);
  assert.match(view.renderPlace(ctx, player), /\+18<\/b> pièces d'or/);
  ctx.delivery.phase = "lost";
  assert.match(view.renderPlace(ctx, player), /Le temps est écoulé/);

  assert.equal(view.eventText({ type: "wrong", value: 3, order: { left: 2, right: 2, answer: 4 } }), "Pas ce colis : 2 × 2 = 4, pas 3");
});
