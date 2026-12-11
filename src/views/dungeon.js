(function (root) {
  "use strict";

  const views = root.GameViews = root.GameViews || {};
  const escapeHtml = views.common.escapeHtml;
  const characterView = views.character;

  function roomStyle() {
    return "background-image:url('assets/visuel/game/donjon/Salle_ (1).png')";
  }

  function renderRoom(ctx, room, player, movableIds) {
    if (!room) return '<div class="room empty" aria-hidden="true"></div>';
    const state = ctx.state;
    const occupiedBy = state.players.filter(function (candidate) { return candidate.roomId === room.id; });
    const isCurrent = player.roomId === room.id;
    const isLocked = room.kind === "victory" && !state.bossDefeated;
    const isAvailable = movableIds.indexOf(room.id) !== -1;
    const visited = player.visitedRooms.indexOf(room.id) !== -1;
    const doorSymbols = { north: "↑", east: "→", south: "↓", west: "←" };
    const status = isLocked ? "🔒" : (isCurrent ? "Ici" : (visited ? "✓" : ""));
    const title = `${room.name}. ${room.description} Portes : ${room.doors.map(function (door) { return ({ north: "haut", east: "droite", south: "bas", west: "gauche" })[door]; }).join(", ")}.`;
    return `
      <button class="room ${isCurrent ? "current" : ""} ${visited ? "visited" : ""} ${isLocked ? "locked" : ""} ${isAvailable ? "available" : ""}"
        type="button" style="grid-column:${room.x + 1};grid-row:${room.y + 1};${roomStyle()}"
        data-room-id="${room.id}" ${isAvailable ? "" : "disabled"} aria-label="${escapeHtml(title)}">
        ${status ? `<span class="room-status">${status}</span>` : ""}
        <span class="room-decoration decor-${room.kind}" aria-hidden="true"></span>
        <span class="room-icon" aria-hidden="true">${room.icon}</span>
        <span class="room-title">${escapeHtml(room.name)}</span>
        <span class="room-doors" aria-label="Portes">${room.doors.map(function (door) { return doorSymbols[door]; }).join(" ")}</span>
        <span class="room-pawns" aria-label="${occupiedBy.length} chaton${occupiedBy.length > 1 ? "s" : ""} dans la salle">
          ${occupiedBy.map(function (occupant) { return `<span title="${escapeHtml(occupant.name)}">🐱</span>`; }).join("")}
        </span>
      </button>`;
  }

  function renderBoard(ctx, player) {
    const state = ctx.state;
    const currentRoom = ctx.roomById(player.roomId);
    const movableIds = state.hasRolled && state.movementRemaining > 0
      ? ctx.rules.accessibleRooms(player, state, ctx.rooms)
      : [];
    const roomCells = [];
    for (let y = 0; y < 3; y += 1) {
      for (let x = 0; x < 5; x += 1) {
        roomCells.push(renderRoom(ctx, ctx.rooms.find(function (room) { return room.x === x && room.y === y; }), player, movableIds));
      }
    }
    const mobileRooms = ctx.rooms.map(function (room) {
      const isCurrent = player.roomId === room.id;
      const isAvailable = movableIds.indexOf(room.id) !== -1;
      if (!isCurrent && !isAvailable) return "";
      const status = isCurrent ? "📍 Tu es ici" : "✅ Tu peux entrer";
      const label = `${room.name}. ${isCurrent ? "Tu es ici" : "Tu peux entrer dans cette salle"}.`;
      return `
        <button class="mobile-room ${isCurrent ? "current" : ""} ${isAvailable ? "available" : ""}"
          type="button" style="${roomStyle()}" data-room-id="${room.id}" ${isAvailable ? "" : "disabled"} aria-label="${escapeHtml(label)}">
          <span class="mobile-room-art" style="${roomStyle()}" aria-hidden="true">
            <span class="room-decoration decor-${room.kind}"></span>
            <span class="mobile-room-icon">${room.icon}</span>
          </span>
          <span class="mobile-room-copy"><strong>${escapeHtml(room.name)}</strong><small>${status}</small></span>
          <span class="mobile-room-action" aria-hidden="true">${isAvailable ? "➡️" : ""}</span>
        </button>`;
    }).join("");
    return `
      <section class="board-card" aria-labelledby="board-title">
        <div class="board-heading">
          <div><p class="eyebrow">${escapeHtml(currentRoom && currentRoom.zone ? currentRoom.zone : "Donjon dans l'arbre à chat")}</p><h2 id="board-title">Où aller ?</h2></div>
          <p class="desktop-map-hint">${state.bossDefeated ? "La sortie est ouverte !" : "Trouve le Roi des Souris"}</p>
        </div>
        <div class="board-grid" aria-label="Plateau du donjon">${roomCells.join("")}</div>
        <div class="mobile-route">
          <p class="mobile-route-hint">${state.winner ? "Bravo ! Le royaume est sauvé."
            : state.hasRolled && state.movementRemaining > 0
            ? `Choisis une salle pour avancer (${state.movementRemaining} pas restant${state.movementRemaining === 1 ? "" : "s"}).`
            : state.hasRolled ? "Tu as fini tes déplacements. Termine ton tour !"
              : state.bossDefeated ? "Le Roi des Souris est vaincu ! Trouve la sortie."
                : "Lance le dé pour découvrir où tu peux aller."}</p>
          <div class="mobile-room-list">${mobileRooms}</div>
        </div>
        <div class="map-legend" aria-label="Légende">
          <span class="legend-chip">📚 Défi</span><span class="legend-chip">⚔️ Combat</span>
          <span class="legend-chip">🛍️ Boutique</span><span class="legend-chip">📜 Quête</span>
          <span class="legend-chip">🧶 Récompense</span><span class="legend-chip">🏆 Sortie</span>
        </div>
      </section>`;
  }

  views.dungeon = function (ctx) {
    const player = ctx.currentPlayer();
    return `
      <div class="game-layout" data-mobile-view="${ctx.mobileView}">
        ${renderBoard(ctx, player)}
        <aside class="sidebar">
          ${characterView.renderCharacterCard(ctx, player)}
          ${characterView.renderTeam(ctx)}
          ${characterView.renderInventory(ctx, player)}
          ${characterView.renderJournal(ctx)}
        </aside>
      </div>
      <div class="mobile-bottom-menu">
        ${characterView.renderMobileDock(ctx, player)}
        <nav class="mobile-nav" aria-label="Pages de la partie">
          ${[
            { id: "map", label: "Carte", icon: "🗺️" },
            { id: "cat", label: "Chaton", icon: "🐱" },
            { id: "team", label: "Équipe", icon: "👥" },
            { id: "items", label: "Sac", icon: "🎒" },
            { id: "journal", label: "Journal", icon: "📜" }
          ].map(function (tab) {
            const active = ctx.mobileView === tab.id;
            return `<button class="mobile-nav-button ${active ? "active" : ""}" type="button" data-action="mobile-view" data-view="${tab.id}" aria-current="${active ? "page" : "false"}">
              <span aria-hidden="true">${tab.icon}</span><small>${tab.label}</small>
            </button>`;
          }).join("")}
        </nav>
      </div>`;
  };
})(window);
