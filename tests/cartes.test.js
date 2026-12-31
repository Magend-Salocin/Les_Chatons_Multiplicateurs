const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const data = require("../src/data.js");
const rules = require("../src/game.js");
const saveFile = require("../src/save-file.js");
const catalog = require("../src/minijeux/cartes/catalog.js");
const collection = require("../src/minijeux/cartes/collection.js");
const cards = require("../src/minijeux/cartes/rules.js");

function newPlayer() {
  return rules.createPlayer(data.characters[0]);
}

function seeded(seed) {
  let value = seed;
  return function () {
    value = (value * 16807) % 2147483647;
    return (value - 1) / 2147483646;
  };
}

function unit(owner, card) {
  return { owner: owner, card: card, bonus: 0 };
}

test("le catalogue compte 102 cartes : 12 de départ et 6 par commerçant du jeu", function () {
  assert.equal(catalog.CARDS.length, 102);
  assert.equal(new Set(catalog.CARDS.map(function (card) { return card.id; })).size, 102);
  assert.equal(new Set(catalog.CARDS.map(function (card) { return card.image; })).size, 102, "un portrait différent par carte");
  assert.deepEqual(Object.keys(catalog.SELLERS).sort(), data.shops.map(function (shop) { return shop.id; }).sort());
  assert.deepEqual(Object.keys(catalog.VILLAGES), data.villages.map(function (village) { return village.id; }));
  data.villages.forEach(function (village) {
    assert.equal(catalog.VILLAGES[village.id].name.replace(/^La /, ""), village.name.replace(/^La /, ""));
    village.shopIds.forEach(function (shopId) {
      assert.equal(catalog.SELLERS[shopId].village, village.id);
      assert.equal(collection.sellerCards(shopId).length, 6);
      assert.equal(collection.merchantDeck(shopId).length, collection.DECK_SIZE);
    });
  });
  catalog.CARDS.forEach(function (card) {
    assert.ok(catalog.VILLAGES[card.village] && catalog.TEAMS[card.team], card.id + " a un village et une équipe");
    assert.ok(card.inf >= 1 && card.cost <= 6, card.id + " a une influence et un coût jouables");
    assert.ok(card.short.length <= 12, card.id + " tient dans la main");
    assert.ok(fs.existsSync(path.join(__dirname, "..", card.image)), card.id + " a son image");
  });
});

test("chaque personnage est dessiné devant un lieu de son village", function () {
  const { SCENES } = require("../tools/cartes/decors.js");
  const characters = require("../tools/cartes/personnages.js");
  const places = {
    "chatons": ["rue", "ruisseau", "marche", "taverne", "cuisine", "forge", "laine", "ecole", "souterrain", "tresor", "remparts"],
    "port": ["quai", "pont", "plage", "voilerie", "entrepot"],
    "grand-thon": ["fonds", "epave", "cale", "cambuse", "scaphandres", "pont"],
    "collines": ["moulin", "bles", "boulangerie", "mecanique", "ciel"],
    "foret": ["sousbois", "sanctuaire", "menuiserie", "herbes"],
    "montagnes": ["sommet", "chalet", "chantier", "nuit"],
    "bibliotheque": ["rayons", "infirmerie", "archives", "ecritoire"]
  };
  assert.deepEqual(Object.keys(characters).sort(), catalog.CARDS.map(function (card) { return card.id; }).sort());
  catalog.CARDS.forEach(function (card) {
    const scene = characters[card.id].scene;
    assert.ok(SCENES[scene] && places[card.village].includes(scene), card.id + " : le lieu « " + scene + " » n'est pas dans son village");
  });
});

test("la tenue de chaque personnage n'utilise que des pièces connues", function () {
  const { choiceOf } = require("../src/chaton/catalog.js");
  const objects = Object.assign({}, require("../src/chaton/gear.js").HELD, require("../tools/cartes/objets.js"));
  const { PARTS } = require("../tools/cartes/animaux.js");
  Object.entries(require("../tools/cartes/personnages.js")).forEach(function ([id, character]) {
    (character.group || [character]).forEach(function (figure) {
      assert.ok(figure.look || figure.creature, id + " a une tenue ou une espèce");
      Object.entries(figure.look || {}).forEach(function ([field, choice]) { assert.ok(choiceOf(field, choice), id + " : " + field + " = " + choice); });
      assert.ok(!figure.object || objects[figure.object], id + " : objet " + figure.object);
      assert.ok(!figure.animal || PARTS[figure.animal], id + " : animal " + figure.animal);
    });
  });
});

