// Page « Ma garde-robe » de la fiche du chaton : aperçu animé à tourner, pièces à porter, à essayer et à acheter.
(function (root) {
  "use strict";

  const views = root.GameViews = root.GameViews || {};
  const common = views.common;
  const catalog = root.KittenCatalog;
  const drawing = root.KittenDrawing;
  const wardrobe = root.KittenWardrobe;

  const VIEW_NAMES = { droite: "tourné vers la droite", face: "de face", gauche: "tourné vers la gauche", dos: "de dos" };
  const MOTIONS = [{ id: "walk", icon: "🏃", name: "Courir" }, { id: "attack", icon: "💥", name: "Attaquer" }, { id: "cheer", icon: "🎉", name: "Sauter de joie" }];

  // state : { fieldId, view, motion, trial: { fieldId, choiceId } ou null }, gardé par app.js.
  function shownLook(player, state) {
    const look = wardrobe.currentLook(player);
    return state.trial ? wardrobe.withPiece(look, state.trial.fieldId, state.trial.choiceId) : look;
  }

  function renderPreview(player, state) {
    const label = "Ton chaton " + VIEW_NAMES[state.view];
    return `<div class="wardrobe-preview">
      <button class="wardrobe-turn" type="button" data-action="wardrobe-turn" data-step="-1" aria-label="Tourner vers la gauche">↺</button>
      <div class="wardrobe-kitten">${drawing.draw(shownLook(player, state), { view: state.view, animation: state.motion || "idle", label: label })}</div>
      <button class="wardrobe-turn" type="button" data-action="wardrobe-turn" data-step="1" aria-label="Tourner vers la droite">↻</button>
      <div class="wardrobe-motions">${MOTIONS.map(function (motion) {
        return `<button type="button" data-action="wardrobe-motion" data-motion="${motion.id}" aria-label="${motion.name}" aria-pressed="${state.motion === motion.id}">${motion.icon}</button>`;
      }).join("")}</div>
    </div>`;
  }

  function renderTrial(player, state) {
    if (!state.trial) return "";
    const piece = wardrobe.pieceOf(state.trial.fieldId, state.trial.choiceId);
    const missing = piece.price - player.gold;
    return `<div class="wardrobe-trial" role="status">
      <p><strong>${piece.name}</strong> ${missing > 0 ? `Il te manque ${missing} pièce${missing > 1 ? "s" : ""}.` : "Ça te va bien !"}</p>
      <button class="btn btn-cream btn-small" type="button" data-action="wardrobe-cancel">Remettre</button>
      <button class="btn btn-green btn-small" type="button" data-action="wardrobe-buy" ${missing > 0 ? "disabled" : ""}>Acheter ${common.coin()}${piece.price}</button>
    </div>`;
  }

  function renderChoice(player, state, field, choice, look) {
    const owned = wardrobe.owns(player, field.id, choice.id);
    const picture = choice.color
      ? `<i class="wardrobe-swatch" style="background:${choice.second ? `linear-gradient(90deg, ${choice.color} 50%, ${choice.second} 50%)` : choice.color}"></i>`
      : drawing.draw(wardrobe.withPiece(look, field.id, choice.id), { crop: field.crop, view: field.id === "cape" ? "dos" : "droite", shadow: false });
    return `<button class="wardrobe-choice ${choice.color ? "wardrobe-choice--color" : ""}" type="button" data-action="wardrobe-pick" data-field="${field.id}" data-choice="${choice.id}" aria-pressed="${look[field.id] === choice.id}">
      ${picture}<strong>${choice.name}</strong>${owned ? "" : `<small>${common.coin()}${choice.price}</small>`}
    </button>`;
  }

  function renderField(player, state, field, look) {
    return `<div class="wardrobe-field" role="group" aria-label="${field.name}">
      <h3>${field.name}</h3>
      <div class="wardrobe-choices">${field.choices.map(function (choice) { return renderChoice(player, state, field, choice, look); }).join("")}</div>
    </div>`;
  }

  function render(ctx, player) {
    const state = ctx.wardrobe;
    const look = shownLook(player, state);
    const field = catalog.field(state.fieldId);
    const nothingWorn = !field.choices[0].color && field.id !== "eyes" && look[field.id] === field.choices[0].id;
    const colors = catalog.FIELDS.filter(function (entry) { return entry.colorOf === field.id && !nothingWorn; });
    const tabs = catalog.FIELDS.filter(function (entry) { return entry.icon; }).map(function (entry) {
      return `<button type="button" data-action="wardrobe-field" data-field="${entry.id}" aria-pressed="${entry.id === field.id}"><span aria-hidden="true">${entry.icon}</span>${entry.name}</button>`;
    }).join("");
    return `<div class="panel-card wardrobe">
      ${renderPreview(player, state)}
      ${renderTrial(player, state)}
      ${player.look ? "" : `<div class="wardrobe-trial"><p>Voici ton chaton, à habiller comme tu veux.</p><button class="btn btn-green btn-small" type="button" data-action="wardrobe-adopt">Adopter ce style</button></div>`}
      <nav class="wardrobe-tabs" aria-label="Pièces à changer">${tabs}</nav>
      ${renderField(player, state, field, look)}${colors.map(function (entry) { return renderField(player, state, entry, look); }).join("")}
    </div>`;
  }

  views.wardrobe = { render: render };
})(window);
