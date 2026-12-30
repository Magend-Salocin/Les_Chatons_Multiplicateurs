(function (root) {
  "use strict";

  // Le royaume des territoires (cartes) : mi mineur, arpèges de harpe sur une nappe de violoncelle.
  root.GameSoundParts.tracks.cartes = {
    title: "Harpe de bibliothèque",
    bpm: 80,
    stepsPerBeat: 2,
    stepsPerBar: 8,
    swing: 0,
    reverb: 0.4,
    echoTime: 0.45,
    chords: "E3 G3 B3 | C3 E3 G3 | G3 B3 D4 | D3 F#3 A3 | E3 G3 B3 | A3 C4 E4 | C3 E3 G3 | B2 D#3 F#3",
    melody:
      "B4 E5 G5 E5 B4 E5 G5 E5 | C5 E5 G5 E5 C5 E5 G5 E5 | B4 D5 G5 D5 B4 D5 G5 D5 | A4 D5 F#5 D5 A4 D5 F#5 D5 | B4 E5 G5 B5 G5 E5 B4 E5 | A4 C5 E5 A5 E5 C5 A4 C5 | G4 C5 E5 G5 E5 C5 G4 C5 | F#4 B4 D#5 F#5 D#5 B4 F#4 D#5",
    bass: "1 . . . 5 . . .",
    comp: "x - - - - - - -",
    drums: {},
    drumLevels: {},
    voices: {
      melody: { oscillators: [{ wave: "sine" }, { wave: "sine", ratio: 2, level: 0.3 }, { wave: "sine", ratio: 3.01, level: 0.1 }], gain: 0.16, attack: 0.002, decay: 0.9, sustain: 0, release: 0.3, cutoff: 5000, echo: 0.25 },
      bass: { oscillators: [{ wave: "triangle" }, { wave: "sine", level: 0.5 }], gain: 0.22, attack: 0.003, decay: 0.25, sustain: 0, release: 0.1, cutoff: 700 },
      comp: { oscillators: [{ wave: "sawtooth" }, { wave: "sawtooth", detune: 7, level: 0.6 }], gain: 0.035, attack: 0.25, decay: 0.2, sustain: 0.8, release: 0.4, cutoff: 1100 }
    }
  };
})(typeof window !== "undefined" ? window : globalThis);
