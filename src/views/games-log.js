(function (root) {
  "use strict";

  const views = root.GameViews = root.GameViews || {};
  const common = views.common;
  const escapeHtml = common.escapeHtml;

  function plural(count, singular, pluralForm) {
    return count + " " + (count > 1 ? pluralForm : singular);
  }

  // Names of the villages where a place (workshop, quay...) is open for this kitten.
  function openPlaces(ctx, player, kind) {
    return ctx.villages.filter(function (village) {
      return ctx.rules.villageUnlocked(village, player) && ctx.rules.villagePlace(village, kind, player);
    }).map(function (village) { return village.shortName; });
  }

  // One entry per game with numbered levels, all kept in player[field] as { levelId: times }.
  function levelGame(ctx, player, options) {
    const done = options.levels.filter(function (level) { return player[options.field][level.id] > 0; }).length;
    return {
      icon: options.icon, name: options.name, where: openPlaces(ctx, player, options.kind),
      done: done, total: options.levels.length, text: plural(done, options.one, options.many)
    };
  }

  function merchantGames(ctx, player) {
    return ctx.miniGames.GAMES.map(function (game) {
      const villages = ctx.villages.filter(function (village) {
        if (!ctx.rules.villageUnlocked(village, player)) return false;
        const shops = ctx.shops.filter(function (shop) { return village.shopIds.indexOf(shop.id) !== -1; });
        return ctx.miniGames.gamesForVillage(village, player).indexOf(game) !== -1 ||
          shops.some(function (shop) { return ctx.miniGames.gamesForShop(shop, player).indexOf(game) !== -1; });
      });
      return { icon: game.icon, name: game.name, where: villages.map(function (village) { return village.shortName; }), text: "Joue quand tu veux !" };
    });
  }

  // Every mini-game: where it is played and what the kitten has done there. It is closed while "where" is empty.
  function entries(ctx, player) {
    const beaten = ctx.shops.filter(function (shop) { return player.cardWins[shop.id] > 0; }).length;
    const solved = ctx.riddleRules.solvedLevels(player).length;
    const guests = ctx.houseRules.GUESTS.filter(function (guest) { return ctx.houseRules.isHappy(player, guest.id); }).length;
    const parcels = player.parrotDone.length;
    const house = openPlaces(ctx, player, "house");
    return [
      {
        icon: "🎴", name: "Le royaume des territoires", done: beaten, total: ctx.shops.length, text: plural(beaten, "commerçant battu", "commerçants battus") + " aux cartes",
        where: ctx.cardsRules.unlocked(player) ? ["Toutes les boutiques"] : []
      },
      levelGame(ctx, player, { icon: "🐭", name: "Les mosaïques", kind: "workshop", field: "completedMosaics", levels: ctx.mosaicRules.LEVELS, one: "mosaïque terminée", many: "mosaïques terminées" }),
      levelGame(ctx, player, { icon: "⛵", name: "Les cargaisons", kind: "quay", field: "completedCargo", levels: ctx.cargoRules.LEVELS, one: "chargement réussi", many: "chargements réussis" }),
      levelGame(ctx, player, { icon: "📦", name: "Les livraisons", kind: "post", field: "completedDeliveries", levels: ctx.deliveryRules.LEVELS, one: "tournée réussie", many: "tournées réussies" }),
      levelGame(ctx, player, {
        icon: "🥣", name: "La Pluie de Croquettes", kind: "silo", field: "completedCroquettes",
        levels: ctx.croquettesRules.LEVELS.filter(function (level) { return level.goal !== "endless"; }), one: "niveau réussi", many: "niveaux réussis"
      }),
      {
        icon: "🕵️", name: "Le Salon des Énigmes", where: openPlaces(ctx, player, "salon"),
        done: solved, total: ctx.riddleRules.LEVELS.length, text: plural(solved, "énigme résolue", "énigmes résolues")
      },
      { icon: "🏡", name: "La Maison du Chaton", where: house, done: guests, total: ctx.houseRules.GUESTS.length, text: plural(guests, "invité heureux", "invités heureux") },
      { icon: "🦜", name: "Le perroquet messager", where: ctx.houseRules.houseDone(player) ? house : [], done: parcels, total: ctx.parrotRules.LEVELS.length, text: plural(parcels, "colis livré", "colis livrés") }
    ].concat(merchantGames(ctx, player));
  }

  function renderEntry(entry) {
    if (!entry.where.length) {
      return `<li class="game-log-row is-locked"><span class="game-log-icon" aria-hidden="true">🔒</span>
        <div><strong>${escapeHtml(entry.name)}</strong><small>Continue l'aventure pour y jouer.</small></div></li>`;
    }
    const complete = entry.total && entry.done === entry.total;
    return `<li class="game-log-row ${complete ? "is-complete" : ""}"><span class="game-log-icon" aria-hidden="true">${entry.icon}</span>
      <div>
        <strong>${escapeHtml(entry.name)}</strong>
        <small>${complete ? "🏆 " : ""}${escapeHtml(entry.text)}</small>
        ${entry.total ? `<span class="game-log-bar" aria-hidden="true"><i style="width:${entry.done / entry.total * 100}%"></i></span>` : ""}
        <small class="game-log-where">📍 ${escapeHtml(entry.where.join(", "))}</small>
      </div>
      ${entry.total ? `<b>${entry.done}/${entry.total}</b>` : ""}</li>`;
  }

  // The games already open first, then the ones to discover.
  function render(ctx, player) {
    const all = entries(ctx, player);
    const open = all.filter(function (entry) { return entry.where.length; });
    const closed = all.filter(function (entry) { return !entry.where.length; });
    return `<div class="panel-card"><ul class="game-log">${open.concat(closed).map(renderEntry).join("")}</ul></div>`;
  }

  views.gamesLog = {
    entries: entries,
    openCount: function (ctx, player) { return entries(ctx, player).filter(function (entry) { return entry.where.length; }).length; },
    render: render
  };
})(window);
