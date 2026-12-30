(function (root) {
  "use strict";

  // La Forge de Brindille : la mineur, violoncelle qui bat la mesure et guitare martelée.
  root.GameSoundParts.tracks.forge = {
    title: "Le violoncelle de Brindille",
    bpm: 88,
    stepsPerBeat: 2,
    stepsPerBar: 8,
    swing: 0,
    reverb: 0.3,
    echoTime: 0.3,
    chords: "A3 C4 E4 | F3 A3 C4 | C3 E3 G3 | G3 B3 D4 | A3 C4 E4 | F3 A3 C4 | G3 B3 D4 | A3 C4 E4",
    melody:
      "A4 . . C5 E5 . C5 . | A4 . . C5 F5 . C5 . | G4 . . C5 E5 . G5 . | G4 . . B4 D5 . G5 . | A4 . . C5 E5 . A5 . | F5 . E5 . C5 . A4 . | D5 . G5 . B5 . G5 D5 | C5 E5 A5 - - - . .",
    bass: "1 . 1 . 5 . 1 .",
    comp: ". x . . . x . .",
    drums: { kick: "x . . . x . . ." },
    drumLevels: { kick: 0.5 },
    voices: {
      melody: { oscillators: [{ wave: "triangle" }, { wave: "sine", ratio: 2, level: 0.35 }, { wave: "square", level: 0.06 }], gain: 0.13, attack: 0.002, decay: 0.35, sustain: 0, release: 0.12, cutoff: 2600, cutoffEnvelope: 3, echo: 0.1 },
      bass: { oscillators: [{ wave: "sawtooth" }], gain: 0.1, attack: 0.05, decay: 0.1, sustain: 0.7, release: 0.1, cutoff: 650, cutoffEnvelope: 1.5 },
      comp: { oscillators: [{ wave: "sine" }, { wave: "sine", ratio: 2.76, level: 0.5 }, { wave: "sine", ratio: 5.4, level: 0.2 }], gain: 0.05, attack: 0.001, decay: 0.35, sustain: 0, release: 0.2, cutoff: 7000, echo: 0.2 }
    }
  };
})(typeof window !== "undefined" ? window : globalThis);