test("une chaîne compte les chats différents du même village ou de la même équipe", function () {
  const sizes = function (ids) { return cards.chains(ids.map(function (id) { return unit(0, id); })).map(function (chain) { return [chain.id, chain.bonus]; }); };
  assert.deepEqual(sizes(["divina", "grisette"]), []);
  assert.deepEqual(sizes(["milo", "milo"]), [], "deux exemplaires sont le même chat");
  assert.deepEqual(sizes(["milo", "mina"]), [["chatons", 2]]);
  assert.deepEqual(sizes(["milo", "brindille"]), [["chatons", 2], ["artisans", 2]], "même village et même équipe");
  assert.deepEqual(sizes(["roi-souris", "souris-quai", "mulot-tournevis"]), [["souris", 3]], "les monstres aussi");
  assert.deepEqual(sizes(["milo", "mina", "biscotte", "azur", "pie"])[0], ["chatons", cards.CHAIN_MAX], "le bonus est plafonné");
});

test("une chaîne se casse quand un chat part, et l'aperçu l'annonce", function () {
  const match = cards.createMatch(seeded(3));
  cards.territory(match, "village").units = [unit(0, "milo"), unit(0, "mina")];
  assert.equal(cards.influence(match, "village", 0), 6);
  assert.equal(cards.movePreview(match, 0, "village", 0, "jardin").after, 2);
  cards.moveUnit(match, 0, "village", 0, "jardin");
  assert.equal(cards.influence(match, "village", 0), 2);
  assert.equal(cards.influence(match, "jardin", 0), 2);
});

test("l'aperçu d'une carte donne exactement le résultat du coup", function () {
  catalog.CARDS.forEach(function (card, index) {
    const match = cards.createMatch(seeded(index + 1));
    const side = match.players[0];
    cards.territory(match, "village").units = [unit(0, "milo"), unit(0, "bigorneau"), unit(1, "grisette"), unit(1, "capitaine")];
    side.hand = [card.id];
    side.food = 10;
    const look = cards.preview(match, 0, card.id, "village");
    cards.playCard(match, 0, 0, "village");
    if (match.pending) cards.answerPending(match, match.pending.question.left * match.pending.question.right);
    assert.equal(cards.influence(match, "village", 0), look.after + look.bonus, card.id);
    assert.equal(cards.influence(match, "village", 1), look.enemyAfter, card.id + " en face");
    assert.equal(cards.territory(match, "village").owner === 0, look.takesWithBonus, card.id + " prend le lieu");
  });
});

test("les nouveaux effets font ce que dit la carte", function () {
  const play = function (id, right) {
    const match = cards.createMatch(seeded(11));
    cards.territory(match, "village").units = [unit(0, "divina"), unit(1, "capitaine"), unit(1, "grisette")];
    match.players[0].hand = [id];
    match.players[0].food = 6;
    cards.playCard(match, 0, 0, "village");
    if (match.pending) cards.answerPending(match, right ? match.pending.question.left * match.pending.question.right : -1);
    return match;
  };
  assert.equal(play("biscotte", true).players[0].food, 6 - 3 + 3);
  assert.equal(play("biscotte", false).players[0].food, 6 - 3);
  assert.equal(play("sardinette", true).players[0].hand.length, 1, "pioche une carte");
  assert.equal(play("sardinette", false).players[0].hand.length, 0);
  assert.equal(play("azur", true).territories[0].units[3].bonus, 3, "double ses 3 d'influence");
  assert.deepEqual(play("roi-souris").territories[0].units.map(function (entry) { return entry.bonus; }), [0, -1, -1, 0]);
  assert.deepEqual(play("mitaine").territories[0].units.map(function (entry) { return entry.bonus; }), [1, 0, 0, 0]);
  const robbed = play("pie");
  assert.deepEqual(robbed.players.map(function (side) { return side.food; }), [6 - 3 + 1, 3]);
});

test("le chaton part avec 24 cartes, puis change son paquet sans dépasser ses exemplaires", function () {
  const player = newPlayer();
  assert.equal(collection.deckSize(player), collection.DECK_SIZE);
  assert.ok(collection.isStarterDeck(player));
  assert.equal(collection.addCard(player, "milo"), false, "paquet plein");
  assert.equal(collection.removeCard(player, "milo"), true);
  assert.equal(collection.isReady(player), false);
  assert.equal(collection.addCard(player, "azur"), false, "carte pas encore possédée");
  player.cardCollection.azur = 1;
  assert.equal(collection.addCard(player, "azur"), true);
  assert.ok(collection.isReady(player));
  assert.equal(collection.copies(player, "azur"), 1);
  collection.removeCard(player, "mina");
  assert.equal(collection.addCard(player, "azur"), false, "un seul exemplaire");
  collection.completeDeck(player);
  assert.ok(collection.isReady(player));
  assert.equal(collection.copies(player, "azur"), 1, "les cartes choisies restent");
  collection.resetDeck(player);
  assert.ok(collection.isStarterDeck(player));
});

test("un paquet garde toujours une carte", function () {
  const player = newPlayer();
  player.cardDeck = { milo: 1 };
  assert.equal(collection.removeCard(player, "milo"), false);
  assert.equal(collection.deckSize(player), 1);
});

