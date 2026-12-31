(function (root) {
  "use strict";

  // Un thème par village (celui du Village des Chatons est dans village.js), l'école et le voyage.
  const tracks = root.GameSoundParts.tracks;
  const { play, louder } = root.GameSoundParts.instruments;

  // Port des Moustaches : gigue de marins, accordéon puis violon.
  tracks.port = {
    title: "La gigue du port",
    bpm: 88, stepsPerBeat: 3, stepsPerBar: 6, swing: 0, reverb: 0.22, echoTime: 0.34,
    chords: "D3 F#3 A3 | G3 B3 D4 | D3 F#3 A3 | A3 C#4 E4 | D3 F#3 A3 | G3 B3 D4 | A3 C#4 E4 | D3 F#3 A3 | " +
      "B3 D4 F#4 | G3 B3 D4 | D3 F#3 A3 | A3 C#4 E4 | B3 D4 F#4 | G3 B3 D4 | A3 C#4 E4 | D3 F#3 A3",
    melody:
      "A4 - D5 F#5 - E5 | D5 - B4 G4 - B4 | A4 - D5 F#5 - A5 | E5 - - - . . | A4 - D5 F#5 - E5 | D5 - B4 G4 - B4 | C#5 - E5 A4 - C#5 | D5 - - - . . | " +
      "F#5 - F#5 D5 - B4 | G5 - F#5 G5 - D5 | F#5 - E5 D5 - F#5 | E5 - C#5 A4 - . | F#5 - F#5 B5 - F#5 | G5 - F#5 E5 - D5 | C#5 - E5 G5 - E5 | D5 - - - . .",
    bass: "1 . . 5 . .", comp: ". . x . . x",
    drums: { kick: "x . . o . .", hat: ". . o . . o" }, drumLevels: { kick: 0.4, hat: 0.25 },
    voices: { melody: play.accordeon, second: play.violon, bass: play.contrebasse, comp: play.guitare }
  };

  // Épave du Grand Thon : sous l'eau, célesta et harpe, puis violoncelle.
  tracks["grand-thon"] = {
    title: "Sous les vagues",
    level: 1.15, bpm: 72, stepsPerBeat: 2, stepsPerBar: 8, swing: 0, reverb: 0.5, echoTime: 0.42,
    chords: "D3 F3 A3 | Bb3 D4 F4 | F3 A3 C4 | C3 E3 G3 | D3 F3 A3 | Bb3 D4 F4 | G3 Bb3 D4 | A3 C#4 E4 | " +
      "F3 A3 C4 | C3 E3 G3 | G3 Bb3 D4 | D3 F3 A3 | Bb3 D4 F4 | F3 A3 C4 | G3 Bb3 D4 | A3 C#4 E4",
    melody:
      "D5 - - F5 A5 - - . | F5 - - D5 Bb4 - - . | C5 - - F5 A5 - G5 F5 | E5 - - - G4 - - . | D5 - - F5 A5 - - . | Bb5 - A5 F5 D5 - - . | G5 - - D5 Bb4 - D5 - | C#5 - - - E5 - - . | " +
      "A5 - - G5 F5 - C5 - | E5 - - D5 C5 - G4 - | Bb4 - - D5 G5 - F5 - | D5 - - - A4 - - . | D5 - F5 - Bb5 - A5 - | A5 - - F5 C5 - - . | Bb4 - D5 - G5 - F5 - | E5 - - - C#5 - - .",
    bass: "1 - - - - - - .", arp: "1 3 5 8 10 8 5 3", comp: "x - - - - - - -",
    drums: {}, drumLevels: {},
    voices: { melody: play.celesta, second: louder(play.violoncelle, 0.9), bass: play.contrebasse, arp: louder(play.harpe, 0.75), comp: play.cordes }
  };

  // Collines des Moulins : flûte et guitare au grand air.
  tracks.collines = {
    title: "Le vent dans les blés",
    bpm: 108, stepsPerBeat: 2, stepsPerBar: 8, swing: 0.1, reverb: 0.26, echoTime: 0.41,
    chords: "F3 A3 C4 | C3 E3 G3 | D3 F3 A3 | Bb3 D4 F4 | F3 A3 C4 | C3 E3 G3 | Bb3 D4 F4 | F3 A3 C4 | " +
      "D3 F3 A3 | A3 C4 E4 | Bb3 D4 F4 | F3 A3 C4 | G3 Bb3 D4 | C3 E3 G3 | F3 A3 C4 | F3 A3 C4",
    melody:
      "C5 . F5 A5 G5 F5 C5 . | E5 . G5 E5 C5 . G4 . | A4 . D5 F5 E5 D5 A4 . | Bb4 - D5 - F5 - . . | C5 . F5 A5 G5 F5 A5 C6 | G5 - E5 . C5 . E5 . | D5 . F5 D5 Bb4 C5 D5 . | F5 - - - . . . . | " +
      "D5 . F5 A5 . A5 G5 F5 | E5 . C5 E5 A5 - E5 . | D5 . F5 Bb5 . A5 F5 D5 | C5 - A4 - F4 - . . | G4 . Bb4 D5 G5 - F5 D5 | E5 . G5 E5 C5 D5 E5 . | F5 . A5 F5 C5 . A4 . | F5 - - - . . . .",
    bass: "1 . . . 5 . . .", arp: ". 3 5 8 . 5 3 5", comp: "x . . . . . . .",
    drums: { hat: ". . o . . . o ." }, drumLevels: { hat: 0.22 },
    voices: { melody: play.flute, second: play.clarinette, bass: play.contrebasse, arp: play.guitare, comp: play.guitare }
  };

  // Forêt Interdite : harpe et flûte, valse lente et mystérieuse.
  tracks.foret = {
    title: "Le murmure des racines",
    bpm: 88, stepsPerBeat: 2, stepsPerBar: 6, swing: 0, reverb: 0.45, echoTime: 0.51,
    chords: "E3 G3 B3 | D3 F#3 A3 | E3 G3 B3 | D3 F#3 A3 | C3 E3 G3 | G3 B3 D4 | A3 C4 E4 | B3 D4 F#4 | " +
      "C3 E3 G3 | D3 F#3 A3 | E3 G3 B3 | E3 G3 B3 | C3 E3 G3 | G3 B3 D4 | D3 F#3 A3 | E3 G3 B3",
    melody:
      "E5 - - B4 - - | D5 - - A4 - - | E5 - F#5 G5 - - | F#5 - D5 A4 - - | G5 - - E5 - C5 | D5 - - B4 - G4 | A4 - C5 E5 - - | F#5 - - D5 - B4 | " +
      "E5 - G5 C6 - - | A5 - F#5 D5 - - | B5 - G5 E5 - - | B4 - - - . . | C5 - E5 G5 - - | D5 - B4 G4 - - | A4 - D5 F#5 - - | E5 - - - . .",
    bass: "1 - - - - .", arp: "1 5 8 10 8 5", comp: "x - - - - -",
    drums: {}, drumLevels: {},
    voices: { melody: play.flute, second: play.violon, bass: play.contrebasse, arp: play.harpe, comp: play.cordes }
  };

  // Montagnes des Bâtisseurs : cor et cordes, pas de marche.
  tracks.montagnes = {
    title: "L'appel des sommets",
    bpm: 92, stepsPerBeat: 2, stepsPerBar: 8, swing: 0, reverb: 0.42, echoTime: 0.49,
    chords: "G3 B3 D4 | D3 F#3 A3 | E3 G3 B3 | C3 E3 G3 | G3 B3 D4 | D3 F#3 A3 | C3 E3 G3 | D3 F#3 A3 | " +
      "E3 G3 B3 | B3 D4 F#4 | C3 E3 G3 | G3 B3 D4 | C3 E3 G3 | D3 F#3 A3 | G3 B3 D4 | G3 B3 D4",
    melody:
      "G4 - - D5 B4 - G4 - | A4 - - F#4 D4 - - . | G4 - B4 - E5 - - D5 | C5 - - - E5 - C5 - | D5 - - G5 D5 - B4 - | A4 - D5 - F#5 - - . | E5 - - C5 G4 - C5 - | D5 - - - - - . . | " +
      "B4 - E5 - G5 - - F#5 | F#5 - - D5 B4 - - . | C5 - E5 - G5 - E5 - | D5 - - B4 G4 - - . | E5 - - G5 E5 - C5 - | D5 - - F#5 A5 - F#5 - | G5 - - - D5 - B4 - | G4 - - - - - . .",
    bass: "1 . . . 5 . 1 .", comp: "x - - - x - - -", arp: ". . 5 . . . 8 .",
    drums: { kick: "x . . . o . . .", snare: ". . . . o . . o" }, drumLevels: { kick: 0.45, snare: 0.18 },
    voices: { melody: play.cor, second: play.violon, bass: play.contrebasse, comp: louder(play.cordes, 1.2), arp: louder(play.pizzicato, 0.6) }
  };

  // Grande Bibliothèque : piano seul au-dessus d'un violoncelle, à voix basse.
  tracks.bibliotheque = {
    title: "Nocturne des pages",
    level: 1.35, bpm: 72, stepsPerBeat: 2, stepsPerBar: 8, swing: 0, reverb: 0.4, echoTime: 0.42,
    chords: "A3 C4 E4 | F3 A3 C4 | C3 E3 G3 | G3 B3 D4 | A3 C4 E4 | F3 A3 C4 | D3 F3 A3 | E3 G#3 B3 | " +
      "F3 A3 C4 | G3 B3 D4 | C3 E3 G3 | A3 C4 E4 | D3 F3 A3 | E3 G#3 B3 | A3 C4 E4 | A3 C4 E4",
    melody:
      "E5 - - C5 A4 - B4 C5 | A4 - - - C5 - F5 - | E5 - - D5 C5 - G4 - | B4 - - - D5 - - . | E5 - - C5 A4 - C5 E5 | F5 - - E5 C5 - A4 - | D5 - - F5 A5 - F5 D5 | B4 - - - G#4 - - . | " +
      "A5 - - G5 F5 - C5 - | B4 - D5 - G5 - - . | G5 - - E5 C5 - D5 E5 | A4 - - - C5 - E5 - | F5 - - D5 A4 - D5 F5 | E5 - D5 - B4 - G#4 - | A4 - - - - - . . | . . . . . . . .",
    counter:
      "C4 - - - - - - - | A3 - - - - - - - | G3 - - - - - - - | B3 - - - G3 - - - | C4 - - - - - - - | A3 - - - - - - - | F3 - - - A3 - - - | G#3 - - - B3 - - - | " +
      "A3 - - - C4 - - - | B3 - - - - - - - | E4 - - - C4 - - - | C4 - - - - - - - | A3 - - - F3 - - - | G#3 - - - B3 - - - | A3 - - - C4 - E4 - | A4 - - - - - - -",
    bass: "1 - - - - - - .", arp: ". 5 8 5 . 5 8 5", comp: ". . . . . . . .",
    drums: {}, drumLevels: {},
    voices: { melody: play.piano, bass: louder(play.piano, 0.9), arp: louder(play.piano, 0.4), comp: play.cordes, counter: louder(play.violoncelle, 0.6) }
  };

  // Salle de classe : petit piano sautillant et pizzicatos.
  tracks.classe = {
    title: "La récréation des tables",
    bpm: 104, stepsPerBeat: 2, stepsPerBar: 8, swing: 0.12, reverb: 0.2, echoTime: 0.29,
    chords: "C3 E3 G3 | G3 B3 D4 | A3 C4 E4 | F3 A3 C4 | C3 E3 G3 | G3 B3 D4 | F3 A3 C4 | G3 B3 D4 | " +
      "F3 A3 C4 | C3 E3 G3 | D3 F3 A3 | G3 B3 D4 | F3 A3 C4 | C3 E3 G3 | G3 B3 D4 | C3 E3 G3",
    melody:
      "E5 . E5 . G5 . E5 . | D5 . B4 . G4 . . . | C5 . C5 . E5 . A5 . | A5 - F5 . C5 . . . | E5 . G5 . C6 . G5 . | D5 . G5 . B5 . G5 . | A5 . F5 . A5 . F5 . | G5 - D5 . B4 . . . | " +
      "A4 . C5 . F5 . A5 . | G5 . E5 . C5 . . . | F5 . D5 . A4 . D5 . | B4 . D5 . G5 . . . | A5 . A5 . F5 . C5 . | G5 . E5 . G5 . C6 . | B5 . G5 . D5 . B4 . | C5 - - . . . . .",
    bass: "1 . . . 5 . . .", comp: ". . x . . . x .",
    drums: { hat: ". . o . . . o ." }, drumLevels: { hat: 0.2 },
    voices: { melody: louder(play.piano, 0.85), second: play.marimba, bass: play.contrebasse, comp: louder(play.pizzicato, 0.4) }
  };

  // Carte du royaume : l'orchestre part en voyage.
  tracks.voyage = {
    title: "Sur les routes du royaume",
    bpm: 112, stepsPerBeat: 2, stepsPerBar: 8, swing: 0, reverb: 0.34, echoTime: 0.4,
    chords: "D3 F#3 A3 | A3 C#4 E4 | B3 D4 F#4 | G3 B3 D4 | D3 F#3 A3 | A3 C#4 E4 | G3 B3 D4 | A3 C#4 E4 | " +
      "B3 D4 F#4 | F#3 A3 C#4 | G3 B3 D4 | D3 F#3 A3 | G3 B3 D4 | A3 C#4 E4 | D3 F#3 A3 | D3 F#3 A3",
    melody:
      "D5 - - A4 D5 - F#5 - | E5 - - C#5 A4 - - . | B4 - D5 - F#5 - - E5 | D5 - - - B4 - - . | F#5 - - D5 F#5 - A5 - | A5 - - E5 C#5 - - . | B5 - - A5 G5 - D5 - | E5 - - - A5 - - . | " +
      "F#5 - - B5 F#5 - D5 - | C#5 - - F#5 A5 - - . | G5 - B5 - D6 - B5 - | A5 - - - F#5 - - . | G5 - - F#5 D5 - B4 - | C#5 - E5 - A5 - G5 - | D5 - - F#5 A5 - F#5 - | D5 - - - - - . .",
    bass: "1 . . 1 5 . 1 .", arp: "1 5 3 5 1 5 3 5", comp: "x - - - - - - -",
    drums: { kick: "x . . o . . o ." }, drumLevels: { kick: 0.4 },
    voices: { melody: play.violon, second: louder(play.cor, 1.1), bass: play.contrebasse, arp: louder(play.pizzicato, 0.45), comp: louder(play.cordes, 1.2) }
  };
})(typeof window !== "undefined" ? window : globalThis);
