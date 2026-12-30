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
    return ctx.isEquipment(item) && ctx.inventoryCount(player, item.id) > 0;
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

  const SHOP_TABS = [
    { id: "sale", label: "🛍️ Vente" },
    { id: "talk", label: "💬 Dialogue" },
    { id: "games", label: "🎲 Mini-jeux" }
  ];

  // Questions du chaton ; les réponses sont dans talk, pour chaque boutique de src/data.js.
  const TALK_TOPICS = [
    { id: "craft", icon: "🛠️", question: "Parle-moi de ton métier" },
    { id: "village", icon: "🏡", question: "Comment est la vie ici ?" },
    { id: "tip", icon: "💡", question: "Tu as un conseil pour moi ?" }
  ];

  // Acheter : prix affiché, sans calcul. Négocier : un calcul, qui baisse le prix ou l'augmente un peu.
  // Négocier reste possible quand seul le prix réduit est à la portée du chaton.
  function renderPurchaseButtons(ctx, player, item) {
    if (isOwnedEquipment(ctx, player, item)) {
      return `<button class="btn btn-cream btn-large" type="button" disabled>${escapeHtml(item.name)} déjà possédé</button>`;
    }
    const price = itemPrice(ctx, player, item);
    const bargained = ctx.rules.bargainPrice(price, true);
    const disabled = function (needed) { return player.gold < needed || ctx.shopCooldown || ctx.state.challenge ? "disabled" : ""; };
    return `<div class="shop-buy" role="group" aria-label="${escapeHtml(item.name)}">
        <button class="btn btn-green" type="button" data-action="shop-buy" data-item-id="${item.id}" ${disabled(price)}>Acheter<small>${price} pièces</small></button>
        <button class="btn btn-blue" type="button" data-action="shop-bargain" data-item-id="${item.id}" ${disabled(bargained)}>Négocier<small>${bargained} pièces si tu réussis</small></button>
      </div>
      <p class="hint">Négocier demande un petit calcul. Si tu te trompes, l'objet coûte ${ctx.rules.bargainPrice(price, false)} pièces.</p>`;
  }

  function renderSale(ctx, shop, player) {
    const items = shopItems(ctx, shop);
    const selected = items.find(function (item) { return item.id === ctx.selectedShopItemId; }) || items[0];
    return `<section class="panel-card shop-panel" aria-labelledby="shop-items-title">
      <h2 class="sr-only" id="shop-items-title">Objets à vendre</h2>
      <div class="shop-list">${items.map(function (item) {
        const active = item.id === selected.id;
        return `<button class="shop-row ${active ? "active" : ""}" type="button" data-action="select-shop-item" data-item-id="${item.id}" aria-pressed="${active}">
          <span class="shop-row-icon" aria-hidden="true">${item.icon}</span>
          <span class="shop-row-copy"><strong>${escapeHtml(item.name)}</strong><small>${escapeHtml(item.description)}</small></span>
          <span class="price-tag ${player.gold < itemPrice(ctx, player, item) ? "is-too-expensive" : ""}">${priceLabel(ctx, player, item)}</span>
        </button>`;
      }).join("")}</div>
      ${renderPurchaseButtons(ctx, player, selected)}
    </section>`;
  }

  function renderTalk(ctx, shop) {
    return `<section class="panel-card shop-panel" aria-labelledby="shop-talk-title">
      <h2 class="sr-only" id="shop-talk-title">Discuter avec ${escapeHtml(shop.merchant)}</h2>
      ${TALK_TOPICS.map(function (topic) {
        const open = ctx.shopTopic === topic.id;
        return `<button class="mosaic-level" type="button" data-action="shop-topic" data-topic="${topic.id}" aria-expanded="${open}">
          <span class="mosaic-level-icon" aria-hidden="true">${topic.icon}</span>
          <span class="mosaic-level-copy"><strong>${topic.question}</strong></span>
          <span aria-hidden="true">${open ? "▾" : "›"}</span>
        </button>
        ${open ? `<div class="conversation-line conversation-line--keeper"><img src="${escapeHtml(shop.portrait)}" alt=""><p><strong>${escapeHtml(shop.merchant)}</strong>${escapeHtml(shop.talk[topic.id])}</p></div>` : ""}`;
      }).join("")}
    </section>`;
  }

  // Mini-jeux de ce commerçant : la partie de cartes (src/minijeux/cartes/) et les jeux autonomes (src/minijeux/launcher.js).
  function renderShopMiniGames(ctx, shop, player) {
    const cards = views.cards ? views.cards.renderInvite(ctx, shop) : "";
    const games = ctx.miniGames ? ctx.miniGames.gamesForShop(shop, player) : [];
    const content = cards || games.length
      ? `<div class="shop-minigames">${cards}${games.map(function (game) {
        return `<button class="btn btn-cream" type="button" data-action="minigame-open" data-game-id="${game.id}" data-shop-id="${shop.id}"><span aria-hidden="true">${game.icon}</span> ${escapeHtml(ctx.miniGames.buttonLabel(game, shop))}</button>`;
      }).join("")}</div>`
      : `<p>🔒 Bats le Roi des Souris et réclame ta récompense à la taverne. Tu pourras ensuite jouer ici avec ${escapeHtml(shop.merchant)} !</p>`;
    return `<section class="panel-card shop-panel" aria-labelledby="shop-games-title">
      <h2 class="sr-only" id="shop-games-title">Mini-jeux</h2>
      ${content}
    </section>`;
  }

  function renderVillageShop(ctx, shop) {
    const player = ctx.currentPlayer();
    const activeTab = ctx.shopTab || "sale";
    const content = activeTab === "talk" ? renderTalk(ctx, shop)
      : activeTab === "games" ? renderShopMiniGames(ctx, shop, player)
      : renderSale(ctx, shop, player);
    return common.renderTabs("shop-tab", "Activités de la boutique", SHOP_TABS, activeTab) + content;
  }

  // Le calcul d'une négociation.
  views.shop = function (ctx, challenge) {
    const item = ctx.items.find(function (entry) { return entry.id === challenge.itemId; });
    const description = `Bonne réponse : ${ctx.rules.bargainPrice(challenge.price, true)} pièces au lieu de ${challenge.price}. Sinon : ${ctx.rules.bargainPrice(challenge.price, false)} pièces.`;
    return common.modalFrame(ctx, "Négociation : " + escapeHtml(item.name), description, common.renderCountdown(challenge) + common.renderAnswerForm(challenge.question, "Négocier"), false);
  };

  views.shop.renderVillageShopPicker = renderVillageShopPicker;
  views.shop.renderShopPicker = renderShopPicker;
  views.shop.renderVillageShop = renderVillageShop;
})(window);
