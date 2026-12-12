(function (root) {
  "use strict";

  const views = root.GameViews = root.GameViews || {};
  const escapeHtml = views.common.escapeHtml;

  views.combat = function (ctx) {
    const fight = ctx.state.combat;
    if (!fight) return "";
    const player = ctx.currentPlayer();
    const enemy = fight.enemy;
    const damage = fight.attack.total * fight.critical;
    const combatLines = [
      "Vite, calcule " + fight.attack.total + " × " + fight.critical + " pour attaquer " + enemy.name + " !",
      "À toi de jouer : combien de dégâts fera " + fight.attack.total + " × " + fight.critical + " ?",
      "Concentre-toi, une bonne réponse fera reculer " + enemy.name + " !"
    ];
    const dialogueIndex = ((ctx.state.turnNumber || 1) + fight.roomId + fight.round) % combatLines.length;
    const combatDialogue = combatLines[dialogueIndex];
    const playerImage = player.jobImage || player.image;
    const rerollButton = ctx.hasBadge(player, 4) && !player.rerollUsed
      ? `<button class="btn btn-small btn-blue" type="button" data-action="reroll-attack">🎲 Relancer un dé d'attaque</button>` : "";
    const healButtons = views.character.renderItemActions(ctx, player);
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
    const body = `
      ${views.common.renderCharacterDialogue(player, combatDialogue, "dungeon-dialogue--combat")}
      <div class="combat-arena" aria-hidden="true">
        <figure class="combat-figure ${playerAnimation}">
          <div class="combat-avatar"><img src="${escapeHtml(playerImage)}" alt=""></div>
          <figcaption>${escapeHtml(player.name)}</figcaption>
          ${ctx.combatAnimation === "healing" ? combatEffect : ""}
        </figure>
        <span class="combat-clash">⚔️</span>
        <figure class="combat-figure ${enemyAnimation}">
          <div class="combat-enemy-avatar">${escapeHtml(enemy.icon)}</div>
          <figcaption>${escapeHtml(enemy.name)}</figcaption>
          ${ctx.combatAnimation === "impact" || ctx.combatAnimation === "counter" ? combatEffect : ""}
        </figure>
      </div>
      <div class="fight-stats">
        <div class="fight-stat"><strong>${enemy.icon} ${escapeHtml(enemy.name)}</strong><span>${enemy.hp} / ${enemy.maxHp} PV</span><div class="meter"><div class="meter-fill" style="width:${Math.max(0, enemy.hp / enemy.maxHp * 100)}%"></div></div></div>
        <div class="fight-stat"><strong>🐱 ${escapeHtml(player.name)}</strong><span>${player.hp} / ${player.maxHp} PV</span><div class="meter"><div class="meter-fill" style="width:${Math.max(0, player.hp / player.maxHp * 100)}%"></div></div></div>
      </div>
      ${views.common.renderCountdown(fight)}
      <p class="turn-message">Dés d'attaque : ${fight.attack.dice.join(" + ")} = ${fight.attack.total} · Critique : ${fight.critical} · À calculer : ${fight.attack.total} × ${fight.critical}</p>
      <div class="button-row" style="margin-top:10px">${rerollButton}${healButtons}</div>
      ${views.common.renderAnswerForm({ left: fight.attack.total, right: fight.critical }, "Infliger les dégâts")}`;
    return views.common.modalFrame(ctx, "Combat : " + escapeHtml(enemy.name), `Tour de combat ${fight.round}. Calcule les dégâts de ton attaque.`, body, false, false);
  };

  views.combat.renderVictory = function (ctx) {
    const result = ctx.combatResult;
    if (!result) return "";
    return `<div class="combat-victory-toast" role="status"><span aria-hidden="true">🎉 ${escapeHtml(result.enemyIcon)}</span><strong>Victoire !</strong><small>${escapeHtml(result.enemyName)} est vaincu.</small></div>`;
  };
})(window);
