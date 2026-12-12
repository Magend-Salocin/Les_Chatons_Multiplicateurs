(function (root) {
  "use strict";

  const views = root.GameViews = root.GameViews || {};
  const common = views.common;

  function questProgress(quest, activeQuest) {
    const progress = activeQuest ? Math.min(activeQuest.progress, quest.target) : 0;
    return `<div class="quest-progress-wrap"><p class="quest-progress-label">Progression : ${progress}/${quest.target}</p><div class="quest-progress" role="progressbar" aria-label="Progression de la quête" aria-valuenow="${progress}" aria-valuemin="0" aria-valuemax="${quest.target}"><span style="width:${progress / quest.target * 100}%"></span></div></div>`;
  }

  views.quests = {
    renderRoomQuiz: function (ctx, challenge) {
      return common.modalFrame(ctx, "Défi multiplication", "Réussis pour gagner 10 pièces. Si tu te trompes, tu retournes à la salle précédente.", common.renderAnswerForm(challenge.question, "Vérifier"), false);
    },
    renderTablePicker: function (ctx) {
      const buttons = Array.from({ length: 10 }, function (_, index) {
        const table = index + 1;
        const completed = ctx.currentPlayer().unlockedTables.indexOf(table) !== -1;
        return `<button type="button" data-table="${table}" ${completed ? "disabled" : ""}>${completed ? "✓ " : ""}Table de ${table}</button>`;
      }).join("");
      return common.modalFrame(ctx, "Le test des tables", "Choisis une table. Il faut réussir au moins 4 calculs sur 5 pour gagner un badge et des pièces.", `<div class="table-select-grid">${buttons}</div>`, true);
    },
    renderTableTest: function (ctx, challenge) {
      const question = challenge.questions[challenge.index];
      const body = `<p class="turn-message">Question ${challenge.index + 1} sur 5 · Réussites : ${challenge.correctCount}</p>${common.renderAnswerForm(question, "Répondre")}`;
      return common.modalFrame(ctx, "Épreuve de la table de " + challenge.table, "Atteins 4 bonnes réponses sur 5 pour décrocher un badge.", body, false);
    },
    renderQuestCards: function (ctx) {
      const player = ctx.currentPlayer();
      const questCards = ctx.quests.map(function (quest) {
        const activeQuest = player.activeQuests.find(function (entry) { return entry.id === quest.id; });
        const complete = player.completedQuests.indexOf(quest.id) !== -1;
        const status = complete
          ? "Terminée"
          : activeQuest
            ? activeQuest.readyToClaim ? "Objectif atteint" : "En cours"
            : "Nouvelle quête";
        const button = complete
          ? `<button class="btn btn-small" type="button" disabled>✓ Terminée</button>`
          : activeQuest
            ? activeQuest.readyToClaim
              ? `<button class="btn btn-small btn-green" type="button" data-action="claim-quest" data-quest-id="${quest.id}">Réclamer ${quest.reward} 💰</button>`
              : `<button class="btn btn-small" type="button" disabled>En cours</button>`
            : `<button class="btn btn-small btn-primary" type="button" data-action="accept-quest" data-quest-id="${quest.id}">Accepter</button>`;
        return `<article class="quest-card ${complete ? "quest-complete" : ""}">
          <div class="quest-card-top"><span class="quest-icon" aria-hidden="true">${quest.icon}</span><span class="quest-status">${status}</span></div>
          <h3>${common.escapeHtml(quest.name)}</h3>
          <p>${common.escapeHtml(quest.description)}</p>
          ${activeQuest ? questProgress(quest, activeQuest) : ""}
          <div class="quest-card-bottom"><strong>Récompense : ${quest.reward} 💰</strong>${button}</div>
        </article>`;
      }).join("");
      return `<div class="quest-board-grid">${questCards}</div>`;
    },
    renderQuestBoard: function (ctx) {
      return common.modalFrame(ctx, "Tableau des quêtes", "Accepte des missions et reviens réclamer tes pièces quand l'objectif est atteint.", views.quests.renderQuestCards(ctx), true);
    },
    renderVillageQuestBoard: function (ctx) {
      return `<section class="village-quest-board" aria-labelledby="village-quest-title">
        <div class="village-section-heading"><div><p class="eyebrow">Des missions pour les aventuriers</p><h2 id="village-quest-title">Le tableau des quêtes</h2></div></div>
        <p class="hint">Accepte une mission, puis reviens ici réclamer tes pièces quand l'objectif est atteint.</p>
        ${views.quests.renderQuestCards(ctx)}
      </section>`;
    },
    renderTrackedQuests: function (ctx, player) {
      if (!player.activeQuests.length) return "";
      const activeQuests = player.activeQuests.map(function (activeQuest) {
        const quest = ctx.quests.find(function (entry) { return entry.id === activeQuest.id; });
        if (!quest) return "";
        return `<article class="tracked-quest">
          <div><strong>${common.escapeHtml(quest.name)}</strong><small>${activeQuest.readyToClaim ? "Objectif atteint ! Retourne au tableau pour ta récompense." : common.escapeHtml(quest.description)}</small></div>
          ${questProgress(quest, activeQuest)}
          ${activeQuest.readyToClaim ? `<button class="btn btn-small btn-green" type="button" data-action="claim-quest" data-quest-id="${quest.id}">Réclamer ${quest.reward} 💰</button>` : ""}
        </article>`;
      }).join("");
      return `<section class="tracked-quests" aria-labelledby="tracked-quests-title"><h2 id="tracked-quests-title">Mes quêtes</h2><div class="tracked-quest-list">${activeQuests}</div></section>`;
    }
  };
})(window);
