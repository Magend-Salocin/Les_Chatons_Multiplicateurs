// Atelier des Mosaïques: list of the ten mosaics, then the reserve of mice, the run and the reward.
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

  // A finished mosaic shows the portrait it was hiding.
  function renderLevelList(ctx, player) {
    const rules = ctx.mosaicRules;
    const rows = rules.LEVELS.map(function (level) {
      const open = rules.levelUnlocked(level, player);
      const done = (player.completedMosaics || {})[level.id] || 0;
      const subtitle = !open ? lockHint(ctx, level)
        : (level.table ? "Table de " + level.table : "Révision de toutes les tables") + (done ? " · portrait de " + level.picture.name + (done > 1 ? " · " + done + " fois" : "") : "");
      const icon = done ? `<img src="${level.picture.src}" alt="">` : open ? level.icon : "🔒";
      return `<button class="mosaic-level ${done ? "is-done" : ""}" type="button" data-action="mosaic-open" data-level-id="${level.id}" ${open ? "" : "disabled"}>
        <span class="mosaic-level-icon" aria-hidden="true">${icon}</span>
        <span class="mosaic-level-copy"><strong>${rules.levelNumber(level)}. ${escapeHtml(level.name)}</strong><small>${escapeHtml(subtitle)}</small></span>
        <span class="chevron-button" aria-hidden="true">›</span>
      </button>`;
    }).join("");
    return `<section class="panel-card mosaic-card" aria-labelledby="mosaic-list-title">
      <h2 class="panel-tab" id="mosaic-list-title"><span aria-hidden="true">🐭</span> La Grande Dépixelisation</h2>
      <p>Sous chaque mosaïque se cache un portrait. Envoie les souris par les 4 terriers : une souris « 2 × 8 » porte 16 croquettes et efface 16 pixels de sa couleur. Attention : si les 4 terriers sont pris par des souris coincées, la mosaïque est perdue. Calcule bien pour ne gaspiller aucune croquette !</p>
      <div class="mosaic-level-list">${rows}</div>
    </section>`;
  }

  function boardLabel(ctx, grid) {
    const counts = ctx.mosaicRules.pixelCounts(grid);
    const parts = ctx.mosaicRules.COLOR_ORDER.filter(function (color) { return counts[color]; }).map(function (color) {
      return plural(counts[color], "pixel " + ctx.mosaicRules.COLORS[color].pixels.slice(0, -1), "pixels " + ctx.mosaicRules.COLORS[color].pixels);
    });
    return parts.length ? "Mosaïque : " + parts.join(", ") + "." : "La mosaïque est effacée.";
  }

  // Each removed pixel uncovers its own piece of the hidden portrait, cut in 10 × 10 squares.
  // Cells that never held a pixel stay covered until the mosaic is finished.
  function cellState(rules, run, original, finished, r, c) {
    const size = rules.BOARD_SIZE;
    const color = run.grid[r][c];
    const burrow = r === 0 || c === 0 || r === size - 1 || c === size - 1;
    const revealed = !burrow && !color && (finished || Boolean(original[r][c]));
    const last = rules.MOSAIC_SIZE - 1;
    return {
      className: ["mosaic-cell", burrow ? "is-burrow" : "", color ? "px-" + color : "", revealed ? "is-revealed" : ""].filter(Boolean).join(" "),
      position: revealed ? (c - 1) * 100 / last + "% " + (r - 1) * 100 / last + "%" : ""
    };
  }

  // Mice live in their own layer above the cells: moving one only changes --r and --c,
  // and the CSS transition glides it from cell to cell during the turn. The outer element
  // carries the position, the color and the entrance; the inner body walks, nibbles or waits.
  const BODY_STATUS = { move: "is-walking", wait: "is-waiting", ready: "", done: "" };

  function bodyClass(mouse, turns) {
    const status = mouse.status === "remove" ? "is-eating-" + turns % 2 : BODY_STATUS[mouse.status] || "";
    return ("mosaic-mouse-body mouse-" + mouse.color + " " + status).trim();
  }

  function renderMouse(mouse, turns) {
    const entering = mouse.status === "ready" ? " is-entering" : "";
    return `<b class="mosaic-mouse${entering}" data-mouse-id="${mouse.id}" style="--r:${mouse.r};--c:${mouse.c}"><span class="${bodyClass(mouse, turns)}">🐭</span></b>`;
  }

  // A mouse going home shrinks away with a short tally: ✓ when it ate everything, −N for wasted croquettes.
  function sendMouseHome(element, mouse) {
    element.classList.add("is-leaving");
    element.dataset.tally = mouse && mouse.left > 0 ? "−" + mouse.left : "✓";
    window.setTimeout(function () { element.remove(); }, 600);
  }

  function renderBoard(ctx, mosaic) {
    const rules = ctx.mosaicRules;
    const run = mosaic.run;
    const level = levelById(ctx, run.levelId);
    const original = rules.createGrid(level);
    const finished = mosaic.phase === "result";
    let cells = "";
    for (let r = 0; r < rules.BOARD_SIZE; r += 1) {
      for (let c = 0; c < rules.BOARD_SIZE; c += 1) {
        const cell = cellState(rules, run, original, finished, r, c);
        cells += `<i class="${cell.className}"${cell.position ? ` style="background-position:${cell.position}"` : ""}></i>`;
      }
    }
    const mice = rules.boardMice(run).map(function (mouse) { return renderMouse(mouse, run.turns); }).join("");
    const state = finished ? "is-finished" : mosaic.phase === "lost" ? "is-lost" : "";
    return `<div class="mosaic-board ${state}" data-mosaic-board style="--board-size:${rules.BOARD_SIZE};--picture:url('${level.picture.src}')" role="img" aria-label="${escapeHtml(boardLabel(ctx, run.grid))}">${cells}<div class="mosaic-mice">${mice}</div></div>`;
  }

  // A short message that floats over the board, for example when a color is finished.
  function showToast(board, text) {
    const toast = document.createElement("span");
    toast.className = "mosaic-toast";
    toast.textContent = text;
    board.appendChild(toast);
    window.setTimeout(function () { toast.remove(); }, 1400);
  }

  // Updates the board in place after a turn, so that mice glide and erased pixels pop.
  function patchBoard(board, ctx) {
    const rules = ctx.mosaicRules;
    const run = ctx.mosaic.run;
    const original = rules.createGrid(levelById(ctx, run.levelId));
    const cells = board.querySelectorAll(".mosaic-cell");
    for (let r = 0; r < rules.BOARD_SIZE; r += 1) {
      for (let c = 0; c < rules.BOARD_SIZE; c += 1) {
        const element = cells[r * rules.BOARD_SIZE + c];
        const cell = cellState(rules, run, original, false, r, c);
        const erased = element.className.match(/px-([A-Z])/);
        element.className = cell.className + (erased && !run.grid[r][c] ? " is-popping pop-" + erased[1] : "");
        element.style.backgroundPosition = cell.position;
      }
    }
    const layer = board.querySelector(".mosaic-mice");
    const onBoard = rules.boardMice(run);
    layer.querySelectorAll("[data-mouse-id]:not(.is-leaving)").forEach(function (element) {
      if (!onBoard.some(function (mouse) { return String(mouse.id) === element.dataset.mouseId; })) sendMouseHome(element, run.mice[Number(element.dataset.mouseId)]);
    });
    onBoard.forEach(function (mouse) {
      const element = layer.querySelector('[data-mouse-id="' + mouse.id + '"]:not(.is-leaving)');
      if (!element) {
        layer.insertAdjacentHTML("beforeend", renderMouse(mouse, run.turns));
        return;
      }
      element.classList.toggle("is-entering", mouse.status === "ready");
      element.firstElementChild.className = bodyClass(mouse, run.turns);
      element.style.setProperty("--r", mouse.r);
      element.style.setProperty("--c", mouse.c);
    });
    board.setAttribute("aria-label", boardLabel(ctx, run.grid));
  }

  function factors(mouse) {
    return mouse.a + " × " + mouse.b;
  }

  // Pixels left per color, next to the croquettes already out on the board.
  function renderColorTable(ctx, mosaic) {
    const rules = ctx.mosaicRules;
    const counts = rules.pixelCounts(mosaic.run.grid);
    const rows = rules.levelColors(levelById(ctx, mosaic.levelId)).map(function (color) {
      const left = counts[color] || 0;
      const out = rules.croquettesOut(mosaic.run, color);
      const detail = !left ? "terminé" : out ? plural(out, "croquette", "croquettes") + " en route" : "aucune souris";
      return `<li class="${left ? "" : "is-done"}"><i class="dot mouse-${color}" aria-hidden="true"></i><b>${plural(left, "pixel " + rules.COLORS[color].pixels.slice(0, -1), "pixels " + rules.COLORS[color].pixels)}</b><small>${escapeHtml(detail)}</small></li>`;
    }).join("");
    return `<ul class="mosaic-colors">${rows}</ul>`;
  }

  function renderBurrows(ctx, mosaic) {
    const rules = ctx.mosaicRules;
    const run = mosaic.run;
    const slots = run.slots.map(function (id, slot) {
      if (id === null) return `<span class="mosaic-slot is-empty">Terrier libre</span>`;
      const mouse = run.mice[id];
      const label = factors(mouse) + " · reste " + mouse.left + " · " + MOUSE_STATUS[mouse.status];
      return `<span class="mosaic-slot ${mouse.status === "wait" ? "is-waiting" : ""}"><i class="dot mouse-${mouse.color}" aria-hidden="true"></i>${escapeHtml(label)}</span>`;
    }).join("");
    return `<p class="mosaic-subtitle">Terriers (${rules.boardMice(run).length}/${rules.TEAM_SIZE})</p>
      <div class="mosaic-team">${slots}</div>`;
  }

  // Counter, colors and burrows: redrawn with the board on each turn while the mice work.
  function renderRunProgress(ctx, mosaic) {
    const left = ctx.mosaicRules.pixelsLeft(mosaic.run.grid);
    return `<p class="mosaic-status">${plural(left, "pixel restant", "pixels restants")}${mosaic.run.turns ? " · tour " + mosaic.run.turns : ""}</p>
      ${renderColorTable(ctx, mosaic)}
      ${renderBurrows(ctx, mosaic)}`;
  }

  // Mice still in the reserve, grouped by color.
  function renderReserve(ctx, mosaic) {
    const rules = ctx.mosaicRules;
    const run = mosaic.run;
    const counts = rules.pixelCounts(run.grid);
    const groups = rules.levelColors(levelById(ctx, mosaic.levelId)).filter(function (color) { return counts[color]; }).map(function (color) {
      const mice = run.mice.filter(function (mouse) { return mouse.color === color && mouse.place === "reserve"; });
      const buttons = mice.map(function (mouse) {
        const label = factors(mouse);
        return `<button class="mosaic-reserve-mouse mouse-${color}" type="button" data-action="mosaic-add" data-mouse-id="${mouse.id}" ${rules.canSend(run, mouse.id) ? "" : "disabled"} aria-label="Envoyer la souris ${escapeHtml(rules.COLORS[color].name.toLowerCase())} ${escapeHtml(label)}">${escapeHtml(label)}</button>`;
      }).join("");
      return `<div class="mosaic-reserve-row"><i class="dot mouse-${color}" aria-hidden="true"></i>${buttons || '<small>plus de souris</small>'}</div>`;
    }).join("");
    return `<p class="mosaic-subtitle">Réserve : touche une souris pour l'envoyer</p>
      <div class="mosaic-reserve">${groups}</div>`;
  }

  function renderNotice(ctx, mosaic) {
    if (mosaic.notice !== "waiting") return "";
    return `<p class="mosaic-feedback is-wrong">Aucune souris ne peut avancer. Envoie une souris dans le terrier libre : elles repartiront toutes seules.</p>`;
  }

  function renderPlay(ctx, mosaic) {
    const hasMice = ctx.mosaicRules.boardMice(mosaic.run).length > 0;
    const label = mosaic.running ? "Pause" : mosaic.run.turns ? "Reprendre" : "Lancer les souris";
    return `${renderNotice(ctx, mosaic)}
      <div data-mosaic-progress>${renderRunProgress(ctx, mosaic)}</div>
      <button class="btn ${mosaic.running ? "btn-cream" : "btn-green"} btn-large" type="button" data-action="mosaic-toggle" ${!mosaic.running && !hasMice ? "disabled" : ""}>${label}</button>
      <div data-mosaic-reserve>${renderReserve(ctx, mosaic)}</div>
      <p class="hint">Une souris qui attend (« ? ») garde son terrier. Si les 4 terriers sont pris par des souris coincées, la mosaïque est perdue.</p>`;
  }

  function renderResult(ctx, mosaic) {
    const rules = ctx.mosaicRules;
    const reward = mosaic.reward;
    const level = levelById(ctx, mosaic.levelId);
    const exact = reward.exactColors.map(function (color) { return rules.COLORS[color].pixels; });
    const lines = [
      "Mosaïque terminée : " + reward.base + " pièces",
      exact.length ? "Croquettes pile pour les pixels " + exact.join(", ") + " : +" + reward.precision : "Des croquettes gaspillées partout : pas de bonus"
    ];
    if (reward.replay) lines.push("Mosaïque déjà terminée : gain divisé par deux");
    return `<p class="mosaic-feedback is-correct mosaic-appear">Bravo ! Tu as découvert le portrait de ${escapeHtml(level.picture.name)} en ${mosaic.run.turns} tours.</p>
      <ul class="mosaic-reward mosaic-appear">${lines.map(function (line) { return `<li>${escapeHtml(line)}</li>`; }).join("")}</ul>
      <p class="mosaic-total mosaic-appear">${common.coin()} <b>+${reward.gold}</b> pièces d'or</p>
      <div class="button-row">
        <button class="btn btn-cream" type="button" data-action="mosaic-close">Autres mosaïques</button>
        <button class="btn btn-green" type="button" data-action="mosaic-open" data-level-id="${mosaic.levelId}">Rejouer</button>
      </div>`;
  }

  function renderLost(ctx, mosaic) {
    return `<p class="mosaic-feedback is-wrong mosaic-appear">Perdu ! Les 4 terriers sont pris par des souris coincées : aucune ne peut atteindre ses pixels. Réfléchis à l'ordre des couleurs et réessaie.</p>
      <div class="button-row">
        <button class="btn btn-cream" type="button" data-action="mosaic-close">Autres mosaïques</button>
        <button class="btn btn-green" type="button" data-action="mosaic-open" data-level-id="${mosaic.levelId}">Réessayer</button>
      </div>`;
  }

  function renderLive(ctx) {
    const mosaic = ctx.mosaic;
    const level = levelById(ctx, mosaic.levelId);
    return `<h2 class="mosaic-heading">${level.icon} ${escapeHtml(level.name)}</h2>
      ${renderBoard(ctx, mosaic)}
      ${mosaic.phase === "result" ? renderResult(ctx, mosaic) : mosaic.phase === "lost" ? renderLost(ctx, mosaic) : renderPlay(ctx, mosaic)}`;
  }

  views.mosaic = {
    renderWorkshop: function (ctx, player) {
      if (!ctx.mosaic) return renderLevelList(ctx, player);
      return `<section class="panel-card mosaic-card" data-mosaic-live aria-label="Mosaïque en cours">${renderLive(ctx)}</section>`;
    },
    patchBoard: patchBoard,
    showToast: showToast,
    renderRunProgress: function (ctx) { return renderRunProgress(ctx, ctx.mosaic); },
    renderReserve: function (ctx) { return renderReserve(ctx, ctx.mosaic); }
  };
})(window);
