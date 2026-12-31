// Équilibre du jeu de cartes : part de parties gagnées contre un commerçant de chaque village, avec le paquet de départ
// puis avec des paquets à thème. Un paquet à thème doit gagner plus souvent que celui de départ.
// Usage : node tools/simuler_cartes.js [parties] [justesse]
"use strict";

const rules = require("../src/minijeux/cartes/rules.js");
const collection = require("../src/minijeux/cartes/collection.js");

// Douze cartes, en deux exemplaires.
const THEMES = {
  "départ": ["milo", "mina", "brindille", "pistache", "miaouline", "etoile", "grisette", "ombre", "comtesse", "partageur", "divina", "capitaine"],
  "chatons": ["miaouline", "brindille", "pistache", "milo", "mitaine", "moustache", "biscotte", "enclume", "azur", "hachette", "etoile", "capitaine"],
  "aventuriers": ["hachette", "bouclier", "azur", "fine-lame", "etoile", "comtesse", "flechette", "panier", "miaouline", "pistache", "capitaine", "enclume"],
  "souris": ["roi-souris", "souris-chapeau", "souris-voleuse", "souris-quai", "mulot-tournevis", "rouille-poil", "souris-cale", "roi-archives", "miaouline", "etoile", "capitaine", "enclume"],
  "gardiens": ["octave", "pince-dor", "belier", "rocambole", "sylve", "veilleuse", "herisson", "hippolyte", "mousseux", "brindille", "miaouline", "mina"],
  "artisans": ["milo", "brindille", "enclume", "mitaine", "mecano", "ressort", "copeau", "rabot", "rocaille", "marmottes", "capitaine", "miaouline"]
};
const MERCHANTS = ["fishmonger", "harbor", "galley", "bakery", "herbalist", "builders-yard", "archive-treasures"];

const GAMES = Number(process.argv[2]) || 100;
const ACCURACY = Number(process.argv[3]) || 0.8;

function moveValue(match, index, placeId) {
  const id = match.players[0].hand[index];
  const place = rules.territoryInfo(placeId);
  const look = rules.preview(match, 0, id, placeId);
  const gain = look.after - look.before + look.bonus * ACCURACY + look.enemyBefore - look.enemyAfter;
  if (look.takes) return 10 + place.pts * 2 + gain;
  if (look.takesWithBonus) return (10 + place.pts * 2) * ACCURACY + gain;
  return rules.territory(match, placeId).owner === 0 ? gain - 4 : gain - look.missing;
}

// Joueur simulé : pose la carte la plus utile, sinon récolte.
function playTurn(match) {
  while (rules.canAct(match, 0)) {
    let best = null;
    match.players[0].hand.forEach(function (id, index) {
      rules.reachable(match, 0, id).forEach(function (placeId) {
        if (!rules.canPlay(match, 0, index, placeId)) return;
        const value = moveValue(match, index, placeId);
        if (!best || value > best.value) best = { index: index, place: placeId, value: value };
      });
    });
    if (best && best.value > 0) rules.playCard(match, 0, best.index, best.place);
    else if (!rules.harvest(match, 0)) break;
    if (match.pending) {
      const question = match.pending.question;
      rules.answerPending(match, Math.random() < ACCURACY ? question.left * question.right : -1);
    }
  }
  if (!match.over) rules.endTurn(match);
}

function winRate(deck, shopId) {
  let wins = 0;
  for (let game = 0; game < GAMES; game += 1) {
    const match = rules.createMatch(Math.random, { decks: [deck, collection.merchantDeck(shopId)], level: collection.merchantLevel(shopId) });
    while (!match.over) {
      if (match.current === 0) playTurn(match);
      else rules.merchantStep(match);
    }
    if (match.winner === 0) wins += 1;
  }
  return Math.round(wins / GAMES * 100) + " %";
}

console.log(GAMES + " parties par case, " + ACCURACY * 100 + " % de bonnes réponses");
console.log("".padEnd(12) + MERCHANTS.map(function (shopId) { return shopId.slice(0, 13).padStart(15); }).join(""));
Object.keys(THEMES).forEach(function (theme) {
  const deck = THEMES[theme].concat(THEMES[theme]);
  console.log(theme.padEnd(12) + MERCHANTS.map(function (shopId) { return winRate(deck, shopId).padStart(15); }).join(""));
});
