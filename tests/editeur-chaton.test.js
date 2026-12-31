"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const catalog = require("../tools/editeur-chaton/catalog.js");
const drawing = require("../tools/editeur-chaton/drawings.js");

test("chaque option de l'éditeur se dessine sans valeur manquante", function () {
  catalog.FIELDS.forEach(function (field) {
    field.choices.forEach(function (choice) {
      const svg = drawing.draw({ [field.id]: choice.id }, { paper: true });
      assert.doesNotMatch(svg, /undefined|NaN|null/, field.id + " : " + choice.id);
    });
  });
});

test("deux options d'un même champ donnent deux dessins différents", function () {
  const dressed = { costume: "tunique", cape: "longue", hat: "mage" };
  const withoutIds = function (svg) { return svg.replace(/kitten-\d+/g, ""); };
  catalog.FIELDS.forEach(function (field) {
    const drawings = field.choices.map(function (choice) { return withoutIds(drawing.draw(Object.assign({}, dressed, { [field.id]: choice.id }))); });
    assert.equal(new Set(drawings).size, field.choices.length, field.id);
  });
});

test("les identifiants d'un dessin sont tous définis", function () {
  const svg = drawing.draw(catalog.PRESETS[0].look, { paper: true }) + drawing.draw(catalog.PRESETS[1].look, { paper: true });
  const ids = Array.from(svg.matchAll(/ id="([^"]+)"/g), function (match) { return match[1]; });
  const uses = Array.from(svg.matchAll(/url\(#([^)]+)\)/g), function (match) { return match[1]; });
  uses.forEach(function (id) { assert.ok(ids.includes(id), id); });
});

test("une apparence inconnue reprend les choix par défaut", function () {
  assert.deepEqual(catalog.normalize({ fur: "plaid", hat: "mage" }), Object.assign(catalog.normalize({}), { hat: "mage" }));
  assert.deepEqual(catalog.normalize(null), catalog.normalize({}));
});

test("les modèles utilisent des options et des images existantes", function () {
  const folder = path.join(__dirname, "../tools/editeur-chaton");
  catalog.PRESETS.forEach(function (preset) {
    assert.ok(fs.existsSync(path.join(folder, preset.image)), preset.image);
    Object.keys(preset.look).forEach(function (fieldId) { assert.equal(catalog.normalize(preset.look)[fieldId], preset.look[fieldId], preset.id + " : " + fieldId); });
  });
});
