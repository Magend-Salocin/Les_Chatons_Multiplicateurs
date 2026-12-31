// Screens of the riddles played by moving things (rules in moves.js): frogs, lamps, tower, jugs, crates, cushions, sticks and scales,
// then the two pictures to compare.
(function (root) {
  "use strict";

  const views = root.GameViews;
  const escapeHtml = views.common.escapeHtml;
  const tools = views.riddles.tools;

  function off(allowed) {
    return allowed ? "" : 'aria-disabled="true"';
  }

  function renderIntro(level) {
    return `<p>${escapeHtml(level.question)}</p>${tools.renderRules(level.rules)}`;
  }

  function renderFoot(ctx, level, run, text) {
    return `<p class="riddle-moves" aria-live="polite">${text || `Coups joués : <b>${run.moves}</b>`}</p>${tools.renderBackButtons(ctx, level, run)}`;
  }

  function renderFrogs(ctx, level, run) {
    const pads = run.state.map(function (frog, pad) {
      if (!frog) return `<span class="riddle-pad-leaf" role="img" aria-label="Nénuphar ${pad + 1}, libre"></span>`;
      const name = frog === "g" ? "grenouille verte, va à droite" : "grenouille bleue, va à gauche";
      return `<button class="riddle-pad-leaf ${frog === "g" ? "is-green" : "is-blue"}" type="button" data-action="riddle-move" data-move="${pad}" aria-label="Nénuphar ${pad + 1}, ${name}" ${off(ctx.riddleMoves.canPlay(level, run, String(pad)))}><span aria-hidden="true">🐸</span><b aria-hidden="true">${frog === "g" ? "→" : "←"}</b></button>`;
    }).join("");
    return renderIntro(level) + `<div class="riddle-pond">${pads}</div>`
      + renderFoot(ctx, level, run, ctx.riddleRules.isStuck(level, run) ? "Plus aucune grenouille ne peut avancer : recule !" : "");
  }

  function renderLamps(ctx, level, run) {
    const lamps = run.state.map(function (on, lamp) {
      return `<button class="riddle-lamp ${on ? "is-on" : ""}" type="button" data-action="riddle-move" data-move="${lamp}" aria-label="Lampe ${lamp + 1}, ${on ? "allumée" : "éteinte"}"><span aria-hidden="true">💡</span></button>`;
    }).join("");
    return renderIntro(level) + `<div class="riddle-lamps">${lamps}</div>` + renderFoot(ctx, level, run);
  }

  const PILES = ["Départ", "Milieu", "Arrivée"];
  const CUSHIONS = ["petit", "moyen", "grand"];

  function renderTower(ctx, level, run) {
    const piles = run.state.map(function (pile, index) {
      const names = pile.length ? pile.map(function (cushion) { return CUSHIONS[cushion - 1]; }).join(", ") + ", de bas en haut" : "vide";
      const cushions = pile.slice().reverse().map(function (cushion) { return `<i class="is-size-${cushion}"></i>`; }).join("");
      return `<button class="riddle-pile ${run.picked === index ? "is-picked" : ""}" type="button" data-action="riddle-pick" data-pick="${index}" aria-pressed="${run.picked === index}" aria-label="${PILES[index]} : ${names}"><span aria-hidden="true">${cushions}</span><b aria-hidden="true">${PILES[index]}</b></button>`;
    }).join("");
    return renderIntro(level) + `<div class="riddle-piles">${piles}</div>
      <p class="hint">${run.picked === null ? "Touche une pile pour prendre le coussin du dessus." : "Touche la pile où le poser."}</p>` + renderFoot(ctx, level, run);
  }

  function renderJugs(ctx, level, run) {
    const jugs = level.jugs.map(function (size, jug) {
      const button = function (move, label) {
        return `<button class="btn btn-cream btn-small" type="button" data-action="riddle-move" data-move="${move}-${jug}" aria-label="${label} : cruche de ${size}" ${off(ctx.riddleMoves.canPlay(level, run, move + "-" + jug))}>${label}</button>`;
      };
      return `<li><strong>Cruche de ${size}</strong>
        <span class="riddle-jug" style="--size: ${size}" role="img" aria-label="${run.state[jug]} sur ${size}"><i style="height:${run.state[jug] / size * 100}%"></i><b>${run.state[jug]}</b></span>
        ${button("fill", "Remplir")}${button("pour", "Verser dans l'autre")}${button("empty", "Vider")}</li>`;
    }).join("");
    return renderIntro(level) + `<ul class="riddle-jugs">${jugs}</ul>` + renderFoot(ctx, level, run);
  }

  function place(level, at, wide, high) {
    return `left:${at[0] / level.size * 100}%;top:${at[1] / level.size * 100}%;width:${wide / level.size * 100}%;height:${high / level.size * 100}%`;
  }

  function renderCrates(ctx, level, run) {
    const pieces = level.pieces.map(function (piece, index) {
      const name = index ? "Caisse " + index : "Le panier";
      const way = piece.wide > 1 ? "glisse à gauche et à droite" : "glisse en haut et en bas";
      return `<button class="riddle-crate ${index ? "" : "is-basket"} ${run.picked === index ? "is-picked" : ""}" type="button" style="${place(level, run.state[index], piece.wide, piece.high)}" data-action="riddle-pick" data-pick="${index}" aria-pressed="${run.picked === index}" aria-label="${name}, ligne ${run.state[index][1] + 1}, colonne ${run.state[index][0] + 1}, ${way}"><span>${index || "🧺"}</span></button>`;
    }).join("");
    return renderIntro(level) + `<div class="riddle-crates" style="--exit: ${run.state[0][1] / level.size * 100}%; --cell: ${100 / level.size}%">${pieces}<span class="riddle-exit" aria-hidden="true">➜</span></div>
      <p class="hint">Touche une caisse ou le panier, puis une patte pour le faire glisser.</p>
      ${tools.renderPad("riddle-move", "move", function (direction) { return ctx.riddleMoves.canPlay(level, run, direction); }, "Faire glisser")}` + renderFoot(ctx, level, run);
  }

  // Le chaton de l'enfant, tourné vers la case où il vient d'aller.
  function renderPushCat(ctx, run) {
    const player = ctx.currentPlayer && ctx.currentPlayer();
    if (!player || !player.look) return "🐱";
    const before = run.past.length ? run.past[run.past.length - 1].cat : run.state.cat;
    const across = run.state.cat[0] - before[0];
    const down = run.state.cat[1] - before[1];
    const view = across > 0 ? "droite" : across < 0 ? "gauche" : down < 0 ? "dos" : "face";
    return `<img src="${root.GameViews.common.heroPortrait(player, { view: view, paper: false })}" alt="">`;
  }

  function renderPush(ctx, level, run) {
    const has = function (cells, column, row) { return cells.some(function (cell) { return cell[0] === column && cell[1] === row; }); };
    const marks = ctx.riddleMoves.cellsWith(level, "x*");
    const rooms = level.map.map(function (line, row) {
      return line.split("").map(function (sign, column) {
        if (sign === "#") return '<span class="riddle-room is-wall"></span>';
        const mark = has(marks, column, row);
        const cushion = has(run.state.cushions, column, row);
        const cat = has([run.state.cat], column, row);
        return `<span class="riddle-room ${mark ? "is-mark" : ""} ${cushion ? "has-cushion" : ""} ${cat ? "is-here" : ""}">${cat ? renderPushCat(ctx, run) : cushion ? "<i></i>" : ""}</span>`;
      }).join("");
    }).join("");
    const cell = function (at) { return "ligne " + (at[1] + 1) + " colonne " + (at[0] + 1); };
    const left = marks.filter(function (mark) { return !has(run.state.cushions, mark[0], mark[1]); }).length;
    const label = "Le chaton : " + cell(run.state.cat) + ". Coussins : " + run.state.cushions.map(cell).join(", ") + ". Marques : " + marks.map(cell).join(", ");
    return renderIntro(level) + `<div class="riddle-map is-push" style="--columns: ${level.map[0].length}" role="img" aria-label="${label}">${rooms}</div>
      ${tools.renderPad("riddle-move", "move", function (direction) { return ctx.riddleMoves.canPlay(level, run, direction); }, "Déplacer le chaton")}`
      + renderFoot(ctx, level, run, `Marques libres : <b>${left}</b>`);
  }

  // --- Scales ---

  function renderBall(ball, action, text) {
    return `<button class="riddle-ball" type="button" data-action="${action}" data-ball="${ball}" aria-label="Pelote ${ball + 1}${text}"><span aria-hidden="true">🧶</span><b aria-hidden="true">${ball + 1}</b></button>`;
  }

  function numbers(balls) {
    return balls.map(function (ball) { return ball + 1; }).join(", ");
  }

  function renderWeighings(run) {
    if (!run.weighings.length) return "";
    return `<ol class="riddle-weighings">${run.weighings.map(function (entry) {
      const result = entry.down === null ? "équilibre" : entry.down === "left" ? numbers(entry.left) + (entry.left.length > 1 ? " descendent" : " descend") : numbers(entry.right) + (entry.right.length > 1 ? " descendent" : " descend");
      return `<li>${numbers(entry.left)} contre ${numbers(entry.right)} : <b>${result}</b></li>`;
    }).join("")}</ol>`;
  }

  function renderScales(ctx, level, run) {
    const moves = ctx.riddleMoves;
    if (run.answering) {
      return renderIntro(level) + renderWeighings(run) + `<p><b>${escapeHtml(level.ask)}</b></p>
        <div class="riddle-balls" role="group" aria-label="Ta réponse">${run.pans.map(function (unused, ball) { return renderBall(ball, "riddle-odd", ""); }).join("")}</div>`;
    }
    const pan = function (id, name) {
      return `<div class="riddle-pan" role="group" aria-label="${name}"><strong>${name}</strong><div class="riddle-balls">${moves.ballsIn(run, id).map(function (ball) { return renderBall(ball, "riddle-ball", ", " + name.toLowerCase()); }).join("")}</div></div>`;
    };
    const left = level.weighings - run.weighings.length;
    return renderIntro(level) + renderWeighings(run) + `<div class="riddle-scales">${pan("left", "Plateau gauche")}${pan("right", "Plateau droit")}</div>
      <div class="riddle-balls riddle-table" role="group" aria-label="Sur la table">${moves.ballsIn(run, null).map(function (ball) { return renderBall(ball, "riddle-ball", ", sur la table"); }).join("")}</div>
      <p class="hint">Touche une pelote : plateau gauche, puis plateau droit, puis table. Il en faut autant de chaque côté.</p>
      <button class="btn btn-green" type="button" data-action="riddle-weigh" ${moves.canWeigh(level, run) ? "" : "disabled"}>Peser (${left > 1 ? "encore " + left + " fois" : "dernière fois"})</button>
      ${run.weighings.length ? '<button class="btn btn-cream" type="button" data-action="riddle-know">Je sais laquelle !</button>' : ""}`;
  }

  // --- Sticks ---

  const STICK_HINTS = { move: "Touche un bâtonnet, puis le trait gris où le poser.", remove: "Touche un bâtonnet pour le retirer.", add: "Touche un trait gris pour y poser un bâtonnet." };

  function sticksStatus(ctx, level, run) {
    if (level.play === "add") return `Bâtonnets posés : <b>${run.state.length} sur ${level.most}</b>`;
    const used = ctx.riddleMoves.sticksMoved(level, run.state);
    const full = used === level.most ? ". Ce n'est pas ça : recule, ou recommence !" : "";
    return `Bâtonnets ${level.play === "move" ? "déplacés" : "retirés"} : <b>${used} sur ${level.most}</b>${full}`;
  }

  // Each slot is a thin line with a wide transparent one over it, for the keyboard and screen readers. A finger touches the whole
  // board: the nearest slot answers (see nearestSlot).
  function renderStick(level, run, slot, index) {
    const filled = run.state.indexOf(index) !== -1;
    const line = `x1="${slot[0]}" y1="${slot[1]}" x2="${slot[2]}" y2="${slot[3]}"`;
    const open = filled || level.play === "add" || level.play === "move" && run.picked !== null;
    return `<g class="riddle-stick ${filled ? "is-filled" : ""} ${run.picked === index ? "is-picked" : ""}"><line class="stick" ${line}/>
      <line class="stick-touch" ${line} data-slot="${index}" ${open ? 'role="button" tabindex="0"' : ""} aria-label="${filled ? "Bâtonnet" : "Place libre"} ${index + 1}"/></g>`;
  }

  function renderSticks(ctx, level, run) {
    // Filled slots come last, so that they are drawn over the free ones.
    const slots = level.slots.map(function (slot, index) { return { slot: slot, index: index }; }).sort(function (first, second) {
      return run.state.indexOf(first.index) === -1 ? (run.state.indexOf(second.index) === -1 ? 0 : -1) : run.state.indexOf(second.index) === -1 ? 1 : 0;
    });
    const margin = level.width * 0.08;
    const token = level.token ? `<text class="stick-token" x="${level.token.at[0]}" y="${level.token.at[1]}" font-size="${level.width * 0.17}" role="img" aria-label="${level.token.name}">${level.token.icon}</text>` : "";
    return renderIntro(level) + `<svg class="riddle-sticks" data-action="riddle-stick" style="--stick: ${level.width / 40}; --touch: ${level.width / 7}" viewBox="${-margin} ${-margin} ${level.width + 2 * margin} ${level.height + 2 * margin}" role="group" aria-label="Les bâtonnets">
        ${token}${slots.map(function (entry) { return renderStick(level, run, entry.slot, entry.index); }).join("")}</svg>
      <p class="hint">${STICK_HINTS[level.play]}</p>` + renderFoot(ctx, level, run, sticksStatus(ctx, level, run));
  }

  // --- Differences ---

  function renderPicture(ctx, level, run, side) {
    const zones = level.objects.map(function (object) {
      const state = run.found.indexOf(object.id) !== -1 ? "is-found" : run.tried.indexOf(object.id) !== -1 ? "is-same" : "";
      const style = `left:${object.at[0]}%;top:${object.at[1] / 0.72}%;width:${object.at[2]}%;height:${object.at[3] / 0.72}%`;
      return `<button class="riddle-zone ${state}" type="button" style="${style}" data-action="riddle-spot" data-object-id="${object.id}" aria-label="${escapeHtml(object.name)} : ${escapeHtml(object.views[side])}${state === "is-found" ? ", différence trouvée" : state ? ", pareil" : ""}" ${off(!state)}></button>`;
    }).join("");
    return `<div class="riddle-picture" role="group" aria-label="${side ? "Deuxième" : "Premier"} dessin">${views.riddleDrawing({ kind: "room", objects: level.objects, side: side })}${zones}</div>`;
  }

  function renderDifferences(ctx, level, run) {
    const total = level.objects.filter(ctx.riddleMoves.isDifferent).length;
    return renderIntro(level) + `<div class="riddle-pictures">${renderPicture(ctx, level, run, 0)}${renderPicture(ctx, level, run, 1)}</div>
      <p class="riddle-moves" aria-live="polite">Différences trouvées : <b>${run.found.length} sur ${total}</b></p>`;
  }

  views.riddleMoves = { frogs: renderFrogs, lamps: renderLamps, tower: renderTower, jugs: renderJugs, crates: renderCrates, push: renderPush, sticks: renderSticks, scales: renderScales, differences: renderDifferences };
})(window);
