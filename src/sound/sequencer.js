(function (root) {
  "use strict";

  // Séquenceur : compile les partitions de soundtracks/ et joue un pas de morceau.
  //
  // Écriture des parties (un jeton par pas, les "|" séparent les mesures pour la lecture) :
  // - melody : nom de note (C4, F#5, Bb3), "." silence, "-" prolonge la note précédente ;
  // - bass : degré de l'accord de la mesure ("1" fondamentale, "3" tierce, "5" quinte, "8" octave), joué une octave plus bas ;
  // - comp : "x" joue l'accord de la mesure ;
  // - arp (facultatif) : degré de l'accord, à la hauteur de l'accord ("8" et "10" : fondamentale et tierce à l'octave) ;
  // - counter (facultatif) : seconde mélodie, écrite comme melody ;
  // - drums : "x" coup fort, "o" coup doux.
  // level (facultatif) : volume du morceau, 1 par défaut, pour rester au niveau des autres.
  // voices.second (facultatif) : instrument qui reprend la mélodie un passage sur deux.
  // bass, arp, comp et drums peuvent tenir en une seule mesure, répétée sur tout le morceau.

  const parts = root.GameSoundParts;
  const core = parts.core;

  // Position dans l'accord de chaque degré de basse ("8" est traité à part).
  const DEGREES = { 1: 0, 3: 1, 5: 2 };

  /**
   * Découpe une ligne de partition en jetons séparés par des espaces.
   * Le caractère « | » sert uniquement de séparateur visuel entre mesures.
   * @param {string} line Ligne de partition à découper.
   * @returns {string[]} Liste des pas musicaux.
   */
  function splitTokens(line) {
    return line.split(/\s+/).filter(function (token) { return token && token !== "|"; });
  }

  /**
   * Transforme une ligne de partition en événements indexés par pas.
   * « - » prolonge l'événement précédent ; « . » crée un silence et interrompt la prolongation ;
   * les autres jetons démarrent un événement.
   * @param {string} line Partition textuelle.
   * @returns {({value: string, steps: number}|null)[]} Événements ; null signifie qu'aucune note ne démarre à ce pas.
   */
  function parseLine(line) {
    const tokens = splitTokens(line);
    const events = tokens.map(function () { return null; });
    let current = null;
    tokens.forEach(function (token, index) {
      if (token === "-") {
        if (current) current.steps += 1;
      } else if (token === ".") {
        current = null;
      } else {
        current = { value: token, steps: 1 };
        events[index] = current;
      }
    });
    return events;
  }

  /**
   * Prépare une partie pour qu'elle ait exactement la longueur du morceau.
   * Une partie d'une seule mesure est répétée ; sinon elle doit couvrir tout le morceau.
   * @param {string} trackId Identifiant du morceau, utilisé dans les erreurs.
   * @param {string} partName Nom de la partie, utilisé dans les erreurs.
   * @param {string} line Partition à analyser.
   * @param {number} stepsPerBar Nombre de pas dans une mesure.
   * @param {number} length Nombre total de pas du morceau.
   * @returns {(Object|null)[]} Partie développée sur toute la durée du morceau.
   * @throws {Error} Si la partie n'a ni la longueur d'une mesure ni celle du morceau.
   */
  function parsePart(trackId, partName, line, stepsPerBar, length) {
    const events = parseLine(line);
    if (events.length === stepsPerBar) {
      return Array.from({ length: length }, function (unused, step) { return events[step % stepsPerBar]; });
    }
    if (events.length !== length) {
      throw new Error("Morceau " + trackId + " : la partie " + partName + " a " + events.length + " pas au lieu de " + stepsPerBar + " ou " + length + ".");
    }
    return events;
  }

  /**
   * Déduit la hauteur de la basse à partir de l'accord de la mesure.
   * Les degrés 1, 3 et 5 désignent la fondamentale, la tierce et la quinte, jouées une octave plus bas ;
   * le degré 8 garde la fondamentale à la hauteur de l'accord.
   * @param {number[]} chord Notes MIDI de l'accord.
   * @param {string} degree Degré demandé dans la partition de basse.
   * @returns {number} Note MIDI de la basse.
   * @throws {Error} Si le degré n'est pas reconnu.
   */
  function bassNote(chord, degree) {
    if (degree === "8") return chord[0];
    if (!(degree in DEGREES)) throw new Error("Degré de basse inconnu : " + degree);
    return chord[DEGREES[degree]] - 12;
  }

  /** Note MIDI d'un degré d'arpège, à la hauteur de l'accord. */
  function arpNote(chord, degree) {
    if (degree === "8") return chord[0] + 12;
    if (degree === "10") return chord[1] + 12;
    if (!(degree in DEGREES)) throw new Error("Degré d'arpège inconnu : " + degree);
    return chord[DEGREES[degree]];
  }

  /**
   * Compile la définition textuelle d'un morceau en données directement lisibles par le séquenceur :
   * valide les partitions, convertit les notes en MIDI et calcule la durée d'un pas.
   * @param {string} id Identifiant stable du morceau.
   * @param {Object} definition Définition issue de soundtracks/.
   * @returns {Object} Morceau compilé : la définition, plus id, length, stepDuration
   * et les parties melody, bass, comp et drums indexées par pas.
   */
  function compileTrack(id, definition) {
    const chords = definition.chords.split("|").map(function (chord) { return splitTokens(chord).map(core.noteToMidi); });
    const length = chords.length * definition.stepsPerBar;
    const stepsPerBar = definition.stepsPerBar;
    const chordAt = function (step) { return chords[Math.floor(step / stepsPerBar)]; };

    const parseNotes = function (partName) {
      return parsePart(id, partName, definition[partName], stepsPerBar, length).map(function (event) {
        return event && { midi: core.noteToMidi(event.value), steps: event.steps };
      });
    };
    const melody = parseNotes("melody");
    const counter = definition.counter ? parseNotes("counter") : null;
    const arp = definition.arp ? parsePart(id, "arp", definition.arp, stepsPerBar, length).map(function (event, step) {
      return event && { midi: arpNote(chordAt(step), event.value), steps: event.steps };
    }) : null;
    const bass = parsePart(id, "bass", definition.bass, stepsPerBar, length).map(function (event, step) {
      return event && { midi: bassNote(chordAt(step), event.value), steps: event.steps };
    });
    const comp = parsePart(id, "comp", definition.comp, stepsPerBar, length).map(function (event, step) {
      return event && { chord: chordAt(step), steps: event.steps };
    });
    // Vélocité des percussions : 1 pour un coup fort ("x"), 0,5 pour un coup doux ("o").
    const drums = {};
    Object.keys(definition.drums).forEach(function (kind) {
      drums[kind] = parsePart(id, "drums." + kind, definition.drums[kind], stepsPerBar, length).map(function (event) {
        return event && (event.value === "x" ? 1 : 0.5);
      });
    });

    return Object.assign({}, definition, {
      id: id,
      length: length,
      stepDuration: 60 / definition.bpm / definition.stepsPerBeat,
      melody: melody,
      counter: counter,
      arp: arp,
      bass: bass,
      comp: comp,
      drums: drums
    });
  }

  /**
   * Joue toutes les notes et percussions qui démarrent à un pas du morceau.
   * Les pas impairs sont retardés selon le swing du morceau.
   * Les notes sont légèrement raccourcies (90 %) pour rester détachées.
   * @param {Object} session Lecture en cours : { track, input, echo, pass }, sert aussi de bus de sortie.
   * @param {number} step Index du pas dans le morceau.
   * @param {number} time Instant prévu pour ce pas, sur l'horloge du contexte audio.
   */
  function playStep(session, step, time) {
    const track = session.track;
    const start = time + (step % 2 ? track.swing * track.stepDuration : 0);
    const seconds = function (steps) { return steps * track.stepDuration; };
    const melody = track.melody[step];
    const bass = track.bass[step];
    const comp = track.comp[step];
    const counter = track.counter && track.counter[step];
    const arp = track.arp && track.arp[step];
    const leader = track.voices.second && session.pass % 2 ? track.voices.second : track.voices.melody;
    if (counter) core.playVoice(session, track.voices.counter, counter.midi, start, seconds(counter.steps) * 0.95);
    if (arp) core.playVoice(session, track.voices.arp, arp.midi, start, seconds(arp.steps) * 0.9);
    if (melody) core.playVoice(session, leader, melody.midi, start, seconds(melody.steps) * 0.9);
    if (bass) core.playVoice(session, track.voices.bass, bass.midi, start, seconds(bass.steps) * 0.9);
    if (comp) comp.chord.forEach(function (midi) { core.playVoice(session, track.voices.comp, midi, start, seconds(comp.steps) * 0.9); });
    Object.keys(track.drums).forEach(function (kind) {
      const velocity = track.drums[kind][step];
      if (velocity) core.DRUMS[kind](session, start, velocity * track.drumLevels[kind]);
    });
  }

  parts.sequencer = { compileTrack: compileTrack, playStep: playStep };
})(typeof window !== "undefined" ? window : globalThis);
