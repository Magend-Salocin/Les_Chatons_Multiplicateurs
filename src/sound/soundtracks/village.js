(function (root) {
  "use strict";

  root.GameSoundParts.tracks.village = {
    title: "La place du village",
    bpm: 100,
    stepsPerBeat: 2,
    stepsPerBar: 8,
    swing: 0.14,
    reverb: 0.25,
    echoTime: 0.45,
    chords: "G3 B3 D4 | E3 G3 B3 | C3 E3 G3 | D3 F#3 A3 | G3 B3 D4 | C3 E3 G3 | D3 F#3 A3 | G3 B3 D4",
    melody:
      "D5 . B4 G4 A4 B4 D5 . | E5 - D5 B4 G4 . . . | C5 . E5 G5 E5 C5 D5 . | D5 - A4 B4 C5 B4 A4 . | " +
      "B4 . D5 G5 F#5 G5 D5 . | E5 - G5 E5 C5 . E5 D5 | C5 . A4 F#4 A4 C5 B4 A4 | G4 - - . B4 . G4 .",
    bass: "1 . . 5 8 . 5 .",
    comp: ". . x . . . x .",
    drums: { kick: "x . . . x . . .", snare: ". . o . . . o .", hat: ". o . o . o . o" },
    drumLevels: { kick: 0.7, snare: 0.35, hat: 0.4 },
    voices: {
      melody: { oscillators: [{ wave: "triangle" }, { wave: "sine", ratio: 2, level: 0.25 }], gain: 0.16, attack: 0.008, decay: 0.18, sustain: 0.35, release: 0.12, cutoff: 4200, echo: 0.18 },
      bass: { oscillators: [{ wave: "triangle" }, { wave: "sine", level: 0.6 }], gain: 0.22, attack: 0.01, decay: 0.2, sustain: 0.5, release: 0.08, cutoff: 900 },
      comp: { oscillators: [{ wave: "triangle" }], gain: 0.05, attack: 0.005, decay: 0.12, sustain: 0.1, release: 0.1, cutoff: 2500 }
    }
  };
})(typeof window !== "undefined" ? window : globalThis);
