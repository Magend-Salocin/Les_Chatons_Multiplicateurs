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

  const DECK_VIEWS = [{ id: "deck", label: "Mon paquet" }, { id: "all", label: "Toutes" }, { id: "links", label: "🔗 Équipes" }];

  function plural(count, singular, pluralForm) {
    return count + " " + (count > 1 ? pluralForm : singular);
  }

  // Un filtre s'écrit « family:+ », « village:port » ou « team:marins » ; null montre tout.
  function matchesFilter(def, filter) {
    if (!filter) return true;
    const separator = filter.indexOf(":");
    return def[filter.slice(0, separator)] === filter.slice(separator + 1);
  }

  function renderFilter(ctx, filter, label, title, className) {
    const active = ctx.cardsDeck.filter === filter;
    return `<button class="cards-filter ${className || ""} ${active ? "is-active" : ""}" type="button" data-action="cards-filter" data-filter="${filter}" aria-pressed="${active}" aria-label="${escapeHtml(title)}">${label}</button>`;
  }

  function renderFamilyFilters(ctx) {
    const families = ctx.cardsRules.FAMILIES;
    return `<div class="cards-filters cards-filters--families" role="group" aria-label="Familles de cartes">${Object.keys(families).map(function (sign) {
      return renderFilter(ctx, "family:" + sign, sign, families[sign].name);
    }).join("")}</div>`;
  }

  // Villages et équipes des cartes possédées, avec le nombre de chats différents dans le paquet : de quoi repérer les chaînes.
  function renderLinkFilters(ctx, ownedCards) {
    const rules = ctx.cardsRules;
    const player = ctx.currentPlayer();
    const chosen = ctx.cardsDeck.filter;
    const groups = [["village", "Villages", rules.VILLAGES], ["team", "Équipes", rules.TEAMS]].map(function (link) {
      const buttons = Object.keys(link[2]).map(function (id) {
        const members = ownedCards.filter(function (def) { return def[link[0]] === id; });
        const count = members.filter(function (def) { return ctx.cardsCollection.copies(player, def.id) > 0; }).length;
        const info = link[2][id];
        const hidden = chosen && chosen !== link[0] + ":" + id;
        return members.length && !hidden ? renderFilter(ctx, link[0] + ":" + id, `${info.icon} ${escapeHtml(info.short || info.name)} <b>${count}</b>${chosen ? " ✕" : ""}`, info.name + ", " + plural(count, "chat différent", "chats différents") + " dans le paquet") : "";
      }).join("");
      return chosen ? buttons : `<h3 class="bag-heading">${link[1]}</h3><div class="cards-filters">${buttons}</div>`;
    }).join("");
    // Un groupe choisi reste seul au-dessus de ses cartes ; retouché, il ramène à tous les groupes.
    if (chosen) return `<div class="cards-filters">${groups}</div>`;
    return `<p>Des chats du même village ou de la même équipe forment une chaîne : chacun rapporte +1 influence. Touche un groupe pour voir ses cartes ; le nombre compte les chats de ton paquet.</p>${groups}`;
  }

  // Petite carte à toucher. Un point par exemplaire possédé, plein s'il est dans le paquet.
  function renderDeckTile(ctx, def, selected) {
    const player = ctx.currentPlayer();
    const copies = ctx.cardsCollection.copies(player, def.id);
    const owned = ctx.cardsCollection.owned(player, def.id);
    const dots = Array.from({ length: owned }, function (unused, index) { return `<i class="${index < copies ? "is-on" : ""}"></i>`; }).join("");
    const active = selected && selected.id === def.id;
    return `<button class="cards-tile cards-hand-card--${def.tone} ${copies ? "is-in-deck" : ""} ${active ? "is-active" : ""}" type="button" data-action="cards-select" data-card-id="${def.id}" aria-pressed="${Boolean(active)}"
      aria-label="${escapeHtml(def.name)}, coût ${def.cost}, influence ${def.inf}, ${copies} sur ${owned} dans le paquet">
      <span class="cards-tile-values" aria-hidden="true"><b>${def.cost} 🍗</b><b>💪 ${def.inf}</b></span>
      <img src="${escapeHtml(def.image)}" alt="" loading="lazy">
      <strong>${escapeHtml(def.short)}</strong>
      <span class="cards-dots" aria-hidden="true">${dots}</span>
    </button>`;
  }

  // Fiche de la carte touchée, toujours visible en bas : ce qu'elle fait, et les boutons pour la mettre ou la retirer.
  function renderDeckDetail(ctx, def) {
    const rules = ctx.cardsRules;
    const collection = ctx.cardsCollection;
    const player = ctx.currentPlayer();
    const copies = collection.copies(player, def.id);
    const owned = collection.owned(player, def.id);
    const note = copies === owned ? "" : collection.isReady(player) ? "Paquet plein : retire d'abord une carte." : "";
    return `<article class="cards-sheet cards-hand-card--${def.tone}" aria-live="polite">
      <img src="${escapeHtml(def.image)}" alt="">
      <div>
        <strong>${escapeHtml(def.name)}</strong>
        <p><i class="cards-family cards-family--${def.tone}" title="${escapeHtml(rules.FAMILIES[def.family].name)}">${def.family}</i> ${escapeHtml(def.text)}</p>
        <p class="cards-tags">${renderTag(rules.VILLAGES[def.village])}${renderTag(rules.TEAMS[def.team])}</p>
      </div>
      <div class="cards-sheet-actions">
        <button class="btn btn-cream" type="button" data-action="cards-remove" data-card-id="${def.id}" aria-label="Retirer ${escapeHtml(def.name)}" ${copies ? "" : "disabled"}>− Retirer</button>
        <span aria-label="${copies} dans le paquet sur ${owned}"><b>${copies}</b>/${owned}</span>
        <button class="btn btn-green" type="button" data-action="cards-add" data-card-id="${def.id}" aria-label="Ajouter ${escapeHtml(def.name)}" ${collection.canAdd(player, def.id) ? "" : "disabled"}>+ Ajouter</button>
      </div>
      ${note ? `<p class="cards-sheet-note">${note}</p>` : ""}
    </article>`;
  }

  function renderAlbum(label, content) {
    return `<section class="panel-card cards-card cards-album" aria-label="${label}">${content}</section>`;
  }

  // Compteur du paquet, toujours visible en haut : ce qui manque, puis de quoi jouer.
  function renderDeckBar(ctx) {
    const collection = ctx.cardsCollection;
    const size = collection.deckSize(ctx.currentPlayer());
    const missing = collection.DECK_SIZE - size;
    // The shop the kitten comes from, if any: the match can start from here.
    const shop = ctx.state.area === "village" && ctx.state.villageLocation === "shop" && !ctx.cards && ctx.shops.find(function (entry) { return entry.id === ctx.state.villageShopId; });
    const button = missing ? `<button class="btn btn-orange btn-small" type="button" data-action="cards-complete">✨ Compléter</button>`
      : shop ? `<button class="btn btn-green btn-small" type="button" data-action="cards-open" data-shop-id="${shop.id}">Jouer contre ${escapeHtml(shop.merchant.split(" ")[0])}</button>` : "";
    return `<div class="cards-deck-bar ${missing ? "" : "is-ready"}">
        <p role="status"><b>${size}/${collection.DECK_SIZE}</b> <span>${missing ? "Ajoute " + plural(missing, "carte", "cartes") + "." : "Paquet prêt !"}</span></p>
        ${button}
        <span class="cards-deck-meter" aria-hidden="true"><i style="width:${size / collection.DECK_SIZE * 100}%"></i></span>
      </div>`;
  }

  // On touche une petite carte, sa fiche s'ouvre en bas, et on l'ajoute ou la retire depuis la fiche : le même principe que le sac.
  function renderDeck(ctx) {
    const collection = ctx.cardsCollection;
    const player = ctx.currentPlayer();
    const deck = ctx.cardsDeck;
    const ownedCards = collection.ownedCards(player).sort(function (a, b) { return a.cost - b.cost || a.name.localeCompare(b.name, "fr"); });
    const shown = ownedCards.filter(function (def) {
      if (deck.view === "links" && !deck.filter) return false;
      return matchesFilter(def, deck.filter) && (deck.view !== "deck" || collection.copies(player, def.id) > 0);
    });
    // A card taken out of the deck keeps its sheet, so that it can be put back.
    const selected = ownedCards.find(function (def) { return def.id === deck.selectedId; });
    const empty = deck.view === "links" && !deck.filter ? "" : '<p class="hint">Aucune carte ici pour le moment.</p>';
    const reset = deck.view === "deck" && !collection.isStarterDeck(player)
      ? `<button class="btn btn-cream btn-small" type="button" data-action="cards-reset">${deck.confirmReset ? "Oui, reprendre le paquet de départ" : "Reprendre le paquet de départ"}</button>` : "";
    return renderAlbum("Mon paquet de cartes", `${renderDeckBar(ctx)}
      ${common.renderTabs("cards-view", "Cartes à voir", DECK_VIEWS, deck.view)}
      ${deck.view === "links" ? renderLinkFilters(ctx, ownedCards) : renderFamilyFilters(ctx)}
      ${shown.length ? `<div class="cards-tiles">${shown.map(function (def) { return renderDeckTile(ctx, def, selected); }).join("")}</div>` : empty}
      ${reset}
      ${deck.view === "all" ? `<p class="hint">Collection : ${ownedCards.length} cartes sur ${ctx.cardsRules.CARDS.length}. Les commerçants t'en vendent d'autres une fois battus.</p>` : ""}
      ${selected ? renderDeckDetail(ctx, selected) : shown.length ? '<p class="hint">Touche une carte pour la lire, l\'ajouter ou la retirer.</p>' : ""}`);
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
