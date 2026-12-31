(function (root) {
  "use strict";

  // La Pluie de Croquettes : la mineur, clarinette bondissante sur une basse et des accords à contretemps.
  root.GameSoundParts.tracks.croquettes = {
    title: "Danse des gamelles",
    bpm: 132,
    stepsPerBeat: 2,
    stepsPerBar: 8,
    swing: 0,
    reverb: 0.2,
    echoTime: 0.23,
    chords: "A3 C4 E4 | D3 F3 A3 | E3 G#3 B3 | A3 C4 E4 | F3 A3 C4 | C3 E3 G3 | E3 G#3 B3 | A3 C4 E4",
    melody:
      "A4 . C5 E5 . E5 D5 C5 | D5 . F5 A5 - . F5 D5 | E5 . G#5 B5 . G#5 E5 . | C5 . B4 A4 - - . . | F5 . A5 C6 . A5 F5 . | G5 . E5 C5 . E5 G5 . | B5 . G#5 E5 . D5 B4 . | C5 B4 A4 . A4 - . .",
    bass: "1 . 5 . 1 . 5 .",
    comp: ". x . x . x . x",
    drums: { kick: "x . . . x . . .", hat: ". o . o . o . o" },
    drumLevels: { kick: 0.26, hat: 0.16 },
    voices: {
      melody: { oscillators: [{ wave: "square", level: 0.5 }, { wave: "triangle" }], gain: 0.07, attack: 0.008, decay: 0.16, sustain: 0.35, release: 0.07, cutoff: 2600, echo: 0.1 },
      bass: { oscillators: [{ wave: "triangle" }, { wave: "sine", level: 0.5 }], gain: 0.22, attack: 0.003, decay: 0.22, sustain: 0, release: 0.1, cutoff: 700 },
      comp: { oscillators: [{ wave: "triangle" }, { wave: "sine", ratio: 2, level: 0.35 }], gain: 0.1, attack: 0.002, decay: 0.2, sustain: 0, release: 0.08, cutoff: 2400 }
    }
  };
})(typeof window !== "undefined" ? window : globalThis);
