(function (root) {
  "use strict";

  const views = root.GameViews = root.GameViews || {};
  const escapeHtml = views.common.escapeHtml;

  function hpBar(modifier, name, hp, maxHp) {
    return `<div class="hp-bar hp-bar--${modifier}" role="img" aria-label="${escapeHtml(name)} : ${hp} points de vie sur ${maxHp}">
      <span style="width:${Math.max(0, hp / maxHp * 100)}%"></span><b aria-hidden="true">${hp}</b>
    </div>`;
  }

  views.combat = function (ctx) {
    const fight = ctx.state.combat;
    if (!fight) return "";
    const player = ctx.currentPlayer();
    const enemy = fight.enemy;
    const rerollButton = ctx.hasBadge(player, 4) && !player.rerollUsed
      ? '<button class="btn btn-blue btn-small" type="button" data-action="reroll-attack">🎲 Relancer un dé</button>' : "";
    const abilityButtons = views.common.renderAbilityButtons(ctx, ["combat", "calcul"]);
    const healButtons = views.character.renderItemActions(ctx, player);
    const healCount = ctx.items.reduce(function (sum, item) { return item.effect === "heal" ? sum + ctx.inventoryCount(player, item.id) : sum; }, 0);
    const itemsButton = `<button class="btn btn-cream btn-small combat-items-button" type="button" data-action="combat-items" aria-haspopup="dialog" aria-expanded="${Boolean(ctx.combatItemsOpen)}" ${healCount ? "" : "disabled"} aria-label="Objets de soin : ${healCount}">🎒 ${healCount}</button>`;
    const itemsPopup = ctx.combatItemsOpen && healCount
      ? `<div class="combat-items-popup" role="dialog" aria-modal="true" aria-labelledby="combat-items-title">
          <h3 id="combat-items-title">Mes objets</h3>
          <div class="combat-items-list">${healButtons}</div>
          ${player.hp >= player.maxHp ? '<p class="hint">Tes PV sont au maximum.</p>' : ""}
          <button class="btn btn-blue btn-small" type="button" data-action="close-combat-items">Fermer</button>
        </div>`
      : "";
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
          <img src="${escapeHtml(player.jobImage || player.image)}" alt="">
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
        <p class="combat-dice">Dés d'attaque : ${fight.attack.dice.join(" + ")} = ${fight.attack.total} · Critique : ×${fight.critical}</p>
        ${itemsButton}
      </div>
      ${views.common.renderSkillNotes(fight)}
      ${abilityButtons}
      ${rerollButton ? `<div class="chip-row chip-row--center">${rerollButton}</div>` : ""}
      ${itemsPopup}
      ${views.common.renderAnswerForm({ left: fight.attack.total, right: fight.critical }, "Infliger les dégâts")}`;
    return views.common.modalFrame(ctx, "Combat : " + escapeHtml(enemy.name), `Tour de combat ${fight.round}. Combien de dégâts donnes-tu ?`, body, false, false);
  };

  views.combat.renderVictory = function (ctx) {
    const result = ctx.combatResult;
    if (!result) return "";
    return `<div class="combat-victory-toast${result.defeatLine ? " combat-victory-toast--quote" : ""}" role="status"><span aria-hidden="true">🎉 ${escapeHtml(result.enemyIcon)}</span><strong>Victoire !</strong><small>${escapeHtml(result.enemyName)} est vaincu.</small>${result.defeatLine ? `<small class="combat-victory-quote">« ${escapeHtml(result.defeatLine)} »</small>` : ""}</div>`;
  };
})(window);
