(function (root) {
  "use strict";

  const views = root.GameViews = root.GameViews || {};
  const common = views.common;

  views.quests = {
    renderRoomQuiz: function (ctx, challenge) {
      return common.modalFrame(ctx, "Défi multiplication", "Réussis pour gagner 10 pièces. Si tu te trompes, tu retournes à la salle précédente.", common.renderAnswerForm(challenge.question, "Vérifier"), false);
    },
    renderTablePicker: function (ctx) {
      const buttons = Array.from({ length: 9 }, function (_, index) {
        const table = index + 2;
        const completed = ctx.currentPlayer().unlockedTables.indexOf(table) !== -1;
        return `<button type="button" data-table="${table}" ${completed ? "disabled" : ""}>${completed ? "✓ " : ""}Table de ${table}</button>`;
      }).join("");
      return common.modalFrame(ctx, "Le test des tables", "Choisis une table. Il faut réussir au moins 4 calculs sur 5 pour gagner un badge et des pièces.", `<div class="table-select-grid">${buttons}</div>`, true);
    },
    renderTableTest: function (ctx, challenge) {
      const question = challenge.questions[challenge.index];
      const body = `<p class="turn-message">Question ${challenge.index + 1} sur 5 · Réussites : ${challenge.correctCount}</p>${common.renderAnswerForm(question, "Répondre")}`;
      return common.modalFrame(ctx, "Épreuve de la table de " + challenge.table, "Atteins 4 bonnes réponses sur 5 pour décrocher un badge.", body, false);
    }
  };
})(window);
