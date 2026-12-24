(function (root) {
  "use strict";

  // Effets de la Taverne des Moustaches (src/minijeux/taverne), chargés seulement par sa page.
  const parts = root.GameSoundParts;
  const core = parts.core;
  const effects = parts.effects;
  const voices = core.FX_VOICES;

  // Un client pousse la porte : la clochette d'accueil.
  effects["taverne-clochette"] = function (bus, t) {
    core.playNotes(bus, voices.bell, t, [["A6", 0, 0.12], ["E7", 0.07, 0.3]]);
  };

  // Commande notée : deux petites notes de crayon.
  effects["taverne-commande"] = function (bus, t) {
    core.playNotes(bus, voices.pluck, t, [["E5", 0, 0.06], ["A5", 0.07, 0.08]]);
  };

  // Le plat part sur le feu : un grésillement court.
  effects["taverne-cuisson"] = function (bus, t) {
    core.playNoise(bus, t, 0.35, "bandpass", 3200, 0.1);
    core.playNotes(bus, voices.pluck, t, [["C5", 0, 0.05]]);
  };

  // Plat prêt sur le comptoir : le « ding » du passe-plat.
  effects["taverne-plat-pret"] = function (bus, t) {
    core.playNotes(bus, voices.bell, t, [["E6", 0, 0.15], ["B6", 0.1, 0.35]]);
  };

  // Plat servi : une petite montée joyeuse.
  effects["taverne-service"] = function (bus, t) {
    core.playNotes(bus, voices.pluck, t, [["C6", 0, 0.06], ["E6", 0.06, 0.06], ["G6", 0.12, 0.1]]);
  };

  // Encaissement : une cascade de pièces.
  effects["taverne-caisse"] = function (bus, t) {
    core.DRUMS.hat(bus, t, 1);
    core.playNotes(bus, voices.coin, t, [["B5", 0, 0.06], ["E6", 0.06, 0.06], ["B6", 0.12, 0.3]]);
  };

  // Un client repart fâché.
  effects["taverne-fache"] = function (bus, t) {
    core.playNotes(bus, voices.sad, t, [["E4", 0, 0.18], ["C4", 0.2, 0.35]]);
  };

  // Une souris file dans la cuisine : deux petits couinements aigus.
  effects["taverne-souris"] = function (bus, t) {
    core.playNotes(bus, voices.pluck, t, [["C7", 0, 0.04], ["E7", 0.05, 0.05], ["D7", 0.16, 0.04], ["F7", 0.21, 0.06]]);
  };
})(typeof window !== "undefined" ? window : globalThis);
