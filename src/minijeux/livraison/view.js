// Livraison de croquettes: list of the eight rounds, then the road drawn on a canvas, the counters and the reward.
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
  const HOUSE_COLORS = ["#f5b77d", "#8fc4dc", "#dba1a0"];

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

  function renderPlay(ctx, delivery) {
    const label = delivery.running ? "Pause" : delivery.run.elapsed ? "Reprendre" : "En route !";
    return `<div class="delivery-hud" data-delivery-hud>${renderHud(ctx, delivery)}</div>
      <div class="delivery-road">
        <canvas data-delivery-canvas role="img" aria-label="La route du coursier : trois voies, les colis arrivent par le haut."></canvas>
        <p class="delivery-toast" data-delivery-toast aria-live="polite"></p>
      </div>
      ${renderControls(ctx, delivery)}
      <button class="btn ${delivery.running ? "btn-cream" : "btn-green"} delivery-toggle" type="button" data-action="delivery-toggle">${label}</button>
      <p class="hint">Au clavier : flèches gauche et droite pour changer de voie, flèche du haut pour le turbo, Espace pour la pause. Sur l'écran, glisse le doigt vers la gauche ou la droite.</p>`;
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
        <button class="btn btn-green" type="button" data-action="delivery-open" data-level-id="${delivery.levelId}">Rejouer</button>
      </div>`;
  }

  function renderLost(ctx, delivery) {
    const level = levelById(ctx, delivery.levelId);
    return `<p class="mosaic-feedback is-wrong mosaic-appear">Le temps est écoulé ! ${plural(delivery.run.delivered, "colis livré", "colis livrés")} sur ${level.orders}. Lis bien la commande avant de changer de voie, et réessaie.</p>
      <div class="button-row">
        <button class="btn btn-cream" type="button" data-action="delivery-close">Autres tournées</button>
        <button class="btn btn-green" type="button" data-action="delivery-open" data-level-id="${delivery.levelId}">Réessayer</button>
      </div>`;
  }

  function renderLive(ctx) {
    const delivery = ctx.delivery;
    const level = levelById(ctx, delivery.levelId);
    const body = delivery.phase === "result" ? renderResult(ctx, delivery)
      : delivery.phase === "lost" ? renderLost(ctx, delivery)
        : renderPlay(ctx, delivery);
    return `<h2 class="mosaic-heading">${level.icon} ${escapeHtml(level.name)} · table de ${level.table}</h2>${body}`;
  }

  // Canvas drawing. The road scrolls with run.elapsed; everything is sized from the canvas.
  function fitCanvas(canvas) {
    const ratio = Math.min(root.devicePixelRatio || 1, 2);
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (canvas.width !== Math.round(width * ratio) || canvas.height !== Math.round(height * ratio)) {
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
    }
    const g = canvas.getContext("2d");
    g.setTransform(ratio, 0, 0, ratio, 0, 0);
    return { g: g, W: width, H: height };
  }

  function laneX(W, lane) {
    return W * (0.29 + lane * 0.21);
  }

  function drawGround(g, W, H, scroll) {
    const sky = g.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, "#a8dfcf");
    sky.addColorStop(1, "#e5e6b7");
    g.fillStyle = sky;
    g.fillRect(0, 0, W, H);
    [0, 1].forEach(function (side) {
      g.fillStyle = "#78b99e";
      g.fillRect(side ? W * 0.79 : 0, 0, W * 0.21, H);
      for (let i = 0; i < 5; i += 1) {
        const y = ((i * 130 + scroll * 0.5) % (H + 100)) - 60;
        const x = side ? W * 0.83 : W * 0.03;
        g.fillStyle = HOUSE_COLORS[i % 3];
        g.fillRect(x, y, W * 0.13, 48);
        g.fillStyle = "#8c6756";
        g.beginPath();
        g.moveTo(x - 5, y);
        g.lineTo(x + W * 0.065, y - 23);
        g.lineTo(x + W * 0.14, y);
        g.fill();
        g.fillStyle = "#fff0d1";
        g.fillRect(x + W * 0.045, y + 17, 10, 13);
      }
    });
    g.fillStyle = "#687c83";
    g.fillRect(W * 0.2, 0, W * 0.6, H);
    g.fillStyle = "#7d9090";
    g.fillRect(W * 0.215, 0, W * 0.57, H);
    g.strokeStyle = "#f9e9bd";
    g.lineWidth = 3;
    g.setLineDash([19, 19]);
    g.lineDashOffset = -scroll;
    g.beginPath();
    g.moveTo(W * 0.395, 0);
    g.lineTo(W * 0.395, H);
    g.moveTo(W * 0.605, 0);
    g.lineTo(W * 0.605, H);
    g.stroke();
    g.setLineDash([]);
  }

  function drawParcel(g, value) {
    g.fillStyle = "#e9a65f";
    g.fillRect(-20, -17, 40, 34);
    g.fillStyle = "#fff0c8";
    g.fillRect(-14, -9, 28, 18);
    g.fillStyle = "#4a2e1b";
    g.font = "900 15px system-ui, sans-serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(String(value), 0, 1);
  }

  function drawCroquette(g) {
    g.fillStyle = "#ffcf58";
    g.beginPath();
    g.arc(0, 0, 11, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = "#e39c37";
    g.lineWidth = 3;
    g.stroke();
  }

  function drawMouse(g) {
    g.fillStyle = "#777b91";
    g.beginPath();
    g.arc(0, 0, 12, 0, Math.PI * 2);
    g.arc(-9, -9, 5, 0, Math.PI * 2);
    g.arc(9, -9, 5, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "#fff";
    g.fillRect(-5, -2, 3, 3);
    g.fillRect(3, -2, 3, 3);
  }

  function drawPuddle(g) {
    g.fillStyle = "#6eb5d0";
    g.beginPath();
    g.ellipse(0, 0, 17, 8, 0, 0, Math.PI * 2);
    g.fill();
  }

  const DRAW = { parcel: drawParcel, croquette: drawCroquette, mouse: drawMouse, puddle: drawPuddle };

  function drawCat(g, x, y) {
    g.save();
    g.translate(x, y);
    g.fillStyle = "#31464a33";
    g.beginPath();
    g.ellipse(0, 21, 22, 7, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "#d87553";
    g.beginPath();
    g.ellipse(0, 4, 16, 19, 0, 0, Math.PI * 2);
    g.fill();
    g.beginPath();
    g.moveTo(-13, -8);
    g.lineTo(-12, -27);
    g.lineTo(0, -14);
    g.moveTo(13, -8);
    g.lineTo(12, -27);
    g.lineTo(0, -14);
    g.fill();
    g.fillStyle = "#ffe4c5";
    g.beginPath();
    g.ellipse(0, -2, 10, 11, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "#283b48";
    g.beginPath();
    g.arc(-5, -5, 1.8, 0, Math.PI * 2);
    g.arc(5, -5, 1.8, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "#ff9b8a";
    g.beginPath();
    g.arc(0, 0, 2, 0, Math.PI * 2);
    g.fill();
    // The delivery bag.
    g.fillStyle = "#578c91";
    g.fillRect(-14, 12, 28, 8);
    g.fillStyle = "#ffce69";
    g.fillRect(-7, 12, 14, 9);
    g.restore();
  }

  function drawRoad(canvas, run, rules) {
    const size = fitCanvas(canvas);
    const g = size.g;
    const W = size.W;
    const H = size.H;
    const scroll = run.elapsed * run.level.speed * H;
    drawGround(g, W, H, scroll);
    run.objects.forEach(function (object) {
      g.save();
      g.translate(laneX(W, object.lane), object.y * H);
      DRAW[object.type](g, object.value);
      g.restore();
    });
    const x = laneX(W, run.x);
    const y = rules.PLAYER_Y * H;
    drawCat(g, x, y);
    if (run.turbo > 0) {
      g.strokeStyle = "#ffdc70";
      g.lineWidth = 3;
      g.beginPath();
      g.arc(x, y, 27 + Math.sin(run.elapsed * 18) * 3, 0, Math.PI * 2);
      g.stroke();
    }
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
    drawRoad: drawRoad,
    showToast: showToast,
    eventText: eventText,
    renderPlace: function (ctx, player) {
      if (!ctx.delivery) return renderLevelList(ctx, player);
      return `<section class="panel-card mosaic-card delivery-card" aria-label="Tournée en cours">${renderLive(ctx)}</section>`;
    },
    // Updates the counters and the turbo button in place, without redrawing the page.
    patchHud: function (hud, turbo, ctx) {
      hud.innerHTML = renderHud(ctx, ctx.delivery);
      if (turbo) turbo.disabled = !ctx.delivery.running || ctx.delivery.run.turboCooldown > 0;
    }
  };
})(window);
