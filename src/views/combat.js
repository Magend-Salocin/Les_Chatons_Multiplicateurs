(function (root) {
  "use strict";

  const views = root.GameViews = root.GameViews || {};
  const escapeHtml = views.common.escapeHtml;
  // Movement of the kitten for each moment of the combat.
  const COMBAT_POSES = { impact: { animation: "attack" }, counter: { animation: "hurt" }, healing: { animation: "cheer" } };

  function hpBar(modifier, name, hp, maxHp) {
    return `<div class="hp-bar hp-bar--${modifier}" role="img" aria-label="${escapeHtml(name)} : ${hp} points de vie sur ${maxHp}">
      <span style="width:${Math.max(0, hp / maxHp * 100)}%"></span><b aria-hidden="true">${hp}</b>
    </div>`;
  }

  // Job skill, ally's help and dice reroll: what the abilities popup offers.
  function combatAbilities(ctx, player) {
    const contexts = ["combat", "calcul"];
    const abilities = [];
    const skillButton = views.common.renderSkillButton(ctx, contexts);
    if (skillButton) abilities.push({ button: skillButton, description: ctx.skill.description, ready: !ctx.skillReason });
    const allyButton = views.common.renderAllyButton(ctx, contexts);
    if (allyButton) abilities.push({ button: allyButton, description: ctx.ally.description, ready: !ctx.allyReason });
    if (ctx.hasBadge(player, 4) && !player.rerollUsed) {
      abilities.push({
        button: '<button class="btn btn-blue btn-small" type="button" data-action="reroll-attack">🎲 Relancer un dé</button>',
        description: "Relance le premier dé d'attaque.",
        ready: true
      });
    }
    return abilities;
  }

  function popupButton(ctx, popup, icon, label, count, disabled) {
    return `<button class="btn btn-cream btn-small combat-popup-button" type="button" data-action="combat-popup" data-popup="${popup}" aria-haspopup="dialog" aria-expanded="${ctx.combatPopup === popup}" ${disabled ? "disabled" : ""} aria-label="${label} : ${count}">${icon} ${count}</button>`;
  }

  function renderPopup(title, content, note) {
    return `<div class="combat-popup" role="dialog" aria-modal="true" aria-labelledby="combat-popup-title">
      <h3 id="combat-popup-title">${title}</h3>
      <div class="combat-popup-list">${content}</div>
      ${note ? `<p class="hint">${note}</p>` : ""}
      <button class="btn btn-blue btn-small" type="button" data-action="close-combat-popup">Fermer</button>
    </div>`;
  }

  views.combat = function (ctx) {
    const fight = ctx.state.combat;
    if (!fight) return "";
    const player = ctx.currentPlayer();
    const enemy = fight.enemy;
    const healCount = ctx.items.reduce(function (sum, item) { return item.effect === "heal" ? sum + ctx.inventoryCount(player, item.id) : sum; }, 0);
    const abilities = combatAbilities(ctx, player);
    const readyCount = abilities.filter(function (ability) { return ability.ready; }).length;
    const popupButtons = popupButton(ctx, "items", "🎒", "Objets de soin", healCount, !healCount)
      + (abilities.length ? popupButton(ctx, "abilities", "⚡", "Capacités prêtes", readyCount, false) : "");
    let popup = "";
    if (ctx.combatPopup === "items" && healCount) {
      popup = renderPopup("Mes objets", views.character.renderItemActions(ctx, player), player.hp >= player.maxHp ? "Tes PV sont au maximum." : "");
    } else if (ctx.combatPopup === "abilities" && abilities.length) {
      popup = renderPopup("Mes capacités", abilities.map(function (ability) {
        return `<div class="combat-ability">${ability.button}<p class="hint">${escapeHtml(ability.description)}</p></div>`;
      }).join(""), "");
    }
    const playerAnimation = ctx.combatAnimation === "start" ? "combat-figure--enter-player"
      : ctx.combatAnimation === "counter" ? "combat-figure--counter"
        : ctx.combatAnimation === "impact" ? "combat-figure--attack"
          : ctx.combatAnimation === "healing" ? "combat-figure--heal" : "";
    const enemyAnimation = ctx.combatAnimation === "start" ? "combat-figure--enter-enemy"
      : ctx.combatAnimation === "impact" || ctx.combatAnimation === "counter" ? "combat-figure--hit" : "";
    const combatEffect = ctx.combatAnimation === "healing" && ctx.combatResult
      ? `<span class="combat-effect combat-effect--heal" aria-hidden="true">+${ctx.combatResult.healed} PV</span>`
      : (ctx.combatAnimation === "impact" || ctx.combatAnimation === "counter") && ctx.combatResult
        ? `<span class="combat-effect combat-effect--damage" aria-hidden="true">−${ctx.combatResult.damage} PV</span>`
        : "";
    const enemyLine = enemy.lines && enemy.lines.length ? enemy.lines[(fight.round - 1) % enemy.lines.length] : "";
    const body = `
      ${enemyLine ? `<p class="combat-taunt"><strong>${escapeHtml(enemy.name)}</strong> « ${escapeHtml(enemyLine)} »</p>` : ""}
      <div class="versus" aria-hidden="true">
        <figure class="combat-figure ${playerAnimation}">
          <img src="${escapeHtml(views.common.heroPortrait(player, COMBAT_POSES[ctx.combatAnimation]))}" alt="">
          <figcaption>${escapeHtml(player.name)}</figcaption>
          ${ctx.combatAnimation === "healing" ? combatEffect : ""}
        </figure>
        <span class="versus-mark">VS</span>
        <figure class="combat-figure ${enemyAnimation}">
          ${enemy.image
            ? `<img class="combat-enemy combat-enemy--art" src="${escapeHtml(enemy.image)}" alt="">`
            : `<span class="combat-enemy">${escapeHtml(enemy.icon)}</span>`}
          <figcaption>${escapeHtml(enemy.name)}</figcaption>
          ${ctx.combatAnimation === "impact" || ctx.combatAnimation === "counter" ? combatEffect : ""}
        </figure>
      </div>
      <div class="versus-bars">
        ${hpBar("player", player.name, player.hp, player.maxHp)}
        ${hpBar("enemy", enemy.name, enemy.hp, enemy.maxHp)}
      </div>
      ${views.common.renderCountdown(fight)}
      <div class="combat-dice-row">
        <p class="combat-dice">Dés : ${fight.attack.dice.join(" + ")} = ${fight.attack.total}<br>Critique : ×${fight.critical}</p>
        ${popupButtons}
      </div>
      ${views.common.renderSkillNotes(fight)}
      ${popup}
      ${views.common.renderAnswerForm({ left: fight.attack.total, right: fight.critical }, "Infliger les dégâts")}`;
    return views.common.modalFrame(ctx, "Combat : " + escapeHtml(enemy.name), `Tour de combat ${fight.round}. Combien de dégâts donnes-tu ?`, body, false, false);
  };

  views.combat.renderVictory = function (ctx) {
    const result = ctx.combatResult;
    if (!result) return "";
    return `<div class="combat-victory-toast${result.defeatLine ? " combat-victory-toast--quote" : ""}" role="status"><span aria-hidden="true">🎉 ${escapeHtml(result.enemyIcon)}</span><strong>Victoire !</strong><small>${escapeHtml(result.enemyName)} est vaincu.</small>${result.defeatLine ? `<small class="combat-victory-quote">« ${escapeHtml(result.defeatLine)} »</small>` : ""}</div>`;
  };
})(window);
