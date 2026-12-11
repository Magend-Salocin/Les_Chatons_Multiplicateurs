(function (root) {
  "use strict";

  const views = root.GameViews = root.GameViews || {};
  const escapeHtml = views.common.escapeHtml;

  views.shop = function (ctx, challenge) {
    if (!challenge.itemId) {
      const player = ctx.currentPlayer();
      const body = `
        <div class="shop-grid">${ctx.items.map(function (item) {
          const price = Math.floor(item.price * (1 - ctx.playerDiscount(player)));
          return `<button class="shop-item" type="button" data-shop-item="${item.id}" ${player.gold < price ? "disabled" : ""}>
            <span class="shop-icon">${item.icon}</span><strong>${escapeHtml(item.name)} · ${price} 💰</strong><span>${escapeHtml(item.description)}</span>
          </button>`;
        }).join("")}</div><p class="hint">Tu as ${player.gold} pièces. Les objets de soin s'utilisent depuis ta fiche de chaton.</p>`;
      return views.common.modalFrame(ctx, challenge.shopName || "La Boutique à Poissons", "Réussis le marchandage pour payer le prix affiché. En cas d'erreur, un supplément de 1d6 × le prix est ajouté.", body, true);
    }
    const item = ctx.items.find(function (entry) { return entry.id === challenge.itemId; });
    return views.common.modalFrame(ctx, "Marchandage : " + escapeHtml(item.name), `Prix fixe : ${challenge.price} pièces. Ta réponse détermine le prix final.`, views.common.renderCountdown(challenge) + views.common.renderAnswerForm(challenge.question, "Négocier"), false);
  };
})(window);
