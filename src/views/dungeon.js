(function (root) {
  "use strict";

  const views = root.GameViews = root.GameViews || {};
  const escapeHtml = views.common.escapeHtml;
  const characterView = views.character;
  const doorDirections = {
    north: { x: 0, y: -1, opposite: "south", arrow: "↑", label: "haut" },
    east: { x: 1, y: 0, opposite: "west", arrow: "→", label: "droite" },
    south: { x: 0, y: 1, opposite: "north", arrow: "↓", label: "bas" },
    west: { x: -1, y: 0, opposite: "east", arrow: "←", label: "gauche" }
  };

  function roomStyle() {
    return "background-image:url('assets/visuel/game/donjon/Salle_ (1).png')";
  }

  function renderDoorMarkers(room) {
    return room.doors.map(function (direction) {
      const door = doorDirections[direction];
      return door
        ? `<span class="room-door-marker room-door-marker--${direction}" aria-hidden="true">${door.arrow}</span>`
        : "";
    }).join("");
  }

  function renderRoom(ctx, room, player, movableIds) {
    if (!room) return '<div class="room empty" aria-hidden="true"></div>';
    const state = ctx.state;
    const occupiedBy = state.players.filter(function (candidate) { return candidate.roomId === room.id; });
    const isCurrent = player.roomId === room.id;
    const isLocked = room.kind === "victory" && !state.bossDefeated;
    const isAvailable = movableIds.indexOf(room.id) !== -1;
    const visited = player.visitedRooms.indexOf(room.id) !== -1;
    const directions = room.doors.map(function (door) { return doorDirections[door] && doorDirections[door].label; }).filter(Boolean);
    const title = `${room.name}. ${room.description} Portes : ${directions.join(", ")}.`;
    const status = isLocked ? "🔒" : (isCurrent ? "Ici" : (isAvailable ? "➡️" : (visited ? "✓" : "")));
    return `
      <button class="room ${isCurrent ? "current" : ""} ${visited ? "visited" : ""} ${isLocked ? "locked" : ""} ${isAvailable ? "available" : ""}"
        type="button" style="grid-column:${room.x + 1};grid-row:${room.y + 1};${roomStyle()}"
        data-room-id="${room.id}" ${isAvailable ? "" : "disabled"} aria-label="${escapeHtml(title)}">
        ${status ? `<span class="room-status">${status}</span>` : ""}
        <span class="room-decoration decor-${room.kind}" aria-hidden="true"></span>
        <span class="room-icon" aria-hidden="true">${room.icon}</span>
        <span class="room-title">${escapeHtml(room.name)}</span>
        ${renderDoorMarkers(room)}
        <span class="room-pawns" aria-label="${occupiedBy.length} chaton${occupiedBy.length > 1 ? "s" : ""} dans la salle">
          ${occupiedBy.map(function (occupant) { return `<span title="${escapeHtml(occupant.name)}">🐱</span>`; }).join("")}
        </span>
      </button>`;
  }

  function roomActivity(ctx, room, player) {
    if (room.kind === "start") return { icon: "🎲", title: "L'entrée du donjon", text: "Lance le dé pour ouvrir les passages et choisir ton chemin." };
    if (room.kind === "quiz") return { icon: "✖️", title: "Défi de multiplication", text: room.description };
    if (room.kind === "mouse") return player.defeatedRooms.indexOf(room.id) !== -1
      ? { icon: "✅", title: "Salle sécurisée", text: "La souris a été vaincue. Tu peux continuer ton exploration." }
      : { icon: "🐭", title: "Une souris garde la salle", text: "Prépare-toi : le combat démarre dès que tu entres." };
    if (room.kind === "yarn") return { icon: player.visitedRooms.indexOf(room.id) !== -1 ? "✅" : "🧶", title: "La pelote porte-bonheur", text: player.visitedRooms.indexOf(room.id) !== -1 ? "Tu as trouvé la pelote et récupéré son cadeau." : room.description };
    if (room.kind === "shop") return { icon: "🐟", title: "La boutique à Poissons", text: "Choisis un objet et réussis le calcul pour marchander." };
    if (room.kind === "quest") return { icon: "📜", title: "L'épreuve des tables", text: player.unlockedTables.length >= 9 ? "Tu as maîtrisé toutes les tables !" : "Choisis une table et réponds à cinq calculs." };
    if (room.kind === "boss") return ctx.state.bossDefeated
      ? { icon: "✅", title: "Le Roi des Souris est vaincu", text: "Le chemin vers la sortie est ouvert." }
      : { icon: "👑", title: "Le Roi des Souris t'attend", text: "Prépare ton équipe avant d'entrer dans son antre." };
    if (room.kind === "victory") return { icon: "🏆", title: "La sortie du donjon", text: ctx.state.bossDefeated ? "Le royaume est sauvé : entre pour terminer l'aventure !" : "La sortie reste fermée tant que le Roi des Souris n'est pas vaincu." };
    if (room.kind === "magpie") return player.defeatedRooms.indexOf(room.id) !== -1
      ? { icon: "✅", title: "Le jardin est tranquille", text: "La Pie chapardeuse est partie. Tu as sécurisé les croquettes." }
      : { icon: "🐦", title: "Une pie chapardeuse !", text: "Entre dans le jardin pour protéger les croquettes." };
    return { icon: room.icon, title: room.name, text: room.description };
  }

  function roomExits(ctx, room, movableIds) {
    const connected = ctx.rules.connectedRooms(room.id, ctx.rooms);
    return room.doors.map(function (direction) {
      const door = doorDirections[direction];
      if (!door) return "";
      const target = ctx.rooms.find(function (candidate) {
        return candidate.x === room.x + door.x && candidate.y === room.y + door.y;
      });
      if (!target || connected.indexOf(target.id) === -1) return "";
      const available = movableIds.indexOf(target.id) !== -1;
      const locked = target.kind === "victory" && !ctx.state.bossDefeated;
      const helper = available ? "Tu peux y aller." : locked ? "La sortie est verrouillée." : ctx.state.hasRolled ? "Pas accessible pour ce déplacement." : "Lance le dé pour ouvrir ce passage.";
      return `<button class="room-exit room-exit--${direction} ${available ? "available" : ""} ${locked ? "locked" : ""}" type="button" data-room-id="${target.id}" ${available ? "" : "disabled"} aria-label="Porte vers ${escapeHtml(target.name)}. ${helper}">
        <span class="room-exit-arrow" aria-hidden="true">${locked ? "🔒" : door.arrow}</span>
        <span class="room-exit-label" aria-hidden="true">${door.label}</span>
      </button>`;
    }).join("");
  }

  function renderRoomScene(ctx, player, movableIds) {
    const room = ctx.roomById(player.roomId);
    if (!room) return "";
    const activity = roomActivity(ctx, room, player);
    const movementHint = ctx.state.challenge
      ? "Termine le défi affiché pour continuer ton aventure."
      : ctx.state.winner
        ? "Bravo ! Le royaume des Chatons est sauvé."
        : ctx.state.hasRolled && ctx.state.movementRemaining > 0
          ? `Il te reste ${ctx.state.movementRemaining} pas. Choisis une porte verte.`
          : ctx.state.hasRolled
            ? "Tu as terminé tes déplacements. Tu peux finir ton tour."
            : "Lance le dé pour découvrir les passages ouverts.";
    return `
      <section class="room-screen" aria-labelledby="room-screen-title">
        <div class="room-screen-heading">
          <div><p class="eyebrow">${escapeHtml(room.zone || "Donjon dans l'Arbre à Chat")}</p><h2 id="room-screen-title">${escapeHtml(room.name)}</h2></div>
          <button class="btn btn-small room-plan-button" type="button" data-action="mobile-view" data-view="map">🗺️ Voir le plan</button>
        </div>
        <div class="current-room-scene" style="${roomStyle()}" aria-label="Salle carrée : ${escapeHtml(room.name)}">
          <span class="room-scene-wash" aria-hidden="true"></span>
          <span class="room-decoration decor-${room.kind}" aria-hidden="true"></span>
          <span class="room-scene-object" aria-hidden="true">${room.icon}</span>
          <div class="room-exits" aria-label="Portes de la salle">${roomExits(ctx, room, movableIds)}</div>
        </div>
        <article class="room-object-card">
          <span class="room-object-icon" aria-hidden="true">${activity.icon}</span>
          <div><strong>${escapeHtml(activity.title)}</strong><p>${escapeHtml(activity.text)}</p></div>
        </article>
        <p class="room-movement-hint">${escapeHtml(movementHint)}</p>
      </section>`;
  }

  function renderBoard(ctx, player, movableIds) {
    const state = ctx.state;
    const currentRoom = ctx.roomById(player.roomId);
    const roomCells = [];
    for (let y = 0; y < 3; y += 1) {
      for (let x = 0; x < 5; x += 1) {
        roomCells.push(renderRoom(ctx, ctx.rooms.find(function (room) { return room.x === x && room.y === y; }), player, movableIds));
      }
    }
    const mapHint = state.challenge ? "Termine le défi affiché avant de reprendre l'exploration."
      : state.winner ? "Bravo ! Le royaume est sauvé."
        : state.hasRolled && state.movementRemaining > 0
          ? `Choisis une salle verte pour avancer (${state.movementRemaining} pas restant${state.movementRemaining === 1 ? "" : "s"}).`
          : state.hasRolled ? "Tes déplacements sont terminés. Termine ton tour !"
            : state.bossDefeated ? "Le Roi des Souris est vaincu ! Trouve la sortie."
              : "Voici tout le donjon. Les portes vertes sont accessibles après le lancer.";
    return `
      <section class="board-card" aria-labelledby="board-title">
        <div class="board-heading">
          <div><p class="eyebrow">${escapeHtml(currentRoom && currentRoom.zone ? currentRoom.zone : "Donjon dans l'arbre à chat")}</p><h2 id="board-title">Plan du donjon</h2></div>
          <button class="btn btn-small room-plan-close" type="button" data-action="mobile-view" data-view="room">↩️ Fermer le plan</button>
          <p class="desktop-map-hint">${state.bossDefeated ? "La sortie est ouverte !" : "Trouve le Roi des Souris"}</p>
        </div>
        <p class="mobile-map-hint">${mapHint}</p>
        <div class="board-grid" aria-label="Carte complète du donjon">${roomCells.join("")}</div>
        <div class="map-legend" aria-label="Légende">
          <span class="legend-chip">📍 Ta salle</span><span class="legend-chip">🟢 Accessible</span>
          <span class="legend-chip">📚 Défi</span><span class="legend-chip">⚔️ Combat</span>
          <span class="legend-chip">🛍️ Boutique</span><span class="legend-chip">🏆 Sortie</span>
        </div>
      </section>`;
  }

  views.dungeon = function (ctx) {
    const player = ctx.currentPlayer();
    const movableIds = !ctx.state.challenge && !ctx.state.winner && ctx.state.hasRolled && ctx.state.movementRemaining > 0
      ? ctx.rules.accessibleRooms(player, ctx.state, ctx.rooms)
      : [];
    return `
      <div class="game-layout" data-mobile-view="${ctx.mobileView}">
        ${renderBoard(ctx, player, movableIds)}
        ${renderRoomScene(ctx, player, movableIds)}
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
            { id: "room", label: "Salle", icon: "🚪" },
            { id: "map", label: "Plan", icon: "🗺️" },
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
