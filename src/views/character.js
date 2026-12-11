(function (root) {
  "use strict";

  const views = root.GameViews = root.GameViews || {};
  const escapeHtml = views.common.escapeHtml;

  function renderPlayerRow(ctx, player, index) {
    return `
      <div class="player-row ${index === ctx.state.currentPlayer ? "active" : ""}">
        <img src="${player.image}" alt="" loading="lazy">
        <div class="player-row-copy">
          <strong>${escapeHtml(player.name)}</strong>
          <small>${escapeHtml(player.jobName || "Aventurier")}</small>
          <span>Niv. ${player.level || 1} · ${player.hp}/${player.maxHp} PV · ${player.gold} 💰</span>
        </div>
      </div>`;
  }

  function renderItemActions(ctx, player) {
    return ctx.items.filter(function (item) { return item.effect === "heal" && ctx.inventoryCount(player, item.id) > 0; })
      .map(function (item) {
        const canUse = player.hp < player.maxHp;
        return `<button class="btn btn-small" type="button" data-action="use-item" data-item="${item.id}" ${canUse ? "" : "disabled"}>${item.icon} ${escapeHtml(item.name)} ×${ctx.inventoryCount(player, item.id)}</button>`;
      }).join("");
  }

  function turnStatus(ctx, player) {
    const state = ctx.state;
    return state.winner
      ? "La partie est terminée."
      : state.challenge
        ? "Résous le défi affiché pour continuer."
        : state.hasRolled
          ? state.movementRemaining > 0
            ? `Dé ${state.lastRoll} : choisis une porte ouverte. Pas restants : ${state.movementRemaining}.`
            : "Tes déplacements sont terminés. Termine ton tour."
          : player.turnsLost > 0
            ? "Ce tour est perdu après le combat. Termine-le pour passer au suivant."
            : "À toi de jouer : lance le dé pour avancer.";
  }

  function renderMobileDock(ctx, player) {
    const state = ctx.state;
    return `
      <nav class="mobile-dock" aria-label="Actions du tour">
        <p class="mobile-dock-message">${escapeHtml(turnStatus(ctx, player))}</p>
        <div class="mobile-dock-actions">
          <button class="btn btn-primary" type="button" data-action="roll" ${state.hasRolled || state.challenge || state.winner ? "disabled" : ""}>🎲 Lancer le dé</button>
          <button class="btn btn-green" type="button" data-action="end-turn" ${!state.hasRolled || state.challenge || state.winner ? "disabled" : ""}>Finir mon tour</button>
        </div>
        <div class="mobile-dock-items">${renderItemActions(ctx, player)}</div>
      </nav>`;
  }

  function renderCharacterCard(ctx, player) {
    const room = ctx.roomById(player.roomId);
    const status = turnStatus(ctx, player);
    return `
      <section class="sidebar-card" data-mobile-section="cat">
        <div class="turn-bar"><strong>Tour ${ctx.state.turnNumber}</strong><span class="dice-display" aria-label="${ctx.state.lastRoll ? "Dernier lancer : " + ctx.state.lastRoll : "Dé"}">${ctx.state.lastRoll || "🎲"}</span></div>
        <div class="active-player">
          <img src="${player.image}" alt="Portrait de ${escapeHtml(player.name)}">
          <div><h3>${escapeHtml(player.name)}</h3><p class="character-job">${escapeHtml(player.jobName || "Aventurier")}</p><p>${escapeHtml(room.name)}</p></div>
        </div>
        <div class="character-flavor">
          <img src="${player.jobImage || ""}" alt="" loading="lazy">
          <div><strong>${escapeHtml(player.jobName || "Aventurier")}</strong><span>${escapeHtml(player.jobDescription || "Un chaton prêt à explorer.")} Ce costume est décoratif : pas de pouvoir spécial pour le moment.</span></div>
        </div>
        <div class="stat-line"><span>❤️ Points de vie</span><span>${player.hp} / ${player.maxHp}</span></div>
        <div class="meter" role="progressbar" aria-label="Points de vie" aria-valuenow="${player.hp}" aria-valuemin="0" aria-valuemax="${player.maxHp}"><div class="meter-fill" style="width:${Math.max(0, player.hp / player.maxHp * 100)}%"></div></div>
        <div class="stat-line"><span>💰 Pièces d'or</span><span>${player.gold}</span></div>
        <div class="meter" role="progressbar" aria-label="Pièces d'or" aria-valuenow="${player.gold}" aria-valuemin="0" aria-valuemax="250"><div class="meter-fill gold-fill" style="width:${Math.min(100, player.gold / 250 * 100)}%"></div></div>
        <p class="turn-message" id="turn-message">${status}</p>
        <div class="turn-controls">
          <button class="btn btn-primary" type="button" data-action="roll" ${ctx.state.hasRolled || ctx.state.challenge || ctx.state.winner ? "disabled" : ""}>🎲 Lancer le dé</button>
          <button class="btn btn-green" type="button" data-action="end-turn" ${!ctx.state.hasRolled || ctx.state.challenge || ctx.state.winner ? "disabled" : ""}>Terminer le tour</button>
          ${renderItemActions(ctx, player)}
        </div>
      </section>`;
  }

  function renderTeam(ctx) {
    return `<section class="sidebar-card" data-mobile-section="team"><h2>Équipe</h2><div class="player-list">${ctx.state.players.map(function (player, index) {
      return renderPlayerRow(ctx, player, index);
    }).join("")}</div></section>`;
  }

  function renderInventory(ctx, player) {
    return `
      <section class="sidebar-card" data-mobile-section="items">
        <h2>Badges & objets</h2>
        <div class="badge-list">${player.badges.length ? player.badges.map(function (name) { return `<span class="badge-chip">🏅 ${escapeHtml(name)}</span>`; }).join("") : '<span class="hint">Aucun badge pour le moment.</span>'}</div>
        <div class="inventory-list">${Object.keys(player.inventory).filter(function (itemId) { return player.inventory[itemId] > 0; }).map(function (itemId) {
          const item = ctx.items.find(function (candidate) { return candidate.id === itemId; });
          return item ? `<span class="inventory-chip">${item.icon} ${escapeHtml(item.name)} ×${player.inventory[itemId]}</span>` : `<span class="inventory-chip">👑 Couronne légendaire</span>`;
        }).join("")}</div>
      </section>`;
  }

  function renderJournal(ctx) {
    return `<section class="sidebar-card log-card" data-mobile-section="journal"><h2>Journal d'aventure</h2><ul class="log-list">${ctx.state.log.slice(-12).reverse().map(function (line) { return `<li>${escapeHtml(line)}</li>`; }).join("")}</ul></section>`;
  }

  views.character = {
    renderPlayerRow: renderPlayerRow,
    renderItemActions: renderItemActions,
    renderMobileDock: renderMobileDock,
    renderCharacterCard: renderCharacterCard,
    renderTeam: renderTeam,
    renderInventory: renderInventory,
    renderJournal: renderJournal
  };
})(window);
