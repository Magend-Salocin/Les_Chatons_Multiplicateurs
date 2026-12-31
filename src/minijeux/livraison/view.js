// Livraison de croquettes: list of the rounds, then on the whole screen the start card, the counters, the controls and the reward. The road is drawn by road.js.
(function (root) {
  "use strict";

  const views = root.GameViews = root.GameViews || {};
  const common = views.common;
  const escapeHtml = common.escapeHtml;
  const ICONS = {
    left: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5 8 12l7 7"/></svg>',
    right: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg>',
    turbo: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 3 5 14h6l-1 7 8-11h-6z"/></svg>'
  };

  function plural(count, singular, pluralForm) {
    return count + " " + (count > 1 ? pluralForm : singular);
  }

  function levelById(ctx, id) {
    return ctx.deliveryRules.LEVELS.find(function (level) { return level.id === id; });
  }

  function renderLevelList(ctx, player) {
    const rules = ctx.deliveryRules;
    const rows = ctx.rules.placeLevels(ctx.post, rules.LEVELS).map(function (level, index) {
      const open = rules.levelUnlocked(level, player);
      const done = (player.completedDeliveries || {})[level.id] || 0;
      const subtitle = !open ? "Gagne la table de " + level.table + " pour l'ouvrir."
        : "Table de " + level.table + " · " + plural(level.orders, "colis", "colis") + (done ? " · " + plural(done, "tournée faite", "tournées faites") : "");
      return `<button class="mosaic-level ${done ? "is-done" : ""}" type="button" data-action="delivery-open" data-level-id="${level.id}" ${open ? "" : "disabled"}>
        <span class="mosaic-level-icon" aria-hidden="true">${open ? level.icon : "🔒"}</span>
        <span class="mosaic-level-copy"><strong>${index + 1}. ${escapeHtml(level.name)}</strong><small>${escapeHtml(subtitle)}</small></span>
        <span class="chevron-button" aria-hidden="true">›</span>
      </button>`;
    }).join("");
    return `<section class="panel-card mosaic-card" aria-labelledby="delivery-list-title">
      <h2 class="panel-tab" id="delivery-list-title"><span aria-hidden="true">📦</span> La Livraison de croquettes</h2>
      <p>Une commande s'affiche : une multiplication. Trois colis arrivent sur la route, un seul porte le bon résultat. Change de voie pour l'attraper ! Ramasse les croquettes, évite les souris et les flaques, et livre tout avant la fin du temps.</p>
      <div class="mosaic-level-list">${rows}</div>
    </section>`;
  }

  // Order, deliveries and time: redrawn in place when they change.
  function renderHud(ctx, delivery) {
    const rules = ctx.deliveryRules;
    const run = delivery.run;
    const order = run.order;
    const seconds = Math.ceil(rules.timeLeft(run));
    return `<p class="delivery-order"><small>Commande</small><b>${order.left} × ${order.right} = ?</b></p>
      <p class="delivery-count"><small>Livrés</small><b>${run.delivered} / ${run.level.orders}</b>
        <span class="meter delivery-meter" aria-hidden="true"><span class="meter-fill" style="width:${run.delivered / run.level.orders * 100}%"></span></span></p>
      <p class="delivery-time ${seconds <= 10 ? "is-short" : ""}"><small>Temps</small><b>${seconds} s</b></p>`;
  }

  function renderControls(ctx, delivery) {
    const off = delivery.running ? "" : "disabled";
    const turboOff = delivery.running && delivery.run.turboCooldown <= 0 ? "" : "disabled";
    return `<div class="delivery-controls" role="group" aria-label="Commandes du coursier">
      ${common.renderPawButton(`data-action="delivery-move" data-dx="-1" aria-label="Voie de gauche" ${off}`, ICONS.left, "paw-key--game")}
      ${common.renderPawButton(`data-action="delivery-turbo" aria-label="Turbo" data-delivery-turbo ${turboOff}`, ICONS.turbo, "paw-key--game paw-key--turbo")}
      ${common.renderPawButton(`data-action="delivery-move" data-dx="1" aria-label="Voie de droite" ${off}`, ICONS.right, "paw-key--game")}
    </div>`;
  }

  function renderHeading(level) {
    return `<h1 class="mosaic-heading">${level.icon} ${escapeHtml(level.name)} · table de ${level.table}</h1>`;
  }

  // Shown before the round: the start button is also the tap the browser asks for before going full screen.
  function renderStart(level) {
    return `<p>Livre ${plural(level.orders, "colis", "colis")} avant la fin du temps. Lis la commande, puis attrape le colis qui porte le bon résultat.</p>
      <ul class="delivery-help">
        <li><b>Changer de voie</b> glisse le doigt sur la route, touche les pattes ou les flèches ←&nbsp;→</li>
        <li><b>Turbo</b> la patte à l'éclair ou la flèche ↑</li>
        <li><b>Pause</b> le bouton en haut ou la barre d'espace</li>
      </ul>
      <button class="btn btn-green btn-large" type="button" data-action="delivery-start" autofocus>En route !</button>
      <button class="btn btn-cream" type="button" data-action="delivery-close">Autres tournées</button>`;
  }

  function renderPlay(ctx, delivery, level) {
    const paused = delivery.running ? "" : `<div class="delivery-paused">
          <button class="btn btn-green btn-large" type="button" data-action="delivery-toggle">Reprendre</button>
        </div>`;
    return `<div class="delivery-bar">
        <button class="btn btn-cream btn-small" type="button" data-action="delivery-close">Terminé</button>
        ${renderHeading(level)}
        <button class="btn btn-cream btn-small" type="button" data-action="delivery-toggle" ${delivery.running ? "" : "disabled"}>Pause</button>
      </div>
      <div class="delivery-hud" data-delivery-hud>${renderHud(ctx, delivery)}</div>
      <div class="delivery-road">
        <canvas data-delivery-canvas role="img" aria-label="La route du coursier : trois voies, les colis arrivent par le haut."></canvas>
        <p class="delivery-toast" data-delivery-toast aria-live="polite"></p>
        ${paused}
      </div>
      ${renderControls(ctx, delivery)}`;
  }

  function renderResult(ctx, delivery) {
    const reward = delivery.reward;
    const level = levelById(ctx, delivery.levelId);
    const run = delivery.run;
    const lines = [
      "Tournée terminée : " + reward.base + " pièces",
      reward.bonus ? "Aucun colis faux : +" + reward.bonus : plural(run.mistakes, "colis faux", "colis faux") + " : pas de bonus",
      plural(run.croquettes, "croquette ramassée", "croquettes ramassées") + (reward.croquettes ? " : +" + reward.croquettes : "")
    ];
    if (reward.replay) lines.push("Tournée déjà faite une fois : gain divisé par deux");
    return `<p class="mosaic-feedback is-correct mosaic-appear">Bravo ! Les ${plural(level.orders, "colis", "colis")} de ${escapeHtml(level.name.charAt(0).toLowerCase() + level.name.slice(1))} sont livrés.</p>
      <ul class="mosaic-reward mosaic-appear">${lines.map(function (line) { return `<li>${escapeHtml(line)}</li>`; }).join("")}</ul>
      <p class="mosaic-total mosaic-appear">${common.coin()} <b>+${reward.gold}</b> pièces d'or</p>
      <div class="button-row">
        <button class="btn btn-cream" type="button" data-action="delivery-close">Autres tournées</button>
        <button class="btn btn-green" type="button" data-action="delivery-start">Rejouer</button>
      </div>`;
  }

  function renderLost(ctx, delivery) {
    const level = levelById(ctx, delivery.levelId);
    return `<p class="mosaic-feedback is-wrong mosaic-appear">Le temps est écoulé ! ${plural(delivery.run.delivered, "colis livré", "colis livrés")} sur ${level.orders}. Lis bien la commande avant de changer de voie, et réessaie.</p>
      <div class="button-row">
        <button class="btn btn-cream" type="button" data-action="delivery-close">Autres tournées</button>
        <button class="btn btn-green" type="button" data-action="delivery-start">Réessayer</button>
      </div>`;
  }

  // The round takes the whole screen: a card before and after it, the road in between.
  function renderStage(ctx) {
    const delivery = ctx.delivery;
    const level = levelById(ctx, delivery.levelId);
    if (delivery.phase === "play") return `<main class="delivery-stage" aria-label="Tournée en cours">${renderPlay(ctx, delivery, level)}</main>`;
    const body = delivery.phase === "result" ? renderResult(ctx, delivery)
      : delivery.phase === "lost" ? renderLost(ctx, delivery)
        : renderStart(level);
    return `<main class="delivery-stage delivery-stage--card"><section class="panel-card mosaic-card">${renderHeading(level)}${body}</section></main>`;
  }

  // A short message over the road; a new one replaces the previous.
  const TOAST_MS = 1300;

  function eventText(event) {
    if (event.type === "delivered") return (event.combo > 1 ? "Livraison en série ! " : "Commande livrée ! ") + event.order.left + " × " + event.order.right + " = " + event.order.answer;
    if (event.type === "wrong") return "Pas ce colis : " + event.order.left + " × " + event.order.right + " = " + event.order.answer + ", pas " + event.value;
    if (event.type === "croquette") return "Miam, une croquette !";
    if (event.type === "dodge") return "Turbo moustachu !";
    return event.obstacle === "mouse" ? "Une souris t'a fait zigzaguer !" : "Attention à la flaque !";
  }

  function showToast(toast, event) {
    toast.textContent = eventText(event);
    toast.className = "delivery-toast is-shown" + (event.type === "wrong" || event.type === "bump" ? " is-wrong" : "");
    root.clearTimeout(toast.hideTimer);
    toast.hideTimer = root.setTimeout(function () { toast.className = "delivery-toast"; }, TOAST_MS);
  }

  views.delivery = {
    showToast: showToast,
    eventText: eventText,
    renderPlace: function (ctx, player) {
      if (!ctx.delivery) return renderLevelList(ctx, player);
      return renderStage(ctx);
    },
    // Updates the counters and the turbo button in place, without redrawing the page.
    patchHud: function (hud, turbo, ctx) {
      const html = renderHud(ctx, ctx.delivery);
      const order = ctx.delivery.run.order;
      const newOrder = hud.dataset.order && hud.dataset.order !== order.left + "x" + order.right;
      if (hud.dataset.drawn !== html) hud.innerHTML = hud.dataset.drawn = html;
      hud.dataset.order = order.left + "x" + order.right;
      if (newOrder && root.GameFx) root.GameFx.pop(hud.firstElementChild);
      if (!turbo) return;
      const rules = ctx.deliveryRules;
      turbo.disabled = !ctx.delivery.running || ctx.delivery.run.turboCooldown > 0;
      turbo.style.setProperty("--ready", Math.round((1 - ctx.delivery.run.turboCooldown / (rules.TURBO_TIME + rules.TURBO_COOLDOWN)) * 100) + "%");
    }
  };
})(window);
