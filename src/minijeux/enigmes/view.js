// Salon des Énigmes: the room to search, the list of riddles, then the open riddle with its hints and its result.
(function (root) {
  "use strict";

  const views = root.GameViews = root.GameViews || {};
  const common = views.common;
  const escapeHtml = common.escapeHtml;
  const PIXEL_COLORS = { a: "#8fd0ee", b: "#ffe9b8", o: "#e8923a", d: "#2b2118", p: "#ff9aa8", w: "#ffffff" };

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

  // Solved riddles are sorted by family, in the order of the salon.
  function renderFamilies(ctx, player, levels) {
    const families = Array.from(new Set(levels.map(function (level) { return level.family; })));
    return families.map(function (family) {
      const rows = levels.filter(function (level) { return level.family === family; }).map(function (level) { return renderRow(ctx, player, level, true); }).join("");
      return `<h3 class="riddle-family">${escapeHtml(family)}</h3><div class="mosaic-level-list">${rows}</div>`;
    }).join("");
  }

  function renderRow(ctx, player, level, hideFamily) {
    const best = ctx.riddleRules.bestYarn(player, level);
    return common.renderChoiceRow({
      className: best ? "is-done" : "",
      attributes: `data-action="riddle-open" data-level-id="${level.id}"`,
      icon: level.icon,
      title: level.name,
      text: (hideFamily ? "" : level.family + " · ") + (best ? best + " sur " + yarnText(level.reward) : yarnText(level.reward))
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
    const list = tab === "solved" ? renderFamilies(ctx, player, solved)
      : todo.length ? `<div class="mosaic-level-list">${todo.map(function (level) { return renderRow(ctx, player, level); }).join("")}</div>` : "";
    const note = tab === "todo" ? renderListNote(ctx, player, levels, todo)
      : `<p class="hint">${solved.length ? "Rejoue une énigme pour améliorer ton résultat." : "Tes énigmes résolues seront rangées ici."}</p>`;
    return `<section class="panel-card mosaic-card" aria-labelledby="riddle-list-title">
      <h2 class="panel-tab" id="riddle-list-title"><span aria-hidden="true">🕯️</span> Le Salon des Énigmes</h2>
      <p>Ici, pas de calcul : il faut observer et réfléchir. Chaque énigme résolue donne une pièce-indice et des pelotes d'or, pour meubler la Maison du Chaton.</p>
      <p class="riddle-total"><b>🧶 ${rules.totalYarn(player)} sur ${yarnText(rules.maxYarn())}</b><span>Rang : ${rules.rank(player)}</span></p>
      ${common.renderTabs("riddle-tab", "Énigmes à afficher", tabs, tab)}
      ${list}
      ${note}
    </section>`;
  }

  function renderRules(rules) {
    return `<ul class="riddle-rules">${rules.map(function (rule) { return `<li>${escapeHtml(rule)}</li>`; }).join("")}</ul>`;
  }

  // --- Crossing ---

  function renderPassenger(level, run, passenger) {
    const aboard = run.aboard.indexOf(passenger.id) !== -1;
    const here = run.boat === run.banks[passenger.id] && !run.danger;
    return `<button class="riddle-passenger ${aboard ? "is-aboard" : ""} ${passenger.size > 1 ? "is-big" : ""}" type="button" data-action="riddle-board" data-passenger-id="${passenger.id}" aria-pressed="${aboard}" aria-label="${escapeHtml(passenger.name)}${passenger.time ? ", " + plural(passenger.time, "minute", "minutes") : ""}" ${here ? "" : "disabled"}>${passenger.icon}${passenger.time ? `<small>${passenger.time} min</small>` : ""}</button>`;
  }

  function renderBank(level, run, bank, label) {
    const here = run.boat === bank;
    const passengers = level.passengers.filter(function (passenger) { return run.banks[passenger.id] === bank; });
    return `<div class="riddle-bank" role="group" aria-label="${label}${here ? (level.driver ? ", le chaton est ici" : ", départ du prochain voyage") : ""}">
      <strong>${label}</strong>
      ${here ? `<span class="riddle-cat" aria-hidden="true">${level.driver ? "🐱" : level.vehicle}</span>` : ""}
      <div class="riddle-passengers">${passengers.map(function (passenger) { return renderPassenger(level, run, passenger); }).join("")}</div>
    </div>`;
  }

  function crossingLabel(level, aboard) {
    const twins = aboard.length === 2 && aboard[0].name === aboard[1].name;
    const names = twins ? aboard[0].twoNames : aboard.map(function (passenger) { return passenger.name; }).join(" et ");
    if (level.driver) return "Traverser " + (names ? "avec " + names : "sans passager");
    return names ? "Traverser : " + names : "Choisis qui traverse";
  }

  function renderCrossingButtons(ctx, level, run, aboard) {
    const restart = run.moves ? '<button class="btn btn-cream" type="button" data-action="riddle-restart">Tout recommencer</button>' : "";
    if (run.danger) return `<div class="button-row">${run.danger.final ? "" : '<button class="btn btn-green" type="button" data-action="riddle-undo">Annuler ce voyage</button>'}${restart}</div>`;
    return `<button class="btn btn-green" type="button" data-action="riddle-cross" ${ctx.riddleRules.canCross(level, run) ? "" : 'aria-disabled="true"'}>${level.vehicle} ${escapeHtml(crossingLabel(level, aboard))}</button>${restart}`;
  }

  function renderCrossing(ctx, level, run) {
    const aboard = run.aboard.map(function (id) { return level.passengers.find(function (passenger) { return passenger.id === id; }); });
    const crowded = level.passengers.length > 3;
    return `<p>${escapeHtml(level.question)}</p>
      ${renderRules(level.rules)}
      <div class="riddle-river ${crowded ? "is-crowded" : ""}">
        ${renderBank(level, run, "left", "Départ")}
        <div class="riddle-water ${level.maxTime ? "is-bridge" : ""}" aria-hidden="true"><span>${aboard.map(function (passenger) { return passenger.icon; }).join("<br>")}</span></div>
        ${renderBank(level, run, "right", "Arrivée")}
      </div>
      <p class="riddle-moves">${level.maxTime ? `Temps passé : <b>${run.time} sur ${level.maxTime} minutes</b>` : `Voyages : <b>${run.moves}</b>`}</p>
      ${renderCrossingButtons(ctx, level, run, aboard)}`;
  }

  // --- Sliding puzzle ---

  function renderPixels(rows) {
    return rows.join("").split("").map(function (code) { return `<i style="background:${PIXEL_COLORS[code]}"></i>`; }).join("");
  }

  function tilePixels(level, tile) {
    const row = Math.floor(tile / level.columns) * 2;
    const column = tile % level.columns * 2;
    return renderPixels([row, row + 1].map(function (line) { return level.picture[line].slice(column, column + 2); }));
  }

  // "1, 2, 3, puis 4, 5": the numbers of the finished picture, row by row, without the hole.
  function tileOrder(level) {
    return Array.from({ length: level.rows }, function (unused, row) {
      return Array.from({ length: level.columns }, function (none, column) { return row * level.columns + column + 1; })
        .filter(function (number) { return number < level.rows * level.columns; }).join(", ");
    }).join(", puis ");
  }

  function renderSliding(ctx, level, run) {
    const rules = ctx.riddleRules;
    const tiles = run.tiles.map(function (tile, position) {
      if (tile === run.empty) return '<span class="riddle-tile is-empty" role="img" aria-label="Case vide"></span>';
      return `<button class="riddle-tile" type="button" data-action="riddle-slide" data-position="${position}" aria-label="Tuile ${tile + 1}" ${rules.canSlide(run, position) ? "" : 'aria-disabled="true"'}>
        <span class="riddle-pixels" aria-hidden="true">${tilePixels(level, tile)}</span><b aria-hidden="true">${tile + 1}</b>
      </button>`;
    }).join("");
    return `<p>Touche une tuile à côté de la case vide pour la faire glisser. Remets le dessin en ordre, rangée par rangée : <b>${tileOrder(level)}</b>.</p>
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

  function renderDrawing(drawing, alt) {
    return `<div class="riddle-scene" role="img" aria-label="${escapeHtml(alt)}">${views.riddleDrawing(drawing)}</div>`;
  }

  function renderOptionPicture(option) {
    if (option.drawing) return views.riddleDrawing(option.drawing) + `<span class="sr-only">${escapeHtml(option.alt)}, </span>`;
    return option.icon ? `<span aria-hidden="true">${option.icon}</span> ` : "";
  }

  function renderChoice(level, run) {
    const options = level.options.map(function (option) {
      return `<button class="btn btn-cream" type="button" data-action="riddle-answer" data-option-id="${option.id}" ${run.tried.indexOf(option.id) === -1 ? "" : "disabled"}>${renderOptionPicture(option)}${escapeHtml(option.label)}</button>`;
    }).join("");
    return `<p>${escapeHtml(level.question)}</p>
      ${level.rules ? renderRules(level.rules) : ""}
      ${level.drawing ? renderDrawing(level.drawing, level.drawingAlt) : ""}
      ${level.clues ? renderClues(level.clues) : ""}
      ${level.sequence ? renderSequence(level.sequence) : ""}
      ${level.clock ? renderClock(level.clock) : ""}
      <div class="riddle-options ${level.options[0].drawing ? "is-drawn" : ""}" role="group" aria-label="Ta réponse">${options}</div>`;
  }

  // --- Order ---

  function renderSlot(level, run, slot) {
    const item = level.items.find(function (entry) { return entry.id === run.placed[slot]; });
    const label = escapeHtml(level.slots[slot]);
    const content = item
      ? `<button class="riddle-placed" type="button" data-action="riddle-take" data-slot="${slot}" aria-label="${label} : ${escapeHtml(item.label)}. Retirer"><span aria-hidden="true">${item.icon}</span>${escapeHtml(item.label)}</button>`
      : '<span class="riddle-placed is-empty"><span class="sr-only">Place libre</span><span aria-hidden="true">?</span></span>';
    return `<li><strong>${label}</strong>${content}</li>`;
  }

  function renderOrder(ctx, level, run) {
    const slots = level.slots.map(function (unused, slot) { return renderSlot(level, run, slot); }).join("");
    const left = level.items.filter(function (item) { return run.placed.indexOf(item.id) === -1; }).map(function (item) {
      return `<button class="btn btn-cream" type="button" data-action="riddle-put" data-item-id="${item.id}"><span aria-hidden="true">${item.icon}</span> ${escapeHtml(item.label)}</button>`;
    }).join("");
    return `<p>${escapeHtml(level.question)}</p>
      ${renderRules(level.clues.map(function (clue) { return clue.text; }))}
      <ol class="riddle-slots" style="--slots: ${level.slots.length}">${slots}</ol>
      ${left ? `<p class="hint">Touche une réponse : elle va dans la première place libre. Touche une place pour la vider.</p>
        <div class="riddle-options" role="group" aria-label="À placer">${left}</div>`
    : `<button class="btn btn-green" type="button" data-action="riddle-check" ${ctx.riddleRules.canCheckOrder(run) ? "" : "disabled"}>Vérifier</button>
        <p class="hint">Touche une place pour la vider.</p>`}`;
  }

  // --- Grid of pictures ---

  function renderGrid(ctx, level, run) {
    const size = level.given.length;
    const cells = run.placed.map(function (sign, cell) {
      const place = "Ligne " + (Math.floor(cell / size) + 1) + ", colonne " + (cell % size + 1) + " : " + (sign ? level.signs[sign].name : "vide");
      const icon = sign ? level.signs[sign].icon : "";
      return ctx.riddleRules.isGiven(level, cell) ? `<span class="riddle-cell is-given" role="img" aria-label="${place}">${icon}</span>`
        : `<button class="riddle-cell" type="button" data-action="riddle-fill" data-cell="${cell}" aria-label="${place}">${icon}</button>`;
    }).join("");
    return `<p>${escapeHtml(level.question)}</p>
      ${renderRules(level.rules)}
      <div class="riddle-shelf" style="--columns: ${size}">${cells}</div>
      <p class="hint">Touche une case vide plusieurs fois pour changer d'objet.</p>
      <button class="btn btn-green" type="button" data-action="riddle-check" ${ctx.riddleRules.canCheckOrder(run) ? "" : "disabled"}>Vérifier</button>`;
  }

  // --- Walk and trace ---

  const ARROWS = [["up", "En haut", "m5 15 7-7 7 7"], ["left", "À gauche", "M15 5 8 12l7 7"], ["down", "En bas", "m5 9 7 7 7-7"], ["right", "À droite", "m9 5 7 7-7 7"]];

  // Four paws, one per direction. field: data attribute that carries the direction.
  function renderPad(action, field, isOpen, label) {
    const paws = ARROWS.map(function (arrow) {
      return common.renderPawButton(`data-action="${action}" data-${field}="${arrow[0]}" aria-label="${arrow[1]}" ${isOpen(arrow[0]) ? "" : 'aria-disabled="true"'}`,
        `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${arrow[2]}"/></svg>`, "paw-key--game is-" + arrow[0]);
    }).join("");
    return `<div class="riddle-pad" role="group" aria-label="${label}">${paws}</div>`;
  }

  function renderBackButtons(ctx, level, run) {
    const off = ctx.riddleRules.canStepBack(level, run) ? "" : 'aria-disabled="true"';
    return `<div class="button-row">
      <button class="btn btn-cream" type="button" data-action="riddle-back" ${off}>Reculer</button>
      <button class="btn btn-cream" type="button" data-action="riddle-again" ${off}>Tout recommencer</button>
    </div>`;
  }

  function renderWalkCell(ctx, level, run, sign, cell) {
    const here = ctx.riddleRules.position(run).join() === cell.join();
    if (sign === "#") return '<span class="riddle-room is-wall"></span>';
    const passed = !here && ctx.riddleRules.visited(run, cell);
    return `<span class="riddle-room ${passed ? "is-passed" : ""} ${here ? "is-here" : ""}">${here ? "🐱" : sign === "E" ? level.goal : passed ? "🐾" : ""}</span>`;
  }

  function renderWalk(ctx, level, run) {
    const rules = ctx.riddleRules;
    const cat = rules.position(run);
    const rooms = level.map.map(function (line, row) {
      return line.split("").map(function (sign, column) { return renderWalkCell(ctx, level, run, sign, [column, row]); }).join("");
    }).join("");
    const status = level.walk === "once" ? `Salles à visiter : <b>${rules.roomsLeft(level, run)}</b>` : `Déplacements : <b>${run.moves}</b>`;
    return `<p>${escapeHtml(level.question)}</p>
      ${renderRules(level.rules)}
      <div class="riddle-map is-${level.walk}" style="--columns: ${level.map[0].length}" role="img" aria-label="Plan de ${level.map.length} lignes et ${level.map[0].length} colonnes. Le chaton est ligne ${cat[1] + 1}, colonne ${cat[0] + 1}">${rooms}</div>
      <p class="riddle-moves" aria-live="polite">${rules.isStuck(level, run) ? "Plus aucune salle ouverte à côté : recule !" : status}</p>
      ${renderPad("riddle-walk", "direction", function (direction) { return rules.nextCell(level, run, cat, direction); }, "Déplacer le chaton")}
      ${renderBackButtons(ctx, level, run)}`;
  }

  function renderTrace(ctx, level, run) {
    const rules = ctx.riddleRules;
    const current = run.trail[run.trail.length - 1];
    const lines = level.lines.map(function (line) {
      const from = level.points[line[0]];
      const to = level.points[line[1]];
      return `<path class="${rules.lineDrawn(run, line) ? "is-drawn" : ""}" d="M${from[0]} ${from[1]}L${to[0]} ${to[1]}"/>`;
    }).join("");
    const points = level.points.map(function (point, index) {
      const open = rules.canTrace(level, run, index);
      return `<button class="riddle-point ${index === current ? "is-here" : ""} ${open ? "is-open" : ""}" type="button" data-action="riddle-trace" data-point="${index}" style="left:${point[0]}%;top:${point[1]}%"
        aria-label="Point ${escapeHtml(level.pointNames[index])}${index === current ? ", la patte est ici" : ""}" ${open ? "" : 'aria-disabled="true"'}></button>`;
    }).join("");
    const left = level.lines.length - Math.max(0, run.trail.length - 1);
    return `<p>${escapeHtml(level.question)}</p>
      ${renderRules(level.rules)}
      <div class="riddle-sheet"><svg viewBox="0 0 100 100" aria-hidden="true">${lines}</svg>${points}</div>
      <p class="riddle-moves" aria-live="polite">${rules.isStuck(level, run) ? "Plus aucune ligne libre depuis ce point : recule !" : `Lignes à tracer : <b>${left}</b>`}</p>
      ${renderBackButtons(ctx, level, run)}`;
  }

  // --- Open riddle ---

  const ZONES = {
    crossing: renderCrossing, sliding: renderSliding, order: renderOrder, grid: renderGrid, walk: renderWalk, trace: renderTrace,
    choice: function (ctx, level, run) { return renderChoice(level, run); }
  };

  function renderHints(ctx, player, level) {
    const rules = ctx.riddleRules;
    const bought = rules.hintsBought(player, level);
    const total = level.hints.length;
    const hints = level.hints.slice(0, bought).map(function (hint, index) {
      const picture = index === 0 && level.picture ? `<span class="riddle-pixels riddle-preview" role="img" aria-label="${escapeHtml(level.pictureName)}">${renderPixels(level.picture)}</span>` : "";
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
    return `<p class="riddle-value">En jeu : <b>🧶 ${yarnText(ctx.riddleRules.currentYarn(level, riddle.run))}</b></p>
      ${riddle.notice ? `<p class="mosaic-feedback is-wrong">${escapeHtml(riddle.notice)}</p>` : ""}
      ${(ZONES[level.kind] || views.riddleMoves[level.kind])(ctx, level, riddle.run)}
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
    // Shared with moves-view.js, which adds the screens of moves.js in views.riddleMoves.
    tools: { renderRules: renderRules, renderPad: renderPad, renderBackButtons: renderBackButtons },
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
