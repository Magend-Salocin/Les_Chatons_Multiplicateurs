// Le royaume des territoires : le paquet à construire (page du chaton) et les cartes vendues par un commerçant (sa boutique).
(function (root) {
  "use strict";

  const views = root.GameViews = root.GameViews || {};
  const common = views.common;
  const escapeHtml = common.escapeHtml;

  function renderTag(info) {
    return `<span class="cards-tag"><i aria-hidden="true">${info.icon}</i> ${escapeHtml(info.short || info.name)}</span>`;
  }

  // Carte entière : coût, influence, famille, effet, village et équipe. footer : boutons sous la carte.
  function renderFullCard(ctx, def, footer, className) {
    const rules = ctx.cardsRules;
    return `<article class="cards-full cards-hand-card--${def.tone} ${className || ""}" aria-label="${escapeHtml(def.name)}">
      <span class="cards-cost" title="Coût en croquettes">${def.cost} 🍗</span>
      <span class="cards-power" title="Influence">💪 ${def.inf}</span>
      <span class="cards-art"><img src="${escapeHtml(def.image)}" alt="" loading="lazy"></span>
      <h3>${escapeHtml(def.name)}</h3>
      <p class="cards-effect"><i class="cards-family cards-family--${def.tone}" title="${escapeHtml(rules.FAMILIES[def.family].name)}">${def.family}</i> ${escapeHtml(def.text)}</p>
      <p class="cards-tags">${renderTag(rules.VILLAGES[def.village])}${renderTag(rules.TEAMS[def.team])}</p>
      ${footer || ""}
    </article>`;
  }

  // Un filtre s'écrit « family:+ », « village:port », « team:marins », « deck » ou « all ».
  function matchesFilter(ctx, def, filter) {
    if (filter === "all") return true;
    if (filter === "deck") return ctx.cardsCollection.copies(ctx.currentPlayer(), def.id) > 0;
    const separator = filter.indexOf(":");
    return def[filter.slice(0, separator)] === filter.slice(separator + 1);
  }

  function renderFilter(ctx, filter, label, title) {
    const active = ctx.cardsDeck.filter === filter;
    return `<button class="cards-filter ${active ? "is-active" : ""}" type="button" data-action="cards-filter" data-filter="${filter}" aria-pressed="${active}"${title ? ` aria-label="${escapeHtml(title)}"` : ""}>${label}</button>`;
  }

  // Villages et équipes des cartes possédées, avec le nombre de chats différents dans le paquet : de quoi repérer les chaînes.
  function renderChainFilters(ctx, ownedCards) {
    const rules = ctx.cardsRules;
    const player = ctx.currentPlayer();
    return [["village", rules.VILLAGES], ["team", rules.TEAMS]].map(function (link) {
      return Object.keys(link[1]).map(function (id) {
        const members = ownedCards.filter(function (def) { return def[link[0]] === id; });
        const count = members.filter(function (def) { return ctx.cardsCollection.copies(player, def.id) > 0; }).length;
        const info = link[1][id];
        return members.length ? renderFilter(ctx, link[0] + ":" + id, `${info.icon} ${escapeHtml(info.short || info.name)} <b>${count}</b>`, info.name + ", " + count + (count > 1 ? " chats différents" : " chat") + " dans le paquet") : "";
      }).join("");
    }).join("");
  }

  function renderCopies(ctx, def) {
    const collection = ctx.cardsCollection;
    const player = ctx.currentPlayer();
    const copies = collection.copies(player, def.id);
    return `<div class="cards-copies">
      <button class="btn btn-cream btn-small" type="button" data-action="cards-remove" data-card-id="${def.id}" aria-label="Retirer ${escapeHtml(def.name)}" ${copies ? "" : "disabled"}>−</button>
      <span aria-label="${copies} dans le paquet sur ${collection.owned(player, def.id)}"><b>${copies}</b>/${collection.owned(player, def.id)}</span>
      <button class="btn btn-green btn-small" type="button" data-action="cards-add" data-card-id="${def.id}" aria-label="Ajouter ${escapeHtml(def.name)}" ${collection.canAdd(player, def.id) ? "" : "disabled"}>+</button>
    </div>`;
  }

  function renderAlbum(label, content) {
    return `<section class="panel-card cards-card cards-album" aria-label="${label}">${content}</section>`;
  }

  function renderDeck(ctx) {
    const collection = ctx.cardsCollection;
    const player = ctx.currentPlayer();
    const size = collection.deckSize(player);
    const missing = collection.DECK_SIZE - size;
    const ownedCards = collection.ownedCards(player).sort(function (a, b) { return a.cost - b.cost || a.name.localeCompare(b.name, "fr"); });
    const shown = ownedCards.filter(function (def) { return matchesFilter(ctx, def, ctx.cardsDeck.filter); });
    const families = Object.keys(ctx.cardsRules.FAMILIES).map(function (sign) {
      return renderFilter(ctx, "family:" + sign, sign, ctx.cardsRules.FAMILIES[sign].name);
    }).join("");
    // The shop the kitten comes from, if any: the match can start from here.
    const shop = ctx.state.area === "village" && ctx.state.villageLocation === "shop" && !ctx.cards && ctx.shops.find(function (entry) { return entry.id === ctx.state.villageShopId; });
    const playButton = shop ? `<button class="btn btn-green btn-small" type="button" data-action="cards-open" data-shop-id="${shop.id}">Jouer contre ${escapeHtml(shop.merchant.split(" ")[0])}</button>` : "";
    return renderAlbum("Mon paquet de cartes", `<p class="hint">Collection : ${ownedCards.length} cartes sur ${ctx.cardsRules.CARDS.length}. Les commerçants t'en vendent d'autres une fois battus.</p>
      <div class="cards-deck-bar">
        <p role="status"><b>${size}/${collection.DECK_SIZE}</b> <span>${missing ? "Ajoute " + missing + " carte" + (missing > 1 ? "s" : "") + "." : "Prêt ! Va défier un commerçant."}</span></p>
        ${missing
          ? `<button class="btn btn-cream btn-small" type="button" data-action="cards-complete">✨ Compléter</button>`
          : playButton}
      </div>
      <p>🔗 Réunis sur un lieu des chats différents du même village ou de la même équipe : ils forment une chaîne, et chacun rapporte +1 influence.</p>
      <div class="cards-filters" role="group" aria-label="Choisir les cartes à voir">
        ${renderFilter(ctx, "all", "Toutes")}${renderFilter(ctx, "deck", "Mon paquet")}${families}
      </div>
      <div class="cards-filters cards-filters--row" role="group" aria-label="Villages et équipes">${renderChainFilters(ctx, ownedCards)}</div>
      <div class="cards-grid">${shown.map(function (def) {
        return renderFullCard(ctx, def, renderCopies(ctx, def), collection.copies(player, def.id) ? "is-in-deck" : "");
      }).join("")}</div>
      ${shown.length ? "" : `<p class="hint">Aucune carte ici pour le moment.</p>`}
      ${collection.isStarterDeck(player) ? "" : `<button class="btn btn-cream btn-small" type="button" data-action="cards-reset">${ctx.cardsDeck.confirmReset ? "Oui, reprendre le paquet de départ" : "Reprendre le paquet de départ"}</button>`}`);
  }

  function renderBuyButton(ctx, def) {
    const collection = ctx.cardsCollection;
    const player = ctx.currentPlayer();
    const owned = collection.owned(player, def.id);
    const full = owned >= collection.MAX_COPIES;
    return `<div class="cards-copies">
      <span>${owned}/${collection.MAX_COPIES}</span>
      <button class="btn btn-green btn-small" type="button" data-action="cards-buy" data-card-id="${def.id}" ${collection.canBuy(player, def.id) ? "" : "disabled"}
        aria-label="${full ? escapeHtml(def.name) + ", déjà en deux exemplaires" : "Acheter " + escapeHtml(def.name) + ", " + collection.price(def.id) + " pièces"}">${full ? "Complet" : common.coin() + " " + collection.price(def.id)}</button>
    </div>`;
  }

  function renderSale(ctx) {
    const collection = ctx.cardsCollection;
    const shop = ctx.cardsMenu.shop;
    const player = ctx.currentPlayer();
    const cards = collection.sellerCards(shop.id);
    const intro = collection.saleOpen(player, shop.id)
      ? `Tu as <b>${player.gold}</b> pièces. Deux exemplaires au plus de chaque carte.`
      : `🔒 Gagne une partie contre ${escapeHtml(shop.merchant)} pour ouvrir la vente. La carte « ${escapeHtml(cards[0].name)} » sera ton cadeau !`;
    return renderAlbum("Cartes à vendre", `<p>${intro}</p>
      <div class="cards-grid">${cards.map(function (def) { return renderFullCard(ctx, def, renderBuyButton(ctx, def)); }).join("")}</div>
      <button class="btn btn-cream" type="button" data-action="cat-page" data-page="cards">🎴 Voir mon paquet</button>`);
  }

  views.cardsAlbum = { renderDeck: renderDeck, renderSale: renderSale, renderFullCard: renderFullCard };
})(window);
