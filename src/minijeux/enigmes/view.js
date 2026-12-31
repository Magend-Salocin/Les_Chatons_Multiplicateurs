// Salon des Énigmes: the room to search, the list of riddles, then the open riddle with its hints and its result.
(function (root) {
  "use strict";

  const views = root.GameViews = root.GameViews || {};
  const common = views.common;
  const escapeHtml = common.escapeHtml;
  const PIXEL_COLORS = { b: "#ffe9b8", o: "#e8923a", d: "#2b2118", p: "#ff9aa8", w: "#ffffff" };

  function plural(count, singular, pluralForm) {
    return count + " " + (count > 1 ? pluralForm : singular);
  }

  function yarnText(count) {
    return plural(count, "pelote d'or", "pelotes d'or");
  }

  function renderCoins(ctx, player) {
    return `<p class="riddle-coins"><span aria-hidden="true">💡</span> ${plural(ctx.riddleRules.coins(player), "pièce-indice", "pièces-indices")}</p>`;
  }

  // --- The room ---

  function renderRoom(ctx, player) {
    const searched = player.salonSearched || [];
    const objects = ctx.riddleRules.visibleObjects(player).map(function (object) {
      const done = searched.indexOf(object.id) !== -1;
      return `<button class="riddle-object ${done ? "is-searched" : ""}" type="button" data-action="riddle-search" data-object-id="${object.id}" aria-label="${done ? "Déjà fouillé" : "Fouiller"} : ${escapeHtml(object.name)}" ${done ? "disabled" : ""}>${object.icon}</button>`;
    }).join("");
    return `<section class="panel-card mosaic-card" aria-labelledby="riddle-room-title">
      <h2 class="panel-tab" id="riddle-room-title"><span aria-hidden="true">🔎</span> Fouiller le salon</h2>
      <p>Des pièces-indices sont cachées dans la pièce. Touche les objets pour les trouver : une pièce achète un indice.</p>
      <div class="riddle-objects">${objects}</div>
      ${renderCoins(ctx, player)}
    </section>`;
  }

  function renderRow(ctx, player, level) {
    const best = ctx.riddleRules.bestYarn(player, level);
    return common.renderChoiceRow({
      className: best ? "is-done" : "",
      attributes: `data-action="riddle-open" data-level-id="${level.id}"`,
      icon: level.icon,
      title: level.name,
      text: level.family + " · " + (best ? best + " sur " + yarnText(level.reward) : yarnText(level.reward))
    });
  }

  // Under the list: what opens the next riddles, or what to do once everything is solved.
  function renderListNote(ctx, player, levels, todo) {
    const next = ctx.riddleRules.nextOpening(player, levels);
    const more = next ? `${plural(next.riddles, "nouvelle énigme", "nouvelles énigmes")} quand tu en auras résolu encore ${next.solve}.` : "";
    const done = todo.length ? "" : "Tu as résolu toutes les énigmes ouvertes. ";
    const guests = ctx.riddleRules.openLevels(player, levels).length < levels.length && !next ? "Les visiteurs de la Maison du Chaton en connaissent d'autres !" : "";
    return done || more || guests ? `<p class="hint">${done}${more}${guests}</p>` : "";
  }

  function renderLevelList(ctx, player) {
    const rules = ctx.riddleRules;
    const levels = ctx.rules.placeLevels(ctx.salon, rules.LEVELS);
    const open = rules.openLevels(player, levels);
    const solved = open.filter(function (level) { return rules.bestYarn(player, level) > 0; });
    const todo = open.filter(function (level) { return solved.indexOf(level) === -1; });
    const tab = ctx.riddleTab === "solved" ? "solved" : "todo";
    const tabs = [{ id: "todo", label: "À résoudre (" + todo.length + ")" }, { id: "solved", label: "Résolues (" + solved.length + ")" }];
    const rows = (tab === "solved" ? solved : todo).map(function (level) { return renderRow(ctx, player, level); }).join("");
    const note = tab === "todo" ? renderListNote(ctx, player, levels, todo)
      : `<p class="hint">${solved.length ? "Rejoue une énigme pour améliorer ton résultat." : "Tes énigmes résolues seront rangées ici."}</p>`;
    return `<section class="panel-card mosaic-card" aria-labelledby="riddle-list-title">
      <h2 class="panel-tab" id="riddle-list-title"><span aria-hidden="true">🕯️</span> Le Salon des Énigmes</h2>
      <p>Ici, pas de calcul : il faut observer et réfléchir. Chaque énigme résolue donne une pièce-indice et des pelotes d'or, pour meubler la Maison du Chaton.</p>
      <p class="riddle-total"><b>🧶 ${rules.totalYarn(player)} sur ${yarnText(rules.maxYarn())}</b><span>Rang : ${rules.rank(player)}</span></p>
      ${common.renderTabs("riddle-tab", "Énigmes à afficher", tabs, tab)}
      ${rows ? `<div class="mosaic-level-list">${rows}</div>` : ""}
      ${note}
    </section>`;
  }

  // --- Crossing ---

  function renderBank(level, run, bank, label) {
    const here = run.cat === bank;
    const passengers = level.passengers.filter(function (passenger) { return run.banks[passenger.id] === bank; }).map(function (passenger) {
      const aboard = run.aboard === passenger.id;
      return `<button class="riddle-passenger ${aboard ? "is-aboard" : ""}" type="button" data-action="riddle-board" data-passenger-id="${passenger.id}" aria-pressed="${aboard}" aria-label="${escapeHtml(passenger.name)}" ${here && !run.danger ? "" : "disabled"}>${passenger.icon}</button>`;
    }).join("");
    return `<div class="riddle-bank" role="group" aria-label="${label}${here ? ", le chaton est ici" : ""}">
      <strong>${label}</strong>
      ${here ? '<span class="riddle-cat" aria-hidden="true">🐱</span>' : ""}
      ${passengers}
    </div>`;
  }

  function renderCrossing(level, run) {
    const aboard = level.passengers.find(function (passenger) { return passenger.id === run.aboard; });
    const button = run.danger
      ? '<button class="btn btn-green" type="button" data-action="riddle-restart">Recommencer la traversée</button>'
      : `<button class="btn btn-green" type="button" data-action="riddle-cross">⛵ Traverser ${aboard ? "avec " + escapeHtml(aboard.name) : "sans passager"}</button>`;
    return `<p>Le chaton veut faire traverser tout le monde, avec <b>un seul passager à la fois</b>. Quand il n'est pas là, <b>la souris mange le fromage</b> et <b>le chien chasse la souris</b>.</p>
      <div class="riddle-river">
        ${renderBank(level, run, "left", "Rive gauche")}
        <div class="riddle-water" aria-hidden="true">🌊<span>${aboard ? aboard.icon : "⛵"}</span>🌊</div>
        ${renderBank(level, run, "right", "Rive droite")}
      </div>
      ${button}`;
  }

  // --- Sliding portrait ---

  function renderPixels(rows) {
    return rows.join("").split("").map(function (code) { return `<i style="background:${PIXEL_COLORS[code]}"></i>`; }).join("");
  }

  function tilePixels(ctx, level, tile) {
    const row = Math.floor(tile / ctx.riddleRules.SIDE) * 2;
    const column = tile % ctx.riddleRules.SIDE * 2;
    return renderPixels([row, row + 1].map(function (line) { return level.picture[line].slice(column, column + 2); }));
  }

  function renderSliding(ctx, level, run) {
    const rules = ctx.riddleRules;
    const tiles = run.tiles.map(function (tile, position) {
      if (tile === rules.EMPTY_TILE) return '<span class="riddle-tile is-empty" role="img" aria-label="Case vide"></span>';
      return `<button class="riddle-tile" type="button" data-action="riddle-slide" data-position="${position}" aria-label="Tuile ${tile + 1}" ${rules.canSlide(run, position) ? "" : 'aria-disabled="true"'}>
        <span class="riddle-pixels" aria-hidden="true">${tilePixels(ctx, level, tile)}</span><b aria-hidden="true">${tile + 1}</b>
      </button>`;
    }).join("");
    return `<p>Touche une tuile à côté de la case vide pour la faire glisser. Remets le portrait en ordre : <b>1, 2, 3</b> en haut, puis <b>4, 5, 6</b>, puis <b>7, 8</b>.</p>
      <div class="riddle-tiles">${tiles}</div>
      <p class="riddle-moves">Coups joués : <b>${run.moves}</b></p>`;
  }

  // --- Choice ---

  // Clock without digits: the hour hand points to hour, the minute hand to the top.
  function renderClock(hour) {
    const ticks = Array.from({ length: 12 }, function (unused, index) { return `<path d="M50 9v7" transform="rotate(${index * 30} 50 50)"/>`; }).join("");
    return `<svg class="riddle-clock" viewBox="0 0 100 100" role="img" aria-label="Reflet de l'horloge : la petite aiguille montre ${hour} heures, la grande est en haut">
      <circle cx="50" cy="50" r="46"/>${ticks}<path class="riddle-clock-hand" d="M50 50V20"/><path class="riddle-clock-hand is-hour" d="M50 50V32" transform="rotate(${hour * 30} 50 50)"/>
    </svg>`;
  }

  function renderSequence(signs) {
    return `<ol class="riddle-sequence">${signs.map(function (sign) { return `<li>${sign}</li>`; }).join("")}<li class="is-missing"><span class="sr-only">à trouver</span><span aria-hidden="true">?</span></li></ol>`;
  }

  function renderClues(clues) {
    return `<ul class="riddle-clues">${clues.map(function (clue) {
      return `<li><span aria-hidden="true">${clue.icon}</span><p><strong>${escapeHtml(clue.name)}</strong>« ${escapeHtml(clue.text)} »</p></li>`;
    }).join("")}</ul>`;
  }

  function renderChoice(level, run) {
    const options = level.options.map(function (option) {
      return `<button class="btn btn-cream" type="button" data-action="riddle-answer" data-option-id="${option.id}" ${run.tried.indexOf(option.id) === -1 ? "" : "disabled"}>${option.icon ? `<span aria-hidden="true">${option.icon}</span> ` : ""}${escapeHtml(option.label)}</button>`;
    }).join("");
    return `<p>${escapeHtml(level.question)}</p>
      ${level.clues ? renderClues(level.clues) : ""}
      ${level.sequence ? renderSequence(level.sequence) : ""}
      ${level.clock ? renderClock(level.clock) : ""}
      <div class="riddle-options" role="group" aria-label="Ta réponse">${options}</div>`;
  }

  // --- Open riddle ---

  function renderHints(ctx, player, level) {
    const rules = ctx.riddleRules;
    const bought = rules.hintsBought(player, level);
    const total = level.hints.length;
    const hints = level.hints.slice(0, bought).map(function (hint, index) {
      const picture = index === 0 && level.picture ? `<span class="riddle-pixels riddle-preview" role="img" aria-label="Portrait d'un chat roux">${renderPixels(level.picture)}</span>` : "";
      return `<li><b>Indice ${index + 1} :</b> ${escapeHtml(hint)}${picture}</li>`;
    }).join("");
    const label = bought === total ? "Tous les indices sont ouverts" : `💡 Indice ${bought + 1} sur ${total} (1 pièce)`;
    return `<div class="riddle-hints">
      ${hints ? `<ul>${hints}</ul>` : ""}
      ${renderCoins(ctx, player)}
      <button class="btn btn-cream" type="button" data-action="riddle-hint" ${rules.canBuyHint(player, level) ? "" : "disabled"}>${label}</button>
    </div>`;
  }

  function renderPlay(ctx, player, level) {
    const riddle = ctx.riddle;
    const zone = level.kind === "crossing" ? renderCrossing(level, riddle.run)
      : level.kind === "sliding" ? renderSliding(ctx, level, riddle.run)
        : renderChoice(level, riddle.run);
    return `<p class="riddle-value">En jeu : <b>🧶 ${yarnText(ctx.riddleRules.currentYarn(level, riddle.run))}</b></p>
      ${riddle.notice ? `<p class="mosaic-feedback is-wrong">${escapeHtml(riddle.notice)}</p>` : ""}
      ${zone}
      ${renderHints(ctx, player, level)}`;
  }

  function renderResult(ctx, player, level) {
    const reward = ctx.riddle.reward;
    const next = ctx.riddleRules.openLevels(player, ctx.rules.placeLevels(ctx.salon, ctx.riddleRules.LEVELS)).find(function (entry) {
      return ctx.riddleRules.bestYarn(player, entry) === 0;
    });
    const detail = reward.gained === reward.yarn ? "" : reward.gained > 0
      ? `<p>Tu fais mieux qu'avant : ${yarnText(reward.gained)} de plus dans ton panier.</p>`
      : `<p>Ton meilleur résultat reste ${yarnText(reward.best)}.</p>`;
    return `<p class="mosaic-feedback is-correct mosaic-appear">Énigme résolue ! ${escapeHtml(level.success)}</p>
      <p class="mosaic-total mosaic-appear"><span aria-hidden="true">🧶</span> <b>${reward.yarn}</b> ${reward.yarn > 1 ? "pelotes d'or" : "pelote d'or"}</p>
      ${detail}
      ${reward.first ? "<p><span aria-hidden=\"true\">💡</span> Première réussite : une pièce-indice de plus.</p>" : ""}
      <div class="button-row">
        <button class="btn btn-cream" type="button" data-action="riddle-close">Retour au salon</button>
        ${reward.yarn < level.reward ? `<button class="btn btn-cream" type="button" data-action="riddle-open" data-level-id="${level.id}">Rejouer</button>` : ""}
        ${next ? `<button class="btn btn-green" type="button" data-action="riddle-open" data-level-id="${next.id}">Énigme suivante</button>` : ""}
      </div>`;
  }

  views.riddles = {
    yarnText: yarnText,
    renderSalon: function (ctx, player) {
      if (!ctx.riddle) return renderLevelList(ctx, player) + renderRoom(ctx, player);
      const level = ctx.riddleRules.levelById(ctx.riddle.levelId);
      const body = ctx.riddle.phase === "result" ? renderResult(ctx, player, level) : renderPlay(ctx, player, level);
      return `<section class="panel-card mosaic-card riddle-card" aria-label="Énigme en cours">
        <h2 class="mosaic-heading">${level.icon} ${escapeHtml(level.name)}</h2>${body}
      </section>`;
    }
  };
})(window);
