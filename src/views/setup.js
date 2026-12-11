(function (root) {
  "use strict";

  const views = root.GameViews = root.GameViews || {};
  const escapeHtml = views.common.escapeHtml;

  views.setup = function (ctx) {
    const setup = ctx.setup;
    const slots = Array.from({ length: setup.count }, function (_, index) {
      const selected = setup.characters[index] || ctx.characters[index];
      return `
        <div class="player-config">
          <div class="form-row">
            <div>
              <label class="field-label" for="player-name-${index}">Nom du joueur ${index + 1}</label>
              <input class="input" id="player-name-${index}" data-player-name maxlength="18" placeholder="${escapeHtml(selected.name)}">
            </div>
            <div>
              <label class="field-label" for="character-${index}">Choisis ton chaton</label>
              <select class="select" id="character-${index}" data-character-slot="${index}">
                ${ctx.characters.map(function (character) {
                  const usedByOther = setup.characters.some(function (other, otherIndex) {
                    return otherIndex !== index && other && other.id === character.id;
                  });
                  return `<option value="${character.id}" ${selected.id === character.id ? "selected" : ""} ${usedByOther ? "disabled" : ""}>${escapeHtml(character.name)} · ${escapeHtml(character.jobName)}</option>`;
                }).join("")}
              </select>
            </div>
          </div>
          <div class="selected-character">
            <img src="${selected.jobImage}" alt="Costume de ${escapeHtml(selected.jobName)}" data-job-image loading="lazy">
            <div class="selected-character-copy">
              <strong data-job-name>${escapeHtml(selected.jobName)}</strong>
              <span data-job-description>${escapeHtml(selected.jobDescription)}</span>
              <small>Costume provisoire · pas de pouvoir spécial</small>
            </div>
          </div>
        </div>`;
    }).join("");

    return `
      <section class="setup-layout" aria-labelledby="welcome-title">
        <div class="hero-card">
          <div>
            <p class="eyebrow">Une aventure éducative</p>
            <h1 id="welcome-title">Les Chatons<br>Multiplicateurs</h1>
            <p>Les souris ont dérobé les pelotes du royaume ! Explore le village, pars dans le donjon, réponds aux défis et affronte le Roi des Souris.</p>
          </div>
          <img class="hero-art" src="assets/visuel/concept/Final/card_player_empty.png" alt="Illustration de carte de chaton" fetchpriority="high">
        </div>
        <section class="panel setup-panel" aria-labelledby="setup-title">
          <div>
            <p class="eyebrow">Prépare ton équipe</p>
            <h2 id="setup-title">Nouvelle partie</h2>
          </div>
          <form id="setup-form">
            <label class="field-label" for="player-count">Nombre de joueurs</label>
            <select class="select" id="player-count" name="player-count">
              ${[1, 2, 3, 4].map(function (count) { return `<option value="${count}" ${count === setup.count ? "selected" : ""}>${count} joueur${count > 1 ? "s" : ""}</option>`; }).join("")}
            </select>
            <div class="player-config-list">${slots}</div>
            <label class="timer-option"><input id="timed-mode" type="checkbox"> <span>Défi chrono (facultatif) : 30 s en combat, 15 s au marchandage</span></label>
            <div class="button-row">
              <button class="btn btn-primary" type="submit">🐾 Commencer l'aventure</button>
            </div>
          </form>
          <p class="hint">Chaque chaton commence avec 100 ❤️ et 50 pièces.</p>
          ${ctx.hasSavedGame ? `<div class="resume-row"><p>Une aventure sauvegardée est disponible.</p><button class="btn btn-green btn-small" type="button" data-action="resume">Reprendre</button></div>` : ""}
        </section>
      </section>`;
  };
})(window);
