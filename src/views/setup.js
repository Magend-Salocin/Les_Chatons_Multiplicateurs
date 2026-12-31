(function (root) {
  "use strict";

  const views = root.GameViews = root.GameViews || {};
  const common = views.common;
  const escapeHtml = common.escapeHtml;

  function renderProfileCard(profile) {
    const player = profile.player;
    const where = profile.area === "dungeon" || profile.dungeonInProgress ? "Exploration du donjon en cours" : "Au village";
    return `<li class="profile-card">
      <img src="${escapeHtml(common.heroPortrait(player))}" alt="">
      <span class="profile-copy">
        <strong>${escapeHtml(player.name)}</strong>
        <small>Niveau ${player.level || 1} · ${player.gold} pièces · ${player.badges.length} badge${player.badges.length > 1 ? "s" : ""}</small>
        <small>${where}</small>
      </span>
      <span class="profile-actions">
        <button class="btn btn-green btn-small" type="button" data-action="play-profile" data-profile-id="${escapeHtml(profile.profileId)}">▶ Jouer</button>
        <button class="btn btn-cream btn-small" type="button" data-action="delete-profile" data-profile-id="${escapeHtml(profile.profileId)}" aria-label="Supprimer ${escapeHtml(player.name)}">🗑</button>
      </span>
    </li>`;
  }

  function renderProfiles(profiles) {
    if (!profiles.length) return "";
    return `<section class="panel-card setup-panel" aria-labelledby="profiles-title">
      <h2 class="panel-tab" id="profiles-title">Mes chatons</h2>
      <ul class="profile-list">${profiles.map(renderProfileCard).join("")}</ul>
    </section>`;
  }

  function renderNewProfileForm(ctx) {
    const selected = ctx.setup.character;
    return `<section class="panel-card setup-panel" aria-labelledby="setup-title">
      <h2 class="panel-tab" id="setup-title">Nouveau chaton</h2>
      <form id="setup-form">
        <div class="player-config">
          <div class="selected-character">
            <span class="selected-character-art"><img src="${escapeHtml(common.jobPortrait(selected))}" alt="Costume de ${escapeHtml(selected.jobName)}" data-job-image loading="lazy"></span>
            <div class="selected-character-copy">
              <strong data-job-name>${escapeHtml(selected.jobName)}</strong>
              <span data-job-description>${escapeHtml(selected.jobDescription)}</span>
              <small>Tu pourras changer sa tenue dans « Ma garde-robe ».</small>
            </div>
          </div>
          <div class="form-row">
            <div>
              <label class="field-label" for="player-name">Nom de ton chaton</label>
              <input class="input" id="player-name" maxlength="18" placeholder="${escapeHtml(selected.name)}">
            </div>
            <div>
              <label class="field-label" for="character-choice">Choisis ton chaton</label>
              <select class="select" id="character-choice">
                ${ctx.characters.map(function (character) {
                  return `<option value="${character.id}" ${selected.id === character.id ? "selected" : ""}>${escapeHtml(character.name)} · ${escapeHtml(character.jobName)}</option>`;
                }).join("")}
              </select>
            </div>
          </div>
        </div>
        <fieldset class="gender-choice">
          <legend class="field-label">Ton héros ou ton héroïne</legend>
          <label><input type="radio" name="hero-gender" value="chaton" ${ctx.setup.gender === "chatonne" ? "" : "checked"}> <span>Un chaton</span></label>
          <label><input type="radio" name="hero-gender" value="chatonne" ${ctx.setup.gender === "chatonne" ? "checked" : ""}> <span>Une chatonne</span></label>
        </fieldset>
        <label class="timer-option"><input id="timed-mode" type="checkbox"> <span>Défi chrono (facultatif) : 30 s en combat, 15 s pour négocier</span></label>
        <button class="btn btn-orange btn-large" type="submit">🐾 Commencer l'aventure</button>
      </form>
      <p class="hint">Chaque chaton a sa propre sauvegarde et commence avec 100 ❤️ et 50 pièces.</p>
    </section>`;
  }

  function renderImport() {
    return `<section class="panel-card setup-panel" aria-labelledby="import-title">
      <h2 class="panel-tab" id="import-title">Retrouver un chaton</h2>
      <p class="hint" id="import-help">Tu as exporté une partie depuis les paramètres du jeu, ici ou sur un autre appareil ? Choisis son fichier : le chaton reprend au village.</p>
      <label class="btn btn-cream file-button"><span aria-hidden="true">📂</span> Importer une sauvegarde
        <input class="sr-only" id="save-file" type="file" accept=".json,application/json" aria-describedby="import-help">
      </label>
    </section>`;
  }

  views.setup = function (ctx) {
    return `
      <section class="setup-screen" aria-labelledby="welcome-title">
        <div class="scene scene--village setup-hero">
          <div class="scene-decor" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></div>
          <div class="setup-brand">${common.catLogo}<h1 id="welcome-title">Les Chatons <strong>Multiplicateurs</strong></h1></div>
          <div class="setup-cats" aria-hidden="true">
            ${ctx.characters.slice(0, 3).map(function (character) { return `<img src="${escapeHtml(common.jobPortrait(character))}" alt="" fetchpriority="high">`; }).join("")}
          </div>
        </div>
        <p class="setup-pitch">Les souris ont dérobé les pelotes du royaume ! Explore le village, pars dans le donjon, réponds aux défis et affronte le Roi des Souris.</p>
        ${renderProfiles(ctx.profiles)}
        ${renderNewProfileForm(ctx)}
        ${renderImport()}
        <footer class="site-footer"><a href="a-propos.html">À propos et mentions légales</a></footer>
      </section>`;
  };
})(window);
