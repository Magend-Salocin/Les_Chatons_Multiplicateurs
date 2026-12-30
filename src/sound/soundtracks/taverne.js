(function (root) {
  "use strict";

  // La Taverne des Moustaches : valse en ré majeur, violon et guitare.
  root.GameSoundParts.tracks.taverne = {
    title: "Violon de la taverne",
    bpm: 120,
    stepsPerBeat: 2,
    stepsPerBar: 6,
    swing: 0.04,
    reverb: 0.25,
    echoTime: 0.28,
    chords: "D3 F#3 A3 | A3 C#4 E4 | B3 D4 F#4 | G3 B3 D4 | D3 F#3 A3 | A3 C#4 E4 | G3 B3 D4 | D3 F#3 A3",
    melody:
      "F#5 . A5 D6 . A5 | C#6 . E6 C#6 . A5 | D6 . B5 F#5 . B5 | D5 . G5 B5 . D6 | A5 . F#5 D5 . F#5 | E5 . A5 C#6 . E6 | D6 . B5 G5 . B5 | D6 - - - . .",
    bass: "1 . . . . .",
    comp: ". . x . x .",
    drums: { hat: ". . o . o ." },
    drumLevels: { hat: 0.2 },
    voices: {
      melody: { oscillators: [{ wave: "sawtooth", detune: -6 }, { wave: "sawtooth", detune: 6 }, { wave: "triangle", level: 0.3 }], gain: 0.05, attack: 0.06, decay: 0.1, sustain: 0.75, release: 0.18, cutoff: 2800, cutoffEnvelope: 1.5, echo: 0.18 },
      bass: { oscillators: [{ wave: "triangle" }, { wave: "sine", level: 0.5 }], gain: 0.22, attack: 0.003, decay: 0.25, sustain: 0, release: 0.1, cutoff: 700 },
      comp: { oscillators: [{ wave: "triangle" }, { wave: "sine", ratio: 2, level: 0.35 }, { wave: "square", level: 0.06 }], gain: 0.13, attack: 0.002, decay: 0.35, sustain: 0, release: 0.12, cutoff: 2600, cutoffEnvelope: 3, echo: 0.1 }
    }
  };
})(typeof window !== "undefined" ? window : globalThis);
