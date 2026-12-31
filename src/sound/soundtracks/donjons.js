(function (root) {
  "use strict";

  // Un morceau par donjon (celui de l'Arbre à Chat est dans donjon.js) et les combats contre les gardiens.
  // Mystérieux sans faire peur : ce sont des jeunes enfants qui explorent.
  const tracks = root.GameSoundParts.tracks;
  const { play, louder } = root.GameSoundParts.instruments;

  // Crique des Moustaches : gouttes de marimba dans la grotte.
  tracks["donjon-port"] = {
    title: "Les échos de la crique",
    level: 1.6, bpm: 88, stepsPerBeat: 2, stepsPerBar: 8, swing: 0, reverb: 0.55, echoTime: 0.51,
    chords: "A3 C4 E4 | G3 B3 D4 | A3 C4 E4 | E3 G3 B3 | A3 C4 E4 | F3 A3 C4 | D3 F3 A3 | E3 G#3 B3 | " +
      "F3 A3 C4 | C3 E3 G3 | D3 F3 A3 | A3 C4 E4 | F3 A3 C4 | D3 F3 A3 | E3 G#3 B3 | A3 C4 E4",
    melody:
      "A4 . C5 . E5 . . C5 | D5 . B4 . G4 . . . | A4 . C5 E5 A5 . E5 . | G5 . E5 . B4 . . . | A4 . C5 . E5 . . A5 | F5 . C5 . A4 . . . | D5 . F5 . A5 . F5 . | E5 - - . G#4 - - . | " +
      "F5 . . C5 A4 . C5 . | E5 . . C5 G4 . . . | D5 . . F5 A5 . F5 . | E5 - - . A4 . . . | F5 . A5 . F5 . C5 . | D5 . F5 . A5 . . . | G#5 - E5 - B4 - . . | A4 - - - . . . .",
    bass: "1 - - - - - 5 .", comp: "x - - - - - - -",
    drums: { kick: "o . . . . . o .", hat: ". . . o . . . ." }, drumLevels: { kick: 0.4, hat: 0.2 },
    voices: { melody: play.marimba, second: play.pizzicato, bass: louder(play.violoncelle, 0.7), comp: play.cordes }
  };

  // Épave : violoncelle des profondeurs, célesta au second passage.
  tracks["donjon-grand-thon"] = {
    title: "Dans la coque du Grand Thon",
    bpm: 66, stepsPerBeat: 2, stepsPerBar: 8, swing: 0, reverb: 0.6, echoTime: 0.68,
    chords: "C3 Eb3 G3 | Ab3 C4 Eb4 | F3 Ab3 C4 | G3 B3 D4 | C3 Eb3 G3 | Ab3 C4 Eb4 | Bb3 D4 F4 | G3 B3 D4 | " +
      "Eb3 G3 Bb3 | Bb3 D4 F4 | Ab3 C4 Eb4 | G3 B3 D4 | F3 Ab3 C4 | C3 Eb3 G3 | G3 B3 D4 | C3 Eb3 G3",
    melody:
      "C4 - - - Eb4 - G4 - | Ab4 - - - Eb4 - - . | F4 - - - Ab4 - C5 - | B4 - - - G4 - - . | C5 - - - G4 - Eb4 - | C4 - - - Eb4 - Ab4 - | D4 - F4 - Bb4 - - . | D5 - - - B4 - - . | " +
      "G4 - - - Bb4 - Eb5 - | D5 - - - Bb4 - F4 - | C5 - - - Ab4 - Eb4 - | D4 - - - G4 - - . | Ab4 - - - C5 - F4 - | G4 - - - Eb4 - - . | D4 - - - B4 - - . | C4 - - - - - . .",
    bass: "1 - - - - - - -", arp: ". . 8 . . 5 . .", comp: "x - - - - - - -",
    drums: { kick: "o . . . . . . ." }, drumLevels: { kick: 0.4 },
    voices: { melody: louder(play.violoncelle, 1.1), second: play.celesta, bass: play.contrebasse, arp: louder(play.celesta, 0.4), comp: play.cordes }
  };

  // Moulin des Engrenages : pizzicatos réglés comme une horloge.
  tracks["donjon-collines"] = {
    title: "Tic, tac, les engrenages",
    bpm: 112, stepsPerBeat: 2, stepsPerBar: 8, swing: 0, reverb: 0.3, echoTime: 0.27,
    chords: "G3 Bb3 D4 | D3 F#3 A3 | G3 Bb3 D4 | C3 Eb3 G3 | G3 Bb3 D4 | Eb3 G3 Bb3 | D3 F#3 A3 | G3 Bb3 D4 | " +
      "Bb3 D4 F4 | F3 A3 C4 | Eb3 G3 Bb3 | C3 Eb3 G3 | C3 Eb3 G3 | G3 Bb3 D4 | D3 F#3 A3 | G3 Bb3 D4",
    melody:
      "G4 . Bb4 . D5 . Bb4 . | A4 . F#4 . D5 . . . | G4 . Bb4 D5 G5 . D5 . | Eb5 . C5 . G4 . . . | G5 . D5 . Bb4 . D5 . | G5 . Eb5 . Bb4 . Eb5 . | D5 . F#5 . A5 . F#5 . | G5 . . G5 . . . . | " +
      "F5 . D5 . Bb4 . D5 . | C5 . A4 . F5 . . . | Eb5 . G5 . Bb5 . G5 . | Eb5 . C5 . G5 . . . | C5 . Eb5 . G5 . Eb5 . | D5 . Bb4 . G4 . Bb4 . | A4 . D5 . F#5 . A5 . | G5 . . G4 . . . .",
    bass: "1 . . . 5 . . .", comp: ". . x . . . x .",
    drums: { hat: "x . o . x . o .", kick: "o . . . . . . ." }, drumLevels: { hat: 0.35, kick: 0.45 },
    voices: { melody: louder(play.pizzicato, 1.3), second: play.clarinette, bass: play.contrebasse, comp: louder(play.marimba, 0.3) }
  };

  // Sanctuaire des Racines : flûte lointaine sur un tapis de cordes.
  tracks["donjon-foret"] = {
    title: "Le sanctuaire endormi",
    level: 1.1, bpm: 70, stepsPerBeat: 2, stepsPerBar: 8, swing: 0, reverb: 0.6, echoTime: 0.64,
    chords: "E3 G3 B3 | C3 E3 G3 | E3 G3 B3 | B3 D#4 F#4 | E3 G3 B3 | C3 E3 G3 | A3 C4 E4 | B3 D#4 F#4 | " +
      "C3 E3 G3 | G3 B3 D4 | A3 C4 E4 | E3 G3 B3 | A3 C4 E4 | E3 G3 B3 | B3 D#4 F#4 | E3 G3 B3",
    melody:
      "B4 - - - E5 - G5 - | E5 - - - C5 - - . | B4 - E5 - G5 - - . | F#5 - - - D#5 - - . | G5 - - - E5 - B4 - | C5 - - - G4 - C5 - | A4 - C5 - E5 - - . | D#5 - - - F#5 - - . | " +
      "G5 - - E5 C5 - E5 - | D5 - - - B4 - - . | C5 - - A4 E5 - C5 - | B4 - - - G4 - - . | A4 - C5 - E5 - A5 - | G5 - - E5 B4 - - . | F#5 - - D#5 B4 - - . | E5 - - - - - . .",
    bass: "1 - - - - - - -", arp: "1 . 5 . 8 . 5 .", comp: "x - - - - - - -",
    drums: {}, drumLevels: {},
    voices: { melody: play.flute, second: play.violon, bass: play.contrebasse, arp: louder(play.harpe, 0.8), comp: play.cordes }
  };

  // Grands Ouvrages : marche des bâtisseurs, cor et tambours.
  tracks["donjon-montagnes"] = {
    title: "La marche des bâtisseurs",
    bpm: 88, stepsPerBeat: 2, stepsPerBar: 8, swing: 0, reverb: 0.48, echoTime: 0.51,
    chords: "D3 F3 A3 | C3 E3 G3 | D3 F3 A3 | A3 C#4 E4 | D3 F3 A3 | Bb3 D4 F4 | G3 Bb3 D4 | A3 C#4 E4 | " +
      "F3 A3 C4 | C3 E3 G3 | Bb3 D4 F4 | A3 C#4 E4 | G3 Bb3 D4 | Bb3 D4 F4 | A3 C#4 E4 | D3 F3 A3",
    melody:
      "D4 - - D4 F4 - A4 - | G4 - - E4 C4 - - . | D4 - - F4 A4 - D5 - | C#5 - - - A4 - - . | D5 - - A4 F4 - A4 - | Bb4 - - F4 D4 - F4 - | G4 - - Bb4 D5 - Bb4 - | A4 - - - C#5 - - . | " +
      "C5 - - A4 F4 - A4 - | G4 - - C5 E5 - C5 - | D5 - - Bb4 F4 - Bb4 - | C#5 - - - E5 - - . | D5 - - Bb4 G4 - Bb4 - | F4 - - Bb4 D5 - F5 - | E5 - C#5 - A4 - - . | D5 - - - - - . .",
    bass: "1 . . 1 5 . . .", comp: "x - - - x - - -",
    drums: { kick: "x . . o x . . .", snare: ". . . . o . o o" }, drumLevels: { kick: 0.6, snare: 0.22 },
    voices: { melody: louder(play.cor, 1.2), second: louder(play.violoncelle, 1.1), bass: play.contrebasse, comp: louder(play.cordes, 1.2) }
  };

  // Archives de la Grande Tricoteuse : valse secrète, piano puis violon.
  tracks["donjon-bibliotheque"] = {
    title: "Le secret des archives",
    level: 1.45, bpm: 100, stepsPerBeat: 2, stepsPerBar: 6, swing: 0, reverb: 0.5, echoTime: 0.45,
    chords: "B3 D4 F#4 | F#3 A#3 C#4 | B3 D4 F#4 | G3 B3 D4 | E3 G3 B3 | B3 D4 F#4 | F#3 A#3 C#4 | B3 D4 F#4 | " +
      "D3 F#3 A3 | A3 C#4 E4 | E3 G3 B3 | B3 D4 F#4 | G3 B3 D4 | E3 G3 B3 | F#3 A#3 C#4 | B3 D4 F#4",
    melody:
      "B4 - D5 F#5 - - | C#5 - A#4 F#4 - - | D5 - F#5 B5 - - | G5 - D5 B4 - - | E5 - G5 B5 - G5 | F#5 - D5 B4 - - | A#4 - C#5 F#5 - E5 | D5 - - - . . | " +
      "F#5 - A5 D5 - - | E5 - C#5 A4 - - | G5 - E5 B4 - - | F#5 - - D5 - - | B5 - G5 D5 - G5 | E5 - B4 G4 - B4 | C#5 - F#5 A#5 - F#5 | B5 - - - . .",
    bass: "1 - - - - .", arp: ". . 3 . 5 .", comp: "x - - - - -",
    drums: {}, drumLevels: {},
    voices: { melody: play.piano, second: play.violon, bass: louder(play.violoncelle, 0.7), arp: louder(play.piano, 0.4), comp: louder(play.cordes, 0.8) }
  };

  // Combat contre le gardien d'un donjon : violons pressés et tambours.
  tracks.gardien = {
    title: "Face au gardien",
    level: 0.75, bpm: 138, stepsPerBeat: 2, stepsPerBar: 8, swing: 0, reverb: 0.22, echoTime: 0.33,
    chords: "E3 G3 B3 | C3 E3 G3 | D3 F#3 A3 | B3 D#4 F#4 | E3 G3 B3 | C3 E3 G3 | A3 C4 E4 | B3 D#4 F#4 | " +
      "A3 C4 E4 | E3 G3 B3 | C3 E3 G3 | B3 D#4 F#4 | E3 G3 B3 | C3 E3 G3 | B3 D#4 F#4 | E3 G3 B3",
    melody:
      "E5 . E5 G5 . E5 B4 . | C5 . C5 E5 . G5 E5 . | D5 . D5 F#5 . A5 F#5 . | B4 . D#5 . F#5 - - . | G5 . E5 . B5 - G5 . | G5 . E5 . C5 - E5 . | A5 . E5 . C5 . E5 . | F#5 - D#5 . B4 - . . | " +
      "A5 . A5 G5 . E5 C5 . | B5 . B5 G5 . E5 G5 . | C6 - - G5 E5 . G5 . | B5 - F#5 . D#5 - . . | E5 . G5 . B5 . G5 . | C6 . G5 . E5 . C5 . | D#5 . F#5 . B5 . F#5 . | E5 - - - . . . .",
    bass: "1 1 . 1 1 . 5 .", arp: "1 5 1 5 3 5 1 5", comp: "x - - - x - - -",
    drums: { kick: "x . . x . . x .", snare: ". . x . . . x .", hat: "o o o o o o o o" }, drumLevels: { kick: 0.8, snare: 0.4, hat: 0.25 },
    voices: { melody: louder(play.violon, 1.2), second: louder(play.cor, 1.4), bass: louder(play.contrebasse, 1.1), arp: louder(play.pizzicato, 0.6), comp: louder(play.cordes, 1.2) }
  };
})(typeof window !== "undefined" ? window : globalThis);
