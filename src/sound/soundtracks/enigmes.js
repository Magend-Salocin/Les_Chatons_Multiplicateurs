(function (root) {
  "use strict";

  // Le Salon des Énigmes : petite valse en la mineur, accordéon doux et contrebasse pincée.
  root.GameSoundParts.tracks.enigmes = {
    title: "Valse du salon",
    bpm: 96,
    stepsPerBeat: 2,
    stepsPerBar: 6,
    swing: 0,
    reverb: 0.32,
    echoTime: 0.36,
    chords: "A3 C4 E4 | D3 F3 A3 | G3 B3 D4 | C3 E3 G3 | F3 A3 C4 | D3 F3 A3 | E3 G#3 B3 | A3 C4 E4",
    melody:
      "A4 - C5 - E5 - | F5 - E5 D5 A4 - | B4 - D5 - G5 - | E5 - - - . . | A5 - G5 F5 C5 - | D5 - F5 - A5 - | G#5 - E5 - B4 - | A4 - - - . .",
    bass: "1 . . . . .",
    comp: ". . x . x .",
    drums: {},
    drumLevels: {},
    voices: {
      melody: { oscillators: [{ wave: "sawtooth", detune: -8 }, { wave: "sawtooth", detune: 8 }, { wave: "triangle", level: 0.4 }], gain: 0.045, attack: 0.04, decay: 0.1, sustain: 0.8, release: 0.12, cutoff: 2200, echo: 0.12 },
      bass: { oscillators: [{ wave: "triangle" }, { wave: "sine", level: 0.5 }], gain: 0.22, attack: 0.003, decay: 0.3, sustain: 0, release: 0.1, cutoff: 700 },
      comp: { oscillators: [{ wave: "triangle" }, { wave: "sine", ratio: 2, level: 0.3 }], gain: 0.05, attack: 0.004, decay: 0.16, sustain: 0, release: 0.12, cutoff: 1800 }
    }
  };
})(typeof window !== "undefined" ? window : globalThis);
