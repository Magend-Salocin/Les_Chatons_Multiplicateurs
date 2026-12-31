// Maison du Chaton: the rooms, the furniture to place, the wishes of the guests and the furniture shop.
(function (root) {
  "use strict";

  const views = root.GameViews = root.GameViews || {};
  const common = views.common;
  const escapeHtml = common.escapeHtml;
  const PORTRAITS = "assets/visuel/game/pnj/";

  function capital(text) {
    return text.charAt(0).toUpperCase() + text.slice(1);
  }

  function renderRoomTabs(ctx, player, room) {
    const rules = ctx.houseRules;
    return `<div class="house-rooms" role="group" aria-label="Pièces de la maison">${rules.ROOMS.map(function (entry) {
      const open = rules.roomOpen(player, entry.id);
      const done = rules.roomDone(player, entry.id);
      return `<button type="button" class="house-room ${entry === room ? "is-active" : ""}" data-action="house-room" data-room-id="${entry.id}" aria-pressed="${entry === room}" ${open ? "" : "disabled"}>
        <span aria-hidden="true">${open ? entry.icon : "🔒"}</span>${escapeHtml(entry.short)}${done ? ' <b class="house-done" aria-label="terminée">✓</b>' : ""}
      </button>`;
    }).join("")}</div>`;
  }

  function renderCell(ctx, player, room, cell) {
    const rules = ctx.houseRules;
    const thing = rules.thingAt(player, room.id, cell);
    const selected = ctx.house.selectedId;
    if (!thing) {
      return `<button type="button" class="house-cell ${selected ? "is-target" : ""}" data-action="house-cell" data-cell="${cell}" aria-label="Case ${cell + 1}, libre" ${selected ? "" : 'aria-disabled="true"'}></button>`;
    }
    if (!rules.itemById(thing.id)) {
      const icon = thing.id === "perch" && rules.houseDone(player) ? "🦜" : thing.icon;
      return `<span class="house-cell is-fixed" role="img" aria-label="Case ${cell + 1}, ${escapeHtml(thing.name)}">${icon}</span>`;
    }
    return `<button type="button" class="house-cell is-furniture ${thing.id === selected ? "is-selected" : ""}" data-action="house-select" data-item-id="${thing.id}" aria-pressed="${thing.id === selected}" aria-label="Case ${cell + 1}, ${escapeHtml(thing.name)}">${thing.icon}</button>`;
  }

  function renderInstruction(ctx, player) {
    const rules = ctx.houseRules;
    const item = ctx.house.selectedId && rules.itemById(ctx.house.selectedId);
    if (!item) {
      const text = (player.houseItems || []).length ? "Touche un meuble, puis la case où le poser." : "La maison est vide. Choisis un premier meuble chez Papi Rabot, plus bas.";
      return `<p class="hint house-instruction">${text}</p>`;
    }
    const place = rules.placeOf(player, item.id);
    return `<p class="hint house-instruction">${item.icon} ${escapeHtml(capital(item.name))} : touche une case libre.</p>
      ${place ? '<button class="btn btn-cream btn-small" type="button" data-action="house-store">Ranger dans la réserve</button>' : ""}`;
  }

  function renderReserve(ctx, player) {
    const stored = ctx.houseRules.storedItems(player);
    if (!stored.length) return "";
    return `<div class="house-reserve" role="group" aria-label="Meubles dans la réserve"><strong>Réserve</strong>${stored.map(function (item) {
      const selected = item.id === ctx.house.selectedId;
      return `<button type="button" class="house-item ${selected ? "is-selected" : ""}" data-action="house-select" data-item-id="${item.id}" aria-pressed="${selected}" aria-label="${escapeHtml(item.name)}">${item.icon}</button>`;
    }).join("")}</div>`;
  }

  function renderRoom(ctx, player, room) {
    const cells = Array.from({ length: ctx.houseRules.CELLS }, function (unused, cell) { return renderCell(ctx, player, room, cell); }).join("");
    return `<section class="panel-card mosaic-card" aria-labelledby="house-title">
      <h2 class="panel-tab" id="house-title"><span aria-hidden="true">🏡</span> La Maison du Chaton</h2>
      ${renderRoomTabs(ctx, player, room)}
      ${ctx.houseRules.houseDone(player) ? '<p class="mosaic-feedback is-correct">La maison est complète ! Papaye le perroquet s\'est installé au grenier. Ses livraisons sont juste au-dessus, et Papi Rabot a sorti ses trésors.</p>' : ""}
      <div class="house-grid house-grid--${room.id}" role="group" aria-label="${escapeHtml(room.name)}">${cells}</div>
      ${renderInstruction(ctx, player)}
      ${renderReserve(ctx, player)}
    </section>`;
  }

  function renderGuest(ctx, player, guest) {
    const rules = ctx.houseRules;
    const happy = rules.isHappy(player, guest.id);
    const wishes = happy ? `<p>« ${escapeHtml(guest.thanks)} »</p>` : `<ul>${guest.wishes.map(function (wish) {
      const granted = rules.wishGranted(player, guest, wish);
      return `<li class="${granted ? "is-granted" : ""}"><span aria-hidden="true">${granted ? "✓" : "○"}</span> ${escapeHtml(wish.text)}${granted ? '<span class="sr-only"> (fait)</span>' : ""}</li>`;
    }).join("")}</ul>`;
    return `<li class="house-guest ${happy ? "is-happy" : ""}"><img src="${PORTRAITS + guest.portrait}" alt=""><div><strong>${escapeHtml(guest.name)}${happy ? ' <span aria-label="satisfait">💛</span>' : ""}</strong>${wishes}</div></li>`;
  }

  function renderGuests(ctx, player, room) {
    const rules = ctx.houseRules;
    const next = rules.ROOMS[rules.ROOMS.indexOf(room) + 1];
    const goal = rules.roomDone(player, room.id) ? "Tous les invités de cette pièce sont contents. Tu peux la redécorer comme tu veux !"
      : "« À côté » veut dire juste à gauche, à droite, au-dessus ou en dessous. « Loin » veut dire dans la même pièce, mais pas à côté. Un invité content te donne une pièce-indice" + (next ? ". Trois invités contents ouvrent la pièce suivante." : ".");
    return `<section class="panel-card mosaic-card" aria-labelledby="house-guests-title">
      <h2 class="panel-tab" id="house-guests-title"><span aria-hidden="true">💌</span> Les invités</h2>
      <p>${goal}</p>
      <ul class="house-guests">${rules.guestsOf(room.id).map(function (guest) { return renderGuest(ctx, player, guest); }).join("")}</ul>
    </section>`;
  }

  function renderOffer(ctx, player, item, total) {
    const owned = ctx.houseRules.owns(player, item.id);
    return `<li><button type="button" class="house-offer ${owned ? "is-owned" : ""}" data-action="house-buy" data-item-id="${item.id}" ${ctx.houseRules.canBuy(player, item.id, total) ? "" : "disabled"}>
        <span aria-hidden="true">${item.icon}</span><strong>${escapeHtml(capital(item.name))}</strong><small>${owned ? "Chez toi" : "🧶 " + views.riddles.yarnText(item.price)}</small>
      </button></li>`;
  }

  // Bought furniture stays in the list, so that a double tap never buys the next one.
  function renderShop(ctx, player, room) {
    const rules = ctx.houseRules;
    const total = ctx.parrotRules.yarnLeft(player, ctx.riddleRules.totalYarn(player));
    const offers = rules.FURNITURE.filter(function (item) { return item.room === room.id; });
    const renderOffers = function (items) {
      return `<ul class="house-shop">${items.map(function (item) { return renderOffer(ctx, player, item, total); }).join("")}</ul>`;
    };
    const treasures = rules.houseDone(player)
      ? `<h3 class="house-treasures">Les trésors de Papi Rabot</h3>
      <p>Juste pour le plaisir des yeux ! Chaque pièce a les siens, et tu peux les poser où tu veux.</p>
      ${renderOffers(offers.filter(function (item) { return item.treasure; }))}`
      : '<p class="hint">Quand toute la maison sera terminée, Papi Rabot sortira ses trésors.</p>';
    return `<section class="panel-card mosaic-card" aria-labelledby="house-shop-title">
      <h2 class="panel-tab" id="house-shop-title"><span aria-hidden="true">🪚</span> Les meubles de Papi Rabot</h2>
      <p class="riddle-total"><b>🧶 ${views.riddles.yarnText(rules.yarnLeft(player, total))}</b><span>à dépenser</span></p>
      ${renderOffers(offers.filter(function (item) { return !item.treasure; }))}
      ${treasures}
      <p class="hint">Les pelotes d'or se gagnent au Salon des Énigmes.</p>
    </section>`;
  }

  views.house = {
    capital: capital,
    renderHouse: function (ctx, player) {
      if (ctx.parrot) return views.parrot.renderFlight(ctx, player);
      const room = ctx.houseRules.roomById(ctx.house.roomId);
      const routes = ctx.houseRules.houseDone(player) ? views.parrot.renderRoutes(ctx, player) : "";
      return routes + renderRoom(ctx, player, room) + renderGuests(ctx, player, room) + renderShop(ctx, player, room);
    }
  };
})(window);
