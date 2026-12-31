(function (root) {
  "use strict";

  const parts = root.GameSoundParts;
  const core = parts.core;
  const effects = parts.effects;
  const voices = core.FX_VOICES;
  const PAW = { oscillators: [{ wave: "sine" }], gain: 0.09, attack: 0.002, decay: 0.04, sustain: 0, release: 0.03, cutoff: 900 };

  // A quest is done: two rising chimes, to say "go and see someone".
  effects.rappel = function (bus, t) {
    core.playNotes(bus, voices.bell, t, [["C6", 0, 0.16], ["G6", 0.14, 0.2], ["C7", 0.3, 0.6]]);
  };

  // One soft paw on the path. Each step is a little different, so that a walk does not sound like a machine.
  effects.pattes = function (bus, t) {
    core.playNoise(bus, t, 0.05, "lowpass", 520 + Math.random() * 260, 0.28);
    core.playNotes(bus, PAW, t, [[Math.random() < 0.5 ? "D4" : "F4", 0, 0.03]]);
  };
})(typeof window !== "undefined" ? window : globalThis);
