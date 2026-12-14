(function (root) {
  "use strict";

  root.GameSoundParts.tracks.combat = {
    title: "Griffes et dés",
    bpm: 140,
    stepsPerBeat: 2,
    stepsPerBar: 8,
    swing: 0,
    reverb: 0.15,
    echoTime: 0.32,
    chords: "A3 C4 E4 | F3 A3 C4 | G3 B3 D4 | E3 G#3 B3 | A3 C4 E4 | F3 A3 C4 | D3 F3 A3 | E3 G#3 B3",
    melody:
      "E5 . E5 D5 C5 . B4 C5 | A4 - - . C5 . F5 . | G5 . F5 E5 D5 . B4 D5 | E5 - - . G#4 . B4 . | " +
      "A5 . G5 . E5 . C5 E5 | F5 - E5 . C5 . A4 . | D5 . F5 . A5 . F5 D5 | E5 - - - G#5 - B5 .",
    bass: "1 1 8 1 1 1 8 5",
    comp: ". . x . . . x .",
    drums: { kick: "x . . . x x . .", snare: ". . x . . . x .", hat: "o o x o o o x o" },
    drumLevels: { kick: 0.9, snare: 0.6, hat: 0.35 },
    voices: {
      melody: { oscillators: [{ wave: "square" }, { wave: "square", detune: 6 }], gain: 0.07, attack: 0.005, decay: 0.15, sustain: 0.6, release: 0.06, cutoff: 2800, cutoffEnvelope: 2.5, echo: 0.12 },
      bass: { oscillators: [{ wave: "sawtooth" }], gain: 0.12, attack: 0.005, decay: 0.12, sustain: 0.4, release: 0.05, cutoff: 700, cutoffEnvelope: 3 },
      comp: { oscillators: [{ wave: "sawtooth" }], gain: 0.03, attack: 0.003, decay: 0.08, sustain: 0, release: 0.05, cutoff: 2000 }
    }
  };
})(typeof window !== "undefined" ? window : globalThis);
