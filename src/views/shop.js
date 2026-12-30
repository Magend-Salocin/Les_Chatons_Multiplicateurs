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

  // Number of memories the kitten has not read yet.
  function storyBadge(ctx, shop, player) {
    const unread = ctx.rules.merchantStories(shop, player).unread;
    return unread ? ` <i class="count-badge" aria-label="${unread} ${unread > 1 ? "nouveaux souvenirs" : "nouveau souvenir"}">${unread}</i>` : "";
  }

  function renderVillageShopPicker(ctx) {
    const villageShops = ctx.shops.filter(function (shop) { return ctx.village.shopIds.indexOf(shop.id) !== -1; });
    return `<nav class="merchant-list" aria-label="Boutiques du village">${villageShops.map(function (shop) {
      return `<button class="place-card merchant-card merchant-${shop.id}" type="button" data-shop-id="${shop.id}">
        <span class="place-art" data-art-slot="merchant-${shop.id}" aria-hidden="true"><span>${shop.icon}</span></span>
        <span class="place-copy"><strong>${escapeHtml(shop.name)}${storyBadge(ctx, shop, ctx.currentPlayer())}</strong><small>${escapeHtml(shop.merchant)} · ${escapeHtml(shop.description)}</small></span>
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

  // Ce que dit le marchand dans sa bulle : la réponse à la question choisie, sinon son mot d'accueil.
  function merchantLine(ctx, shop) {
    if (ctx.shopTab !== "talk" || !ctx.shopTopic) return shop.greeting;
    const story = (shop.stories || []).find(function (entry) { return entry.id === ctx.shopTopic; });
    return story ? story.lines[ctx.shopStoryLine] : shop.talk[ctx.shopTopic];
  }

  function renderQuestion(topic, open, detail, mark) {
    return `<button class="mosaic-level ${open ? "is-asked" : ""}" type="button" data-action="shop-topic" data-topic="${topic.id}" aria-pressed="${open}">
          <span class="mosaic-level-icon" aria-hidden="true">${topic.icon}</span>
          <span class="mosaic-level-copy"><strong>${escapeHtml(topic.question.replace(" ?", "\u00a0?"))}</strong>${detail ? `<small>${detail}</small>` : ""}</span>
          <span aria-hidden="true">${mark || (open ? "💬" : "›")}</span>
        </button>`;
  }

  // Memories opened by the story quests, then the next one to win. A memory is told bubble after bubble.
  function renderStories(ctx, shop, player) {
    const stories = ctx.rules.merchantStories(shop, player);
    const rows = stories.open.map(function (story) {
      const open = ctx.shopTopic === story.id;
      const more = open && ctx.shopStoryLine < story.lines.length - 1;
      const unread = player.heardStories.indexOf(ctx.rules.storyKey(shop, story)) === -1;
      return renderQuestion(story, open, more ? "Touche encore pour la suite" : unread ? "Nouveau souvenir" : "", more ? "▶" : "");
    }).join("");
    const quest = stories.next && ctx.quests.find(function (entry) { return entry.id === stories.next.quest; });
    const locked = quest ? `<p class="shop-story-locked"><span aria-hidden="true">🔒</span> Un autre souvenir s'ouvre avec la quête « ${escapeHtml(quest.name)} ».</p>` : "";
    return rows || locked ? `<h3 class="shop-stories-title">Souvenirs du royaume</h3>${rows}${locked}` : "";
  }

  function renderTalk(ctx, shop, player) {
    return `<section class="panel-card shop-panel" aria-labelledby="shop-talk-title">
      <h2 class="sr-only" id="shop-talk-title">Discuter avec ${escapeHtml(shop.merchant)}</h2>
      ${TALK_TOPICS.map(function (topic) {
        return renderQuestion(topic, ctx.shopTopic === topic.id);
      }).join("")}
      ${renderStories(ctx, shop, player)}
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
    const content = activeTab === "talk" ? renderTalk(ctx, shop, player)
      : activeTab === "games" ? renderShopMiniGames(ctx, shop, player)
      : renderSale(ctx, shop, player);
    const tabs = SHOP_TABS.map(function (tab) {
      return tab.id === "talk" ? Object.assign({}, tab, { label: tab.label + storyBadge(ctx, shop, player) }) : tab;
    });
    return common.renderTabs("shop-tab", "Activités de la boutique", tabs, activeTab) + content;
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
  views.shop.merchantLine = merchantLine;
})(window);
