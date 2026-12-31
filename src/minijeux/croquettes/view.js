// Pluie de Croquettes: list of the levels, then on the whole screen the start card, the bowl with its counters, and the result.
// The bowl is drawn by board.js; play.js runs the game.
(function (root) {
  "use strict";

  const views = root.GameViews = root.GameViews || {};
  const common = views.common;
  const escapeHtml = common.escapeHtml;
  const ICONS = {
    left: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5 8 12l7 7"/></svg>',
    right: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg>',
    down: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 9 7 7 7-7"/></svg>',
    drop: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v13M6 11l6 6 6-6M6 20h12"/></svg>',
    rotate: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12a7 7 0 1 1-2.1-5M19 4v4h-4"/></svg>'
  };
  const LINES_NAMES = { 1: "Miam !", 2: "Double miam !", 3: "Triple miam !", 4: "Grand festin !" };

  function plural(count, singular, pluralForm) {
    return count + " " + (count > 1 ? pluralForm : singular);
  }

  function goalText(level) {
    if (level.goal === "lines") return "Remplis " + plural(level.count, "ligne", "lignes");
    if (level.goal === "burnt") return "Nettoie " + plural(level.count, "ligne brûlée", "lignes brûlées");
    if (level.goal === "feast") return level.size + " lignes d'un coup" + (level.count > 1 ? ", " + level.count + " fois" : "");
    return "Joue le plus longtemps possible";
  }

  function goalLabel(level) {
    return { lines: "Lignes", burnt: "Brûlées", feast: "Festins", endless: "Lignes" }[level.goal];
  }

  function bestText(player, level) {
    const best = (player.croquettesBest || {})[level.id];
    return best ? " · record " + best : "";
  }

  // --- List ---

  function renderLevelList(ctx, player) {
    const rules = ctx.croquettesRules;
    const levels = ctx.rules.placeLevels(ctx.silo, rules.LEVELS);
    const rows = levels.map(function (level, index) {
      const open = rules.levelUnlocked(level, player, levels);
      const done = (player.completedCroquettes || {})[level.id] > 0;
      const subtitle = open ? goalText(level) + (level.mice ? " · souris" : "") + bestText(player, level) : "Réussis le niveau précédent pour l'ouvrir.";
      return `<button class="mosaic-level ${done ? "is-done" : ""}" type="button" data-action="croquettes-open" data-level-id="${level.id}" ${open ? "" : "disabled"}>
        <span class="mosaic-level-icon" aria-hidden="true">${open ? level.icon : "🔒"}</span>
        <span class="mosaic-level-copy"><strong>${level.goal === "endless" ? "" : index + 1 + ". "}${escapeHtml(level.name)}</strong><small>${escapeHtml(subtitle)}</small></span>
        <span class="chevron-button" aria-hidden="true">›</span>
      </button>`;
    }).join("");
    return `<section class="panel-card mosaic-card" aria-labelledby="croquettes-list-title">
      <h2 class="panel-tab" id="croquettes-list-title"><span aria-hidden="true">🥣</span> La Pluie de Croquettes</h2>
      <p>Des croquettes tombent par paquets de quatre. Tourne-les et range-les : dès qu'une ligne est pleine, un chat la dévore ! Si les croquettes montent jusqu'en haut, la gamelle déborde.</p>
      <div class="mosaic-level-list">${rows}</div>
    </section>`;
  }

  // --- Start card ---

  function renderHeading(level) {
    return `<h1 class="mosaic-heading">${level.icon} ${escapeHtml(level.name)}</h1>`;
  }

  function renderStart(player, level) {
    const extra = level.goal === "burnt" ? "<p>Des croquettes brûlées attendent au fond. Complète leurs lignes pour les faire disparaître.</p>"
      : level.mice ? `<p>Attention : toutes les ${level.mice} pièces, les souris poussent une ligne de croquettes brûlées par en dessous !</p>`
        : level.goal === "endless" ? "<p>La chute accélère toutes les 10 lignes. Jusqu'où iras-tu ?</p>" : "";
    return `${common.renderHero(player, "idle")}
      <p class="croq-goal"><small>Objectif</small><b>${escapeHtml(goalText(level))}</b></p>
      ${extra}
      <ul class="delivery-help">
        <li><b>Déplacer</b> glisse le doigt sur la gamelle, ou les flèches ←&nbsp;→</li>
        <li><b>Tourner</b> touche la gamelle, ou la flèche ↑</li>
        <li><b>Descendre</b> glisse vers le bas, ou la flèche ↓. Un geste rapide vers le bas, ou Espace, lâche tout de suite</li>
        <li><b>Garder pour plus tard</b> touche « Réserve », ou la touche C</li>
      </ul>
      <button class="btn btn-green btn-large" type="button" data-action="croquettes-start" autofocus>À table !</button>
      <button class="btn btn-cream" type="button" data-action="croquettes-close">Autres niveaux</button>`;
  }

  // --- Game ---

  function progressText(rules, run) {
    return rules.progress(run) + (run.level.goal === "endless" ? "" : " / " + run.level.count);
  }

  function renderControl(move, label, icon, running) {
    return common.renderPawButton(`data-action="croquettes-move" data-move="${move}" aria-label="${label}" ${running ? "" : "disabled"}`, icon, "paw-key--game");
  }

  function renderPlay(ctx, player, session, level) {
    const rules = ctx.croquettesRules;
    const run = session.run;
    const running = session.running;
    return `<div class="delivery-bar">
        <button class="btn btn-cream btn-small" type="button" data-action="croquettes-close">Terminé</button>
        ${renderHeading(level)}
        <button class="btn btn-cream btn-small" type="button" data-action="croquettes-toggle" ${running ? "" : "disabled"}>Pause</button>
      </div>
      <div class="croq-field" aria-live="off">
        <div class="croq-side">
          <button class="croq-box croq-hold" type="button" data-action="croquettes-move" data-move="hold" ${running ? "" : "disabled"} aria-label="Réserve : garder cette pièce pour plus tard"><small>Réserve</small><canvas data-croq-held></canvas></button>
          <p class="croq-box"><small>${goalLabel(level)}</small><b data-croq-progress>${progressText(rules, run)}</b></p>
          ${common.renderHero(player, rules.inDanger(run) ? "sad" : "idle", "croq-hero")}
        </div>
        <div class="croq-bowl" data-croq-bowl>
          <canvas data-croq-board role="img" aria-label="La gamelle : les croquettes tombent du haut."></canvas>
          <p class="delivery-toast" data-croq-toast></p>
          ${running ? "" : `<div class="delivery-paused"><button class="btn btn-green btn-large" type="button" data-action="croquettes-toggle">Reprendre</button></div>`}
        </div>
        <div class="croq-side">
          <p class="croq-box croq-next"><small>Ensuite</small><canvas data-croq-next role="img" aria-label="Prochaines pièces"></canvas></p>
          <p class="croq-box"><small>Points</small><b data-croq-score>${run.score}</b></p>
          <p class="croq-box"><small>Vitesse</small><b data-croq-speed>${rules.currentSpeed(run)}</b></p>
        </div>
      </div>
      <div class="croq-controls" role="group" aria-label="Commandes">
        ${renderControl("left", "Vers la gauche", ICONS.left, running)}
        ${renderControl("right", "Vers la droite", ICONS.right, running)}
        ${renderControl("down", "Descendre", ICONS.down, running)}
        ${renderControl("drop", "Lâcher", ICONS.drop, running)}
        ${renderControl("rotate", "Tourner", ICONS.rotate, running)}
      </div>`;
  }

  // --- End ---

  function scoreLines(run, record) {
    return [plural(run.lines, "ligne", "lignes") + " × 10 croquettes = " + run.lines * 10 + " croquettes mangées", run.score + " points" + (record ? " : nouveau record !" : "")];
  }

  function renderResult(ctx, player, session, level) {
    const rules = ctx.croquettesRules;
    const reward = session.reward;
    const levels = ctx.rules.placeLevels(ctx.silo, rules.LEVELS);
    const next = level.goal === "endless" ? null : levels[levels.indexOf(level) + 1];
    const lines = scoreLines(session.run, session.record);
    if (level.goal !== "endless") lines.push("Niveau réussi : " + plural(reward.base, "pièce", "pièces"));
    if (reward.bonus) lines.push("Grand festin, 4 lignes d'un coup : +" + reward.bonus);
    if (reward.replay) lines.push("Niveau déjà réussi une fois : gain divisé par deux");
    return `${common.renderHero(player, "cheer")}
      <p class="mosaic-feedback is-correct mosaic-appear">${level.goal === "endless" ? "La gamelle est pleine à ras bord. Belle partie !" : "Bravo ! Les chatons ont le ventre bien rond."}</p>
      <ul class="mosaic-reward mosaic-appear">${lines.map(function (line) { return `<li>${escapeHtml(line)}</li>`; }).join("")}</ul>
      <p class="mosaic-total mosaic-appear">${common.coin()} <b>+${reward.gold}</b> pièces d'or</p>
      ${next ? `<button class="btn btn-green btn-large" type="button" data-action="croquettes-open" data-level-id="${next.id}">Niveau suivant</button>` : ""}
      <div class="button-row">
        <button class="btn btn-cream" type="button" data-action="croquettes-close">Autres niveaux</button>
        <button class="btn ${next ? "btn-cream" : "btn-green"}" type="button" data-action="croquettes-start">Rejouer</button>
      </div>`;
  }

  function renderLost(ctx, player, session, level) {
    return `${common.renderHero(player, "sad")}
      <p class="mosaic-feedback is-wrong mosaic-appear">La gamelle déborde ! ${goalLabel(level)} : ${progressText(ctx.croquettesRules, session.run)}. Évite de laisser des trous sous les croquettes, et réessaie.</p>
      <ul class="mosaic-reward mosaic-appear">${scoreLines(session.run, session.record).map(function (line) { return `<li>${escapeHtml(line)}</li>`; }).join("")}</ul>
      <div class="button-row">
        <button class="btn btn-cream" type="button" data-action="croquettes-close">Autres niveaux</button>
        <button class="btn btn-green" type="button" data-action="croquettes-start">Réessayer</button>
      </div>`;
  }

  // The full screen stage, its bar and its pause veil are shared with the delivery (livraison/styles.css).
  function renderStage(ctx, player) {
    const session = ctx.croquettes;
    const level = ctx.croquettesRules.levelById(session.levelId);
    if (session.phase === "play") return `<main class="delivery-stage croq-stage" aria-label="Partie en cours">${renderPlay(ctx, player, session, level)}</main>`;
    const body = session.phase === "result" ? renderResult(ctx, player, session, level)
      : session.phase === "lost" ? renderLost(ctx, player, session, level)
        : renderStart(player, level);
    return `<main class="delivery-stage delivery-stage--card"><section class="panel-card mosaic-card">${renderHeading(level)}${body}</section></main>`;
  }

  views.croquettes = {
    LINES_NAMES: LINES_NAMES,
    renderPlace: function (ctx, player) { return ctx.croquettes ? renderStage(ctx, player) : renderLevelList(ctx, player); },
    // Updates the counters in place, without redrawing the page.
    patchCounters: function (app, rules, run) {
      app.querySelector("[data-croq-progress]").textContent = progressText(rules, run);
      app.querySelector("[data-croq-score]").textContent = run.score;
      app.querySelector("[data-croq-speed]").textContent = rules.currentSpeed(run);
      app.querySelector("[data-croq-bowl]").classList.toggle("is-danger", rules.inDanger(run));
    },
    showToast: function (app, text) {
      const toast = app.querySelector("[data-croq-toast]");
      toast.textContent = text;
      toast.classList.add("is-shown");
      root.clearTimeout(toast.hideTimer);
      toast.hideTimer = root.setTimeout(function () { toast.classList.remove("is-shown"); }, 1100);
    }
  };
})(window);
