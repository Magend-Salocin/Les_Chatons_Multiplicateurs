(function (root) {
  "use strict";

  const views = root.GameViews = root.GameViews || {};
  const escapeHtml = views.common.escapeHtml;

  function renderVillageShopPicker(ctx) {
    return `<nav class="merchant-grid" aria-label="Boutiques du village">${ctx.shops.map(function (shop) {
      return `<button class="merchant-card merchant-${shop.id}" type="button" data-shop-id="${shop.id}">
        <span class="merchant-card-art" data-art-slot="merchant-${shop.id}" aria-hidden="true">${shop.icon}</span>
        <span class="merchant-card-copy"><strong>${escapeHtml(shop.name)}</strong><small>${escapeHtml(shop.merchant)} · ${escapeHtml(shop.description)}</small></span>
        <span class="merchant-arrow" aria-hidden="true">›</span>
      </button>`;
    }).join("")}</nav>`;
  }

  function renderShopPicker(ctx) {
    return views.common.modalFrame(ctx, "Les marchands du village", "Choisis une boutique pour voir ses objets et leurs prix.", renderVillageShopPicker(ctx), true);
  }

  function renderVillageShop(ctx, shop) {
    const player = ctx.currentPlayer();
    const shopItems = ctx.items.filter(function (item) { return shop.itemIds.indexOf(item.id) !== -1; });
    return `
      <div class="village-shop-items">
        <div class="village-section-heading"><div><p class="eyebrow">À vendre aujourd'hui</p><h2>Qu'est-ce qui te ferait plaisir ?</h2></div><span class="village-wallet">💰 ${player.gold}</span></div>
        <div class="shop-grid">${shopItems.map(function (item) {
          const price = Math.floor(item.price * (1 - ctx.playerDiscount(player)));
          return `<button class="shop-item" type="button" data-shop-item="${item.id}" ${player.gold < price ? "disabled" : ""}>
            <span class="shop-icon">${item.icon}</span><strong>${escapeHtml(item.name)} · ${price} 💰</strong><span>${escapeHtml(item.description)}</span>
          </button>`;
        }).join("")}</div>
        <p class="hint">Tu as ${player.gold} pièces. Réussis le petit calcul pour marchander ; les objets de soin s'utilisent depuis ta fiche de chaton.</p>
      </div>`;
  }

  views.shop = function (ctx, challenge) {
    if (!challenge.itemId) {
      const player = ctx.currentPlayer();
      const shop = ctx.shops.find(function (entry) { return entry.id === challenge.shopId; }) || ctx.shops[0];
      if (!shop) return "";
      const shopItems = ctx.items.filter(function (item) { return shop.itemIds.indexOf(item.id) !== -1; });
      const body = `
        <button class="btn btn-small shop-back" type="button" data-action="shop-back">← Tous les marchands</button>
        <p class="shop-merchant-name">${shop.icon} ${escapeHtml(shop.merchant)} vous accueille !</p>
        <div class="shop-grid">${shopItems.map(function (item) {
          const price = Math.floor(item.price * (1 - ctx.playerDiscount(player)));
          return `<button class="shop-item" type="button" data-shop-item="${item.id}" ${player.gold < price ? "disabled" : ""}>
            <span class="shop-icon">${item.icon}</span><strong>${escapeHtml(item.name)} · ${price} 💰</strong><span>${escapeHtml(item.description)}</span>
          </button>`;
        }).join("")}</div><p class="hint">Tu as ${player.gold} pièces. Les objets de soin s'utilisent depuis ta fiche de chaton.</p>`;
      return views.common.modalFrame(ctx, shop.name, "Réussis le marchandage pour payer le prix affiché. En cas d'erreur, un supplément de 1d6 × le prix est ajouté.", body, true);
    }
    const item = ctx.items.find(function (entry) { return entry.id === challenge.itemId; });
    return views.common.modalFrame(ctx, "Marchandage : " + escapeHtml(item.name), `Prix fixe : ${challenge.price} pièces. Ta réponse détermine le prix final.`, views.common.renderCountdown(challenge) + views.common.renderAnswerForm(challenge.question, "Négocier"), false);
  };

  views.shop.renderVillageShopPicker = renderVillageShopPicker;
  views.shop.renderShopPicker = renderShopPicker;
  views.shop.renderVillageShop = renderVillageShop;
})(window);
