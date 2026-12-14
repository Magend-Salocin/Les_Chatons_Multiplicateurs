(function (root) {
  "use strict";

  root.GameSoundParts.tracks.donjon = {
    title: "Les couloirs de l'Arbre à Chat",
    bpm: 76,
    stepsPerBeat: 2,
    stepsPerBar: 8,
    swing: 0,
    reverb: 0.6,
    echoTime: 0.59,
    chords: "D3 F3 A3 | G3 B3 D4 | D3 F3 A3 | C3 E3 G3 | Bb2 D3 F3 | C3 E3 G3 | D3 F3 A3 | A2 C#3 E3",
    melody:
      ". . A4 . D5 . E5 . | F5 - - . D5 . B4 . | A4 - - . . . . . | . . G4 . C5 . E5 . | " +
      "F5 - - . D5 . Bb4 . | C5 - - . E5 . G5 . | F5 - E5 . D5 . . . | C#5 - - . E5 - - .",
    bass: "1 - - - - - - -",
    comp: "x - - - - - - -",
    drums: { kick: "x . o . . . . .", hat: ". . . . . . o ." },
    drumLevels: { kick: 0.45, hat: 0.2 },
    voices: {
      melody: { oscillators: [{ wave: "sine" }, { wave: "sine", ratio: 2, level: 0.3 }, { wave: "sine", ratio: 3.01, level: 0.12 }], gain: 0.11, attack: 0.004, decay: 0.6, sustain: 0, release: 0.5, cutoff: 6000, echo: 0.45 },
      bass: { oscillators: [{ wave: "sawtooth", detune: -5 }, { wave: "sawtooth", detune: 5 }], gain: 0.07, attack: 1, decay: 1, sustain: 1, release: 1, cutoff: 380 },
      comp: { oscillators: [{ wave: "sawtooth", detune: -8 }, { wave: "sawtooth", detune: 8 }], gain: 0.025, attack: 1.5, decay: 1, sustain: 1, release: 1.5, cutoff: 1100 }
    }
  };
})(typeof window !== "undefined" ? window : globalThis);
