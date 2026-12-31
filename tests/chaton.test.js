"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const catalog = require("../src/chaton/catalog.js");
const drawing = require("../src/chaton/drawings.js");
const sprites = require("../src/chaton/sprites.js");
const wardrobe = require("../src/chaton/wardrobe.js");
const rules = require("../src/game.js");
const data = require("../src/data.js");
const saveFile = require("../src/save-file.js");
const miniGames = require("../src/minijeux/launcher.js");
const tavern = require("../src/minijeux/taverne/data.js");

function newPlayer(jobId) {
  const character = data.characters.find(function (entry) { return entry.jobId === jobId; });
  return rules.createProfile("p1", character, "Moka", false, "chaton").player;
}

// Une tenue où chaque pièce colorée est portée, pour que chaque couleur se voie.
const DRESSED = { costume: "tunique", cape: "longue", hat: "mage", shoes: "bottes", neck: "noeud", held: "epee", shield: "rond", eyes: "ronds" };

test("chaque pièce se dessine dans les quatre orientations, sans valeur manquante", function () {
  catalog.FIELDS.forEach(function (field) {
    field.choices.forEach(function (choice) {
      drawing.VIEWS.forEach(function (view) {
        assert.doesNotMatch(drawing.draw({ [field.id]: choice.id }, { view: view, paper: true }), /undefined|NaN|null/, field.id + " : " + choice.id + ", " + view);
      });
    });
  });
});

test("deux choix d'un même champ donnent deux dessins différents", function () {
  catalog.FIELDS.forEach(function (field) {
    const drawings = field.choices.map(function (choice) { return drawing.draw(Object.assign({}, DRESSED, { [field.id]: choice.id })).replace(/kitten-\d+/g, ""); });
    assert.equal(new Set(drawings).size, field.choices.length, field.id);
  });
});

