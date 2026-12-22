// Le royaume des territoires, dans la boutique : scores, plateau, main, actions, calcul au pavé de pattes et résultat.
(function (root) {
  "use strict";

  const views = root.GameViews = root.GameViews || {};
  const common = views.common;
  const escapeHtml = common.escapeHtml;
  const PLAYER_ICON = "🐱";

  // short: le prénom du commerçant, pour le tableau des scores et le journal.
  function sides(ctx) {
    const shop = ctx.cards.shop;
    return [
      { name: ctx.currentPlayer().name, short: ctx.currentPlayer().name, icon: PLAYER_ICON },
      { name: shop.merchant, short: shop.merchant.split(" ")[0], icon: shop.icon }
    ];
  }

  function renderSide(ctx, who) {
    const side = sides(ctx)[who];
    const stats = ctx.cards.match.players[who];
    const active = ctx.cards.match.current === who && !ctx.cards.match.over;
    return `<div class="cards-side cards-side--${who} ${active ? "is-active" : ""}">
      <strong><span aria-hidden="true">${side.icon}</span> ${escapeHtml(side.short)}</strong>
      <span><b>${stats.score}</b> pts</span>
      <small>${stats.food} 🍗</small>
    </div>`;
  }

  function renderScores(ctx) {
    const rules = ctx.cardsRules;
    const match = ctx.cards.match;
    return `<div class="cards-scores">
      ${renderSide(ctx, 0)}
      <div class="cards-round"><small>Manche</small><b>${Math.min(match.round, rules.ROUNDS)}/${rules.ROUNDS}</b><small>${rules.GOAL} pts pour gagner</small></div>
      ${renderSide(ctx, 1)}
    </div>`;
  }

  // Lieux où le coup en préparation peut aller : carte choisie ou chat à déplacer.
  function targets(ctx) {
    const rules = ctx.cardsRules;
    const cards = ctx.cards;
    const match = cards.match;
    if (cards.phase !== "play" || match.pending) return [];
    if (cards.selectedCard !== null) {
      return rules.reachable(match, 0, match.players[0].hand[cards.selectedCard]).filter(function (id) {
        return rules.canPlay(match, 0, cards.selectedCard, id);
      });
    }
    if (cards.moveFrom) return rules.neighbours(cards.moveFrom.place);
    return [];
  }

  function placeLabel(ctx, info, place) {
    const names = sides(ctx);
    const owner = place.owner === null ? "neutre" : "à " + names[place.owner].name;
    return info.name + ", " + owner + ", " + info.pts + " points, défense " + info.def + ". Influence : " +
      names[0].name + " " + ctx.cardsRules.influence(ctx.cards.match, info.id, 0) + ", " +
      names[1].name + " " + ctx.cardsRules.influence(ctx.cards.match, info.id, 1) + ".";
  }

  // Carte choisie : ce que donnerait le coup sur ce lieu (influence avant → après / défense) et s'il le prend.
  function renderPreview(ctx, info) {
    const cards = ctx.cards;
    const look = ctx.cardsRules.preview(cards.match, 0, cards.match.players[0].hand[cards.selectedCard], info.id);
    const bonus = look.bonus ? ` <small>(+${look.bonus})</small>` : "";
    const verdict = look.takes ? "pris !" : look.takesWithBonus ? "pris si juste" : "";
    return `<span class="cards-preview ${look.takes ? "is-take" : look.takesWithBonus ? "is-maybe" : ""}" aria-hidden="true">${look.before} → <b>${look.after}</b>${bonus} / ${look.def}${verdict ? `<em>${verdict}</em>` : ""}</span>`;
  }

  function previewLabel(ctx, info) {
    const cards = ctx.cards;
    const look = ctx.cardsRules.preview(cards.match, 0, cards.match.players[0].hand[cards.selectedCard], info.id);
    return " Avec cette carte : " + look.before + " devient " + look.after + (look.bonus ? ", " + (look.after + look.bonus) + " avec une bonne réponse" : "") +
      ", pour une défense de " + look.def + "." + (look.takes ? " Le lieu serait pris." : look.takesWithBonus ? " Le lieu serait pris avec une bonne réponse." : "");
  }

  function renderPlace(ctx, info, open) {
    const rules = ctx.cardsRules;
    const cards = ctx.cards;
    const place = rules.territory(cards.match, info.id);
    const names = sides(ctx);
    const classes = ["cards-place"];
    if (place.owner !== null) classes.push("owner-" + place.owner);
    if (open) classes.push("is-target");
    if (cards.selectedPlace === info.id) classes.push("is-selected");
    if (cards.flash === info.id) classes.push("is-flash");
    const preview = open && cards.selectedCard !== null;
    const present = function (who) { return place.units.some(function (unit) { return unit.owner === who; }); };
    const presence = [0, 1].filter(present).map(function (who) {
      return `<i class="cards-presence cards-presence--${who}">${names[who].icon} <b>${rules.influence(cards.match, info.id, who)}</b></i>`;
    }).join("");
    return `<button class="${classes.join(" ")}" type="button" data-action="cards-place" data-place-id="${info.id}"
      style="left:${info.x}%;top:${info.y}%" aria-label="${escapeHtml(placeLabel(ctx, info, place) + (preview ? previewLabel(ctx, info) : ""))}" aria-pressed="${cards.selectedPlace === info.id}">
      <span class="cards-place-icon" aria-hidden="true">${info.icon}</span>
      <span class="cards-place-name">${escapeHtml(info.short)}</span>
      ${preview ? renderPreview(ctx, info) : `<span class="cards-place-stats" aria-hidden="true">⭐${info.pts} · déf. ${info.def}</span>`}
      <span class="cards-place-units" aria-hidden="true">${presence}</span>
    </button>`;
  }

  function renderBoard(ctx) {
    const rules = ctx.cardsRules;
    const open = targets(ctx);
    const lines = rules.PATHS.map(function (path) {
      const a = rules.territoryInfo(path[0]);
      const b = rules.territoryInfo(path[1]);
      return `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}"/>`;
    }).join("");
    return `<div class="cards-board ${open.length ? "is-choosing" : ""}">
      <svg class="cards-paths" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${lines}</svg>
      ${rules.TERRITORIES.map(function (info) { return renderPlace(ctx, info, open.indexOf(info.id) !== -1); }).join("")}
    </div>`;
  }

  // Une phrase dit toujours quoi faire maintenant.
  function hintText(ctx) {
    const cards = ctx.cards;
    const match = cards.match;
    const rules = ctx.cardsRules;
    if (cards.phase === "merchant") return sides(ctx)[1].short + " joue son tour…";
    if (cards.notice) return cards.notice;
    if (cards.selectedCard !== null) {
      return targets(ctx).length ? "Touche un lieu qui brille pour y poser " + rules.card(match.players[0].hand[cards.selectedCard]).name + ". Chaque lieu montre ton influence avant → après, sur sa défense."
        : "Aucun lieu à portée pour cette carte. Déplace un chat ou choisis-en une autre.";
    }
    if (cards.moveFrom) return "Touche un lieu voisin qui brille pour y envoyer ton chat.";
    if (match.players[0].actions <= 0) return "Plus d'action : finis ton tour.";
    return "Choisis une carte à poser, ou touche un lieu où tu as des chats pour les déplacer.";
  }

  function renderHand(ctx) {
    const rules = ctx.cardsRules;
    const cards = ctx.cards;
    const side = cards.match.players[0];
    const canAct = cards.phase === "play" && rules.canAct(cards.match, 0);
    return `<div class="cards-hand" role="group" aria-label="Ta main">${side.hand.map(function (id, index) {
      const def = rules.card(id);
      const chosen = cards.selectedCard === index;
      const tooDear = side.food < def.cost;
      return `<button class="cards-hand-card ${chosen ? "is-chosen" : ""} ${tooDear ? "is-too-dear" : ""}" type="button" data-action="cards-card" data-card-index="${index}"
        aria-pressed="${chosen}" ${canAct && !tooDear ? "" : "disabled"}>
        <span class="cards-inf" title="Influence">💪 ${def.inf}</span>
        <span class="cards-cost">${def.cost} 🍗</span>
        <span class="cards-art" aria-hidden="true">${def.icon}</span>
        <strong>${escapeHtml(def.name)}</strong>
        <span class="cards-power">${def.family} ${escapeHtml(rules.FAMILIES[def.family].name)}</span>
        <small>${escapeHtml(def.text)}</small>
      </button>`;
    }).join("")}</div>`;
  }

  function renderActions(ctx) {
    const rules = ctx.cardsRules;
    const cards = ctx.cards;
    const match = cards.match;
    const side = match.players[0];
    const mine = cards.phase === "play" && !match.pending && match.current === 0;
    const canAct = mine && rules.canAct(match, 0);
    const pips = Array.from({ length: rules.ACTIONS_PER_TURN }, function (unused, index) {
      return `<i class="${index < side.actions ? "is-on" : ""}"></i>`;
    }).join("");
    return `<div class="cards-actions">
      <span class="cards-pips" aria-label="Actions restantes : ${side.actions}">${pips}</span>
      <button class="btn btn-cream btn-small" type="button" data-action="cards-harvest" ${canAct ? "" : "disabled"} title="Un calcul : juste, +${rules.HARVEST_RIGHT} croquettes ; sinon +${rules.HARVEST_WRONG}.">🍗 Récolter</button>
      <button class="btn ${canAct ? "btn-cream" : "btn-green"} btn-small" type="button" data-action="cards-end" ${mine ? "" : "disabled"}>Finir mon tour</button>
    </div>`;
  }

  // Lieu touché sans carte choisie : ses chiffres, et les chats que l'on peut déplacer.
  function renderPlaceDetail(ctx) {
    const rules = ctx.cardsRules;
    const cards = ctx.cards;
    if (!cards.selectedPlace || cards.selectedCard !== null) return "";
    const info = rules.territoryInfo(cards.selectedPlace);
    const place = rules.territory(cards.match, info.id);
    const mine = place.units.filter(function (unit) { return unit.owner === 0; });
    const canMove = cards.phase === "play" && rules.canAct(cards.match, 0);
    const buttons = mine.map(function (unit, index) {
      const active = cards.moveFrom && cards.moveFrom.unitIndex === index;
      return `<button class="btn btn-cream btn-small ${active ? "is-active" : ""}" type="button" data-action="cards-move" data-unit-index="${index}" aria-pressed="${Boolean(active)}" ${canMove ? "" : "disabled"}>
        ${rules.card(unit.card).icon} Déplacer ${escapeHtml(rules.card(unit.card).name)}</button>`;
    }).join("");
    const foes = place.units.filter(function (unit) { return unit.owner === 1; }).map(function (unit) { return rules.card(unit.card).name; });
    return `<div class="cards-detail">
      <p><strong>${info.icon} ${escapeHtml(info.name)}</strong> · ${info.pts} points par manche · défense ${info.def} · +${info.food} 🍗 par tour</p>
      ${foes.length ? `<p class="hint">En face : ${escapeHtml(foes.join(", "))}.</p>` : ""}
      ${buttons ? `<div class="chip-row">${buttons}</div>` : ""}
    </div>`;
  }

  function renderQuestion(ctx) {
    const pending = ctx.cards.match.pending;
    const rules = ctx.cardsRules;
    const lead = pending.kind === "harvest"
      ? "Récolte : réponds juste pour " + rules.HARVEST_RIGHT + " croquettes (sinon " + rules.HARVEST_WRONG + ")."
      : rules.card(pending.card).name + " : " + rules.card(pending.card).text;
    return `<p class="mosaic-feedback is-correct">${escapeHtml(lead)}</p>
      ${common.renderAnswerForm(pending.question, "Valider")}`;
  }

  function renderLog(ctx) {
    const names = sides(ctx);
    const lines = ctx.cards.match.log.slice(-3).reverse();
    if (!lines.length) return "";
    return `<ul class="cards-log">${lines.map(function (line) {
      return `<li class="cards-log--${line.who}"><span aria-hidden="true">${names[line.who].icon}</span> ${escapeHtml(/^[a-z]/.test(line.text) ? names[line.who].short + " " + line.text : line.text)}</li>`;
    }).join("")}</ul>`;
  }

  function renderResult(ctx) {
    const cards = ctx.cards;
    const match = cards.match;
    const names = sides(ctx);
    const title = match.winner === 0 ? "Victoire ! Le royaume est à toi." : match.winner === 1 ? names[1].short + " gagne la partie." : "Égalité !";
    return `<div class="cards-result mosaic-appear">
      <p class="mosaic-feedback ${match.winner === 0 ? "is-correct" : "is-wrong"}">${escapeHtml(title)}</p>
      <p class="cards-final">${names[0].icon} <b>${match.players[0].score}</b> — <b>${match.players[1].score}</b> ${names[1].icon}</p>
      ${cards.reward ? `<p class="mosaic-total mosaic-appear">${common.coin()} <b>+${cards.reward}</b> pièces d'or</p>` : `<p class="hint">Gagne la partie pour remporter des pièces.</p>`}
      <div class="button-row">
        <button class="btn btn-cream" type="button" data-action="cards-close">Retour à la boutique</button>
        <button class="btn btn-green" type="button" data-action="cards-open" data-shop-id="${cards.shop.id}">Rejouer</button>
      </div>
    </div>`;
  }

  function renderMatch(ctx) {
    const cards = ctx.cards;
    const match = cards.match;
    let controls;
    if (cards.phase === "result") controls = renderResult(ctx);
    else if (match.pending) controls = renderQuestion(ctx);
    else controls = `${renderPlaceDetail(ctx)}${renderHand(ctx)}${renderActions(ctx)}`;
    return `<section class="panel-card cards-card" aria-label="Partie de cartes contre ${escapeHtml(cards.shop.merchant)}">
      ${renderScores(ctx)}
      ${renderBoard(ctx)}
      ${cards.phase === "result" || match.pending ? "" : `<p class="cards-hint" role="status">${escapeHtml(hintText(ctx))}</p>`}
      ${controls}
      ${renderLog(ctx)}
    </section>`;
  }

  // Bouton dans la boutique, avec une ligne d'explication.
  function renderInvite(ctx, shop) {
    if (!ctx.cardsRules || !ctx.cardsRules.unlocked(ctx.currentPlayer())) return "";
    return `<div class="cards-invite">
      <p><strong>Le royaume des territoires</strong> Pose tes chats sur la carte du royaume pour prendre plus de lieux que ${escapeHtml(shop.merchant)}.</p>
      <button class="btn btn-cream" type="button" data-action="cards-open" data-shop-id="${shop.id}"${ctx.state.challenge ? " disabled" : ""}><span aria-hidden="true">🗺️</span> Jouer aux cartes</button>
    </div>`;
  }

  views.cards = {
    renderMatch: renderMatch,
    renderInvite: renderInvite
  };
})(window);
