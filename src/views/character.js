(function (root) {
  "use strict";

  const views = root.GameViews = root.GameViews || {};
  const common = views.common;
  const escapeHtml = common.escapeHtml;
  const XP_PER_LEVEL = 50;
  const logIcons = [
    [/est vaincu, revient|perd son tour/, "💫"],
    [/lance le dé/, "🎲"],
    [/est vaincu !/, "🏆"],
    [/Mauvaise réponse|Calcul incorrect|Temps écoulé/, "❌"],
    [/Bonne réponse|réussie|Révision/, "✅"],
    [/riposte|attaque|Calcul exact/, "⚔️"],
    [/[Qq]uête/, "📜"],
    [/acheté|Aucun objet|marchandage/, "🛍️"],
    [/pelote/, "🧶"],
    [/utilise/, "💚"],
    [/niveau/, "⭐"],
    [/entre dans|explorer|village|portes|tour de/, "🚪"]
  ];

  function levelProgress(player) {
    const xp = player.xp || 0;
    return { level: player.level || 1, current: xp % XP_PER_LEVEL, max: XP_PER_LEVEL };
  }

  function renderXpBar(player) {
    const progress = levelProgress(player);
    return `<div class="xp-bar" role="progressbar" aria-label="Expérience" aria-valuenow="${progress.current}" aria-valuemin="0" aria-valuemax="${progress.max}">
      <span style="width:${progress.current / progress.max * 100}%"></span><b>${progress.current} / ${progress.max} XP</b>
    </div>`;
  }

  function renderItemActions(ctx, player) {
    return ctx.items.filter(function (item) { return item.effect === "heal" && ctx.inventoryCount(player, item.id) > 0; })
      .map(function (item) {
        const canUse = player.hp < player.maxHp;
        return `<button class="btn btn-cream btn-small" type="button" data-action="use-item" data-item="${item.id}" ${canUse ? "" : "disabled"}>${item.icon} ${escapeHtml(item.name)} ×${ctx.inventoryCount(player, item.id)}</button>`;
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
            ? `Dé ${state.lastRoll} : il te reste ${state.movementRemaining} pas. Choisis une flèche verte.`
            : "Tes déplacements sont terminés. Termine ton tour."
          : player.turnsLost > 0
            ? "Ce tour est perdu après le combat. Termine-le pour passer au suivant."
            : "À toi de jouer : lance le dé pour avancer.";
  }

  function renderTurnActions(ctx, player) {
    const state = ctx.state;
    return `<div class="turn-actions">
      <p class="turn-hint">${escapeHtml(turnStatus(ctx, player))}</p>
      <div class="turn-buttons">
        <button class="btn btn-orange" type="button" data-action="roll" ${state.hasRolled || state.challenge || state.winner ? "disabled" : ""}>🎲 Lancer le dé</button>
        <button class="btn btn-green" type="button" data-action="end-turn" ${!state.hasRolled || state.challenge || state.winner ? "disabled" : ""}>Finir mon tour</button>
      </div>
    </div>`;
  }

  function renderCatSheet(ctx, player) {
    const room = ctx.roomById(player.roomId);
    const healButtons = renderItemActions(ctx, player);
    return `<section class="panel-card cat-sheet" aria-labelledby="cat-sheet-title">
      <h2 class="panel-tab" id="cat-sheet-title">Tour ${ctx.state.turnNumber}</h2>
      <div class="cat-sheet-identity">
        <span class="cat-sheet-portrait"><img src="${escapeHtml(player.jobImage || player.image)}" alt="Portrait de ${escapeHtml(player.name)}"></span>
        <div>
          <strong class="cat-sheet-name">${escapeHtml(player.name)}</strong>
          <span class="cat-sheet-line">🎖️ ${escapeHtml(player.jobName || "Aventurier")}</span>
          <span class="cat-sheet-line">📍 ${escapeHtml(room ? room.name : "Village")}</span>
        </div>
      </div>
      ${renderXpBar(player)}
      <ul class="cat-sheet-stats">
        <li><span aria-hidden="true">❤️</span>${player.hp} / ${player.maxHp} PV</li>
        <li>${common.coin()}${player.gold} pièces</li>
        <li><span aria-hidden="true">⭐</span>Niveau ${player.level || 1}</li>
        <li><span aria-hidden="true">🏅</span>${player.badges.length} badge${player.badges.length > 1 ? "s" : ""}</li>
      </ul>
      <p class="cat-sheet-note">${escapeHtml(player.jobDescription || "Un chaton prêt à explorer.")} Son costume est décoratif : pas de pouvoir spécial pour le moment.</p>
      ${healButtons ? `<div class="chip-row" aria-label="Objets de soin">${healButtons}</div>` : ""}
    </section>`;
  }

  function renderTeam(ctx) {
    const player = ctx.currentPlayer();
    return `<section class="team-view" aria-labelledby="team-title">
      ${common.renderRibbon("Mon Équipe", { id: "team-title" })}
      <div class="team-hero">
        <div class="sunburst" aria-hidden="true"></div>
        <img class="team-hero-cat" src="${escapeHtml(player.jobImage || player.image)}" alt="${escapeHtml(player.name)}, ${escapeHtml(player.jobName || "aventurier")}">
        <span class="level-badge"><small>Niveau</small>${player.level || 1}</span>
      </div>
      <div class="name-plate">
        <strong>${escapeHtml(player.name)}</strong>
        <small>${escapeHtml(player.jobName || "Aventurier")}</small>
        ${renderXpBar(player)}
      </div>
      <ul class="team-roster" aria-label="Chatons de l'équipe">
        ${ctx.state.players.map(function (teamPlayer, index) {
          const active = index === ctx.state.currentPlayer;
          return `<li class="team-member ${active ? "active" : ""}"${active ? ' aria-current="true"' : ""}>
            <img src="${escapeHtml(teamPlayer.jobImage || teamPlayer.image)}" alt="">
            <span>${escapeHtml(teamPlayer.name)}</span>
            <small>❤️ ${teamPlayer.hp}/${teamPlayer.maxHp}</small>
          </li>`;
        }).join("")}
      </ul>
    </section>`;
  }

  function bagEntries(ctx, player) {
    return Object.keys(player.inventory).filter(function (itemId) { return player.inventory[itemId] > 0; }).map(function (itemId) {
      const item = ctx.items.find(function (candidate) { return candidate.id === itemId; });
      return item
        ? { id: itemId, icon: item.icon, name: item.name, description: item.description, count: player.inventory[itemId], heal: item.effect === "heal" }
        : { id: itemId, icon: "👑", name: "Couronne légendaire", description: "Le trésor du Roi des Souris.", count: player.inventory[itemId], heal: false };
    });
  }

  function renderBag(ctx, player) {
    const entries = bagEntries(ctx, player);
    const selected = entries.find(function (entry) { return entry.id === ctx.selectedItemId; }) || entries[0];
    const detail = selected
      ? `<article class="item-detail" aria-live="polite">
          <span class="item-detail-icon" aria-hidden="true">${selected.icon}</span>
          <div><strong>${escapeHtml(selected.name)}</strong><p>${escapeHtml(selected.description)}</p></div>
          ${selected.heal ? `<button class="btn btn-green btn-small" type="button" data-action="use-item" data-item="${selected.id}" ${player.hp < player.maxHp ? "" : "disabled"}>Utiliser</button>` : ""}
        </article>`
      : '<p class="empty-state">Ton sac est vide. Achète des objets au marché ou gagne-les dans le donjon.</p>';
    return `<section class="bag-view" aria-labelledby="bag-title">
      ${common.renderRibbon("Mon Sac", { id: "bag-title" })}
      <div class="panel-card">
        ${entries.length ? `<div class="bag-grid">${entries.map(function (entry) {
          const active = selected && entry.id === selected.id;
          return `<button class="bag-slot ${active ? "active" : ""}" type="button" data-action="select-item" data-item="${entry.id}" aria-pressed="${active}" aria-label="${escapeHtml(entry.name)}, ${entry.count}">
            <span aria-hidden="true">${entry.icon}</span><b aria-hidden="true">×${entry.count}</b>
          </button>`;
        }).join("")}</div>` : ""}
        ${detail}
        <h2 class="section-title">Badges</h2>
        <div class="chip-row">${player.badges.length
          ? player.badges.map(function (name) { return `<span class="badge-chip">🏅 ${escapeHtml(name)}</span>`; }).join("")
          : '<span class="hint">Aucun badge pour le moment. Réussis une épreuve de table au Trésor Royal.</span>'}</div>
      </div>
    </section>`;
  }

  function logIcon(line) {
    const match = logIcons.find(function (entry) { return entry[0].test(line); });
    return match ? match[1] : "🐾";
  }

  function renderJournal(ctx) {
    return `<section class="journal-view" aria-labelledby="journal-title">
      ${common.renderRibbon("Journal", { id: "journal-title" })}
      <div class="journal-book">
        <h2 class="journal-heading">Journal d'aventure</h2>
        <ul class="journal-list">${ctx.state.log.slice(-15).reverse().map(function (line) {
          return `<li><span aria-hidden="true">${logIcon(line)}</span>${escapeHtml(line)}</li>`;
        }).join("")}</ul>
      </div>
    </section>`;
  }

  views.character = {
    renderItemActions: renderItemActions,
    renderTurnActions: renderTurnActions,
    renderCatSheet: renderCatSheet,
    renderTeam: renderTeam,
    renderBag: renderBag,
    renderJournal: renderJournal,
    logIcon: logIcon
  };
})(window);
