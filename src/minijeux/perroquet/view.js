// Perroquet messager: the list of the routes in the Maison du Chaton, then the sky with its pegs, its ropes and the flight.
(function (root) {
  "use strict";

  const views = root.GameViews = root.GameViews || {};
  const common = views.common;
  const escapeHtml = common.escapeHtml;
  const PORTRAITS = "assets/visuel/game/pnj/";
  const FLIGHT_TEXTS = {
    missing: "Papaye est arrivé les pattes vides ! Le colis doit être ramassé en chemin.",
    storm: "Papaye a eu peur de l'orage. Fais-le passer plus loin du nuage.",
    lost: "Papaye est sorti du ciel. Regarde son trajet en pointillés, puis déplace une corde.",
    tired: "Papaye rebondit sans arriver, il est fatigué. Essaie d'autres cordes."
  };
  const PEG_TEXTS = {
    far: "Ces deux clous sont trop loin l'un de l'autre.",
    full: "Toutes les cordes sont déjà tendues. Touche une corde pour l'enlever."
  };

  function ropesText(count) {
    return count + (count > 1 ? " cordes" : " corde");
  }

  // --- Routes ---

  function renderRoute(ctx, player, level, houseYarn) {
    const rules = ctx.parrotRules;
    const open = rules.routeOpen(player, level);
    const done = rules.delivered(player, level);
    return common.renderChoiceRow({
      className: done ? "is-done" : "",
      attributes: open ? `data-action="parrot-open" data-level-id="${level.id}"`
        : `data-action="parrot-buy" data-level-id="${level.id}" ${rules.canOpenRoute(player, level, houseYarn) ? "" : "disabled"}`,
      icon: open ? level.parcel : "🔒",
      title: level.name,
      text: done ? "Livré · " + ropesText(level.ropes) : open ? ropesText(level.ropes) : "🧶 " + views.riddles.yarnText(level.price) + " pour les cordes"
    });
  }

  function renderRoutes(ctx, player) {
    const rules = ctx.parrotRules;
    const houseYarn = ctx.houseRules.yarnLeft(player, ctx.riddleRules.totalYarn(player));
    const allDone = rules.LEVELS.every(function (level) { return rules.delivered(player, level); });
    return `<section class="panel-card mosaic-card" aria-labelledby="parrot-title">
      <h2 class="panel-tab" id="parrot-title"><span aria-hidden="true">🦜</span> Le Perroquet messager</h2>
      <p>${allDone ? "Papaye a livré tous ses colis ! Tu peux refaire les vols que tu préfères."
        : "Papaye, le perroquet du grenier, livre des colis en rebondissant sur des cordes. À toi de les tendre au bon endroit ! Chaque première livraison donne une pièce-indice."}</p>
      <p class="riddle-total"><b>🧶 ${views.riddles.yarnText(rules.yarnLeft(player, houseYarn))}</b><span>à dépenser</span></p>
      <div class="mosaic-level-list">${rules.LEVELS.map(function (level) { return renderRoute(ctx, player, level, houseYarn); }).join("")}</div>
    </section>`;
  }

  // --- The sky ---

  function points(path) {
    return path.map(function (point) { return point[0].toFixed(1) + "," + point[1].toFixed(1); }).join(" ");
  }

  function at(rules, point) {
    return `left:${point[0] / rules.WIDTH * 100}%;top:${point[1] / rules.HEIGHT * 100}%`;
  }

  function renderRope(level, rope) {
    const from = level.pegs[rope[0]];
    const to = level.pegs[rope[1]];
    const line = `x1="${from[0]}" y1="${from[1]}" x2="${to[0]}" y2="${to[1]}"`;
    return `<line class="parrot-rope" ${line}/><line class="parrot-rope-hold" ${line} data-action="parrot-cut" data-rope="${rope.join("-")}"/>`;
  }

  function renderPeg(rules, level, run, point, peg) {
    const tied = run.ropes.filter(function (rope) { return rope.indexOf(peg) !== -1; }).map(function (rope) { return (rope[0] === peg ? rope[1] : rope[0]) + 1; });
    const reachable = run.peg !== null && run.peg !== peg && rules.ropeFits(level, [run.peg, peg]);
    const label = "Clou " + (peg + 1) + (tied.length ? ", corde vers le clou " + tied.join(" et ") : "") + (reachable ? ", assez près" : "");
    return `<button type="button" class="parrot-peg ${run.peg === peg ? "is-picked" : ""} ${reachable ? "is-reachable" : ""}" style="${at(rules, point)}" data-action="parrot-peg" data-peg="${peg}" aria-pressed="${run.peg === peg}" aria-label="${label}"></button>`;
  }

  // Before the first flight, the dotted line shows how Papaye falls without any rope.
  function renderSky(ctx, level) {
    const rules = ctx.parrotRules;
    const run = ctx.parrot.run;
    const path = ctx.parrot.phase === "fly" ? [] : (run.flight || rules.fly(level, [])).path;
    return `<div class="parrot-sky" data-parrot-sky role="group" aria-label="Le ciel et ses ${level.pegs.length} clous">
      <svg viewBox="0 0 ${rules.WIDTH} ${rules.HEIGHT}" aria-hidden="true">
        <polyline class="parrot-path" data-parrot-path points="${points(path)}"/>
        ${run.ropes.map(function (rope) { return renderRope(level, rope); }).join("")}
      </svg>
      <span class="parrot-perch" style="${at(rules, level.start)}" aria-hidden="true"></span>
      ${level.storms.map(function (storm) { return `<span class="parrot-thing" style="${at(rules, storm)}" role="img" aria-label="Nuage d'orage à éviter">⛈️</span>`; }).join("")}
      ${level.things.map(function (thing, index) { return `<span class="parrot-thing" data-parrot-thing="${index}" style="${at(rules, thing)}" role="img" aria-label="Colis à ramasser">${level.parcel}</span>`; }).join("")}
      <img class="parrot-goal" style="${at(rules, level.goal)}" src="${PORTRAITS + level.portrait}" alt="${escapeHtml(level.recipient)} attend ici">
      ${level.pegs.map(function (point, peg) { return renderPeg(rules, level, run, point, peg); }).join("")}
      <span class="parrot-bird ${level.speed < 0 ? "" : "is-right"}" data-parrot-bird style="${at(rules, level.start)}" aria-hidden="true">🦜</span>
    </div>`;
  }

  function renderPlay(ctx, level) {
    const parrot = ctx.parrot;
    const run = parrot.run;
    const flying = parrot.phase === "fly";
    const goal = level.things.length ? "Papaye doit ramasser le colis " + level.parcel + " puis rejoindre " + level.recipient + "." : "Papaye porte le colis " + level.parcel + " : il doit rejoindre " + level.recipient + ".";
    const left = level.ropes - run.ropes.length;
    return `<p>${escapeHtml(goal)}${level.storms.length ? " Attention à l'orage !" : ""}</p>
      ${parrot.notice ? `<p class="mosaic-feedback is-wrong">${escapeHtml(parrot.notice)}</p>` : `<p class="hint">Touche deux clous pour tendre une corde. Touche une corde pour l'enlever.</p>`}
      <p class="riddle-total"><b>${left ? ropesText(left) + " à tendre" : "Tout est tendu !"}</b><span>${run.tries ? run.tries + (run.tries > 1 ? " essais" : " essai") : ""}</span></p>
      ${renderSky(ctx, level)}
      <button class="btn btn-green btn-large" type="button" data-action="parrot-launch" ${flying ? "disabled" : ""}>Envole-toi, Papaye !</button>
      ${!flying && ctx.parrotRules.canHelp(level, run) ? '<button class="btn btn-cream" type="button" data-action="parrot-help">Montre-moi une bonne corde</button>' : ""}`;
  }

  function renderResult(ctx, player, level) {
    const next = ctx.parrotRules.LEVELS.find(function (entry) { return ctx.parrotRules.routeOpen(player, entry) && !ctx.parrotRules.delivered(player, entry); });
    return `<div class="parrot-thanks mosaic-appear"><img src="${PORTRAITS + level.portrait}" alt=""><p><strong>${escapeHtml(level.recipient)}</strong>« ${escapeHtml(level.thanks)} »</p></div>
      <p class="mosaic-feedback is-correct mosaic-appear">Colis livré ${level.parcel}</p>
      ${ctx.parrot.first ? '<p><span aria-hidden="true">💡</span> Première livraison : une pièce-indice de plus pour le Salon des Énigmes.</p>' : ""}
      <div class="button-row">
        <button class="btn btn-cream" type="button" data-action="parrot-close">Retour à la maison</button>
        ${next ? `<button class="btn btn-green" type="button" data-action="parrot-open" data-level-id="${next.id}">Livraison suivante</button>` : `<button class="btn btn-cream" type="button" data-action="parrot-open" data-level-id="${level.id}">Refaire ce vol</button>`}
      </div>`;
  }

  views.parrot = {
    FLIGHT_TEXTS: FLIGHT_TEXTS,
    PEG_TEXTS: PEG_TEXTS,
    renderRoutes: renderRoutes,
    renderFlight: function (ctx, player) {
      const level = ctx.parrotRules.levelById(ctx.parrot.levelId);
      return `<section class="panel-card mosaic-card" aria-label="Livraison en cours">
        <h2 class="mosaic-heading">${level.parcel} ${escapeHtml(level.name)}</h2>
        ${ctx.parrot.phase === "result" ? renderResult(ctx, player, level) : renderPlay(ctx, level)}
      </section>`;
    },
    // Moves Papaye to a point of the flight, without redrawing the page.
    patchSky: function (sky, rules, flight, index) {
      const point = flight.path[index];
      const before = flight.path[Math.max(0, index - 1)];
      const bird = sky.querySelector("[data-parrot-bird]");
      bird.style.left = point[0] / rules.WIDTH * 100 + "%";
      bird.style.top = point[1] / rules.HEIGHT * 100 + "%";
      if (point[0] !== before[0]) bird.classList.toggle("is-right", point[0] > before[0]);
      sky.querySelector("[data-parrot-path]").setAttribute("points", points(flight.path.slice(0, index + 1)));
      flight.picked.forEach(function (entry) {
        if (entry.at <= index) sky.querySelector('[data-parrot-thing="' + entry.thing + '"]').classList.add("is-picked");
      });
    }
  };
})(window);
