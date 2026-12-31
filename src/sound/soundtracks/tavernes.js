(function (root) {
  "use strict";

  // Un air par taverne, dans l'ambiance de son village.
  const tracks = root.GameSoundParts.tracks;
  const { play, louder } = root.GameSoundParts.instruments;

  // Taverne des Pelotes : clarinette au coin du feu.
  tracks["taverne-chatons"] = {
    title: "Veillée aux Pelotes",
    bpm: 96, stepsPerBeat: 2, stepsPerBar: 8, swing: 0.28, reverb: 0.2, echoTime: 0.31,
    chords: "C3 E3 G3 | A3 C4 E4 | D3 F3 A3 | G3 B3 D4 | C3 E3 G3 | A3 C4 E4 | D3 F3 A3 | G3 B3 D4 | " +
      "F3 A3 C4 | C3 E3 G3 | D3 F3 A3 | G3 B3 D4 | C3 E3 G3 | A3 C4 E4 | G3 B3 D4 | C3 E3 G3",
    melody:
      "E5 . G5 . E5 C5 D5 . | C5 - A4 . . A4 C5 . | D5 . F5 . D5 A4 F5 . | G4 - B4 . D5 . . . | E5 . G5 . A5 G5 E5 . | C5 . E5 . A5 - . . | F5 . D5 . A4 B4 D5 . | G5 - D5 . B4 . . . | " +
      "F5 - A5 . F5 . C5 . | E5 - G5 . E5 . C5 . | F5 . A5 G5 F5 . D5 . | D5 - B4 . G4 . . . | C5 . E5 G5 . E5 C5 . | A4 . C5 E5 . C5 A4 . | D5 . B4 . G4 A4 B4 . | C5 - - - . . . .",
    bass: "1 . . . 5 . . .", comp: ". . x . . . x .",
    drums: { hat: ". . o . . . o o" }, drumLevels: { hat: 0.22 },
    voices: { melody: play.clarinette, second: play.violon, bass: play.contrebasse, comp: play.guitare }
  };

  // Taverne du Phare : valse à l'accordéon.
  tracks["taverne-port"] = {
    title: "La valse du phare",
    level: 1.2, bpm: 132, stepsPerBeat: 2, stepsPerBar: 6, swing: 0, reverb: 0.24, echoTime: 0.34,
    chords: "G3 B3 D4 | E3 G3 B3 | C3 E3 G3 | D3 F#3 A3 | G3 B3 D4 | E3 G3 B3 | D3 F#3 A3 | G3 B3 D4 | " +
      "C3 E3 G3 | G3 B3 D4 | A3 C4 E4 | D3 F#3 A3 | C3 E3 G3 | G3 B3 D4 | D3 F#3 A3 | G3 B3 D4",
    melody:
      "B4 - D5 - G5 - | E5 - G5 - B4 - | C5 - E5 - G5 - | F#5 - D5 - A4 - | B4 - D5 - G5 - | B5 - G5 - E5 - | F#5 - E5 - D5 - | G5 - - - . . | " +
      "E5 - G5 - C6 - | B5 - G5 - D5 - | C5 - E5 - A5 - | F#5 - A5 - D5 - | E5 - G5 - E5 - | D5 - B4 - G4 - | A4 - F#5 - D5 - | G5 - - - . .",
    bass: "1 . . . . .", comp: ". . x . x .",
    drums: {}, drumLevels: {},
    voices: { melody: play.accordeon, second: play.violon, bass: play.contrebasse, comp: play.guitare }
  };

  // Cabane du Hublot : berceuse au piano, violoncelle au second passage.
  tracks["taverne-grand-thon"] = {
    title: "Berceuse du hublot",
    bpm: 80, stepsPerBeat: 2, stepsPerBar: 8, swing: 0, reverb: 0.4, echoTime: 0.38,
    chords: "F3 A3 C4 | D3 F3 A3 | Bb3 D4 F4 | C3 E3 G3 | F3 A3 C4 | D3 F3 A3 | G3 Bb3 D4 | C3 E3 G3 | " +
      "Bb3 D4 F4 | F3 A3 C4 | G3 Bb3 D4 | D3 F3 A3 | Bb3 D4 F4 | C3 E3 G3 | F3 A3 C4 | F3 A3 C4",
    melody:
      "A4 - C5 - F5 - C5 - | A4 - D5 - F5 - - . | D5 - - F5 Bb4 - D5 - | C5 - E5 - G5 - - . | A5 - - G5 F5 - C5 - | D5 - F5 - A5 - - . | Bb5 - - G5 D5 - G5 - | E5 - - - C5 - - . | " +
      "D5 - F5 - Bb5 - - A5 | A5 - - F5 C5 - - . | D5 - G5 - Bb5 - G5 - | F5 - - - A4 - - . | Bb4 - D5 - F5 - D5 - | E5 - G5 - E5 - C5 - | F5 - - - C5 - A4 - | F4 - - - - - . .",
    bass: "1 - - - - - - .", arp: ". 3 5 3 . 3 5 3", comp: "x - - - - - - -",
    drums: {}, drumLevels: {},
    voices: { melody: play.piano, second: play.violoncelle, bass: play.contrebasse, arp: louder(play.celesta, 0.3), comp: louder(play.cordes, 0.8) }
  };

  // Taverne du Moulin : bal de campagne au violon.
  tracks["taverne-collines"] = {
    title: "Le bal du moulin",
    bpm: 116, stepsPerBeat: 2, stepsPerBar: 8, swing: 0.08, reverb: 0.2, echoTime: 0.26,
    chords: "G3 B3 D4 | C3 E3 G3 | G3 B3 D4 | D3 F#3 A3 | G3 B3 D4 | C3 E3 G3 | D3 F#3 A3 | G3 B3 D4 | " +
      "E3 G3 B3 | C3 E3 G3 | G3 B3 D4 | D3 F#3 A3 | E3 G3 B3 | C3 E3 G3 | D3 F#3 A3 | G3 B3 D4",
    melody:
      "G4 A4 B4 D5 B4 . G4 . | E5 . C5 E5 G5 . E5 . | D5 . B4 D5 G5 D5 B4 . | A4 - F#4 . D4 . . . | G4 A4 B4 D5 G5 . D5 . | E5 D5 C5 E5 G5 . E5 . | F#5 . D5 F#5 A5 . F#5 . | G5 - . G5 D5 . . . | " +
      "E5 . G5 . B5 . G5 . | E5 . G5 . C6 - . . | B5 . G5 B5 D5 . G5 . | A5 - F#5 . D5 . . . | E5 . G5 . B5 A5 G5 . | E5 . C5 . G5 . E5 . | F#5 E5 D5 F#5 A5 . F#5 . | G5 - - - . . . .",
    bass: "1 . . . 5 . . .", comp: ". . x . . . x .",
    drums: { kick: "x . . . x . . .", hat: ". . o . . . o ." }, drumLevels: { kick: 0.4, hat: 0.25 },
    voices: { melody: play.violon, second: play.accordeon, bass: play.contrebasse, comp: play.guitare }
  };

  // Refuge des Racines : harpe et flûte sous le vieux chêne.
  tracks["taverne-foret"] = {
    title: "Sous le vieux chêne",
    bpm: 60, stepsPerBeat: 3, stepsPerBar: 6, swing: 0, reverb: 0.36, echoTime: 0.33,
    chords: "E3 G3 B3 | G3 B3 D4 | D3 F#3 A3 | E3 G3 B3 | E3 G3 B3 | G3 B3 D4 | A3 C#4 E4 | E3 G3 B3 | " +
      "G3 B3 D4 | D3 F#3 A3 | C3 E3 G3 | E3 G3 B3 | C3 E3 G3 | G3 B3 D4 | D3 F#3 A3 | E3 G3 B3",
    melody:
      "B4 - E5 G5 - E5 | D5 - B4 G4 - B4 | A4 - D5 F#5 - D5 | E5 - - - . . | B4 - E5 G5 - B5 | B5 - G5 D5 - G5 | A5 - E5 C#5 - E5 | E5 - - - . . | " +
      "D5 - G5 B5 - G5 | A5 - F#5 D5 - F#5 | G5 - E5 C5 - E5 | B4 - - - . . | C5 - E5 G5 - E5 | D5 - G5 B5 - G5 | F#5 - D5 A4 - D5 | E5 - - - . .",
    bass: "1 - - 5 - -", arp: "1 3 5 8 5 3", comp: ". . . . . .",
    drums: {}, drumLevels: {},
    voices: { melody: louder(play.harpe, 1.7), second: play.flute, bass: play.contrebasse, arp: louder(play.guitare, 0.7), comp: play.cordes }
  };

  // Refuge des Cimes : le cor répond au violoncelle.
  tracks["taverne-montagnes"] = {
    title: "La soupe des cimes",
    bpm: 104, stepsPerBeat: 2, stepsPerBar: 6, swing: 0, reverb: 0.32, echoTime: 0.43,
    chords: "C3 E3 G3 | F3 A3 C4 | C3 E3 G3 | G3 B3 D4 | C3 E3 G3 | F3 A3 C4 | G3 B3 D4 | C3 E3 G3 | " +
      "F3 A3 C4 | C3 E3 G3 | G3 B3 D4 | A3 C4 E4 | F3 A3 C4 | C3 E3 G3 | G3 B3 D4 | C3 E3 G3",
    melody:
      "G4 - C5 - E5 - | F5 - - - C5 - | E5 - G5 - E5 - | D5 - - - G4 - | G4 - C5 - E5 - | A5 - - - F5 - | G5 - D5 - B4 - | C5 - - - . . | " +
      "A4 - C5 - F5 - | E5 - - - C5 - | D5 - B4 - G4 - | A4 - - - E5 - | F5 - A5 - F5 - | G5 - E5 - C5 - | D5 - - - B4 - | C5 - - - . .",
    bass: "1 . . . . .", comp: ". . x . x .",
    drums: {}, drumLevels: {},
    voices: { melody: louder(play.violoncelle, 1.1), second: louder(play.cor, 1.1), bass: play.contrebasse, comp: play.guitare }
  };

  // Salle des Archives : menuet pour violon, violoncelle et piano.
  tracks["taverne-bibliotheque"] = {
    title: "Menuet des archives",
    level: 1.6, bpm: 92, stepsPerBeat: 2, stepsPerBar: 6, swing: 0, reverb: 0.36, echoTime: 0.33,
    chords: "D3 F3 A3 | A3 C#4 E4 | D3 F3 A3 | G3 Bb3 D4 | D3 F3 A3 | Bb3 D4 F4 | A3 C#4 E4 | D3 F3 A3 | " +
      "F3 A3 C4 | C3 E3 G3 | F3 A3 C4 | G3 Bb3 D4 | Bb3 D4 F4 | D3 F3 A3 | A3 C#4 E4 | D3 F3 A3",
    melody:
      "D5 - F5 - A5 - | E5 - C#5 - A4 - | D5 - E5 - F5 - | G5 - - - D5 - | A5 - F5 - D5 - | Bb5 - F5 - D5 - | E5 - C#5 - E5 - | D5 - - - . . | " +
      "C5 - F5 - A5 - | G5 - E5 - C5 - | A5 - G5 - F5 - | D5 - - - G5 - | F5 - Bb5 - F5 - | A5 - F5 - D5 - | C#5 - E5 - A5 - | D5 - - - . .",
    bass: "1 - - - 5 -", arp: ". . 3 . 5 .", comp: ". . . . . .",
    drums: {}, drumLevels: {},
    voices: { melody: play.violon, second: play.piano, bass: louder(play.violoncelle, 0.7), arp: louder(play.piano, 0.45), comp: play.cordes }
  };
})(typeof window !== "undefined" ? window : globalThis);
