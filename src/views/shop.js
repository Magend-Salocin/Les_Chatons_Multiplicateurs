(function (root) {
  "use strict";

  const views = root.GameViews = root.GameViews || {};
  const common = views.common;
  const escapeHtml = common.escapeHtml;

  function itemPrice(ctx, player, item) {
    return Math.floor(item.price * (1 - ctx.playerDiscount(player)));
  }

  // Equipment is bought once; healing items can be bought again.
  function isOwnedEquipment(ctx, player, item) {
    return item.effect !== "heal" && ctx.inventoryCount(player, item.id) > 0;
  }

  function priceLabel(ctx, player, item) {
    return isOwnedEquipment(ctx, player, item) ? "Possédé" : common.coin() + itemPrice(ctx, player, item);
  }

  function shopItems(ctx, shop) {
    return ctx.items.filter(function (item) { return shop.itemIds.indexOf(item.id) !== -1; });
  }

  function renderVillageShopPicker(ctx) {
    const villageShops = ctx.shops.filter(function (shop) { return ctx.village.shopIds.indexOf(shop.id) !== -1; });
    return `<nav class="merchant-list" aria-label="Boutiques du village">${villageShops.map(function (shop) {
      return `<button class="place-card merchant-card merchant-${shop.id}" type="button" data-shop-id="${shop.id}">
        <span class="place-art" data-art-slot="merchant-${shop.id}" aria-hidden="true"><span>${shop.icon}</span></span>
        <span class="place-copy"><strong>${escapeHtml(shop.name)}</strong><small>${escapeHtml(shop.merchant)} · ${escapeHtml(shop.description)}</small></span>
        <span class="chevron-button" aria-hidden="true">›</span>
      </button>`;
    }).join("")}</nav>`;
  }

  function renderShopPicker(ctx) {
    return common.modalFrame(ctx, "Les marchands du village", "Choisis une boutique pour voir ses objets et leurs prix.", renderVillageShopPicker(ctx), true);
  }

  // Mini-jeux de ce commerçant : la partie de cartes (src/minijeux/cartes/) et les jeux autonomes (src/minijeux/launcher.js).
  function renderShopMiniGames(ctx, shop, player) {
    const cards = views.cards ? views.cards.renderInvite(ctx, shop) : "";
    const games = ctx.miniGames ? ctx.miniGames.gamesForShop(shop, player) : [];
    if (!cards && !games.length) return "";
    return `<div class="shop-minigames"><h3>Mini-jeux</h3>${cards}${games.map(function (game) {
      return `<button class="btn btn-cream" type="button" data-action="minigame-open" data-game-id="${game.id}" data-shop-id="${shop.id}"><span aria-hidden="true">${game.icon}</span> ${escapeHtml(ctx.miniGames.buttonLabel(game, shop))}</button>`;
    }).join("")}</div>`;
  }

  function renderVillageShop(ctx, shop) {
    const player = ctx.currentPlayer();
    const items = shopItems(ctx, shop);
    const selected = items.find(function (item) { return item.id === ctx.selectedShopItemId; }) || items[0];
    const selectedPrice = selected ? itemPrice(ctx, player, selected) : 0;
    return `<section class="panel-card shop-panel" aria-labelledby="shop-items-title">
      <h2 class="sr-only" id="shop-items-title">Objets à vendre</h2>
      <div class="shop-list">${items.map(function (item) {
        const price = itemPrice(ctx, player, item);
        const active = selected && item.id === selected.id;
        return `<button class="shop-row ${active ? "active" : ""}" type="button" data-action="select-shop-item" data-item-id="${item.id}" aria-pressed="${active}">
          <span class="shop-row-icon" aria-hidden="true">${item.icon}</span>
          <span class="shop-row-copy"><strong>${escapeHtml(item.name)}</strong><small>${escapeHtml(item.description)}</small></span>
          <span class="price-tag ${player.gold < price ? "is-too-expensive" : ""}">${priceLabel(ctx, player, item)}</span>
        </button>`;
      }).join("")}</div>
      ${selected ? (isOwnedEquipment(ctx, player, selected)
        ? `<button class="btn btn-cream btn-large" type="button" disabled>${escapeHtml(selected.name)} déjà possédé</button>`
        : `<button class="btn btn-green btn-large" type="button" data-shop-item="${selected.id}" ${player.gold < selectedPrice || ctx.shopCooldown ? "disabled" : ""}>Acheter ${escapeHtml(selected.name)}</button>`) : ""}
      <p class="hint">Réussis le petit calcul pour payer le prix affiché. En cas d'erreur, le marchand ajoute un supplément.</p>
      ${renderShopMiniGames(ctx, shop, player)}
    </section>`;
  }

  views.shop = function (ctx, challenge) {
    const player = ctx.currentPlayer();
    if (!challenge.itemId) {
      const shop = ctx.shops.find(function (entry) { return entry.id === challenge.shopId; }) || ctx.shops[0];
      if (!shop) return "";
      const body = `
        <div class="shop-list">${shopItems(ctx, shop).map(function (item) {
          const price = itemPrice(ctx, player, item);
          const unavailable = player.gold < price || isOwnedEquipment(ctx, player, item) || ctx.shopCooldown;
          return `<button class="shop-row" type="button" data-shop-item="${item.id}" ${unavailable ? "disabled" : ""}>
            <span class="shop-row-icon" aria-hidden="true">${item.icon}</span>
            <span class="shop-row-copy"><strong>${escapeHtml(item.name)}</strong><small>${escapeHtml(item.description)}</small></span>
            <span class="price-tag">${priceLabel(ctx, player, item)}</span>
          </button>`;
        }).join("")}</div>
        <p class="hint">Tu as ${player.gold} pièces. Les objets de soin s'utilisent depuis ton sac.</p>`;
      return common.modalFrame(ctx, escapeHtml(shop.name), "Dépense tes pièces pour acheter des objets utiles !", body, false);
    }
    const item = ctx.items.find(function (entry) { return entry.id === challenge.itemId; });
    return common.modalFrame(ctx, "Marchandage : " + escapeHtml(item.name), `Prix affiché : ${challenge.price} pièces. Ta réponse détermine le prix final.`, common.renderCountdown(challenge) + common.renderAnswerForm(challenge.question, "Négocier"), false);
  };

  views.shop.renderVillageShopPicker = renderVillageShopPicker;
  views.shop.renderShopPicker = renderShopPicker;
  views.shop.renderVillageShop = renderVillageShop;
})(window);
