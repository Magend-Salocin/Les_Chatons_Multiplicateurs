(function (root) {
  "use strict";

  const parts = root.GameSoundParts;
  const core = parts.core;
  const effects = parts.effects;
  const voices = core.FX_VOICES;

  effects["combat-debut"] = function (bus, t) {
    core.DRUMS.kick(bus, t, 1);
    core.DRUMS.kick(bus, t + 0.15, 0.8);
    core.playNotes(bus, voices.brass, t + 0.3, [["A3", 0, 0.45], ["E4", 0, 0.45], ["A4", 0, 0.45]]);
  };

  effects.coup = function (bus, t) {
    core.playSweep(bus, t, 0.18, 800, 6000, 0.3);
    core.DRUMS.kick(bus, t + 0.12, 1);
    core.playNotes(bus, voices.pluck, t + 0.13, [["E6", 0, 0.1]]);
  };

  effects["coup-faible"] = function (bus, t) {
    core.playSweep(bus, t, 0.18, 600, 2500, 0.15);
    core.DRUMS.kick(bus, t + 0.12, 0.5);
  };

  effects.riposte = function (bus, t) {
    core.playSlide(bus, t, 0.3, 62, 38, 0.14);
    core.playNoise(bus, t, 0.2, "lowpass", 400, 0.5);
  };

  effects.soin = function (bus, t) {
    core.playNotes(bus, voices.bell, t, [["C6", 0, 0.3], ["E6", 0.07, 0.3], ["G6", 0.14, 0.3], ["C7", 0.21, 0.5]]);
  };

  effects.relance = function (bus, t) {
    for (let i = 0; i < 5; i++) core.playNoise(bus, t + i * 0.045 + Math.random() * 0.015, 0.03, "bandpass", 3000, 0.25);
    core.playNotes(bus, voices.pluck, t + 0.27, [["A5", 0, 0.1]]);
  };

  effects.victoire = function (bus, t) {
    core.playNotes(bus, voices.coin, t, [["G4", 0, 0.09], ["C5", 0.1, 0.09], ["E5", 0.2, 0.09], ["G5", 0.3, 0.09]]);
    core.playNotes(bus, voices.brass, t + 0.45, [["C4", 0, 0.8], ["E4", 0, 0.8], ["G4", 0, 0.8], ["C5", 0, 0.8]]);
  };

  effects["victoire-boss"] = function (bus, t) {
    effects.victoire(bus, t);
    effects.soin(bus, t + 1);
    core.playNotes(bus, voices.brass, t + 1.3, [["F4", 0, 0.25], ["A4", 0, 0.25], ["G4", 0.3, 1], ["B4", 0.3, 1], ["D5", 0.3, 1], ["G5", 0.3, 1]]);
  };

  effects.defaite = function (bus, t) {
    core.playNotes(bus, voices.sad, t, [["G4", 0, 0.25], ["F#4", 0.3, 0.25], ["F4", 0.6, 0.25], ["E4", 0.9, 0.8]]);
  };
})(typeof window !== "undefined" ? window : globalThis);
