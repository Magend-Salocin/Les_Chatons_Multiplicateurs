(function (root) {
  "use strict";

  const views = root.GameViews = root.GameViews || {};
  const common = views.common;

  function renderTeacher(ctx, message) {
    return `<section class="classroom-teacher" aria-label="${common.escapeHtml(ctx.classroom.teacher)} parle">
      <img src="${common.escapeHtml(ctx.classroom.portrait)}" alt="">
      <div><strong>${common.escapeHtml(ctx.classroom.teacher)}</strong><p>${common.escapeHtml(message)}</p></div>
    </section>`;
  }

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
    renderClassroomWelcome: function (ctx) {
      return `<section class="village-classroom-card">
        <div class="village-section-heading"><div><p class="eyebrow">On révise en s'amusant</p><h2>La salle de classe</h2></div></div>
        <p>La professeure Miaouline t'attend : découvre les tables de 1 à 10, puis entraîne-toi avec une petite épreuve.</p>
        <button class="btn btn-primary" type="button" data-action="classroom-open">Choisir une table</button>
      </section>`;
    },
    renderClassroomPicker: function (ctx) {
      const buttons = Array.from({ length: 10 }, function (_, index) {
        const table = index + 1;
        const completed = ctx.currentPlayer().unlockedTables.indexOf(table) !== -1;
        return `<button type="button" data-table="${table}">${completed ? "✓ Réviser" : "Apprendre"} · table de ${table}</button>`;
      }).join("");
      const body = `${renderTeacher(ctx, "Alors, quelle table allons-nous dompter ? Promis, mon chapeau ne soufflera pas les réponses.")}
        <div class="table-select-grid">${buttons}</div>`;
      return common.modalFrame(ctx, "La salle de classe", "Choisis une table à apprendre ou à réviser.", body, true);
    },
    renderTableLesson: function (ctx, challenge) {
      const table = challenge.table;
      const teacherLines = [
        "La table de " + table + " ? Facile ! Même mon chapeau de mage la connaît.",
        "Observe bien : ces résultats sont plus faciles à retenir que l'endroit où j'ai posé mes lunettes.",
        "Répète après moi… et évite de multiplier les pauses goûter !"
      ];
      const facts = Array.from({ length: 10 }, function (_, index) {
        const factor = index + 1;
        return `<div class="classroom-fact">${table} × ${factor} <strong>= ${table * factor}</strong></div>`;
      }).join("");
      const mastered = ctx.currentPlayer().unlockedTables.indexOf(table) !== -1;
      const description = mastered
        ? "Cette table est déjà maîtrisée. Une nouvelle épreuve servira d'entraînement, sans récompense supplémentaire."
        : "Lis la table, puis lance une courte épreuve pour vérifier ce que tu as retenu.";
      const body = `${renderTeacher(ctx, teacherLines[(table + (ctx.state.turnNumber || 1)) % teacherLines.length])}
        <div class="classroom-table" aria-label="Table de multiplication par ${table}">${facts}</div>
        <div class="button-row classroom-actions">
          <button class="btn" type="button" data-action="back-table-picker">Choisir une autre table</button>
          <button class="btn btn-primary" type="button" data-action="start-table-test">${mastered ? "M'entraîner" : "Je suis prêt·e !"}</button>
        </div>`;
      return common.modalFrame(ctx, "La table de " + table, description, body, true);
    },
    renderTableTest: function (ctx, challenge) {
      const question = challenge.questions[challenge.index];
      const mastered = ctx.currentPlayer().unlockedTables.indexOf(challenge.table) !== -1;
      const teacherLines = [
        "Pas de panique : même les grands mages comptent parfois sur leurs doigts.",
        "Les moustaches en avant ! Tu es à deux doigts de la bonne réponse.",
        "Concentre-toi sur la table, pas sur mon chapeau qui bouge tout seul."
      ];
      const teacherLine = teacherLines[(challenge.index + challenge.correctCount) % teacherLines.length];
      const body = `${renderTeacher(ctx, teacherLine)}
        <p class="turn-message">Question ${challenge.index + 1} sur 5 · Réussites : ${challenge.correctCount}</p>${common.renderAnswerForm(question, "Répondre")}`;
      const description = mastered
        ? "Entraînement : aucune récompense supplémentaire. Essaie d'obtenir au moins 4 bonnes réponses sur 5."
        : "Atteins 4 bonnes réponses sur 5 pour décrocher un badge et des pièces.";
      return common.modalFrame(ctx, "Épreuve de la table de " + challenge.table, description, body, false);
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
