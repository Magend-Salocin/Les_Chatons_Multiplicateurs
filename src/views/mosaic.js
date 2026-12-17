// Atelier des Mosaïques: list of the ten mosaics, then counting, team choice, run and reward.
(function (root) {
  "use strict";

  const views = root.GameViews = root.GameViews || {};
  const common = views.common;
  const escapeHtml = common.escapeHtml;
  const MOUSE_STATUS = { ready: "Prête", move: "Cherche", remove: "Efface", wait: "Attend", done: "A fini" };

  function plural(count, singular, pluralForm) {
    return count + " " + (count > 1 ? pluralForm : singular);
  }

  function levelById(ctx, id) {
    return ctx.mosaicRules.LEVELS.find(function (level) { return level.id === id; });
  }

  function lockHint(ctx, level) {
    if (level.table) return "Gagne la table de " + level.table + " pour l'ouvrir.";
    const previous = ctx.mosaicRules.LEVELS[ctx.mosaicRules.LEVELS.indexOf(level) - 1];
    return "Termine « " + previous.name + " » pour l'ouvrir.";
  }

  function renderLevelList(ctx, player) {
    const rules = ctx.mosaicRules;
    const rows = rules.LEVELS.map(function (level) {
      const open = rules.levelUnlocked(level, player);
      const done = (player.completedMosaics || {})[level.id] || 0;
      const subtitle = !open ? lockHint(ctx, level)
        : (level.table ? "Table de " + level.table : "Révision de toutes les tables") + (done ? " · ✓ terminée" + (done > 1 ? " " + done + " fois" : "") : "");
      return `<button class="mosaic-level ${done ? "is-done" : ""}" type="button" data-action="mosaic-open" data-level-id="${level.id}" ${open ? "" : "disabled"}>
        <span class="mosaic-level-icon" aria-hidden="true">${open ? level.icon : "🔒"}</span>
        <span class="mosaic-level-copy"><strong>${rules.levelNumber(level)}. ${escapeHtml(level.name)}</strong><small>${escapeHtml(subtitle)}</small></span>
        <span class="chevron-button" aria-hidden="true">›</span>
      </button>`;
    }).join("");
    return `<section class="panel-card mosaic-card" aria-labelledby="mosaic-list-title">
      <h2 class="panel-tab" id="mosaic-list-title"><span aria-hidden="true">🐭</span> La Grande Dépixelisation</h2>
      <p>Compte les pixels, choisis 4 souris parmi les 20 de la réserve, puis regarde-les effacer la mosaïque. Chaque souris efface seulement sa couleur et ne passe jamais à travers un pixel.</p>
      <div class="mosaic-level-list">${rows}</div>
    </section>`;
  }

  function askedCells(question) {
    const cells = {};
    if (!question) return cells;
    for (let r = 0; r < question.rows; r += 1) {
      for (let c = 0; c < question.columns; c += 1) cells[(question.r + r + 1) + "," + (question.c + c + 1)] = true;
    }
    return cells;
  }

  function boardLabel(ctx, grid) {
    const counts = ctx.mosaicRules.pixelCounts(grid);
    const parts = ctx.mosaicRules.COLOR_ORDER.filter(function (color) { return counts[color]; }).map(function (color) {
      return plural(counts[color], "pixel " + ctx.mosaicRules.COLORS[color].pixels.slice(0, -1), "pixels " + ctx.mosaicRules.COLORS[color].pixels);
    });
    return parts.length ? "Mosaïque : " + parts.join(", ") + "." : "La mosaïque est vide.";
  }

  function boardMice(ctx, mosaic) {
    if (mosaic.run) return mosaic.run.mice;
    return mosaic.team.map(function (color, slot) { return color ? ctx.mosaicRules.createMouse(color, slot) : null; });
  }

  function renderBoard(ctx, mosaic) {
    const grid = mosaic.run ? mosaic.run.grid : mosaic.grid;
    const size = ctx.mosaicRules.BOARD_SIZE;
    const asked = mosaic.phase === "count" ? askedCells(mosaic.questions[mosaic.questionIndex]) : {};
    const miceByCell = {};
    boardMice(ctx, mosaic).forEach(function (mouse) {
      if (mouse && !miceByCell[mouse.r + "," + mouse.c]) miceByCell[mouse.r + "," + mouse.c] = mouse;
    });
    let cells = "";
    for (let r = 0; r < size; r += 1) {
      for (let c = 0; c < size; c += 1) {
        const color = grid[r][c];
        const burrow = r === 0 || c === 0 || r === size - 1 || c === size - 1;
        const mouse = miceByCell[r + "," + c];
        const classes = ["mosaic-cell", burrow ? "is-burrow" : "", color ? "px-" + color : "", asked[r + "," + c] ? "is-asked" : ""].filter(Boolean).join(" ");
        cells += `<i class="${classes}">${mouse ? `<b class="mosaic-mouse mouse-${mouse.color}">🐭</b>` : ""}</i>`;
      }
    }
    return `<div class="mosaic-board" data-mosaic-board style="--board-size:${size}" role="img" aria-label="${escapeHtml(boardLabel(ctx, grid))}">${cells}</div>`;
  }

  function renderCounting(ctx, mosaic) {
    const question = mosaic.questions[mosaic.questionIndex];
    const color = ctx.mosaicRules.COLORS[question.color];
    const feedback = mosaic.feedback
      ? `<p class="mosaic-feedback ${mosaic.feedback.correct ? "is-correct" : "is-wrong"}">${mosaic.feedback.correct ? "Bravo !" : "Presque !"} ${mosaic.feedback.rows} × ${mosaic.feedback.columns} = ${mosaic.feedback.answer}</p>`
      : "";
    return `${feedback}
      <p class="test-progress">Question ${mosaic.questionIndex + 1} sur ${mosaic.questions.length} · Réussites : ${mosaic.correct}</p>
      <p>Le bloc entouré de pixels ${escapeHtml(color.pixels)} a ${plural(question.rows, "rangée", "rangées")} de ${plural(question.columns, "pixel", "pixels")}. Combien de pixels en tout ?</p>
      <div class="math-card"><p class="math-equation">${question.rows} × ${question.columns} = ?</p></div>
      <form class="answer-form" data-mosaic-form>
        <label class="sr-only" for="mosaic-answer">Ta réponse</label>
        <input class="input answer-input" id="mosaic-answer" name="answer" type="number" inputmode="numeric" step="1" autocomplete="off" required autofocus>
        <button class="btn btn-orange" type="submit">Répondre</button>
      </form>`;
  }

  function renderTeamEditor(ctx, mosaic, editable) {
    const rules = ctx.mosaicRules;
    const team = mosaic.team;
    const run = mosaic.run;
    const slots = team.map(function (color, slot) {
      const mouse = run && run.mice[slot];
      const status = mouse ? MOUSE_STATUS[mouse.status] : "";
      if (!color) return `<span class="mosaic-slot is-empty">Place libre</span>`;
      const label = rules.COLORS[color].name + (status ? " · " + status : "");
      return editable
        ? `<button class="mosaic-slot" type="button" data-action="mosaic-remove" data-slot="${slot}" aria-label="Retirer la souris ${escapeHtml(label)}"><i class="dot mouse-${color}" aria-hidden="true"></i>${escapeHtml(label)}<span aria-hidden="true">×</span></button>`
        : `<span class="mosaic-slot"><i class="dot mouse-${color}" aria-hidden="true"></i>${escapeHtml(label)}</span>`;
    }).join("");
    const reserve = editable ? `<p class="mosaic-subtitle">Réserve : touche une souris pour l'ajouter</p>
      <div class="mosaic-reserve">${rules.COLOR_ORDER.map(function (color) {
        const left = rules.MOUSE_STOCK[color] - team.filter(function (entry) { return entry === color; }).length;
        return `<button class="mosaic-reserve-mouse" type="button" data-action="mosaic-add" data-color="${color}" ${rules.canAddMouse(team, color) ? "" : "disabled"} aria-label="Ajouter une souris ${escapeHtml(rules.COLORS[color].name.toLowerCase())}, ${left} en réserve"><i class="dot mouse-${color}" aria-hidden="true"></i>${escapeHtml(rules.COLORS[color].name)}<small>${left}</small></button>`;
      }).join("")}</div>` : "";
    return `<p class="mosaic-subtitle">Équipe (${team.filter(Boolean).length}/${rules.TEAM_SIZE})</p>
      <div class="mosaic-team">${slots}</div>${reserve}`;
  }

  function renderTeamChoice(ctx, mosaic) {
    const rules = ctx.mosaicRules;
    const colors = rules.levelColors(levelById(ctx, mosaic.levelId)).map(function (color) { return rules.COLORS[color].name.toLowerCase(); });
    return `<p>Couleurs de la mosaïque : ${escapeHtml(colors.join(", "))}. Une souris efface seulement sa couleur : choisis bien ton équipe.</p>
      ${renderTeamEditor(ctx, mosaic, true)}
      <button class="btn btn-green btn-large" type="button" data-action="mosaic-launch" ${mosaic.team.some(Boolean) ? "" : "disabled"}>Lancer l'équipe</button>`;
  }

  // Counter and team: redrawn with the board on each turn while the mice work.
  function renderRunProgress(ctx, mosaic) {
    const left = ctx.mosaicRules.pixelsLeft(mosaic.run.grid);
    return `<p class="mosaic-status">${plural(left, "pixel restant", "pixels restants")} · tour ${mosaic.run.turns}</p>
      ${renderTeamEditor(ctx, mosaic, !mosaic.running)}`;
  }

  function renderRun(ctx, mosaic) {
    const rules = ctx.mosaicRules;
    const run = mosaic.run;
    const missing = rules.missingColors(run).map(function (color) { return rules.COLORS[color].pixels; });
    const blockedNote = mosaic.blockedNotice
      ? `<p class="mosaic-feedback is-wrong">Plus aucune souris ne peut avancer. ${missing.length ? "Il reste des pixels " + escapeHtml(missing.join(" et ")) + " : remplace une souris qui a fini." : ""}</p>`
      : !mosaic.running && missing.length ? `<p class="hint">Aucune souris de l'équipe n'efface les pixels ${escapeHtml(missing.join(" et "))}.</p>` : "";
    return `${blockedNote}
      <div data-mosaic-progress>${renderRunProgress(ctx, mosaic)}</div>
      <button class="btn ${mosaic.running ? "btn-cream" : "btn-green"} btn-large" type="button" data-action="mosaic-toggle" ${!mosaic.running && !run.mice.some(Boolean) ? "disabled" : ""}>${mosaic.running ? "Pause" : "Reprendre"}</button>
      ${mosaic.running ? "" : '<p class="hint">En pause, tu peux changer les souris de l\'équipe.</p>'}`;
  }

  function renderResult(ctx, mosaic) {
    const reward = mosaic.reward;
    const lines = [
      "Mosaïque terminée : " + reward.base + " pièces",
      "Comptage : " + mosaic.correct + " sur " + mosaic.questions.length + ", +" + reward.counting,
      reward.teamwork ? "Équipe jamais bloquée : +" + reward.teamwork : "Équipe bloquée une fois : pas de bonus"
    ];
    if (reward.replay) lines.push("Mosaïque déjà terminée : gain divisé par deux");
    return `<p class="mosaic-feedback is-correct">Bravo ! La mosaïque est entièrement effacée en ${mosaic.run.turns} tours.</p>
      <ul class="mosaic-reward">${lines.map(function (line) { return `<li>${escapeHtml(line)}</li>`; }).join("")}</ul>
      <p class="mosaic-total">${common.coin()} <b>+${reward.gold}</b> pièces d'or</p>
      <div class="button-row">
        <button class="btn btn-cream" type="button" data-action="mosaic-close">Autres mosaïques</button>
        <button class="btn btn-green" type="button" data-action="mosaic-open" data-level-id="${mosaic.levelId}">Rejouer</button>
      </div>`;
  }

  function renderLive(ctx) {
    const mosaic = ctx.mosaic;
    const level = levelById(ctx, mosaic.levelId);
    const body = mosaic.phase === "count" ? renderCounting(ctx, mosaic)
      : mosaic.phase === "team" ? renderTeamChoice(ctx, mosaic)
        : mosaic.phase === "run" ? renderRun(ctx, mosaic)
          : renderResult(ctx, mosaic);
    return `<h2 class="mosaic-heading">${level.icon} ${escapeHtml(level.name)}</h2>
      ${renderBoard(ctx, mosaic)}
      ${body}`;
  }

  views.mosaic = {
    renderWorkshop: function (ctx, player) {
      if (!ctx.mosaic) return renderLevelList(ctx, player);
      return `<section class="panel-card mosaic-card" data-mosaic-live aria-label="Mosaïque en cours">${renderLive(ctx)}</section>`;
    },
    renderBoard: function (ctx) { return renderBoard(ctx, ctx.mosaic); },
    renderRunProgress: function (ctx) { return renderRunProgress(ctx, ctx.mosaic); }
  };
})(window);
