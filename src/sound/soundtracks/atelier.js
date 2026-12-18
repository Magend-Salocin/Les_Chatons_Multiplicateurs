(function (root) {
  "use strict";

  // Atelier des Mosaïques : air malicieux en la mineur, notes pincées comme des pattes de souris,
  // charleston en tic-tac d'horloge et accords de boîte à musique sur les contretemps.
  root.GameSoundParts.tracks.atelier = {
    title: "L'atelier des souris",
    bpm: 118,
    stepsPerBeat: 2,
    stepsPerBar: 8,
    swing: 0.08,
    reverb: 0.3,
    echoTime: 0.38,
    chords: "A3 C4 E4 | F3 A3 C4 | C3 E3 G3 | G3 B3 D4 | A3 C4 E4 | D3 F3 A3 | E3 G#3 B3 | A3 C4 E4",
    melody:
      "E5 . A5 . E5 C5 A4 . | F5 . A5 . F5 C5 A4 . | G5 E5 C5 E5 G5 . C6 . | B5 . G5 . D5 . . . | " +
      "E5 E5 A5 . B5 C6 B5 A5 | F5 . A5 . D5 F5 A5 . | G#5 . B5 . E5 G#5 B5 D6 | C6 . B5 . A5 - - .",
    bass: "1 . 5 . 1 . 5 .",
    comp: ". x . x . x . x",
    drums: { kick: "x . . . x . . .", hat: "x . o . x . o ." },
    drumLevels: { kick: 0.35, hat: 0.35 },
    voices: {
      melody: { oscillators: [{ wave: "triangle" }, { wave: "square", level: 0.25 }], gain: 0.13, attack: 0.003, decay: 0.16, sustain: 0, release: 0.1, cutoff: 3200, echo: 0.15 },
      bass: { oscillators: [{ wave: "sine" }, { wave: "triangle", ratio: 2, level: 0.25 }], gain: 0.22, attack: 0.004, decay: 0.14, sustain: 0, release: 0.08, cutoff: 1000 },
      comp: { oscillators: [{ wave: "sine" }, { wave: "sine", ratio: 3.01, level: 0.15 }], gain: 0.04, attack: 0.002, decay: 0.12, sustain: 0, release: 0.15, cutoff: 6000 }
    }
  };
})(typeof window !== "undefined" ? window : globalThis);
