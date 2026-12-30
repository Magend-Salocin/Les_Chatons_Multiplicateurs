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
      <p>Des paires de pelotes tombent dans la cale. Déplace-les et tourne-les pour regrouper les couleurs : quand assez de pelotes de même couleur se touchent, elles forment un lot qui part au chargement. Remplis la commande avant que la cale déborde !</p>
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

  // The hold: settled balls, the falling pair drawn over them, and a ring where each of its balls would land.
  function renderBoardCells(ctx, run) {
    const rules = ctx.cargoRules;
    const falling = {};
    const landing = {};
    if (run.piece) rules.pieceCells(run.piece).forEach(function (cell) { falling[cell.r + ":" + cell.c] = cell.color; });
    rules.landingCells(run).forEach(function (cell) { landing[cell.r + ":" + cell.c] = cell.color; });
    let cells = "";
    for (let r = 0; r < rules.ROWS; r += 1) {
      for (let c = 0; c < rules.COLS; c += 1) {
        const key = r + ":" + c;
        const color = run.grid[r][c] || falling[key];
        const content = color ? ball(color, falling[key] ? "is-falling" : "") : landing[key] ? `<i class="cargo-landing ball-${landing[key]}"></i>` : "";
        cells += `<span class="cargo-cell">${content}</span>`;
      }
    }
    return cells;
  }

  function renderBoard(ctx, cargo) {
    const rules = ctx.cargoRules;
    const danger = cargo.phase === "play" && rules.inDanger(cargo.run) ? " is-danger" : "";
    const state = cargo.phase === "lost" ? "is-lost" : cargo.phase === "play" ? "" : "is-full";
    const size = `--cols:${rules.COLS};--rows:${rules.ROWS}`;
    return `<div class="cargo-hold">
      <div class="cargo-board ${state}${danger}" data-cargo-board style="${size}" role="img" aria-label="${escapeHtml(boardLabel(ctx, cargo.run))}">${renderBoardCells(ctx, cargo.run)}</div>
      <div class="cargo-pops" data-cargo-pops style="${size}" aria-hidden="true"></div>
      <div class="cargo-hull ${levelById(ctx, cargo.levelId).lift ? "cargo-hull--lift" : ""}" aria-hidden="true"><i></i></div>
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

  // The lots on the quay, one row per lot: the multiplication can be seen.
  function renderLots(cargo, lot) {
    const colors = ["R", "B", "Y", "G"];
    return `<div class="cargo-lots" aria-hidden="true">${Array.from({ length: cargo.run.lots }, function (unused, index) {
      return `<span>${ball(colors[index % colors.length]).repeat(lot)}</span>`;
    }).join("")}</div>`;
  }

  // The boat is full: the kitten counts the balls loaded, with the paw keypad.
  function renderQuestion(ctx, cargo) {
    const level = levelById(ctx, cargo.levelId);
    return `<p class="mosaic-feedback is-correct mosaic-appear">Le chargement est complet ! Combien de pelotes as-tu chargées ? (${plural(cargo.run.lots, "lot", "lots")} de ${level.lot})</p>
      ${renderLots(cargo, level.lot)}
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
    return `<div class="cargo-departure ${level.lift ? "cargo-departure--lift" : ""}" aria-hidden="true"><img src="src/minijeux/cargaison/images/${level.lift ? "nacelle" : "bateau"}.svg" alt=""><i></i></div>
      <p class="mosaic-feedback is-correct mosaic-appear">Bravo ! ${escapeHtml(level.name)} lève l'ancre avec ${cargo.run.lots * level.lot} pelotes.</p>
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
  const BALL_COLORS = { R: "#e9564a", B: "#3e8fe0", Y: "#f4c430", G: "#4fb64a" };

  function showPops(layer, packed) {
    const fx = root.GameFx;
    const chain = packed.reduce(function (best, group) { return Math.max(best, group.chain); }, 1);
    if (fx && chain > 1) fx.banner(layer, "Chaîne × " + chain + " !", "gold", (chain - 1) * 180);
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
      if (!fx) return;
      const middle = fx.centerOfElement(layer.children[layer.children.length - Math.ceil(group.cells.length / 2)]);
      const delay = (group.chain - 1) * 180;
      fx.burst(middle, BALL_COLORS[group.color], { delay: delay, count: 14, spread: 56 });
      fx.floatText(middle, "+" + plural(group.lots, "lot", "lots"), "gold", delay);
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
    // motion: "fall" when the pair went down one row, "land" when it was just put down.
    patchBoard: function (board, status, ctx, motion) {
      board.innerHTML = renderBoardCells(ctx, ctx.cargo.run);
      board.classList.toggle("is-dropping", motion === "fall");
      board.classList.toggle("is-danger", ctx.cargoRules.inDanger(ctx.cargo.run));
      if (motion === "land" && root.GameFx && !root.GameFx.reducedMotion()) board.parentElement.animate([{ translate: "0" }, { translate: "0 5px" }, { translate: "0" }], { duration: 160 });
      board.setAttribute("aria-label", boardLabel(ctx, ctx.cargo.run));
      if (status) status.innerHTML = renderStatus(ctx, ctx.cargo);
    }
  };
})(window);
