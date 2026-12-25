// Quai de chargement: list of the six boats, then the hold where the pairs of yarn balls fall, the count and the reward.
(function (root) {
  "use strict";

  const views = root.GameViews = root.GameViews || {};
  const common = views.common;
  const escapeHtml = common.escapeHtml;
  const ICONS = {
    left: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5 8 12l7 7"/></svg>',
    right: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg>',
    rotate: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12a7 7 0 1 1-2.1-5M19 4v4h-4"/></svg>',
    drop: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v13M6 11l6 6 6-6M6 20h12"/></svg>'
  };

  function plural(count, singular, pluralForm) {
    return count + " " + (count > 1 ? pluralForm : singular);
  }

  function levelById(ctx, id) {
    return ctx.cargoRules.LEVELS.find(function (level) { return level.id === id; });
  }

  function orderText(level) {
    return level.lots + " lots de " + level.lot + " pelotes";
  }

  function renderLevelList(ctx, player) {
    const rules = ctx.cargoRules;
    const rows = ctx.rules.placeLevels(ctx.quay, rules.LEVELS).map(function (level, index) {
      const open = rules.levelUnlocked(level, player);
      const done = (player.completedCargo || {})[level.id] || 0;
      const subtitle = !open ? "Gagne la table de " + level.table + " pour l'ouvrir."
        : "Commande : " + orderText(level) + (done ? " · parti " + plural(done, "fois", "fois") : "");
      return `<button class="mosaic-level ${done ? "is-done" : ""}" type="button" data-action="cargo-open" data-level-id="${level.id}" ${open ? "" : "disabled"}>
        <span class="mosaic-level-icon" aria-hidden="true">${open ? level.icon : "🔒"}</span>
        <span class="mosaic-level-copy"><strong>${index + 1}. ${escapeHtml(level.name)}</strong><small>${escapeHtml(subtitle)}</small></span>
        <span class="chevron-button" aria-hidden="true">›</span>
      </button>`;
    }).join("");
    return `<section class="panel-card mosaic-card" aria-labelledby="cargo-list-title">
      <h2 class="panel-tab" id="cargo-list-title"><span aria-hidden="true">⛵</span> La Cargaison de Pelotes</h2>
      <p>Des paires de pelotes tombent dans la cale. Déplace-les et tourne-les pour regrouper les couleurs : quand assez de pelotes de même couleur se touchent, Bigorneau en fait un lot et le charge sur le bateau. Remplis la commande avant que la cale déborde !</p>
      <div class="mosaic-level-list">${rows}</div>
    </section>`;
  }

  function ball(color, extraClass) {
    return `<i class="cargo-ball ball-${color}${extraClass ? " " + extraClass : ""}"></i>`;
  }

  function boardLabel(ctx, run) {
    const balls = ctx.cargoRules.ballCount(run.grid);
    return "Cale du bateau : " + plural(balls, "pelote posée", "pelotes posées") + ".";
  }

  // The hold: settled balls, plus the falling pair drawn over them.
  function renderBoardCells(ctx, run) {
    const rules = ctx.cargoRules;
    const falling = {};
    if (run.piece) rules.pieceCells(run.piece).forEach(function (cell) { falling[cell.r + ":" + cell.c] = cell.color; });
    let cells = "";
    for (let r = 0; r < rules.ROWS; r += 1) {
      for (let c = 0; c < rules.COLS; c += 1) {
        const color = run.grid[r][c] || falling[r + ":" + c];
        cells += `<span class="cargo-cell">${color ? ball(color, falling[r + ":" + c] ? "is-falling" : "") : ""}</span>`;
      }
    }
    return cells;
  }

  function renderBoard(ctx, cargo) {
    const rules = ctx.cargoRules;
    const state = cargo.phase === "lost" ? "is-lost" : cargo.phase === "play" ? "" : "is-full";
    const size = `--cols:${rules.COLS};--rows:${rules.ROWS}`;
    return `<div class="cargo-hold">
      <div class="cargo-board ${state}" data-cargo-board style="${size}" role="img" aria-label="${escapeHtml(boardLabel(ctx, cargo.run))}">${renderBoardCells(ctx, cargo.run)}</div>
      <div class="cargo-pops" data-cargo-pops style="${size}" aria-hidden="true"></div>
    </div>`;
  }

  // Order, progress as a multiplication, and the next pair: redrawn with the board.
  function renderStatus(ctx, cargo) {
    const level = levelById(ctx, cargo.levelId);
    const run = cargo.run;
    // A last big group can pack more lots than ordered: the counter shows everything loaded.
    const done = run.lots;
    const next = run.next.map(function (color) { return ball(color); }).join("");
    return `<p class="cargo-order"><small>Commande</small><b>${level.lots} × ${level.lot} = ${level.lots * level.lot}</b><span>${escapeHtml(orderText(level))}</span></p>
      <p class="cargo-progress"><small>Chargé</small><b>${done} × ${level.lot} = ${done * level.lot}</b></p>
      <div class="meter cargo-meter" aria-hidden="true"><div class="meter-fill" style="width:${Math.min(1, done / level.lots) * 100}%"></div></div>
      <p class="cargo-next"><small>Ensuite</small><span>${next}</span></p>`;
  }

  function renderControls(cargo) {
    const off = cargo.running ? "" : "disabled";
    return `<div class="cargo-controls" role="group" aria-label="Commandes de la paire">
      ${common.renderPawButton(`data-action="cargo-move" data-dx="-1" aria-label="Vers la gauche" ${off}`, ICONS.left, "paw-key--game")}
      ${common.renderPawButton(`data-action="cargo-rotate" aria-label="Tourner" ${off}`, ICONS.rotate, "paw-key--game")}
      ${common.renderPawButton(`data-action="cargo-drop" aria-label="Lâcher" ${off}`, ICONS.drop, "paw-key--game")}
      ${common.renderPawButton(`data-action="cargo-move" data-dx="1" aria-label="Vers la droite" ${off}`, ICONS.right, "paw-key--game")}
    </div>`;
  }

  function renderPlay(ctx, cargo) {
    const label = cargo.running ? "Pause" : cargo.run.drops ? "Reprendre" : "Larguer les pelotes !";
    return `<div class="cargo-play">
        ${renderBoard(ctx, cargo)}
        <div class="cargo-side">
          <div data-cargo-status>${renderStatus(ctx, cargo)}</div>
          <button class="btn ${cargo.running ? "btn-cream" : "btn-green"}" type="button" data-action="cargo-toggle">${label}</button>
        </div>
      </div>
      ${renderControls(cargo)}
      <p class="hint">Au clavier : flèches gauche et droite, flèche du haut pour tourner, flèche du bas pour lâcher, Espace pour la pause.</p>`;
  }

  // The boat is full: the kitten counts the balls loaded, with the paw keypad.
  function renderQuestion(ctx, cargo) {
    const level = levelById(ctx, cargo.levelId);
    return `<p class="mosaic-feedback is-correct mosaic-appear">Le bateau est plein ! Bigorneau demande : combien de pelotes as-tu chargées ? (${plural(cargo.run.lots, "lot", "lots")} de ${level.lot})</p>
      ${common.renderAnswerForm({ left: cargo.run.lots, right: level.lot }, "Valider")}`;
  }

  function renderResult(ctx, cargo) {
    const reward = cargo.reward;
    const level = levelById(ctx, cargo.levelId);
    const lines = [
      "Cale remplie : " + reward.base + " pièces",
      reward.bonus ? "Pelotes bien comptées (" + cargo.run.lots + " × " + level.lot + " = " + cargo.run.lots * level.lot + ") : +" + reward.bonus : "Compte à revoir : " + cargo.run.lots + " × " + level.lot + " = " + cargo.run.lots * level.lot + ", pas de bonus"
    ];
    if (reward.replay) lines.push("Bateau déjà parti une fois : gain divisé par deux");
    return `<p class="mosaic-feedback is-correct mosaic-appear">Bravo ! ${escapeHtml(level.name)} lève l'ancre avec ${cargo.run.lots * level.lot} pelotes.</p>
      <ul class="mosaic-reward mosaic-appear">${lines.map(function (line) { return `<li>${escapeHtml(line)}</li>`; }).join("")}</ul>
      <p class="mosaic-total mosaic-appear">${common.coin()} <b>+${reward.gold}</b> pièces d'or</p>
      <div class="button-row">
        <button class="btn btn-cream" type="button" data-action="cargo-close">Autres bateaux</button>
        <button class="btn btn-green" type="button" data-action="cargo-open" data-level-id="${cargo.levelId}">Rejouer</button>
      </div>`;
  }

  function renderLost(ctx, cargo) {
    const level = levelById(ctx, cargo.levelId);
    return `${renderBoard(ctx, cargo)}
      <p class="mosaic-feedback is-wrong mosaic-appear">La cale déborde ! ${plural(Math.min(cargo.run.lots, level.lots), "lot chargé", "lots chargés")} sur ${level.lots}. Pense à regrouper les couleurs et réessaie.</p>
      <div class="button-row">
        <button class="btn btn-cream" type="button" data-action="cargo-close">Autres bateaux</button>
        <button class="btn btn-green" type="button" data-action="cargo-open" data-level-id="${cargo.levelId}">Réessayer</button>
      </div>`;
  }

  function renderLive(ctx) {
    const cargo = ctx.cargo;
    const level = levelById(ctx, cargo.levelId);
    const body = cargo.phase === "question" ? renderQuestion(ctx, cargo)
      : cargo.phase === "result" ? renderResult(ctx, cargo)
        : cargo.phase === "lost" ? renderLost(ctx, cargo)
          : renderPlay(ctx, cargo);
    return `<h2 class="mosaic-heading">${level.icon} ${escapeHtml(level.name)}</h2>${body}`;
  }

  // Packed balls pop where they were, over the hold; each chain pops a little later.
  const POP_MS = 900;

  function showPops(layer, packed) {
    packed.forEach(function (group) {
      group.cells.forEach(function (cell) {
        const pop = document.createElement("span");
        pop.className = "cargo-pop";
        pop.style.gridRow = String(cell.r + 1);
        pop.style.gridColumn = String(cell.c + 1);
        pop.style.animationDelay = (group.chain - 1) * 0.18 + "s";
        pop.innerHTML = ball(group.color);
        layer.appendChild(pop);
        root.setTimeout(function () { pop.remove(); }, POP_MS + group.chain * 180);
      });
    });
  }

  views.cargo = {
    POP_MS: POP_MS,
    showPops: showPops,
    renderQuay: function (ctx, player) {
      if (!ctx.cargo) return renderLevelList(ctx, player);
      return `<section class="panel-card mosaic-card cargo-card" aria-label="Chargement en cours">${renderLive(ctx)}</section>`;
    },
    // Updates the hold and the counters in place on each tick, without redrawing the page.
    patchBoard: function (board, status, ctx) {
      board.innerHTML = renderBoardCells(ctx, ctx.cargo.run);
      board.setAttribute("aria-label", boardLabel(ctx, ctx.cargo.run));
      if (status) status.innerHTML = renderStatus(ctx, ctx.cargo);
    }
  };
})(window);
