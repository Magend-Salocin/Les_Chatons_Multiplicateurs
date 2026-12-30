(function (root) {
  "use strict";

  // La Cargaison de Pelotes : berceuse en 6/8, sol majeur, violon legato sur une nappe de violoncelle.
  root.GameSoundParts.tracks.cargaison = {
    title: "Berceuse du port",
    bpm: 72,
    stepsPerBeat: 3,
    stepsPerBar: 6,
    swing: 0,
    reverb: 0.35,
    echoTime: 0.4,
    chords: "G3 B3 D4 | E3 G3 B3 | C3 E3 G3 | D3 F#3 A3 | G3 B3 D4 | E3 G3 B3 | A3 C4 E4 | D3 F#3 A3",
    melody:
      "B4 - D5 - G5 - | E5 - D5 - B4 - | C5 - E5 - G5 - | F#5 - E5 - D5 - | D5 - G5 - B5 - | A5 - G5 - E5 - | C5 - E5 - A5 - | G5 - F#5 - D5 -",
    bass: "1 . . 5 . .",
    comp: "x - - - - -",
    drums: {},
    drumLevels: {},
    voices: {
      melody: { oscillators: [{ wave: "sawtooth", detune: -6 }, { wave: "sawtooth", detune: 6 }, { wave: "triangle", level: 0.3 }], gain: 0.05, attack: 0.06, decay: 0.1, sustain: 0.75, release: 0.18, cutoff: 2800, cutoffEnvelope: 1.5, echo: 0.18 },
      bass: { oscillators: [{ wave: "triangle" }, { wave: "sine", level: 0.5 }], gain: 0.22, attack: 0.003, decay: 0.25, sustain: 0, release: 0.1, cutoff: 700 },
      comp: { oscillators: [{ wave: "sawtooth" }, { wave: "sawtooth", detune: 7, level: 0.6 }], gain: 0.035, attack: 0.25, decay: 0.2, sustain: 0.8, release: 0.4, cutoff: 1100 }
    }
  };
})(typeof window !== "undefined" ? window : globalThis);
