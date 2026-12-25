const test = require("node:test");
const assert = require("node:assert/strict");
const economy = require("../tools/simuler_economie.js");

test("le simulateur joue les sept arcs dans l'ordre de l'histoire", () => {
  const arcs = economy.simulate({ games: 50 });
  assert.deepEqual(arcs.map((entry) => entry.village), economy.ARC_VILLAGES);
  arcs.forEach((entry) => {
    assert.ok(entry.win2 >= entry.win0, "plus de soins ne fait pas perdre plus souvent");
    assert.ok(entry.income > 0);
  });
});

test("le catalogue cible permet de s'équiper avant chaque boss sans trésor qui dort", () => {
  const arcs = economy.simulate({ catalog: economy.TARGET_CATALOG, games: 50 });
  const goldMisses = economy.checkTargets(arcs).filter((miss) => !/soin/.test(miss));
  assert.deepEqual(goldMisses, []);
});

test("le catalogue lu dans les données classe chaque article dans l'arc de sa première boutique", () => {
  const catalog = economy.catalogFromData(require("../src/data.js"));
  assert.equal(catalog[0].weapon.dice, 1);
  assert.equal(catalog[0].armor.defense, 5);
  assert.equal(catalog[1].armor.defense, 8);
});