test("les identifiants utilisés par un dessin sont définis", function () {
  Object.keys(catalog.JOB_LOOKS).forEach(function (jobId) {
    drawing.VIEWS.forEach(function (view) {
      const svg = drawing.draw(catalog.jobLook(jobId), { view: view, paper: true });
      const ids = new Set(Array.from(svg.matchAll(/ id="([^"]+)"/g), function (match) { return match[1]; }));
      Array.from(svg.matchAll(/url\(#([^)]+)\)/g)).forEach(function (match) { assert.ok(ids.has(match[1]), jobId + ", " + view + " : " + match[1]); });
    });
  });
});

test("chaque animation est dans l'image, qui respecte la réduction des mouvements", function () {
  drawing.ANIMATIONS.forEach(function (animation) {
    const svg = drawing.draw({}, { animation: animation });
    assert.match(svg, new RegExp("class=\"kitten kitten--" + animation));
    assert.match(svg, /prefers-reduced-motion/);
  });
  assert.doesNotMatch(drawing.draw({}), /<style>/);
});

test("chaque métier a une tenue de départ faite de pièces connues", function () {
  data.characters.forEach(function (character) {
    const look = catalog.JOB_LOOKS[character.jobId];
    assert.ok(look, character.jobId);
    Object.keys(look).forEach(function (fieldId) { assert.ok(catalog.choiceOf(fieldId, look[fieldId]), character.jobId + " : " + fieldId); });
  });
});

test("une apparence inconnue ou abîmée reprend les choix de départ", function () {
  assert.deepEqual(catalog.normalize({ fur: "plaid", hat: "mage" }), Object.assign(catalog.normalize({}), { hat: "mage" }));
  assert.deepEqual(catalog.normalize(null), catalog.normalize({}));
  const look = catalog.jobLook("mage");
  assert.deepEqual(catalog.decode(catalog.encode(look)), look);
  assert.equal(catalog.decode(""), null);
  assert.deepEqual(catalog.decode("<script>"), catalog.normalize({}));
});

test("un chaton jamais personnalisé garde l'image de son métier", function () {
  const player = newPlayer("mage");
  assert.equal(player.look, null);
  assert.equal(sprites.portrait(player), player.jobImage);
  assert.equal(wardrobe.wear(player, "eyeColor", "bleu"), true);
  assert.equal(player.look.hat, "mage", "la personnalisation part de la tenue du métier");
  assert.match(sprites.portrait(player), /^data:image\/svg/);
});

test("une pièce payante s'achète une seule fois et se porte aussitôt", function () {
  const player = newPlayer("epeiste");
  const price = catalog.choiceOf("hat", "pirate").price;
  assert.equal(wardrobe.wear(player, "hat", "pirate"), false);
  player.gold = price - 1;
  assert.equal(wardrobe.buy(player, "hat", "pirate"), false);
  assert.equal(player.gold, price - 1);
  player.gold = price + 5;
  assert.equal(wardrobe.buy(player, "hat", "pirate"), true);
  assert.equal(player.gold, 5);
  assert.equal(player.look.hat, "pirate");
  assert.equal(wardrobe.buy(player, "hat", "pirate"), false);
  assert.equal(wardrobe.wear(player, "hat", "aucun"), true);
  assert.equal(wardrobe.wear(player, "hat", "pirate"), true);
  assert.equal(wardrobe.buy(player, "hat", "inconnu"), false);
});

test("les pièces du métier sont offertes, pas celles des autres", function () {
  assert.equal(wardrobe.owns(newPlayer("mage"), "hat", "mage"), true);
  assert.equal(wardrobe.owns(newPlayer("epeiste"), "hat", "mage"), false);
  assert.equal(wardrobe.owns(newPlayer("epeiste"), "held", "epee"), true);
});

test("l'apparence et les achats suivent la sauvegarde exportée", function () {
  const profile = rules.createProfile("p1", data.characters[0], "Moka", false, "chaton");
  profile.player.gold = 1000;
  wardrobe.buy(profile.player, "cape", "ailes");
  const restored = saveFile.readSaveFile(saveFile.buildSaveFile(profile), rules, data).profile.player;
  assert.deepEqual(restored.look, profile.player.look);
  assert.deepEqual(restored.wardrobe, ["cape:ailes"]);
  const older = JSON.parse(JSON.stringify(profile));
  delete older.player.look;
  delete older.player.wardrobe;
  const loaded = rules.normalizeSavedGame(older, data.characters, data.items).player;
  assert.equal(loaded.look, null);
  assert.deepEqual(loaded.wardrobe, []);
});

test("chaque humeur change le visage et remplace celui choisi par l'enfant", function () {
  const look = { eyes: "coeurs", mouth: "langue" };
  const faces = [undefined].concat(drawing.MOODS).map(function (mood) { return drawing.draw(look, { mood: mood }).replace(/kitten-\d+/g, ""); });
  assert.equal(new Set(faces).size, faces.length);
  assert.doesNotMatch(drawing.draw(look, { animation: "sad" }), /ff9db0/, "plus de cœurs dans les yeux d'un chaton triste");
  assert.doesNotMatch(faces.join(""), /undefined|NaN/);
});

test("un objet prêté par un mini-jeu remplace celui du chaton sans entrer dans la garde-robe", function () {
  const knight = catalog.jobLook("chevalier");
  assert.notEqual(drawing.draw(knight, { prop: "cuillere" }).length, drawing.draw(knight).length);
  assert.equal(catalog.choiceOf("held", "cuillere"), undefined);
});

test("les clients et les employés de la Taverne portent des pièces connues", function () {
  const characters = tavern.CUSTOMERS.concat(tavern.STAFF, tavern.ROYAL_CUSTOMER, tavern.TAVERN_KEEPER);
  characters.forEach(function (character) {
    Object.keys(character.look).forEach(function (fieldId) { assert.ok(catalog.choiceOf(fieldId, character.look[fieldId]), (character.name || "tavernier") + " : " + fieldId); });
  });
  assert.equal(new Set(characters.map(function (character) { return catalog.encode(character.look); })).size, characters.length, "chacun a sa tenue");
});

test("la Patrouille et la Taverne reçoivent l'apparence du chaton dans leur adresse", function () {
  const place = { merchant: "Moustache" };
  const game = function (id) { return miniGames.GAMES.find(function (entry) { return entry.id === id; }); };
  const kitten = catalog.encode(catalog.jobLook("clerc"));
  ["patrouille", "taverne"].forEach(function (id) {
    assert.match(miniGames.pageUrl(game(id), place, "p1", kitten), /&chaton=gris\.tigre/);
    assert.doesNotMatch(miniGames.pageUrl(game(id), place, "p1", null), /chaton=/);
  });
  assert.doesNotMatch(miniGames.pageUrl(game("forge"), place, "p1", kitten), /chaton=/);
});
