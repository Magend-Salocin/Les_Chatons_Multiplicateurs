(function (root) {
  "use strict";

  const parts = root.GameSoundParts;
  const core = parts.core;
  const effects = parts.effects;
  const voices = core.FX_VOICES;

  // A quest is done: two rising chimes, to say "go and see someone".
  effects.rappel = function (bus, t) {
    core.playNotes(bus, voices.bell, t, [["C6", 0, 0.16], ["G6", 0.14, 0.2], ["C7", 0.3, 0.6]]);
  };
})(typeof window !== "undefined" ? window : globalThis);
