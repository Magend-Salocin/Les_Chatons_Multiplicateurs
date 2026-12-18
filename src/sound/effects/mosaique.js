(function (root) {
  "use strict";

  // Effets de l'Atelier des Mosaïques : souris envoyée, pixel croqué, couleur terminée.
  const parts = root.GameSoundParts;
  const core = parts.core;
  const effects = parts.effects;
  const voices = core.FX_VOICES;
  // Gamme pentatonique : des notes tirées au hasard sonnent toujours bien ensemble, tour après tour.
  const PIXEL_NOTES = ["C6", "D6", "E6", "G6", "A6"];

  effects["souris-envoyee"] = function (bus, t) {
    core.playNotes(bus, voices.pluck, t, [["G6", 0, 0.05], ["D7", 0.06, 0.08]]);
  };

  // Un « croc » court : un claquement de bruit et une note douce.
  effects.pixel = function (bus, t) {
    core.playNoise(bus, t, 0.03, "highpass", 4000, 0.12);
    core.playNotes(bus, voices.pluck, t, [[PIXEL_NOTES[Math.floor(Math.random() * PIXEL_NOTES.length)], 0, 0.06]]);
  };

  effects["couleur-finie"] = function (bus, t) {
    core.playNotes(bus, voices.bell, t, [["C6", 0, 0.2], ["E6", 0.08, 0.2], ["G6", 0.16, 0.2], ["C7", 0.24, 0.4]]);
  };
})(typeof window !== "undefined" ? window : globalThis);
