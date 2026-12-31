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
    const player = ctx.currentPlayer();
    return [
      { name: player.name, short: player.name, icon: PLAYER_ICON, image: player.jobImage || player.image },
      { name: shop.merchant, short: shop.merchant.split(" ")[0], icon: shop.icon, image: shop.portrait }
    ];
  }

  function renderSide(ctx, who) {
    const side = sides(ctx)[who];
    const match = ctx.cards.match;
    const stats = match.players[who];
    const active = match.current === who && !match.over;
    const gain = match.over ? 0 : ctx.cardsRules.roundPoints(match, who);
    return `<div class="cards-side cards-side--${who} ${active ? "is-active" : ""}">
      <img src="${escapeHtml(side.image)}" alt="">
      <strong>${escapeHtml(side.short)}</strong>
      <span><b>${stats.score}</b> pts${gain ? ` <em title="Points à la fin de la manche">+${gain}</em>` : ""}</span>
      <small>${stats.food} 🍗</small>
    </div>`;
  }

  function renderScores(ctx) {
    const rules = ctx.cardsRules;
    const match = ctx.cards.match;
    return `<div class="cards-scores">
      ${renderSide(ctx, 0)}
      <div class="cards-round"><small>Manche</small><b>${Math.min(match.round, rules.ROUNDS)}/${rules.ROUNDS}</b><small>Objectif ${rules.GOAL}</small></div>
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

  // Ce que donnerait le coup en préparation sur ce lieu : carte choisie ou chat à déplacer.
  function lookAt(ctx, info) {
    const cards = ctx.cards;
    if (cards.selectedCard !== null) return ctx.cardsRules.preview(cards.match, 0, cards.match.players[0].hand[cards.selectedCard], info.id);
    return ctx.cardsRules.movePreview(cards.match, 0, cards.moveFrom.place, cards.moveFrom.unitIndex, info.id);
  }

  function renderPreview(look, held) {
    const bonus = look.bonus ? ` <small>(+${look.bonus})</small>` : "";
    const verdict = held ? "à toi" : look.takes ? "pris !" : look.takesWithBonus ? "pris si juste" : "encore " + look.missing;
    const chain = look.chain > 0 ? "🔗" : "";
    return `<span class="cards-preview ${look.takes ? "is-take" : look.takesWithBonus ? "is-maybe" : ""}" aria-hidden="true">${look.before} → <b>${look.after}</b>${chain}${bonus}<em>${verdict}</em></span>`;
  }

  function previewLabel(look, held) {
    return " Avec ce coup : " + look.before + " devient " + look.after + (look.chain > 0 ? " grâce à une chaîne" : "") + (look.bonus ? ", " + (look.after + look.bonus) + " avec une bonne réponse" : "") + "." +
      (held ? " Ce lieu est déjà à toi." : look.takes ? " Le lieu serait pris." : look.takesWithBonus ? " Le lieu serait pris avec une bonne réponse." : " Il manquerait " + look.missing + " pour le prendre.");
  }

  const SHOWN_CATS = 2;

  // Les derniers chats arrivés dans un camp, et leur influence totale (ou ce qu'elle deviendrait).
  function renderPresence(ctx, info, who, look) {
    const rules = ctx.cardsRules;
    const units = rules.unitsOf(ctx.cards.match, who, info.id);
    if (!units.length) return "";
    const drop = who === 1 && look && look.enemyAfter !== look.enemyBefore ? "→" + look.enemyAfter : "";
    const cats = units.slice(-SHOWN_CATS).map(function (unit) { return `<img src="${escapeHtml(rules.card(unit.card).image)}" alt="">`; }).join("");
    const link = rules.chains(units).length ? "🔗" : "";
    return `<i class="cards-presence cards-presence--${who}">${cats}<b>${link}${rules.influence(ctx.cards.match, info.id, who)}${drop}</b></i>`;
  }

  function renderPlace(ctx, info, open) {
    const rules = ctx.cardsRules;
    const cards = ctx.cards;
    const place = rules.territory(cards.match, info.id);
    const classes = ["cards-place"];
    if (place.owner !== null) classes.push("owner-" + place.owner);
    if (open) classes.push("is-target");
    if (cards.selectedPlace === info.id) classes.push("is-selected");
    const look = open ? lookAt(ctx, info) : null;
    const held = place.owner === 0;
    // Pendant un choix, l'aperçu donne déjà l'influence du chaton.
    const presence = (look ? [1] : [0, 1]).map(function (who) { return renderPresence(ctx, info, who, look); }).join("");
    return `<button class="${classes.join(" ")}" type="button" data-action="cards-place" data-place-id="${info.id}"
      style="left:${info.x}%;top:${info.y}%" aria-label="${escapeHtml(placeLabel(ctx, info, place) + (look ? previewLabel(look, held) : ""))}" aria-pressed="${cards.selectedPlace === info.id}">
      <img class="cards-place-icon" src="${escapeHtml(info.image)}" alt="">
      <span class="cards-place-name">${escapeHtml(info.short)}</span>
      ${look ? renderPreview(look, held) : `<span class="cards-place-stats" aria-hidden="true">⭐${info.pts} · 🛡️${info.def}</span>`}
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
    if (cards.phase === "merchant") return cards.merchantMove || sides(ctx)[1].short + " réfléchit…";
    if (cards.notice) return cards.notice;
    if (cards.selectedCard !== null) {
      const def = rules.card(match.players[0].hand[cards.selectedCard]);
      const lacking = def.cost - match.players[0].food;
      if (lacking > 0) return "Il te manque " + lacking + " 🍗 pour " + def.short + " : récolte, ou choisis une autre carte.";
      return "Touche un lieu qui brille pour y poser " + def.short + ".";
    }
    if (cards.moveFrom) {
      const from = rules.territoryInfo(cards.moveFrom.place);
      const loses = rules.movePreview(match, 0, from.id, cards.moveFrom.unitIndex, rules.neighbours(from.id)[0]).loses;
      return loses ? "Attention : si ce chat part, " + sides(ctx)[1].short + " prend " + from.the + " !" : "Touche un lieu voisin qui brille pour y envoyer ton chat.";
    }
    if (match.players[0].actions <= 0) return "Plus d'action : finis ton tour.";
    return "Choisis une carte à poser, ou touche un lieu où tu as des chats pour les déplacer.";
  }

  function renderArt(def) {
    return `<img src="${escapeHtml(def.image)}" alt="">`;
  }

  // Village et équipe de la carte : ce qui forme les chaînes.
  function renderLinks(ctx, def) {
    return `<span class="cards-links" aria-hidden="true">${ctx.cardsRules.VILLAGES[def.village].icon}${ctx.cardsRules.TEAMS[def.team].icon}</span>`;
  }

  function linksLabel(ctx, def) {
    return ctx.cardsRules.VILLAGES[def.village].name + ", " + ctx.cardsRules.TEAMS[def.team].name;
  }

  // Les cinq cartes tiennent dans la largeur ; le texte de la carte choisie s'affiche dessous (renderCardDetail).
  // Une carte trop chère reste lisible : seul le lieu ne peut pas être choisi.
  function renderHand(ctx) {
    const rules = ctx.cardsRules;
    const cards = ctx.cards;
    const side = cards.match.players[0];
    const canAct = cards.phase === "play" && rules.canAct(cards.match, 0);
    return `<div class="cards-hand" role="group" aria-label="Ta main">${side.hand.map(function (id, index) {
      const def = rules.card(id);
      const chosen = cards.selectedCard === index;
      const tooDear = side.food < def.cost;
      const label = def.name + ", " + rules.FAMILIES[def.family].name + ", influence " + def.inf + ", coût " + def.cost + (tooDear ? ", trop chère" : "") + ". " + def.text + " " + linksLabel(ctx, def) + ".";
      return `<button class="cards-hand-card cards-hand-card--${def.tone} ${chosen ? "is-chosen" : ""} ${tooDear ? "is-too-dear" : ""}" type="button" data-action="cards-card" data-card-index="${index}"
        aria-label="${escapeHtml(label)}" aria-pressed="${chosen}" ${canAct ? "" : "disabled"}>
        <span class="cards-cost">${def.cost} 🍗</span>
        <span class="cards-art">${renderArt(def)}</span>
        ${renderLinks(ctx, def)}
        <strong>${escapeHtml(def.short)}</strong>
        <span class="cards-values"><b>💪${def.inf}</b><i class="cards-family cards-family--${def.tone}">${def.family}</i></span>
      </button>`;
    }).join("")}</div>`;
  }

  function renderCardDetail(ctx) {
    const rules = ctx.cardsRules;
    const cards = ctx.cards;
    if (cards.selectedCard === null) return "";
    const def = rules.card(cards.match.players[0].hand[cards.selectedCard]);
    return `<p class="cards-detail"><span><strong>${escapeHtml(def.name)}</strong> · ${escapeHtml(rules.FAMILIES[def.family].name)}<br>${escapeHtml(def.text)}<br>🔗 ${escapeHtml(linksLabel(ctx, def))}</span></p>`;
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
      <button class="btn btn-cream btn-small" type="button" data-action="cards-harvest" ${rules.canHarvest(match, 0) && mine ? "" : "disabled"} title="Un calcul : juste, +${rules.HARVEST_RIGHT} croquettes ; sinon +${rules.HARVEST_WRONG}.">🍗 ${side.food >= rules.FOOD_MAX ? "Réserve pleine" : "Récolter"}</button>
      <button class="btn ${canAct ? "btn-cream" : "btn-green"} btn-small" type="button" data-action="cards-end" ${mine ? "" : "disabled"}>Finir mon tour</button>
    </div>`;
  }

  // Chaînes des deux camps sur un lieu.
  function renderChains(ctx, info) {
    const names = sides(ctx);
    const lines = [0, 1].reduce(function (list, who) {
      return list.concat(ctx.cardsRules.chains(ctx.cardsRules.unitsOf(ctx.cards.match, who, info.id)).map(function (chain) {
        return `<span>🔗 ${escapeHtml(names[who].short)} : ${chain.icon} ${escapeHtml(chain.name)} × ${chain.size}, +${chain.bonus} 💪</span>`;
      }));
    }, []);
    return lines.length ? `<p class="cards-chains">${lines.join("")}</p>` : "";
  }

  // Lieu touché sans carte choisie : ses chiffres, et les chats que l'on peut déplacer.
  function renderPlaceDetail(ctx) {
    const rules = ctx.cardsRules;
    const cards = ctx.cards;
    if (!cards.selectedPlace || cards.selectedCard !== null) return "";
    const info = rules.territoryInfo(cards.selectedPlace);
    const mine = rules.unitsOf(cards.match, 0, info.id);
    const canMove = cards.phase === "play" && rules.canAct(cards.match, 0);
    const buttons = mine.map(function (unit, index) {
      const active = cards.moveFrom && cards.moveFrom.unitIndex === index;
      return `<button class="btn btn-cream btn-small ${active ? "is-active" : ""}" type="button" data-action="cards-move" data-unit-index="${index}" aria-pressed="${Boolean(active)}" ${canMove ? "" : "disabled"}>
        ${rules.card(unit.card).icon} Déplacer ${escapeHtml(rules.card(unit.card).name)}</button>`;
    }).join("");
    const foes = rules.unitsOf(cards.match, 1, info.id).map(function (unit) { return rules.card(unit.card).name; });
    return `<div class="cards-detail">
      <p><strong>${info.icon} ${escapeHtml(info.name)}</strong> · ${info.pts} points par manche · défense ${info.def} · +${info.food} 🍗 par tour</p>
      ${renderChains(ctx, info)}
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
      <div class="cards-final">${[0, 1].map(function (who) {
        return `<span class="${match.winner === who ? "is-winner" : match.winner === null ? "" : "is-loser"}">${match.winner === who ? '<i aria-hidden="true">👑</i>' : ""}<img src="${escapeHtml(names[who].image)}" alt="${escapeHtml(names[who].short)}"><b>${match.players[who].score}</b></span>`;
      }).join("")}</div>
      ${cards.reward ? `<p class="mosaic-total mosaic-appear">${common.coin()} <b>+${cards.reward}</b> pièces d'or</p>` : `<p class="hint">Gagne la partie pour remporter des pièces.</p>`}
      ${cards.gift ? `<p class="mosaic-total">🎁 ${escapeHtml(names[1].short)} t'offre une carte !</p>${views.cardsAlbum.renderFullCard(ctx, cards.gift, "", "cards-gift")}` : ""}
      <div class="button-row">
        <button class="btn btn-cream" type="button" data-action="cards-close">Retour à la boutique</button>
        <button class="btn btn-green" type="button" data-action="cards-open" data-shop-id="${cards.shop.id}">Rejouer</button>
        ${match.winner === 0 ? `<button class="btn btn-cream" type="button" data-action="cards-menu" data-tab="sale">🎴 Cartes à vendre</button>` : ""}
      </div>
    </div>`;
  }

  function renderHelp(ctx) {
    const rules = ctx.cardsRules;
    return `<details class="cards-help">
      <summary>Comment jouer ?</summary>
      <ul>
        <li>À ton tour, tu as ${rules.ACTIONS_PER_TURN} actions : poser une carte, déplacer un chat ou récolter des croquettes 🍗.</li>
        <li>Un lieu est pris quand ton influence 💪 atteint sa défense 🛡️ et dépasse celle de l'adversaire.</li>
        <li>À la fin de chaque manche, tes lieux rapportent leurs points ⭐. Il faut ${rules.GOAL} points, ou le meilleur score après ${rules.ROUNDS} manches.</li>
        <li>🔗 Chaîne : des chats différents du même village ou de la même équipe, réunis sur un lieu, rapportent chacun +1 influence (+${rules.CHAIN_MAX} au plus par chaîne).</li>
        <li>L'effet de chaque chat est écrit sur sa carte : touche-la pour le lire.</li>
      </ul>
    </details>`;
  }

  function renderMatch(ctx) {
    const cards = ctx.cards;
    const match = cards.match;
    let controls;
    if (cards.phase === "result") controls = renderResult(ctx);
    else if (match.pending) controls = renderQuestion(ctx);
    else controls = `${renderPlaceDetail(ctx)}${renderHand(ctx)}${renderCardDetail(ctx)}${renderActions(ctx)}`;
    return `<section class="panel-card cards-card" aria-label="Partie de cartes contre ${escapeHtml(cards.shop.merchant)}">
      ${renderScores(ctx)}
      ${renderBoard(ctx)}
      ${cards.phase === "result" || match.pending ? "" : `<p class="cards-hint" role="status">${escapeHtml(hintText(ctx))}</p>`}
      ${controls}
      ${renderLog(ctx)}
      ${cards.phase === "result" || match.pending ? "" : renderHelp(ctx)}
    </section>`;
  }

  // Boutons dans la boutique : jouer, construire son paquet, acheter des cartes.
  function renderInvite(ctx, shop) {
    if (!ctx.cardsRules || !ctx.cardsRules.unlocked(ctx.currentPlayer())) return "";
    const collection = ctx.cardsCollection;
    const player = ctx.currentPlayer();
    const ready = collection.isReady(player);
    const busy = Boolean(ctx.state.challenge);
    return common.renderChoiceRow({
      attributes: `data-action="cards-open" data-shop-id="${shop.id}"`, icon: "🗺️", title: "Jouer aux cartes",
      text: ready ? "Prends plus de lieux du royaume que " + shop.merchant + "." : "Complète d'abord ton paquet de cartes.", disabled: busy || !ready
    }) + common.renderChoiceRow({
      attributes: `data-action="cards-menu" data-tab="deck"`, icon: "🎴", title: "Mon paquet de cartes",
      text: collection.deckSize(player) + " cartes sur " + collection.DECK_SIZE + ". Choisis tes chats.", disabled: busy
    }) + common.renderChoiceRow({
      attributes: `data-action="cards-menu" data-tab="sale"`, icon: "🛍️", title: "Cartes à vendre",
      text: collection.saleOpen(player, shop.id) ? "Six cartes de " + shop.merchant + "." : "Gagne une partie pour ouvrir la vente.", disabled: busy
    });
  }

  views.cards = {
    renderMatch: renderMatch,
    renderInvite: renderInvite
  };
})(window);
