(function (root) {
  "use strict";

  const views = root.GameViews = root.GameViews || {};

  function renderChallenge(ctx) {
    if (!ctx.state.challenge) return "";
    const challenge = ctx.state.challenge;
    if (challenge.kind === "quiz") return views.quests.renderRoomQuiz(ctx, challenge);
    if (challenge.kind === "quest-pick") return views.quests.renderTablePicker(ctx);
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
    const currentRoom = ctx.roomById(player.roomId);
    const currentZone = currentRoom && currentRoom.zone;
    const header = ctx.common.renderGameHeader(
      ctx,
      ctx.state.area === "village" ? "Village des Chatons" : currentZone || "Donjon dans l'Arbre à Chat",
      ctx.state.area === "village" ? "Village" : currentZone ? "Jardin" : "Donjon"
    );
    const main = ctx.state.area === "village"
      ? views.village(ctx, player)
      : views.dungeon(ctx);
    const combatResult = ctx.combatAnimation === "victory" ? views.combat.renderVictory(ctx) : "";
    return `${header}${main}${renderChallenge(ctx)}${combatResult}${ctx.state.winner ? ctx.common.renderWinner(ctx) : ""}`;
  };
})(window);
