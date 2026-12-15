(function (root) {
  "use strict";

  const views = root.GameViews = root.GameViews || {};
  const common = views.common;
  const escapeHtml = common.escapeHtml;

  function renderTeacher(ctx, message) {
    return `<section class="classroom-teacher" aria-label="${escapeHtml(ctx.classroom.teacher)} parle">
      <img src="${escapeHtml(ctx.classroom.portrait)}" alt="">
      <div><strong>${escapeHtml(ctx.classroom.teacher)}</strong><p>${escapeHtml(message)}</p></div>
    </section>`;
  }

  function questStatus(player, quest) {
    if (player.completedQuests.indexOf(quest.id) !== -1) return { id: "done" };
    const active = player.activeQuests.find(function (entry) { return entry.id === quest.id; });
    if (!active) return { id: "new" };
    return { id: active.readyToClaim ? "ready" : "active", active: active };
  }

  function questProgress(quest, activeQuest) {
    const progress = activeQuest ? Math.min(activeQuest.progress, quest.target) : 0;
    return `<div class="quest-progress" role="progressbar" aria-label="Progression de la quête : ${progress} sur ${quest.target}" aria-valuenow="${progress}" aria-valuemin="0" aria-valuemax="${quest.target}"><span style="width:${progress / quest.target * 100}%"></span></div>`;
  }

  function claimButton(quest) {
    return `<button class="btn btn-green btn-small" type="button" data-action="claim-quest" data-quest-id="${quest.id}">Réclamer ${common.coin()}${quest.reward}</button>`;
  }

  function renderTavernBoard(ctx) {
    const player = ctx.currentPlayer();
    const pending = ctx.quests.filter(function (quest) {
      const status = questStatus(player, quest).id;
      return status === "new" || status === "ready";
    }).length;
    const rows = ctx.quests.map(function (quest) {
      const status = questStatus(player, quest);
      const action = status.id === "ready"
        ? claimButton(quest)
        : status.id === "done"
          ? '<span class="status-chip status-chip--done">✓ Terminée</span>'
          : `<button class="btn ${status.id === "new" ? "btn-green" : "btn-cream"} btn-small" type="button" data-action="quest-detail" data-quest-id="${quest.id}">${status.id === "new" ? "Voir la quête ›" : "En cours ›"}</button>`;
      return `<article class="quest-row ${status.id === "done" ? "is-done" : ""}">
        <span class="quest-row-icon" aria-hidden="true">${quest.icon}</span>
        <div class="quest-row-copy"><h3>${escapeHtml(quest.name)}</h3><p>${escapeHtml(quest.description)}</p></div>
        <div class="quest-row-action">${action}</div>
      </article>`;
    }).join("");
    return `<section class="panel-card quest-board" aria-labelledby="quest-board-title">
      <h2 class="panel-tab" id="quest-board-title"><span aria-hidden="true">📜</span> Le tableau des quêtes${pending ? ` <i class="count-badge" aria-label="${pending} à voir">${pending}</i>` : ""}</h2>
      <div class="quest-list">${rows}</div>
    </section>`;
  }

  function renderQuestLog(ctx, player) {
    const followed = ctx.quests.filter(function (quest) { return questStatus(player, quest).id !== "new"; });
    const available = ctx.quests.length - followed.length;
    const rows = followed.map(function (quest) {
      const status = questStatus(player, quest);
      const subtitle = status.id === "ready"
        ? "Objectif atteint ! Réclame ta récompense."
        : status.id === "done" ? "Quête terminée." : quest.description;
      return `<article class="quest-row ${status.id === "done" ? "is-done" : ""}">
        <span class="quest-row-icon" aria-hidden="true">${quest.icon}</span>
        <div class="quest-row-copy">
          <h3>${escapeHtml(quest.name)}</h3><p>${escapeHtml(subtitle)}</p>
          ${status.id === "active" ? questProgress(quest, status.active) : ""}
        </div>
        <div class="quest-row-action">${status.id === "ready"
          ? claimButton(quest)
          : `<button class="chevron-button" type="button" data-action="quest-detail" data-quest-id="${quest.id}" aria-label="Voir la quête ${escapeHtml(quest.name)}">›</button>`}</div>
      </article>`;
    }).join("");
    return `<section class="quest-log" aria-labelledby="quest-log-title">
      ${common.renderRibbon("Quêtes", { id: "quest-log-title" })}
      <div class="panel-card">
        <h2 class="panel-tab">Mes quêtes</h2>
        ${rows ? `<div class="quest-list">${rows}</div>` : '<p class="empty-state">Aucune quête en cours pour le moment.</p>'}
        ${available ? `<div class="quest-log-more">
          <p>${available === 1 ? "1 nouvelle quête t'attend" : available + " nouvelles quêtes t'attendent"} à la taverne.</p>
          <button class="btn btn-orange btn-small" type="button" data-action="village-tavern">Aller à la taverne</button>
        </div>` : ""}
      </div>
    </section>`;
  }

  function renderQuestDetail(ctx, quest) {
    const player = ctx.currentPlayer();
    const status = questStatus(player, quest);
    const button = status.id === "new"
      ? `<button class="btn btn-green btn-large" type="button" data-action="accept-quest" data-quest-id="${quest.id}">C'est parti !</button>`
      : status.id === "ready"
        ? `<button class="btn btn-green btn-large" type="button" data-action="claim-quest" data-quest-id="${quest.id}">Réclamer la récompense</button>`
        : status.id === "active"
          ? `<button class="btn btn-orange btn-large" type="button" data-action="enter-dungeon" ${ctx.state.challenge ? "disabled" : ""}>🌳 Partir au donjon</button>`
          : '<button class="btn btn-cream btn-large" type="button" disabled>✓ Quête terminée</button>';
    const statusLabel = { new: "Nouvelle quête", active: "Quête en cours", ready: "Objectif atteint !", done: "Quête terminée" }[status.id];
    return `<section class="quest-detail" aria-labelledby="quest-detail-title">
      ${common.renderRibbon("Quête", { back: { action: "quest-detail-close", label: "Retour" } })}
      <div class="quest-hero">
        <div class="sunburst" aria-hidden="true"></div>
        <span class="quest-hero-icon" aria-hidden="true">${quest.icon}</span>
      </div>
      <h2 class="title-plate" id="quest-detail-title">${escapeHtml(quest.name)}</h2>
      <div class="panel-card quest-detail-card">
        <span class="status-chip status-chip--${status.id}">${statusLabel}</span>
        <p class="quest-detail-text">${escapeHtml(quest.description)}</p>
        ${status.id === "active" ? questProgress(quest, status.active) : ""}
        <p class="quest-reward-label">Récompense :</p>
        <p class="quest-reward">${common.coin()}<b>${quest.reward}</b></p>
        ${button}
      </div>
    </section>`;
  }

  views.quests = {
    questStatus: questStatus,
    renderTavernBoard: renderTavernBoard,
    renderQuestLog: renderQuestLog,
    renderQuestDetail: renderQuestDetail,
    renderRoomQuiz: function (ctx, challenge) {
      return common.modalFrame(ctx, "Défi multiplication", "Réussis pour gagner 10 pièces. Si tu échoues, tu reviens dans la pièce précédente.", common.renderAnswerForm(challenge.question, "Vérifier"), false);
    },
    renderTablePicker: function (ctx) {
      const buttons = Array.from({ length: 10 }, function (_, index) {
        const table = index + 1;
        const completed = ctx.currentPlayer().unlockedTables.indexOf(table) !== -1;
        return `<button type="button" data-table="${table}" ${completed ? "disabled" : ""}>${completed ? "✓ " : ""}Table de ${table}</button>`;
      }).join("");
      return common.modalFrame(ctx, "Le test des tables", "Choisis une table. Il faut réussir au moins 4 calculs sur 5 pour gagner un badge et des pièces.", `<div class="table-select-grid">${buttons}</div>`, true);
    },
    renderClassroomWelcome: function () {
      return `<section class="panel-card classroom-card" aria-labelledby="classroom-card-title">
        <h2 class="panel-tab" id="classroom-card-title"><span aria-hidden="true">✖️</span> On révise en s'amusant</h2>
        <p>La professeure Miaouline t'attend : découvre les tables de 1 à 10, puis entraîne-toi avec une petite épreuve.</p>
        <button class="btn btn-green btn-large" type="button" data-action="classroom-open">Choisir une table</button>
      </section>`;
    },
    renderClassroomPicker: function (ctx) {
      const buttons = Array.from({ length: 10 }, function (_, index) {
        const table = index + 1;
        const completed = ctx.currentPlayer().unlockedTables.indexOf(table) !== -1;
        return `<button type="button" data-table="${table}"><strong>Table de ${table}</strong><small>${completed ? "✓ Réviser" : "Apprendre"}</small></button>`;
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
          <button class="btn btn-cream" type="button" data-action="back-table-picker">Autre table</button>
          <button class="btn btn-green" type="button" data-action="start-table-test">${mastered ? "M'entraîner" : "Je suis prêt·e !"}</button>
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
        <p class="test-progress">Question ${challenge.index + 1} sur 5 · Réussites : ${challenge.correctCount}</p>${common.renderAnswerForm(question, "Répondre")}`;
      const description = mastered
        ? "Entraînement : aucune récompense supplémentaire. Essaie d'obtenir au moins 4 bonnes réponses sur 5."
        : "Atteins 4 bonnes réponses sur 5 pour décrocher un badge et des pièces.";
      return common.modalFrame(ctx, "Épreuve de la table de " + challenge.table, description, body, false);
    },
    renderQuestBoard: function (ctx) {
      return common.modalFrame(ctx, "Tableau des quêtes", "", renderTavernBoard(ctx), true);
    }
  };
})(window);
