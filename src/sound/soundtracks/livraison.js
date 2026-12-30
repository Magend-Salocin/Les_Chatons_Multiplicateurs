(function (root) {
  "use strict";

  // La Livraison de croquettes : ré majeur, mandoline sautillante et guitare en accords frappés.
  root.GameSoundParts.tracks.livraison = {
    title: "Chemin de campagne",
    bpm: 118,
    stepsPerBeat: 2,
    stepsPerBar: 8,
    swing: 0.04,
    reverb: 0.2,
    echoTime: 0.25,
    chords: "D3 F#3 A3 | G3 B3 D4 | D3 F#3 A3 | A3 C#4 E4 | D3 F#3 A3 | G3 B3 D4 | A3 C#4 E4 | D3 F#3 A3",
    melody:
      "F#5 . A5 F#5 D5 . F#5 A5 | B5 . A5 G5 . B5 D6 . | A5 . F#5 D5 F#5 . A5 . | C#6 . B5 A5 . E5 A5 . | D6 . A5 F#5 D5 . F#5 A5 | G5 . B5 D6 . B5 G5 . | A5 . C#6 E6 . C#6 A5 . | D6 - A5 - F#5 D5 . .",
    bass: "1 . 5 . 1 . 5 .",
    comp: ". x . x . x . x",
    drums: { kick: "x . . . x . . .", hat: "o . o . o . o ." },
    drumLevels: { kick: 0.3, hat: 0.2 },
    voices: {
      melody: { oscillators: [{ wave: "triangle" }, { wave: "square", level: 0.25 }], gain: 0.1, attack: 0.002, decay: 0.14, sustain: 0, release: 0.06, cutoff: 4200, echo: 0.1 },
      bass: { oscillators: [{ wave: "triangle" }, { wave: "sine", level: 0.5 }], gain: 0.22, attack: 0.003, decay: 0.25, sustain: 0, release: 0.1, cutoff: 700 },
      comp: { oscillators: [{ wave: "triangle" }, { wave: "sine", ratio: 2, level: 0.35 }, { wave: "square", level: 0.06 }], gain: 0.13, attack: 0.002, decay: 0.35, sustain: 0, release: 0.12, cutoff: 2600, cutoffEnvelope: 3, echo: 0.1 }
    }
  };
})(typeof window !== "undefined" ? window : globalThis);
