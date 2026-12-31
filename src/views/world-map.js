// The map of the kingdom, opened by « Voyager »: every village with what it holds, and the trips.
(function (root) {
  "use strict";

  const views = root.GameViews = root.GameViews || {};
  const escapeHtml = views.common.escapeHtml;
  const PLACE_ICONS = { workshop: "🐭", quay: "⛵", post: "📦", silo: "🥣", salon: "🕵️", house: "🏡" };

  function percent(value, total) {
    return Math.round(value / total * 1000) / 10 + "%";
  }

  // What the child already finds in a village, and how many places are still to be opened there.
  function villageContent(ctx, village, player) {
    const games = ctx.miniGames ? ctx.miniGames.GAMES.filter(function (game) { return ctx.miniGames.villagePlace(game, village); }) : [];
    const openGames = ctx.miniGames ? ctx.miniGames.gamesForVillage(village, player) : [];
    const places = village.places || [];
    const openPlaces = places.map(function (place) { return ctx.rules.villagePlace(village, place.kind, player, ctx.placeDefaults); }).filter(Boolean);
    const dungeon = ctx.dungeons[village.dungeonId];
    return {
      entries: [
        village.shopIds.length ? { icon: "🧺", name: "Le marché" } : null,
        { icon: village.tavern.icon || "🏡", name: village.tavern.name },
        village.classroom ? { icon: "🏫", name: "La salle de classe" } : null
      ].concat(
        openPlaces.map(function (place) { return { icon: PLACE_ICONS[place.kind], name: place.name }; }),
        openGames.map(function (game) { return { icon: game.icon, name: ctx.miniGames.villagePlace(game, village).name }; }),
        { icon: dungeon.icon, name: dungeon.name, done: Boolean(player.completedDungeons[village.dungeonId]) }
      ).filter(Boolean),
      closed: places.length - openPlaces.length + games.length - openGames.length
    };
  }

  function renderPanel(ctx, village, player) {
    const here = village.id === ctx.village.id;
    const open = here || ctx.rules.villageUnlocked(village, player);
    if (!open) {
      return `<section class="world-panel is-locked" id="world-panel" aria-labelledby="world-panel-title">
        <h2 id="world-panel-title">🔒 ${escapeHtml(village.name)}</h2>
        <p>${escapeHtml(village.unlock.hint)}</p>
      </section>`;
    }
    const content = villageContent(ctx, village, player);
    const trip = village.travelText || "Le bateau t'attend au quai.";
    return `<section class="world-panel" id="world-panel" aria-labelledby="world-panel-title">
      <h2 id="world-panel-title">${village.icon} ${escapeHtml(village.name)}</h2>
      <p>${here ? "Tu es ici." : escapeHtml(trip)}</p>
      <ul class="world-places">
        ${content.entries.map(function (entry) { return `<li><span aria-hidden="true">${entry.icon}</span> ${escapeHtml(entry.name)}${entry.done ? ' <b aria-label="donjon terminé">✓</b>' : ""}</li>`; }).join("")}
        ${content.closed ? `<li class="is-closed"><span aria-hidden="true">✨</span> ${content.closed === 1 ? "1 lieu" : content.closed + " lieux"} à découvrir</li>` : ""}
      </ul>
      ${here
        ? '<button class="btn btn-cream" type="button" data-action="world-close">Voir le plan du village</button>'
        : `<button class="btn btn-green" type="button" data-action="travel" data-village-id="${village.id}">Partir pour ${escapeHtml(village.name)}</button>`}
    </section>`;
  }

  function renderVillageButton(ctx, village, player, selectedId) {
    const kingdom = views.mapDrawings.KINGDOM;
    const spot = kingdom.spots[village.id];
    const here = village.id === ctx.village.id;
    const open = here || ctx.rules.villageUnlocked(village, player);
    const status = here ? ", tu es ici" : open ? "" : ", fermé";
    return `<button class="map-place world-village world-village--${village.id}${open ? "" : " is-locked"}" type="button" data-action="world-select" data-village-id="${village.id}" aria-pressed="${village.id === selectedId}" style="left:${percent(spot.x, kingdom.width)};top:${percent(spot.y, kingdom.height)};width:${percent(spot.width, kingdom.width)}" aria-label="${escapeHtml(village.name + status)}">
      <span class="map-place-art" aria-hidden="true">${views.mapDrawings.landmark(village.id)}${open ? "" : `<span class="world-clouds">${views.mapDrawings.clouds}</span><span class="world-lock">🔒</span>`}</span>
      <span class="map-place-label" aria-hidden="true">${escapeHtml(village.shortName)}</span>
    </button>`;
  }

  views.worldMap = function (ctx, player, selectedId) {
    const kingdom = views.mapDrawings.KINGDOM;
    const selected = ctx.villages.find(function (village) { return village.id === selectedId; }) || ctx.village;
    const home = kingdom.spots[ctx.village.id];
    return `<section class="village-map-view" aria-labelledby="map-title">
      ${views.common.renderRibbon("Le Royaume", { icon: "🧭", id: "map-title", back: { action: "world-close", label: "Retour au plan du village" } })}
      <div class="illustrated-map" style="aspect-ratio:${kingdom.width} / ${kingdom.height}">
        ${kingdom.scenery}
        ${ctx.villages.map(function (village) { return renderVillageButton(ctx, village, player, selected.id); }).join("")}
        <img class="map-kitten" data-map-kitten src="${escapeHtml(views.common.heroPortrait(player))}" alt="" style="left:${percent(home.x - 42, kingdom.width)};top:${percent(home.y + 4, kingdom.height)}">
      </div>
      ${renderPanel(ctx, selected, player)}
    </section>`;
  };
})(window);
