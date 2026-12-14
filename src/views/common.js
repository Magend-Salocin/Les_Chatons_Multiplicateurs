(function (root) {
  "use strict";

  const views = root.GameViews = root.GameViews || {};

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, function (character) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[character];
    });
  }

  function renderGameHeader(ctx, title, mobileTitle) {
    const player = ctx.currentPlayer();
    const navigationButton = ctx.state.area === "dungeon"
      ? `<button class="btn btn-small" type="button" data-action="return-village" ${ctx.state.challenge || ctx.state.winner ? "disabled" : ""}>🏡 Retour au village</button>`
      : `<button class="btn btn-small btn-primary" type="button" data-action="enter-dungeon" ${ctx.state.challenge || ctx.state.winner ? "disabled" : ""}>🗺️ Partir au donjon</button>`;
    return `
      <div class="game-header">
        <div class="game-header-copy">
          <p class="eyebrow">Une aventure éducative</p>
          <h1><span class="desktop-game-title">${title}</span><span class="mobile-game-title">${mobileTitle}</span></h1>
          <div class="game-status-strip" aria-label="Statistiques du joueur">
            <span class="game-stat" aria-label="${player.gold} pièces d'or">💰 ${player.gold}</span>
            <span class="game-stat" aria-label="${player.hp} points de vie sur ${player.maxHp}">❤️ ${player.hp}/${player.maxHp}</span>
          </div>
        </div>
        <div class="game-actions">
          <button class="btn btn-small mobile-menu-toggle" type="button" data-action="mobile-menu" aria-controls="game-action-menu" aria-expanded="${ctx.mobileMenuOpen}">☰ Menu</button>
          <div class="game-action-menu ${ctx.mobileMenuOpen ? "is-open" : ""}" id="game-action-menu" aria-label="Menu de la partie">
            ${navigationButton}
            <button class="btn btn-small" type="button" data-action="toggle-music" aria-pressed="${ctx.musicEnabled}">${ctx.musicEnabled ? "🎵" : "🔇"} Musique</button>
            <button class="btn btn-small" type="button" data-action="toggle-effects" aria-pressed="${ctx.effectsEnabled}">${ctx.effectsEnabled ? "🔊" : "🔈"} Effets</button>
            <button class="btn btn-small" type="button" data-action="save" aria-label="Exporter la sauvegarde">💾 <span class="export-label">Exporter</span></button>
            <button class="btn btn-small btn-red" type="button" data-action="new-game">Nouvelle partie</button>
          </div>
        </div>
      </div>`;
  }

  function modalFrame(ctx, title, description, body, wide, closeable) {
    return `
      <div class="modal-backdrop" role="presentation">
        <section class="modal-card ${wide ? "wide" : ""}" role="dialog" aria-modal="true" aria-labelledby="modal-title">
          <div class="modal-top">
            <div><p class="eyebrow">À toi de jouer, ${escapeHtml(ctx.currentPlayer().name)}</p><h2 id="modal-title">${title}</h2><p>${description}</p></div>
            ${closeable === false ? "" : '<button class="close-button" type="button" data-action="close-modal" aria-label="Fermer le défi">×</button>'}
          </div>
          ${body}
        </section>
      </div>`;
  }

  function renderAnswerForm(question, actionLabel) {
    return `
      <div class="math-card"><p class="math-equation">${question.left} × ${question.right} = ?</p><p class="question-label">Écris le résultat de la multiplication</p></div>
      <form class="answer-form" data-answer-form>
        <label class="sr-only" for="math-answer">Ta réponse</label>
        <input class="input" id="math-answer" name="answer" type="number" inputmode="numeric" step="1" autocomplete="off" required autofocus>
        <button class="btn btn-primary" type="submit">${actionLabel}</button>
      </form>`;
  }

  function renderCharacterDialogue(player, message, modifier) {
    const characterImage = player.jobImage || player.image;
    return `<aside class="dungeon-dialogue${modifier ? " " + modifier : ""}" aria-label="Dialogue de ${escapeHtml(player.name)}">
      <img class="dungeon-dialogue-avatar" src="${escapeHtml(characterImage)}" alt="">
      <p class="dungeon-dialogue-bubble"><strong>${escapeHtml(player.name)}</strong><span>${escapeHtml(message)}</span></p>
    </aside>`;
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

  function renderWinner(ctx) {
    const winner = ctx.state.players.find(function (player) { return player.id === ctx.state.winner; });
    return `
      <div class="modal-backdrop">
        <section class="modal-card winner-card" role="dialog" aria-modal="true" aria-labelledby="winner-title">
          <div class="winner-icon" aria-hidden="true">🏆</div>
          <p class="eyebrow">Le royaume est sauvé</p>
          <h2 id="winner-title">${escapeHtml(winner.name)} a retrouvé la sortie !</h2>
          <p>Le Roi des Souris est vaincu et les pelotes sont de retour. Bravo à toute l'équipe !</p>
          <button class="btn btn-primary" type="button" data-action="continue-adventure">Continuer l'aventure</button>
        </section>
      </div>`;
  }

  views.common = {
    escapeHtml: escapeHtml,
    renderGameHeader: renderGameHeader,
    modalFrame: modalFrame,
    renderAnswerForm: renderAnswerForm,
    renderCharacterDialogue: renderCharacterDialogue,
    renderCountdown: renderCountdown,
    renderWinner: renderWinner
  };
})(window);
