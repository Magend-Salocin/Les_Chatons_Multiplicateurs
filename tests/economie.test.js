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
  assert.equal(catalog[1].armor.defense, 7);
  assert.equal(catalog[6].charm.goldBonus, 0.2);
});

test("les articles de src/data.js reprennent le catalogue calé par le simulateur", () => {
  const catalog = economy.catalogFromData(require("../src/data.js"));
  economy.TARGET_CATALOG.forEach((tier, arc) => {
    assert.deepEqual(catalog[arc].heal, tier.heal, "soin de l'arc " + (arc + 1));
    ["weapon", "armor", "charm"].forEach((slot) => {
      if (!tier[slot]) return assert.equal(catalog[arc][slot], undefined);
      const expected = { price: tier[slot].price, dice: tier[slot].dice || 0, damage: tier[slot].damage || 0, defense: tier[slot].defense || 0, crit: tier[slot].crit || 0, goldBonus: tier[slot].goldBonus || 0 };
      assert.deepEqual(catalog[arc][slot], expected, slot + " de l'arc " + (arc + 1));
    });
  });
});

test("avec les données du jeu, chaque arc reste dans les cibles d'équilibrage", () => {
  const arcs = economy.simulate({ games: 2000 });
  assert.deepEqual(economy.checkTargets(arcs), []);
});
