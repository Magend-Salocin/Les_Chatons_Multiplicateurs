// Garde-robe : ce que le chaton possède, porte et achète. Les pièces sont décoratives, sans effet en combat.
// player.look : l'apparence, ou null tant que le chaton garde l'image de son métier.
// player.wardrobe : les pièces achetées, au format "champ:choix".
(function (root) {
  "use strict";

  const catalog = typeof module !== "undefined" && module.exports ? require("./catalog.js") : root.KittenCatalog;

  function pieceId(fieldId, choiceId) { return fieldId + ":" + choiceId; }

  function currentLook(player) {
    return player.look ? catalog.normalize(player.look) : catalog.jobLook(player.jobId);
  }

  function pieceOf(fieldId, choiceId) {
    return catalog.field(fieldId) ? catalog.choiceOf(fieldId, choiceId) || null : null;
  }

  function owns(player, fieldId, choiceId) {
    const piece = pieceOf(fieldId, choiceId);
    if (!piece) return false;
    return !piece.price || catalog.jobLook(player.jobId)[fieldId] === choiceId || (player.wardrobe || []).indexOf(pieceId(fieldId, choiceId)) !== -1;
  }

  function withPiece(look, fieldId, choiceId) {
    return Object.assign({}, look, { [fieldId]: choiceId });
  }

  // Porte une pièce possédée. Renvoie false si elle ne l'est pas.
  function wear(player, fieldId, choiceId) {
    if (!owns(player, fieldId, choiceId)) return false;
    player.look = withPiece(currentLook(player), fieldId, choiceId);
    return true;
  }

  function canBuy(player, fieldId, choiceId) {
    const piece = pieceOf(fieldId, choiceId);
    return Boolean(piece) && !owns(player, fieldId, choiceId) && player.gold >= piece.price;
  }

  // Une pièce achetée est portée tout de suite.
  function buy(player, fieldId, choiceId) {
    if (!canBuy(player, fieldId, choiceId)) return false;
    player.gold -= pieceOf(fieldId, choiceId).price;
    player.wardrobe = (player.wardrobe || []).concat(pieceId(fieldId, choiceId));
    return wear(player, fieldId, choiceId);
  }

  const api = { currentLook: currentLook, pieceOf: pieceOf, owns: owns, withPiece: withPiece, wear: wear, canBuy: canBuy, buy: buy };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.KittenWardrobe = api;
})(typeof window !== "undefined" ? window : globalThis);
