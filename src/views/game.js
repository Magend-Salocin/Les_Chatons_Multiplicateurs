(function (root) {
  "use strict";

  const views = root.GameViews = root.GameViews || {};

  function renderChallenge(ctx) {
    if (!ctx.state.challenge) return "";
    const challenge = ctx.state.challenge;
    if (challenge.kind === "quiz") return views.quests.renderRoomQuiz(ctx, challenge);
    if (challenge.kind === "errand") return views.quests.renderErrand(ctx, challenge);
    if (challenge.kind === "quest-pick") return views.quests.renderTablePicker(ctx);
    if (challenge.kind === "quest-lesson") return views.quests.renderTableLesson(ctx, challenge);
    if (challenge.kind === "quest-test") return views.quests.renderTableTest(ctx, challenge);
    if (challenge.kind === "quest-board") return views.quests.renderQuestBoard(ctx);
    if (challenge.kind === "shop-select") return views.shop.renderShopPicker(ctx);
    if (challenge.kind === "shop") return views.shop(ctx, challenge);
    if (challenge.kind === "combat") return views.combat(ctx);
    return "";
  }

  views.game = function (ctx) {
    if (ctx.setup.view === "setup" || !ctx.state) return views.setup(ctx);
    const player = ctx.currentPlayer();
    // A delivery round or a croquettes game replaces the whole page, header and tabs included.
    if (ctx.delivery) return views.delivery.renderPlace(ctx, player);
    if (ctx.croquettes) return views.croquettes.renderPlace(Object.assign({}, ctx, { silo: ctx.rules.villagePlace(ctx.village, "silo", player, { silo: ctx.silo }) || ctx.silo }), player);
    const main = ctx.state.area === "village"
      ? views.village(ctx, player)
      : views.dungeon(ctx);
    const combatResult = ctx.combatAnimation === "victory" ? views.combat.renderVictory(ctx) : "";
    const overlays = [
      renderChallenge(ctx),
      combatResult,
      ctx.state.winner ? ctx.common.renderWinner(ctx) : "",
      ctx.knockoutNotice ? ctx.common.renderKnockout(ctx) : "",
      ctx.questReward && !ctx.state.winner ? ctx.common.renderQuestReward(ctx.questReward) : "",
      ctx.settingsOpen ? ctx.common.renderSettings(ctx) : ""
    ].join("");
    return `${ctx.common.renderGameHeader(ctx)}${main}${overlays}`;
  };
})(window);
