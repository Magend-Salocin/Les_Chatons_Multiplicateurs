(function (root) {
  "use strict";

  const views = root.GameViews = root.GameViews || {};
  const common = views.common;
  const escapeHtml = common.escapeHtml;

  // Lesson tabs, one part at a time so it fits a phone screen: Miaouline comments the open tab.
  const LESSON_TABS = [
    { id: "course", icon: "📖", label: "Cours" },
    { id: "tricks", icon: "💡", label: "Astuces" },
    { id: "remember", icon: "⭐", label: "Par cœur" },
    { id: "table", icon: "🐾", label: "La table" }
  ];

  function lessonTabId(challenge) {
    return LESSON_TABS.some(function (tab) { return tab.id === challenge.tab; }) ? challenge.tab : "course";
  }

  function renderLessonTabs(active) {
    const tabs = LESSON_TABS.map(function (tab) {
      const selected = tab.id === active;
      return `<button class="lesson-tab${selected ? " active" : ""}" type="button" role="tab" aria-selected="${selected}" data-action="lesson-tab" data-tab="${tab.id}"><span aria-hidden="true">${tab.icon}</span>${tab.label}</button>`;
    }).join("");
    return `<div class="lesson-tabs" role="tablist" aria-label="Parties de la leçon">${tabs}</div>`;
  }

  function lessonTeacherLine(tab, table, mastered, seed) {
    if (tab === "tricks") return "Voici mes astuces de mage pour retrouver un résultat quand il s'échappe de ta tête.";
    if (tab === "remember") return "Ces résultats-là sont les plus coquins : répète-les à voix haute jusqu'à les connaître par cœur.";
    if (tab === "table") return mastered
      ? "Toute la table de " + table + ". Tu la connais déjà, mais un petit entraînement ne fait jamais de mal !"
      : "Voici toute la table de " + table + ". Quand tu te sens {prêt|prête}, lance l'épreuve !";
    const lines = [
      "La table de " + table + " ? Facile ! Même mon chapeau de mage la connaît. Commence par le cours.",
      "Observe bien : cette table est plus facile à retenir que l'endroit où j'ai posé mes lunettes.",
      "Répète après moi… et évite de multiplier les pauses goûter ! Ensuite, va voir mes astuces."
    ];
    return lines[seed % lines.length];
  }

  function renderLessonPanel(tab, lesson, table) {
    if (tab === "table") {
      const facts = Array.from({ length: 10 }, function (_, index) {
        const factor = index + 1;
        return common.renderPawTile(`<span>${table} × ${factor}</span><strong>= ${table * factor}</strong>`, "classroom-fact");
      }).join("");
      return `<section class="lesson-part lesson-part--table" role="tabpanel"><h3>🐾 Toute la table</h3>
        <div class="classroom-table" aria-label="Table de multiplication par ${table}">${facts}</div></section>`;
    }
    if (!lesson) return "";
    if (tab === "tricks") {
      const tricks = lesson.tricks.map(function (trick) {
        return `<li><strong><span aria-hidden="true">${trick.icon || "💡"}</span>${escapeHtml(trick.title)}</strong><p>${escapeHtml(trick.text)}</p></li>`;
      }).join("");
      const trap = lesson.trap ? `<p class="lesson-note lesson-note--trap"><b>⚠️ Le piège</b>${escapeHtml(lesson.trap)}</p>` : "";
      return `<section class="lesson-part" role="tabpanel"><h3>💡 Les astuces</h3><ul class="lesson-tricks">${tricks}</ul>${trap}</section>`;
    }
    if (tab === "remember") {
      const remember = lesson.remember.map(function (fact) {
        return `<li><b>${fact[0]} × ${fact[1]} = ${fact[0] * fact[1]}</b><span>${escapeHtml(fact[2])}</span></li>`;
      }).join("");
      return `<section class="lesson-part lesson-part--remember" role="tabpanel"><h3>⭐ À retenir par cœur</h3><ul class="lesson-remember">${remember}</ul>
        <p class="lesson-note"><b>🐾 Comment les apprendre</b>Lis chaque résultat à voix haute trois fois. Ensuite, cache la réponse avec ta patte et essaie de la retrouver. Recommence demain : c'est en révisant souvent qu'on retient pour toujours.</p></section>`;
    }
    const story = lesson.story ? `<p class="lesson-note"><b>📜 Une petite histoire</b>${escapeHtml(lesson.story)}</p>` : "";
    const joke = lesson.joke ? `<p class="lesson-note lesson-note--joke"><b>😸 La blague de Miaouline</b>${escapeHtml(lesson.joke)}</p>` : "";
    return `<section class="lesson-part lesson-part--course" role="tabpanel"><h3>📖 Le cours</h3><p class="lesson-text">${escapeHtml(lesson.idea)}</p>${renderLessonPicture(lesson.picture || [table, 2])}${story}${joke}</section>`;
  }

  // The course example pictured as bundles of yarn balls: picture [bundles, size] means bundles × size.
  function renderLessonPicture(picture) {
    const bundles = picture[0];
    const size = picture[1];
    const bundle = '<span class="lesson-group">' + "<i></i>".repeat(size) + "</span>";
    const sum = bundles <= 5 ? Array(bundles).fill(size).join(" + ") : bundles + " × " + size;
    const label = bundles + (bundles === 1 ? " paquet" : " paquets") + " de " + size + " pelotes : " + sum + " = " + bundles * size;
    const groups = bundle.repeat(bundles);
    return `<figure class="lesson-picture"><div class="lesson-groups" aria-hidden="true">${groups}</div><figcaption>${label}</figcaption></figure>`;
  }

  function renderTeacher(ctx, message, mood) {
    return `<section class="classroom-teacher${mood ? " classroom-teacher--" + mood : ""}" aria-label="${escapeHtml(ctx.classroom.teacher)} parle">
      <img src="${escapeHtml(ctx.classroom.portrait)}" alt="">
      <div><strong>${escapeHtml(ctx.classroom.teacher)}</strong><p>${escapeHtml(message)}</p></div>
    </section>`;
  }

  function questStatus(ctx, player, quest) {
    return ctx.rules.questStatus(player, quest);
  }

  // Story quests outside the first village name their village: "Histoire · Collines · chapitre 2".
  function questKind(ctx, quest) {
    if (quest.type === "daily") return "Quête du jour";
    if (quest.type === "side") return "Quête secondaire";
    const village = quest.villageId && ctx.villages.find(function (entry) { return entry.id === quest.villageId; });
    return "Histoire" + (village ? " · " + village.shortName : "") + " · chapitre " + quest.chapter;
  }

  function inVillage(ctx, entry) {
    return (entry.villageId || "chatons") === ctx.village.id;
  }

  // A quest is shown at the tavern of the conversation that revealed it; daily quests at every tavern.
  function questVillageId(ctx, quest) {
    const conversation = ctx.conversations.find(function (entry) { return entry.questId === quest.id; });
    return conversation ? conversation.villageId || "chatons" : null;
  }

  function villageConversations(ctx) {
    return ctx.conversations.filter(function (conversation) { return inVillage(ctx, conversation); });
  }

  function questProgress(quest, activeQuest) {
    const progress = activeQuest ? Math.min(activeQuest.progress, quest.target) : 0;
    return `<div class="quest-progress" role="progressbar" aria-label="Progression de la quête : ${progress} sur ${quest.target}" aria-valuenow="${progress}" aria-valuemin="0" aria-valuemax="${quest.target}"><span style="width:${progress / quest.target * 100}%"></span></div>`;
  }

  function claimButton(quest) {
    return `<button class="btn btn-green btn-small" type="button" data-action="claim-quest" data-quest-id="${quest.id}">Réclamer ${common.coin()}${quest.reward}</button>`;
  }

  function renderBoardRow(ctx, player, quest) {
    const status = questStatus(ctx, player, quest);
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
  }

  function renderTavernBoard(ctx) {
    const player = ctx.currentPlayer();
    const visible = ctx.rules.tavernQuests(player, ctx.quests, ctx.conversations).filter(function (quest) {
      return quest.type === "daily" || questVillageId(ctx, quest) === ctx.village.id;
    });
    const story = visible.filter(function (quest) { return quest.type === "story"; });
    const side = visible.filter(function (quest) { return quest.type === "side"; });
    const daily = visible.filter(function (quest) { return quest.type === "daily"; });
    const pending = visible.filter(function (quest) {
      const status = questStatus(ctx, player, quest).id;
      return status === "new" || status === "ready";
    }).length;
    const storyRows = story.length
      ? story.map(function (quest) { return renderBoardRow(ctx, player, quest); }).join("")
      : '<p class="empty-state">Aucune quête d\'histoire pour l\'instant. Écoute les conversations : quelqu\'un a peut-être besoin d\'aide.</p>';
    return `<section class="panel-card quest-board" aria-labelledby="quest-board-title">
      <h2 class="panel-tab" id="quest-board-title"><span aria-hidden="true">📜</span> Le tableau des quêtes${pending ? ` <i class="count-badge" aria-label="${pending} à voir">${pending}</i>` : ""}</h2>
      <h3 class="section-title">Histoire</h3>
      <div class="quest-list">${storyRows}</div>
      ${side.length ? `<h3 class="section-title">Quêtes secondaires</h3>
      <div class="quest-list">${side.map(function (quest) { return renderBoardRow(ctx, player, quest); }).join("")}</div>` : ""}
      <h3 class="section-title">Quêtes du jour</h3>
      <div class="quest-list">${daily.map(function (quest) { return renderBoardRow(ctx, player, quest); }).join("")}</div>
      <p class="hint">De nouvelles quêtes du jour arrivent chaque matin.</p>
    </section>`;
  }

  function unheardCount(ctx, player) {
    return villageConversations(ctx).filter(function (conversation) {
      return ctx.rules.conversationUnlocked(conversation, player) && player.heardConversations.indexOf(conversation.id) === -1;
    }).length;
  }

  function renderConversationList(ctx) {
    const player = ctx.currentPlayer();
    const conversations = villageConversations(ctx);
    const unlocked = conversations.filter(function (conversation) { return ctx.rules.conversationUnlocked(conversation, player); });
    const lockedCount = conversations.length - unlocked.length;
    const rows = unlocked.map(function (conversation) {
      const heard = player.heardConversations.indexOf(conversation.id) !== -1;
      return `<button class="conversation-row ${heard ? "is-heard" : ""}" type="button" data-action="open-conversation" data-conversation-id="${conversation.id}">
        <span class="quest-row-icon" aria-hidden="true">${conversation.icon}</span>
        <span class="conversation-row-copy"><strong>${escapeHtml(conversation.title)}</strong><small>${heard ? "Déjà écoutée" : "Nouvelle conversation"}</small></span>
        ${heard ? "" : '<i class="count-badge" aria-hidden="true">!</i>'}
      </button>`;
    }).join("");
    return `<section class="panel-card conversation-board" aria-labelledby="conversation-board-title">
      <h2 class="panel-tab" id="conversation-board-title"><span aria-hidden="true">👂</span> Les conversations</h2>
      <div class="quest-list">${rows}</div>
      ${lockedCount ? `<p class="hint">${lockedCount === 1 ? "Une autre conversation se débloquera" : lockedCount + " autres conversations se débloqueront"} en progressant dans l'aventure.</p>` : ""}
    </section>`;
  }

  function speakerPortraits(ctx) {
    const portraits = Object.assign({}, ctx.villagerPortraits);
    ctx.villages.forEach(function (village) { portraits[village.tavern.keeper] = village.tavern.portrait; });
    portraits[ctx.classroom.teacher] = ctx.classroom.portrait;
    portraits[ctx.workshop.keeper] = ctx.workshop.portrait;
    ctx.villages.forEach(function (village) {
      (village.places || []).forEach(function (place) {
        if (place.keeper && place.portrait && !portraits[place.keeper]) portraits[place.keeper] = place.portrait;
      });
    });
    ctx.shops.forEach(function (shop) { portraits[shop.merchant] = shop.portrait; });
    return portraits;
  }

  // The two characters on stage at a given line, left then right. A newcomer takes the place of the one
  // who did not just speak. An empty name is the kitten, who listens when a single villager speaks.
  function conversationSeats(lines, lineIndex) {
    const first = lines[0].speaker;
    const partner = lines.find(function (line) { return line.speaker !== first; });
    const seats = [first, partner ? partner.speaker : ""];
    for (let index = 1; index <= lineIndex; index += 1) {
      const speaker = lines[index].speaker;
      if (seats.indexOf(speaker) === -1) seats[seats[0] === lines[index - 1].speaker ? 1 : 0] = speaker;
    }
    return seats;
  }

  // The scene of the tavern while a conversation is heard: the speaker's bubble above the two characters, face to face.
  // A small "…" shows that the other one is about to answer.
  function renderConversationStage(ctx, conversation) {
    const player = ctx.currentPlayer();
    const portraits = speakerPortraits(ctx);
    const line = conversation.lines[ctx.conversationLine];
    const nextLine = conversation.lines[ctx.conversationLine + 1];
    const seats = conversationSeats(conversation.lines, ctx.conversationLine);
    // The longest line, invisible, keeps the same height for every bubble.
    const longest = conversation.lines.reduce(function (best, entry) { return entry.text.length > best.text.length ? entry : best; });
    const renderBubble = function (entry, attributes) {
      return `<p class="stage-bubble ${attributes}><strong>${escapeHtml(entry.speaker)}</strong><span>${escapeHtml(entry.text)}</span></p>`;
    };
    return `<div class="stage"${nextLine ? ' data-action="conversation-next"' : ""}>
      <div class="stage-bubbles">
        ${renderBubble(longest, 'stage-bubble--sizer" aria-hidden="true"')}
        ${renderBubble(line, `stage-bubble--${seats[0] === line.speaker ? "left" : "right"}"`)}
      </div>
      <div class="stage-characters">${seats.map(function (name, seat) {
        const portrait = name ? portraits[name] : player.jobImage || player.image;
        const looksLeft = ctx.leftFacingPortraits.indexOf(portrait) !== -1;
        const shouldLookLeft = seat === 1;
        const speaking = name === line.speaker;
        const answersNext = nextLine && !speaking && nextLine.speaker === name;
        return `<div class="stage-seat">
          <img class="stage-character ${speaking ? "is-speaking" : ""} ${looksLeft !== shouldLookLeft ? "is-mirrored" : ""}" src="${escapeHtml(portrait)}" alt="">
          ${answersNext ? '<span class="stage-thinking" aria-hidden="true"><i></i><i></i><i></i></span>' : ""}
        </div>`;
      }).join("")}</div>
    </div>`;
  }

  function renderFace(portrait, className) {
    return `<span class="conversation-face ${className || ""}" aria-hidden="true"><img src="${escapeHtml(portrait)}" alt=""></span>`;
  }

  // Under the stage: the thread of the talk (one face per line), then a button that shows who speaks next.
  function renderConversation(ctx, conversation) {
    const quest = ctx.quests.find(function (entry) { return entry.id === conversation.questId; });
    const portraits = speakerPortraits(ctx);
    const lines = conversation.lines;
    const current = ctx.conversationLine;
    const nextLine = lines[current + 1];
    const thread = lines.map(function (line, index) {
      return renderFace(portraits[line.speaker], index === current ? "is-current" : index > current ? "is-coming" : "");
    }).join("");
    // One big button: the next speaker, then the revealed quest once the talk is over.
    const renderMainButton = function (action, picture, label, title) {
      return `<button class="btn btn-green conversation-next" type="button" data-action="${action}">
          ${picture}
          <span class="conversation-next-copy"><small>${label}</small>${escapeHtml(title)}</span>
          <span aria-hidden="true">▶</span>
        </button>`;
    };
    const main = nextLine
      ? renderMainButton("conversation-next", renderFace(portraits[nextLine.speaker]), nextLine.speaker === lines[current].speaker ? "Encore un mot de" : "La parole est à", nextLine.speaker)
      : quest ? renderMainButton("show-tavern-quests", `<span class="conversation-next-icon" aria-hidden="true">${quest.icon}</span>`, "Quête au tableau", quest.name)
      : '<p class="conversation-end">🐾 Fin de la discussion</p>';
    return `<section class="panel-card conversation-view" aria-labelledby="conversation-title">
      <h2 class="panel-tab" id="conversation-title"><span aria-hidden="true">${conversation.icon}</span> ${escapeHtml(conversation.title)}</h2>
      ${lines.length > 1 ? `<div class="conversation-thread" role="img" aria-label="Réplique ${current + 1} sur ${lines.length}">${thread}</div>` : ""}
      <div class="conversation-controls">
        <button class="btn btn-cream" type="button" data-action="conversation-previous" aria-label="Réécouter la réplique précédente" ${current ? "" : "disabled"}>↩</button>
        ${main}
      </div>
      ${nextLine ? "" : '<button class="btn btn-cream" type="button" data-action="close-conversation">← Autres conversations</button>'}
    </section>`;
  }

  // Finished quests, one folded part per village already reached: "Port · 3 / 7". Daily quests are not kept.
  function renderDoneQuests(ctx, player, renderRow) {
    const parts = ctx.villages.map(function (village) {
      if (!ctx.rules.villageUnlocked(village, player)) return "";
      const quests = ctx.quests.filter(function (quest) { return quest.type !== "daily" && questVillageId(ctx, quest) === village.id; });
      const done = quests.filter(function (quest) { return questStatus(ctx, player, quest).id === "done"; });
      return `<details class="notebook-section quest-log-done">
          <summary><span aria-hidden="true">${village.icon}</span> ${escapeHtml(village.name)} <small>${done.length === quests.length ? "🏆 " : ""}${done.length} / ${quests.length}</small></summary>
          ${done.length ? `<div class="quest-list">${done.map(renderRow).join("")}</div>` : '<p class="hint">Aucune quête terminée ici pour le moment.</p>'}
        </details>`;
    }).join("");
    return `<div class="panel-card">
        <h2 class="panel-tab"><span aria-hidden="true">🏆</span> Quêtes terminées</h2>
        <div>${parts}</div>
      </div>`;
  }

  // The "Quêtes" tab shows the current quests only; the kitten page adds the finished ones.
  function renderCurrentQuests(ctx, player, withDone) {
    const current = ctx.quests.filter(function (quest) {
      const status = questStatus(ctx, player, quest).id;
      return status === "active" || status === "ready";
    });
    const available = ctx.rules.tavernQuests(player, ctx.quests, ctx.conversations).filter(function (quest) {
      return questStatus(ctx, player, quest).id === "new" && (quest.type === "daily" || questVillageId(ctx, quest) === ctx.village.id);
    }).length;
    const renderRow = function (quest) {
      const status = questStatus(ctx, player, quest);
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
    };
    const rows = current.map(renderRow).join("");
    const locked = ctx.state.challenge || ctx.state.winner ? "disabled" : "";
    const dungeonButton = `<button class="btn btn-orange btn-large quest-log-dungeon" type="button" data-action="enter-dungeon" ${locked}>${dungeonButtonLabel(ctx)}</button>`;
    return `<div class="quest-log">
      ${dungeonButton}
      <div class="panel-card">
        <h2 class="panel-tab"><span aria-hidden="true">🐾</span> En cours</h2>
        ${rows ? `<div class="quest-list">${rows}</div>` : '<p class="empty-state">Aucune quête en cours pour le moment.</p>'}
        ${available ? `<div class="quest-log-more">
          <p>${available === 1 ? "1 nouvelle quête t'attend" : available + " nouvelles quêtes t'attendent"} à la taverne.</p>
          <button class="btn btn-orange btn-small" type="button" data-action="village-tavern">Aller à la taverne</button>
        </div>` : ""}
      </div>
      ${withDone ? renderDoneQuests(ctx, player, renderRow) : ""}
    </div>`;
  }

  function renderQuestLog(ctx, player) {
    return `<section class="quest-log" aria-labelledby="quest-log-title">
      ${common.renderRibbon("Mes quêtes", { icon: "📜", id: "quest-log-title" })}
      ${renderCurrentQuests(ctx, player, false)}
    </section>`;
  }

  // Each village has its own dungeon: the button shows its picture.
  function dungeonButtonLabel(ctx) {
    return `<span aria-hidden="true">${ctx.dungeon.icon}</span> Partir au donjon`;
  }

  function renderQuestDetail(ctx, quest) {
    const player = ctx.currentPlayer();
    const status = questStatus(ctx, player, quest);
    const button = status.id === "new"
      ? `<button class="btn btn-green btn-large" type="button" data-action="accept-quest" data-quest-id="${quest.id}">C'est parti !</button>`
      : status.id === "ready"
        ? `<button class="btn btn-green btn-large" type="button" data-action="claim-quest" data-quest-id="${quest.id}">Réclamer la récompense</button>`
        : status.id === "active" && quest.errand
          ? `<button class="btn btn-orange btn-large" type="button" data-action="start-errand" data-quest-id="${quest.id}" ${ctx.state.area === "village" && !ctx.state.challenge ? "" : "disabled"}>🤝 Aider ${escapeHtml(quest.errand.speaker)}</button>`
        : status.id === "active"
          ? `<button class="btn btn-orange btn-large" type="button" data-action="enter-dungeon" ${ctx.state.challenge ? "disabled" : ""}>${dungeonButtonLabel(ctx)}</button>`
          : "";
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
        <p class="quest-kind">${escapeHtml(questKind(ctx, quest))}</p>
        <p class="quest-detail-text">${escapeHtml(quest.description)}</p>
        ${status.id === "active" ? questProgress(quest, status.active) : ""}
        <p class="quest-reward-label">${status.id === "done" ? "Récompense reçue :" : "Récompense :"}</p>
        <p class="quest-reward">${common.coin()}<b>${quest.reward}</b></p>
        ${button}
      </div>
    </section>`;
  }

  views.quests = {
    renderTavernBoard: renderTavernBoard,
    renderConversationList: renderConversationList,
    renderConversation: renderConversation,
    renderConversationStage: renderConversationStage,
    conversationSeats: conversationSeats,
    unheardCount: unheardCount,
    renderQuestLog: renderQuestLog,
    renderKittenQuests: function (ctx, player) { return renderCurrentQuests(ctx, player, true); },
    renderQuestDetail: renderQuestDetail,
    renderErrand: function (ctx, challenge) {
      const quest = ctx.quests.find(function (entry) { return entry.id === challenge.questId; });
      if (!quest || !quest.errand) return "";
      const question = quest.errand.questions[challenge.index];
      const count = quest.errand.questions.length;
      const speech = `<p class="errand-speech"><strong>${escapeHtml(quest.errand.speaker)}</strong>${escapeHtml(question.text)}</p>`;
      const retry = challenge.retry ? '<p class="errand-retry" role="status">Pas tout à fait ! Mais tu es sur la bonne piste. Essayons encore !</p>' : "";
      return common.modalFrame(ctx, escapeHtml(quest.name), "Question " + (challenge.index + 1) + " sur " + count, speech + retry + common.renderAnswerForm(question, "Répondre"), false);
    },
    renderRoomQuiz: function (ctx, challenge) {
      return common.modalFrame(ctx, "Défi multiplication", "Réussis pour gagner 10 pièces. Si tu échoues, tu reviens dans la pièce précédente.", common.renderSkillNotes(challenge) + common.renderAbilityButtons(ctx, ["calcul"]) + common.renderAnswerForm(challenge.question, "Vérifier"), false);
    },
    renderTablePicker: function (ctx) {
      const unlocked = ctx.currentPlayer().unlockedTables;
      const next = ctx.rules.nextTable(unlocked);
      const buttons = Array.from({ length: 9 }, function (_, index) {
        const table = index + 2;
        const completed = unlocked.indexOf(table) !== -1;
        const label = completed ? "✓ " : table === next ? "" : "🔒 ";
        return `<button type="button" data-table="${table}" ${table === next ? "" : "disabled"}>${label}Table de ${table}</button>`;
      }).join("");
      return common.modalFrame(ctx, "Le test des tables", "Les tables se gagnent dans l'ordre. Réussis au moins 4 calculs sur 5 pour gagner un badge et des pièces.", `<div class="table-select-grid">${buttons}</div>`, true);
    },
    renderClassroomWelcome: function (ctx) {
      const unlocked = ctx.currentPlayer().unlockedTables;
      const buttons = Array.from({ length: 10 }, function (_, index) {
        const table = index + 1;
        const completed = unlocked.indexOf(table) !== -1;
        return `<button class="${completed ? "is-done" : ""}" type="button" data-table="${table}"><strong>Table de ${table}</strong><small>${completed ? "✓ Réviser" : "Apprendre"}</small></button>`;
      }).join("");
      return `<section class="panel-card classroom-card" aria-labelledby="classroom-card-title">
        <h2 class="panel-tab" id="classroom-card-title"><span aria-hidden="true">✖️</span> On révise en s'amusant</h2>
        <p>Choisis une table : la professeure Miaouline t'explique le cours, ses astuces, puis tu t'entraînes avec une petite épreuve.</p>
        <div class="table-select-grid classroom-tables">${buttons}</div>
      </section>`;
    },
    renderTableLesson: function (ctx, challenge) {
      const table = challenge.table;
      const tab = lessonTabId(challenge);
      const mastered = ctx.currentPlayer().unlockedTables.indexOf(table) !== -1;
      const description = mastered
        ? "Cette table est déjà maîtrisée. Une nouvelle épreuve servira d'entraînement, sans récompense supplémentaire."
        : "";
      const body = `${renderTeacher(ctx, lessonTeacherLine(tab, table, mastered, table + ctx.state.log.length))}
        ${renderLessonTabs(tab)}
        ${renderLessonPanel(tab, ctx.lessons && ctx.lessons[table], table)}
        <div class="lesson-actions">
          <button class="btn btn-cream" type="button" data-action="back-table-picker">Autre table</button>
          ${common.renderPawButton('data-action="start-table-test"', common.pawIcons.play + `<span>${mastered ? "M'entraîner" : "Commencer l'épreuve"}</span>`, "paw-key--start")}
        </div>`;
      return common.modalFrame(ctx, "La table de " + table, description, body, true, true, "lesson-card");
    },
    renderTableTest: function (ctx, challenge) {
      const question = challenge.questions[challenge.index];
      const mastered = ctx.currentPlayer().unlockedTables.indexOf(challenge.table) !== -1;
      const teacherLines = [
        "Pas de panique : même les grands mages comptent parfois sur leurs doigts.",
        "Les moustaches en avant ! Tu es à deux doigts de la bonne réponse.",
        "Concentre-toi sur la table, pas sur mon chapeau qui bouge tout seul."
      ];
      // Right after an answer, Miaouline reacts to it instead of her usual advice.
      const cheers = ["Magnifique ! Tu l'as au bout des moustaches.", "Exactement ! Même mon chapeau applaudit."];
      const comforts = ["Ce n'est rien : on apprend aussi en se trompant. La suivante est pour toi !", "Respire et compte tranquillement : tu vas y arriver."];
      const feedback = ctx.keypadFeedback;
      const seed = challenge.index + challenge.correctCount;
      const teacherLine = feedback
        ? (feedback.correct ? cheers : comforts)[seed % 2]
        : teacherLines[seed % teacherLines.length];
      const body = `${renderTeacher(ctx, teacherLine, feedback ? (feedback.correct ? "cheer" : "comfort") : "")}
        <p class="test-progress">Question ${challenge.index + 1} sur 5 · Réussites : ${challenge.correctCount}</p>${common.renderAnswerForm(question, "Valider", { feedback: feedback })}`;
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
