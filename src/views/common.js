(function (root) {
  "use strict";

  const views = root.GameViews = root.GameViews || {};

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, function (character) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[character];
    });
  }

  const catLogo = `<svg class="cat-logo" viewBox="0 0 64 64" aria-hidden="true" focusable="false">
    <path d="M9 7 L24 19 H40 L55 7 L57 34 C57 50 46 59 32 59 C18 59 7 50 7 34 Z" fill="#f6a43c" stroke="#6b3d16" stroke-width="3" stroke-linejoin="round"/>
    <path d="M13 14 L21 21 L14 25 Z M51 14 L43 21 L50 25 Z" fill="#ffc9a6"/>
    <path d="M28 23 L30 29 M32 22 V29 M36 23 L34 29" stroke="#cf7020" stroke-width="2.5" stroke-linecap="round"/>
    <circle cx="22" cy="36" r="3.6" fill="#3a2414"/><circle cx="42" cy="36" r="3.6" fill="#3a2414"/>
    <circle cx="17" cy="43" r="3" fill="#ff9d86" opacity=".7"/><circle cx="47" cy="43" r="3" fill="#ff9d86" opacity=".7"/>
    <path d="M29 42 H35 L32 45 Z" fill="#e2736e"/>
    <path d="M32 45 C30 49 26 49 25 47 M32 45 C34 49 38 49 39 47" stroke="#3a2414" stroke-width="2" fill="none" stroke-linecap="round"/>
  </svg>`;

  function coin() {
    return '<span class="coin" aria-hidden="true"></span>';
  }

  function renderGameHeader(ctx) {
    const player = ctx.currentPlayer();
    const locked = ctx.state.challenge || ctx.state.winner || ctx.state.arrivingRoomId != null ? "disabled" : "";
    const inDungeon = ctx.state.area === "dungeon";
    // Le départ au donjon se fait depuis l'onglet Quêtes ; le menu garde seulement le retour.
    const travelButton = inDungeon
      ? `<button class="menu-item" type="button" data-action="return-village" ${locked}>🏡 Retour au village</button>`
      : "";
    const journalButton = inDungeon
      ? ""
      : '<button class="menu-item" type="button" data-action="mobile-view" data-view="journal">📖 Journal</button>';
    return `
      <header class="game-header">
        <div class="game-brand">${catLogo}<span class="sr-only">Les Chatons Multiplicateurs</span></div>
        <div class="game-stats" aria-label="Statistiques de ${escapeHtml(player.name || "ton chaton")}">
          <span class="stat-pill" aria-label="${player.gold} pièces d'or">${coin()}<b>${player.gold}</b></span>
          <span class="stat-pill" aria-label="${player.hp} points de vie sur ${player.maxHp}"><span class="heart" aria-hidden="true">❤️</span><b>${player.hp}/${player.maxHp}</b></span>
        </div>
        <div class="game-menu">
          <button class="menu-toggle" type="button" data-action="mobile-menu" aria-controls="game-action-menu" aria-expanded="${ctx.mobileMenuOpen}" aria-label="Menu de la partie"><span></span><span></span><span></span></button>
          <div class="menu-panel ${ctx.mobileMenuOpen ? "is-open" : ""}" id="game-action-menu">
            ${travelButton}
            ${journalButton}
            <button class="menu-item" type="button" data-action="open-settings" aria-haspopup="dialog">⚙️ Paramètres</button>
            <button class="menu-item" type="button" data-action="switch-profile">🐾 Changer de chaton</button>
            <a class="menu-item" href="a-propos.html">ℹ️ À propos</a>
          </div>
        </div>
      </header>`;
  }

  function renderRibbon(title, options) {
    const settings = options || {};
    const back = settings.back
      ? `<button class="round-back" type="button" data-action="${settings.back.action}"${settings.back.view ? ` data-view="${settings.back.view}"` : ""} aria-label="${escapeHtml(settings.back.label)}">←</button>`
      : "";
    return `<div class="ribbon-bar ${settings.align === "start" ? "ribbon-bar--start" : ""}">
      ${back}
      <h1 class="ribbon"${settings.id ? ` id="${settings.id}"` : ""}>${settings.icon ? `<span class="ribbon-icon" aria-hidden="true">${settings.icon}</span>` : ""}<span>${escapeHtml(title)}</span></h1>
    </div>`;
  }

  // Portrait du héros : le chaton personnalisé (src/chaton), ou l'image de son métier. options : voir KittenDrawing.draw.
  function heroPortrait(player, options) {
    return root.KittenSprites ? root.KittenSprites.portrait(player, options) : player.jobImage || player.image;
  }

  // Le héros qui vit la partie d'un mini-jeu ; reactHero le fait changer d'attitude sans redessiner la page.
  function renderHero(player, animation, className) {
    return `<img class="mini-hero ${className || ""}" data-hero data-rest="${animation}" src="${escapeHtml(heroPortrait(player, { animation: animation }))}" alt="">`;
  }

  // Avec une durée, le héros reprend ensuite son attitude ; sans durée, il la garde.
  function reactHero(page, player, animation, duration) {
    const image = page.querySelector("[data-hero]");
    if (!image || !player.look) return;
    const show = function (name) { image.src = heroPortrait(player, { animation: name }); };
    if (!duration) {
      image.dataset.rest = animation;
      if (!image.reaction) show(animation);
      return;
    }
    root.clearTimeout(image.reaction);
    show(animation);
    image.reaction = root.setTimeout(function () {
      image.reaction = null;
      show(image.dataset.rest);
    }, duration);
  }

  function jobPortrait(character) {
    return root.KittenSprites ? root.KittenSprites.portrait({ look: root.KittenCatalog.jobLook(character.jobId) }) : character.jobImage;
  }

  function renderSpeech(portrait, bubbleTitle, bubbleText, modifier) {
    return `<div class="speech${modifier ? " " + modifier : ""}">
      <img class="speech-character" src="${escapeHtml(portrait)}" alt="" fetchpriority="high">
      <p class="speech-bubble">${bubbleTitle ? `<strong>${escapeHtml(bubbleTitle)}</strong>` : ""}<span>${escapeHtml(bubbleText)}</span></p>
    </div>`;
  }

  // A tab opens a page (data-view = its id) or, with tab.action, runs another action.
  // tab.active overrides the active state, for a tab that stands for several pages.
  function renderBottomNav(tabs, activeId, label) {
    return `<nav class="bottom-nav" aria-label="${escapeHtml(label)}" style="--tab-count:${tabs.length}">
      ${tabs.map(function (tab) {
        const active = tab.active !== undefined ? tab.active : tab.id === activeId;
        const badge = tab.badge ? `<i class="nav-badge" aria-hidden="true">${tab.badge}</i>` : "";
        const target = tab.action ? `data-action="${tab.action}"` : `data-action="mobile-view" data-view="${tab.id}"`;
        return `<button class="nav-tab ${active ? "active" : ""} ${tab.modifier || ""}" type="button" ${target} aria-current="${active ? "page" : "false"}"${tab.disabled ? " disabled" : ""}${tab.ariaLabel ? ` aria-label="${escapeHtml(tab.ariaLabel)}"` : ""}>
          <span class="nav-icon" aria-hidden="true">${tab.icon}${badge}</span><span class="nav-label">${tab.label}</span>
        </button>`;
      }).join("")}
    </nav>`;
  }

  // Tabs inside a place (tavern, shop). tabs: [{ id, label }], label being ready-made HTML.
  function renderTabs(action, ariaLabel, tabs, activeId) {
    return `<div class="segmented" role="group" aria-label="${escapeHtml(ariaLabel)}">${tabs.map(function (tab) {
      const active = tab.id === activeId;
      return `<button class="segmented-tab ${active ? "active" : ""}" type="button" data-action="${action}" data-tab="${tab.id}" aria-pressed="${active}">${tab.label}</button>`;
    }).join("")}</div>`;
  }

  // A choice in a list: question to a merchant, mini-game. options: { attributes, icon, title, text, className, mark, disabled }.
  // mark replaces the arrow on the right.
  function renderChoiceRow(options) {
    return `<button class="mosaic-level ${options.className || ""}" type="button" ${options.attributes}${options.disabled ? " disabled" : ""}>
      <span class="mosaic-level-icon" aria-hidden="true">${options.icon}</span>
      <span class="mosaic-level-copy"><strong>${escapeHtml(options.title)}</strong>${options.text ? `<small>${escapeHtml(options.text)}</small>` : ""}</span>
      <span class="chevron-button" aria-hidden="true">${options.mark || "›"}</span>
    </button>`;
  }

  function renderSettingToggle(icon, label, action, enabled) {
    return `<div class="settings-row">
      <span class="settings-icon" aria-hidden="true">${icon}</span>
      <span class="settings-label" id="setting-${action}">${label}</span>
      <button class="switch" type="button" role="switch" data-action="${action}" aria-checked="${enabled}" aria-labelledby="setting-${action}"><span class="switch-thumb"></span></button>
    </div>`;
  }

  function renderSettings(ctx) {
    return `
      <div class="modal-backdrop" role="presentation">
        <section class="modal-card settings-card" role="dialog" aria-modal="true" aria-labelledby="settings-title">
          <div class="settings-heading">
            <span class="settings-gear" aria-hidden="true">⚙️</span>
            <h2 class="settings-title" id="settings-title">Paramètres</h2>
          </div>
          <div class="settings-list">
            ${renderSettingToggle("🎵", "Musique", "toggle-music", ctx.musicEnabled)}
            ${renderSettingToggle("🔊", "Sons", "toggle-effects", ctx.effectsEnabled)}
          </div>
          <div class="settings-actions">
            <button class="btn btn-blue" type="button" data-action="save">💾 Exporter</button>
            <button class="btn btn-green" type="button" data-action="close-settings" autofocus>Fermer</button>
          </div>
          <p class="hint settings-hint">Le fichier exporté s'importe depuis la page d'accueil (menu, puis « Changer de chaton »).</p>
        </section>
      </div>`;
  }

  function modalFrame(ctx, title, description, body, wide, closeable, extraClass) {
    return `
      <div class="modal-backdrop" role="presentation">
        <section class="modal-card ${wide ? "wide" : ""} ${extraClass || ""}" role="dialog" aria-modal="true" aria-labelledby="modal-title">
          ${closeable === false ? "" : '<button class="close-button" type="button" data-action="close-modal" aria-label="Fermer le défi">×</button>'}
          <p class="modal-eyebrow">À toi de jouer, ${escapeHtml(ctx.currentPlayer().name)}</p>
          <h2 class="modal-title" id="modal-title">${title}</h2>
          ${description ? `<p class="modal-description">${description}</p>` : ""}
          ${body}
        </section>
      </div>`;
  }

  // Paw keypad: two rows of five digits, then erase, clear and the green check paw that sends the answer.
  const KEYPAD_DIGITS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0"];
  const PAW_TOES = '<span class="paw-toes" aria-hidden="true"><i></i><i></i><i></i><i></i></span>';
  const PAW_ICONS = {
    back: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 7 4 11.5 9 16M4.5 11.5H14a5 5 0 0 1 0 10h-3"/></svg>',
    clear: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="4"/><path d="m8.5 8.5 7 7m0-7-7 7"/></svg>',
    check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>',
    play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z"/></svg>'
  };

  // A paw button outside the keypad (the cargo controls): attributes, content and an extra class.
  function renderPawButton(attributes, content, extraClass) {
    return `<button class="paw-key${extraClass ? " " + extraClass : ""}" type="button" ${attributes}>${PAW_TOES}<span class="paw-pad">${content}</span></button>`;
  }

  // A paw print that is not a button, such as a result in the classroom table.
  function renderPawTile(content, extraClass) {
    return `<div class="paw-key paw-tile${extraClass ? " " + extraClass : ""}">${PAW_TOES}<span class="paw-pad">${content}</span></div>`;
  }

  function renderPawKey(key, content, label) {
    return `<button class="paw-key${label ? " paw-key--tool" : ""}" type="button" data-keypad-key="${key}"${label ? ` aria-label="${label}"` : ""}>${PAW_TOES}<span class="paw-pad">${content}</span></button>`;
  }

  // The previous answer: a cheer or a gentle "almost" with the right result.
  // feedback.almost replaces the text after a wrong answer (for example when the same question is asked again).
  function renderKeypadFeedback(feedback) {
    const solved = feedback.left + " × " + feedback.right + " = " + feedback.answer;
    const almost = feedback.almost || solved + ". Essaie la suivante, {petit patounet|petite patounette} !";
    return feedback.correct
      ? `<p class="keypad-feedback keypad-feedback--bravo" role="status"><span class="keypad-feedback-paw" aria-hidden="true">🐾</span><strong>Bravo !</strong><small>${solved}</small><i class="keypad-stars" aria-hidden="true"><b>✦</b><b>✦</b><b>✦</b><b>✦</b></i></p>`
      : `<p class="keypad-feedback keypad-feedback--almost" role="status"><strong>Presque !</strong><small>${escapeHtml(almost)}</small></p>`;
  }

  // Every answer is typed on the in-game paw keypad: the device keyboard would hide a third of a phone screen.
  // options.feedback: { correct, left, right, answer } of the previous question, to cheer or encourage once.
  function renderAnswerForm(question, actionLabel, options) {
    const feedback = options && options.feedback;
    const mood = feedback ? (feedback.correct ? " is-cheering" : " is-oops") : "";
    // The feedback floats over the top of the card, so the screen does not grow.
    return `<div class="math-card math-card--keypad">${feedback ? renderKeypadFeedback(feedback) : ""}<p class="math-equation">${question.left} × ${question.right} = ?</p></div>
      <form class="answer-form answer-form--keypad${mood}" data-answer-form data-keypad-form>
        <label class="sr-only" for="math-answer">Ta réponse</label>
        <input class="input answer-input" id="math-answer" name="answer" type="text" inputmode="none" readonly autocomplete="off" placeholder="?">
        <div class="paw-keypad" role="group" aria-label="Pavé de chiffres">
          ${KEYPAD_DIGITS.map(function (digit) { return renderPawKey(digit, digit); }).join("")}
          ${renderPawKey("back", PAW_ICONS.back, "Effacer le dernier chiffre")}
          ${renderPawKey("clear", PAW_ICONS.clear, "Tout effacer")}
          <button class="paw-key paw-key--submit" type="submit" disabled aria-label="${actionLabel}">${PAW_TOES}<span class="paw-pad">${PAW_ICONS.check}</span></button>
        </div>
      </form>`;
  }

  // The job skill button, shown only where the skill applies (contexts: combat, calcul, exploration).
  function renderSkillButton(ctx, contexts) {
    const skill = ctx.skill;
    if (!skill || contexts.indexOf(skill.context) === -1) return "";
    const reason = ctx.skillReason;
    const note = reason === "used" ? " · déjà utilisée" : reason === "nothing" ? " · rien à repérer" : reason === "full" ? " · PV au maximum" : "";
    return `<button class="btn btn-green btn-small skill-button" type="button" data-action="use-skill" ${reason ? "disabled" : ""} title="${escapeHtml(skill.description)}">${skill.icon} ${escapeHtml(skill.name)}${note}</button>`;
  }

  function reasonNote(reason) {
    return reason === "used" ? " · déjà utilisé" : reason === "nothing" ? " · rien à repérer" : reason === "full" ? " · PV au maximum" : "";
  }

  // The ally's help button, shown where it applies, like the job skill.
  function renderAllyButton(ctx, contexts) {
    const ally = ctx.ally;
    if (!ally || contexts.indexOf(ally.context) === -1) return "";
    const reason = ctx.allyReason;
    return `<button class="btn btn-cream btn-small skill-button" type="button" data-action="use-ally" ${reason ? "disabled" : ""} title="${escapeHtml(ally.description)}">${ally.icon} ${escapeHtml(ally.name)} : ${escapeHtml(ally.abilityName)}${reasonNote(reason)}</button>`;
  }

  // Job skill and ally buttons side by side.
  function renderAbilityButtons(ctx, contexts) {
    const buttons = renderSkillButton(ctx, contexts) + renderAllyButton(ctx, contexts);
    return buttons ? `<div class="chip-row chip-row--center">${buttons}</div>` : "";
  }

  // Reminder that an ally walks with the kitten for the chapter.
  function renderAllyBanner(ctx) {
    return ctx.ally ? `<p class="skill-note" role="status">🤝 ${escapeHtml(ctx.ally.name)} t'accompagne pour ce chapitre.</p>` : "";
  }

  // What a skill has armed or revealed on the current calculation.
  function renderSkillNotes(holder) {
    if (!holder) return "";
    const notes = [];
    if (holder.hint) notes.push("✨ " + holder.hint);
    if (holder.damageMultiplier > 1) notes.push("🗡️ Prochain coup : dégâts doublés");
    if (holder.ward) notes.push("🛡️ Bouclier prêt : la prochaine riposte sera annulée");
    if (holder.secondChance) notes.push("🧪 Formule secrète : une erreur ne coûtera rien");
    return notes.length ? `<p class="skill-note" role="status">${notes.map(escapeHtml).join("<br>")}</p>` : "";
  }

  function renderCountdown(challenge) {
    if (!challenge.deadline || !challenge.duration) return "";
    const remaining = Math.max(0, challenge.deadline - Date.now());
    const percent = Math.max(0, Math.min(100, remaining / challenge.duration * 100));
    const seconds = Math.ceil(remaining / 1000);
    return `<div class="countdown" aria-label="${seconds} secondes restantes">
      <div class="meter"><div class="meter-fill ${seconds <= 5 ? "urgent" : ""}" data-timer-fill style="width:${percent}%"></div></div>
      <strong data-timer-text>${seconds}s</strong>
    </div>`;
  }

  function renderCelebration(options) {
    return `
      <div class="modal-backdrop" role="presentation">
        <section class="celebration" role="dialog" aria-modal="true" aria-labelledby="${options.titleId}">
          <h2 class="celebration-ribbon" id="${options.titleId}">${escapeHtml(options.title)}</h2>
          <div class="celebration-burst" aria-hidden="true"><span>${options.icon}</span></div>
          ${options.amount ? `<p class="celebration-amount">${coin()}+${options.amount} pièces</p>` : ""}
          ${options.text ? `<p class="celebration-text">${escapeHtml(options.text)}</p>` : ""}
          <button class="btn btn-green btn-large" type="button" data-action="${options.action}" autofocus>${escapeHtml(options.buttonLabel)}</button>
        </section>
      </div>`;
  }

  function renderWinner(ctx) {
    return renderCelebration({
      titleId: "winner-title",
      title: ctx.dungeon.winnerTitle,
      icon: "🏆",
      text: ctx.currentPlayer().name + " " + ctx.dungeon.winnerText + " Tu peux y retourner quand tu veux.",
      buttonLabel: "Rentrer au village",
      action: "continue-adventure"
    });
  }

  function renderKnockout(ctx) {
    return renderCelebration({
      titleId: "knockout-title",
      title: "Ouille ! Une petite pause s'impose !",
      icon: "💫",
      text: "Les souris ont déjà repris leurs cachettes. " + ctx.currentPlayer().name + " se repose au village. Tu pourras repartir depuis l'entrée du donjon dès que tu veux.",
      buttonLabel: "D'accord",
      action: "close-knockout"
    });
  }

  function renderQuestReward(reward) {
    return renderCelebration({
      titleId: "quest-reward-title",
      title: "Quête terminée !",
      icon: reward.icon,
      amount: reward.reward,
      text: reward.badgeName ? reward.name + " · Badge « " + reward.badgeName + " »" : reward.name,
      buttonLabel: "Super !",
      action: "close-quest-reward"
    });
  }

  views.common = {
    escapeHtml: escapeHtml,
    coin: coin,
    catLogo: catLogo,
    renderGameHeader: renderGameHeader,
    renderRibbon: renderRibbon,
    heroPortrait: heroPortrait,
    jobPortrait: jobPortrait,
    renderHero: renderHero,
    reactHero: reactHero,
    renderSpeech: renderSpeech,
    renderBottomNav: renderBottomNav,
    renderTabs: renderTabs,
    renderChoiceRow: renderChoiceRow,
    modalFrame: modalFrame,
    renderSettings: renderSettings,
    renderAnswerForm: renderAnswerForm,
    renderKeypadFeedback: renderKeypadFeedback,
    renderPawButton: renderPawButton,
    renderPawTile: renderPawTile,
    pawIcons: PAW_ICONS,
    renderCountdown: renderCountdown,
    renderSkillButton: renderSkillButton,
    renderSkillNotes: renderSkillNotes,
    renderAllyButton: renderAllyButton,
    renderAbilityButtons: renderAbilityButtons,
    renderAllyBanner: renderAllyBanner,
    renderWinner: renderWinner,
    renderKnockout: renderKnockout,
    renderQuestReward: renderQuestReward
  };
})(window);
