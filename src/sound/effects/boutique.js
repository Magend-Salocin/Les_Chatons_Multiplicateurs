(function (root) {
  "use strict";

  const parts = root.GameSoundParts;
  const core = parts.core;
  const effects = parts.effects;
  const voices = core.FX_VOICES;

  effects.marchandage = function (bus, t) {
    core.playNotes(bus, voices.bell, t, [["E6", 0, 0.3], ["C6", 0.18, 0.5]]);
  };

  effects.achat = function (bus, t) {
    core.DRUMS.hat(bus, t, 1);
    core.playNotes(bus, voices.coin, t, [["B5", 0, 0.08], ["E6", 0.08, 0.4]]);
  };

  effects["achat-supplement"] = function (bus, t) {
    effects.achat(bus, t);
    core.playNotes(bus, voices.sad, t + 0.3, [["G3", 0, 0.2], ["F#3", 0.25, 0.2], ["F3", 0.5, 0.5]]);
  };

  effects["achat-refuse"] = function (bus, t) {
    core.playNotes(bus, voices.buzz, t, [["C3", 0, 0.14], ["C3", 0.18, 0.22]]);
  };
})(typeof window !== "undefined" ? window : globalThis);
