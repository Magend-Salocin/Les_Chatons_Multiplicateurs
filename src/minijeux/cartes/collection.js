// Le royaume des territoires : cartes possédées, paquet du chaton, achats et paquets des commerçants. Règles pures (aucun accès au DOM).
// player.cardCollection : { carte: exemplaires } pour les cartes gagnées ou achetées. player.cardDeck : { carte: exemplaires }, vide pour le paquet de départ.
(function (root) {
  "use strict";

  const catalog = root.GameCardsCatalog || require("./catalog.js");

  const DECK_SIZE = 24;
  const MAX_COPIES = 2;
  // Une carte coûte PRICE_PER_FOOD fois son coût en croquettes : le chaton peut calculer le prix lui-même.
  const PRICE_PER_FOOD = 10;
  // Remplissage automatique : au-delà de ce coût, une carte plus chère n'est pas meilleure ; poids des liens face au coût.
  const COMFORT_COST = 4;
  const LINK_WEIGHT = 3;

  // Exemplaires possédés ; les cartes de départ le sont toujours en deux exemplaires.
  function owned(player, id) {
    const card = catalog.card(id);
    if (!card) return 0;
    return card.seller ? Math.min(MAX_COPIES, player.cardCollection[id] || 0) : MAX_COPIES;
  }

  function ownedCards(player) {
    return catalog.CARDS.filter(function (card) { return owned(player, card.id) > 0; });
  }

  function isStarterDeck(player) {
    return Object.keys(player.cardDeck).length === 0;
  }

  // Exemplaires de la carte dans le paquet, jamais plus que ceux possédés.
  function copies(player, id) {
    const wanted = isStarterDeck(player) ? (catalog.card(id).seller ? 0 : MAX_COPIES) : player.cardDeck[id] || 0;
    return Math.min(wanted, owned(player, id));
  }

  // Une entrée par exemplaire.
  function deckList(player) {
    return catalog.CARDS.reduce(function (list, card) {
      return list.concat(Array.from({ length: copies(player, card.id) }, function () { return card.id; }));
    }, []);
  }

  function deckSize(player) {
    return deckList(player).length;
  }

  function isReady(player) {
    return deckSize(player) === DECK_SIZE;
  }

  function saveDeck(player, list) {
    player.cardDeck = list.reduce(function (deck, id) {
      deck[id] = (deck[id] || 0) + 1;
      return deck;
    }, {});
  }

  function canAdd(player, id) {
    return copies(player, id) < owned(player, id) && deckSize(player) < DECK_SIZE;
  }

  function addCard(player, id) {
    if (!catalog.card(id) || !canAdd(player, id)) return false;
    saveDeck(player, deckList(player).concat(id));
    return true;
  }

  function removeCard(player, id) {
    const list = deckList(player);
    // La dernière carte reste : un paquet vide est le paquet de départ.
    if (list.indexOf(id) === -1 || list.length === 1) return false;
    list.splice(list.indexOf(id), 1);
    saveDeck(player, list);
    return true;
  }

  function resetDeck(player) {
    player.cardDeck = {};
  }

  // Complète le paquet avec des cartes fortes, liées par leur village ou leur équipe à celles déjà choisies.
  function completeDeck(player) {
    while (!isReady(player)) {
      const deck = deckList(player).map(catalog.card);
      const value = function (card) {
        const links = deck.filter(function (other) { return other.id !== card.id && (other.village === card.village || other.team === card.team); }).length;
        return Math.min(card.cost, COMFORT_COST) + LINK_WEIGHT * links / Math.max(1, deck.length);
      };
      const best = ownedCards(player).filter(function (card) { return canAdd(player, card.id); }).reduce(function (top, card) {
        return !top || value(card) > value(top) ? card : top;
      }, null);
      addCard(player, best.id);
    }
  }

  function sellerCards(shopId) {
    return catalog.CARDS.filter(function (card) { return card.seller === shopId; });
  }

  function price(id) {
    return catalog.card(id).cost * PRICE_PER_FOOD;
  }

  // La vente s'ouvre après une première victoire contre le commerçant.
  function saleOpen(player, shopId) {
    return (player.cardWins[shopId] || 0) > 0;
  }

  function canBuy(player, id) {
    const card = catalog.card(id);
    return Boolean(card && card.seller) && saleOpen(player, card.seller) && owned(player, id) < MAX_COPIES && player.gold >= price(id);
  }

  function give(player, id) {
    player.cardCollection[id] = owned(player, id) + 1;
  }

  function buy(player, id) {
    if (!canBuy(player, id)) return false;
    player.gold -= price(id);
    give(player, id);
    return true;
  }

  // Carte offerte après une victoire, si le chaton ne l'a pas encore. Renvoie la carte, ou null.
  function giveGift(player, shopId) {
    const gift = sellerCards(shopId)[0];
    if (!gift || owned(player, gift.id)) return null;
    give(player, gift.id);
    return gift;
  }

  // Paquet du commerçant : ses 6 cartes en deux exemplaires et une fois chaque carte de départ.
  // Acheter une carte ne la retire pas de son paquet.
  function merchantDeck(shopId) {
    const own = sellerCards(shopId).map(function (card) { return card.id; });
    const starters = catalog.CARDS.filter(function (card) { return !card.seller; }).map(function (card) { return card.id; });
    return own.concat(own, starters);
  }

  // Place du village dans l'histoire, de 0 (Village des Chatons) à 6 (Grande Bibliothèque).
  function merchantLevel(shopId) {
    return Object.keys(catalog.VILLAGES).indexOf(catalog.SELLERS[shopId].village);
  }

  const api = {
    DECK_SIZE: DECK_SIZE, MAX_COPIES: MAX_COPIES,
    owned: owned, ownedCards: ownedCards, copies: copies, deckList: deckList, deckSize: deckSize, isReady: isReady, isStarterDeck: isStarterDeck,
    canAdd: canAdd, addCard: addCard, removeCard: removeCard, resetDeck: resetDeck, completeDeck: completeDeck,
    sellerCards: sellerCards, price: price, saleOpen: saleOpen, canBuy: canBuy, buy: buy, giveGift: giveGift,
    merchantDeck: merchantDeck, merchantLevel: merchantLevel
  };
  root.GameCardsCollection = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
