(function (root) {
  "use strict";

  root.GameSoundParts.tracks.boutique = {
    title: "Le marchand malicieux",
    bpm: 132,
    stepsPerBeat: 2,
    stepsPerBar: 6,
    swing: 0.1,
    reverb: 0.3,
    echoTime: 0.34,
    chords: "F3 A3 C4 | D3 F3 A3 | G3 Bb3 D4 | C3 E3 G3 | F3 A3 C4 | Bb3 D4 F4 | C3 E3 G3 | F3 A3 C4",
    melody:
      "C5 . A4 . F4 A4 | D5 - - . C5 D5 | Bb4 . G4 . D5 Bb4 | C5 - E5 . G5 . | " +
      "A5 . F5 . C5 F5 | D5 - F5 . D5 Bb4 | E5 . D5 . C5 Bb4 | A4 - - . . .",
    bass: "1 . . . . 5",
    comp: ". . x . x .",
    drums: { kick: "o . . . . .", hat: ". . o . o ." },
    drumLevels: { kick: 0.4, hat: 0.3 },
    voices: {
      melody: { oscillators: [{ wave: "square", level: 0.6 }, { wave: "triangle" }], gain: 0.1, attack: 0.03, decay: 0.2, sustain: 0.7, release: 0.1, cutoff: 1600, echo: 0.1 },
      bass: { oscillators: [{ wave: "sine" }, { wave: "triangle", ratio: 2, level: 0.3 }], gain: 0.25, attack: 0.004, decay: 0.12, sustain: 0, release: 0.1, cutoff: 1200 },
      comp: { oscillators: [{ wave: "triangle" }], gain: 0.045, attack: 0.003, decay: 0.1, sustain: 0, release: 0.08, cutoff: 3000 }
    }
  };
})(typeof window !== "undefined" ? window : globalThis);
