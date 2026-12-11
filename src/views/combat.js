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
    const rerollButton = ctx.hasBadge(player, 4) && !player.rerollUsed
      ? `<button class="btn btn-small btn-blue" type="button" data-action="reroll-attack">🎲 Relancer un dé d'attaque</button>` : "";
    const healButtons = views.character.renderItemActions(ctx, player);
    const body = `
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
})(window);