test("les cartes s'achètent après une victoire, et le commerçant garde les siennes", function () {
  const player = newPlayer();
  player.gold = 100;
  assert.equal(collection.buy(player, "azur"), false, "vente fermée");
  player.cardWins.yarnshop = 1;
  assert.equal(collection.price("azur"), 40);
  assert.equal(collection.buy(player, "azur"), true);
  assert.equal(collection.buy(player, "azur"), true);
  assert.equal(player.gold, 20);
  player.gold = 100;
  assert.equal(collection.buy(player, "azur"), false, "deux exemplaires au plus");
  assert.equal(collection.buy(player, "milo"), false, "une carte de départ ne se vend pas");
  assert.equal(player.gold, 100);
  assert.equal(collection.merchantDeck("yarnshop").filter(function (id) { return id === "azur"; }).length, 2);
  assert.equal(collection.giveGift(player, "yarnshop").id, "mitaine");
  assert.equal(collection.giveGift(player, "yarnshop"), null, "un seul cadeau");
});

test("la collection et le paquet survivent à une sauvegarde, et les anciennes parties les reçoivent", function () {
  const profile = rules.createProfile("profile-a", data.characters[0], "Minou");
  profile.player.cardCollection = { azur: 2, "carte-inconnue": 1 };
  profile.player.cardDeck = { azur: 2, "roi-souris": 2, milo: 1 };
  const restored = saveFile.readSaveFile(JSON.stringify(profile), rules, data).profile.player;
  assert.deepEqual(restored.cardCollection, profile.player.cardCollection);
  assert.deepEqual(collection.deckList(restored).sort(), ["azur", "azur", "milo"], "une carte non possédée n'entre pas dans le paquet");
  assert.equal(collection.ownedCards(restored).length, 13);
  delete profile.player.cardCollection;
  delete profile.player.cardDeck;
  const older = rules.normalizeSavedGame(profile, data.characters, data.items).player;
  assert.equal(collection.deckSize(older), collection.DECK_SIZE);
});

test("l'écran des cartes montre les caractéristiques, le paquet et la vente", function () {
  const context = { window: { GameViews: {} } };
  ["views/common.js", "minijeux/cartes/view.js", "minijeux/cartes/album.js"].forEach(function (file) {
    vm.runInNewContext(fs.readFileSync(path.join(__dirname, "..", "src", file), "utf8"), context);
  });
  const player = newPlayer();
  const shop = data.shops.find(function (entry) { return entry.id === "yarnshop"; });
  const deck = { view: "deck", filter: null, selectedId: null, confirmReset: false };
  let screen = "renderDeck";
  const show = function () {
    return context.window.GameViews.cardsAlbum[screen]({
      cardsMenu: { shop: shop }, cardsDeck: deck, shops: data.shops, state: { area: "village", villageLocation: "shop", villageShopId: shop.id }, cardsRules: cards, cardsCollection: collection, currentPlayer: function () { return player; } });
  };
  const count = function (pattern) { return (show().match(pattern) || []).length; };
  assert.equal(count(/data-action="cards-select"/g), 12);
  assert.doesNotMatch(show(), /data-action="cards-add"/, "la fiche attend une carte choisie");
  assert.match(show(), /24\/24/);
  assert.match(show(), /data-action="cards-open" data-shop-id="yarnshop"/);
  deck.view = "links";
  assert.equal(count(/data-action="cards-select"/g), 0, "un groupe d'abord");
  assert.match(show(), /Village des Chatons, 5 chats différents dans le paquet/);
  deck.filter = "team:artisans";
  assert.equal(count(/data-action="cards-select"/g), 2);
  Object.assign(deck, { view: "deck", filter: null, selectedId: "milo" });
  assert.match(show(), /data-action="cards-add" data-card-id="milo"[^>]*disabled/);
  collection.removeCard(player, "milo");
  assert.match(show(), /Ajoute 1 carte\./);
  collection.removeCard(player, "milo");
  assert.equal(count(/data-action="cards-select"/g), 11, "une carte retirée quitte le paquet");
  assert.match(show(), /data-action="cards-add" data-card-id="milo" aria-label="Ajouter Milo tricoteur" >/, "sa fiche reste pour la remettre");
  assert.doesNotMatch(show(), /data-action="cards-open"/, "pas de partie avec un paquet incomplet");
  screen = "renderSale";
  player.gold = 25;
  assert.equal(count(/<article/g), 6);
  assert.equal(count(/data-action="cards-buy"[^>]*disabled/g), 6);
  assert.match(show(), /Gagne une partie contre Milo le tricoteur/);
  player.cardWins.yarnshop = 1;
  assert.equal(count(/data-action="cards-buy"[^>]*disabled/g), 3, "Mitaine (30), Ritournelle (30) et Azur (40) sont trop chères, le reste s'achète");
});
