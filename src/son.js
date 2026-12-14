(function (root) {
  "use strict";

  // Moteur de musique : quatre morceaux synthétisés en Web Audio, sans fichier audio.
  // Les navigateurs n'ouvrent le son qu'après un geste : le contexte audio naît au premier clic ou à la première touche.
  //
  // Écriture des parties (un jeton par pas, les "|" séparent les mesures pour la lecture) :
  // - melody : nom de note (C4, F#5, Bb3), "." silence, "-" prolonge la note précédente ;
  // - bass : degré de l'accord de la mesure ("1" fondamentale, "3" tierce, "5" quinte, "8" octave), joué une octave plus bas ;
  // - comp : "x" joue l'accord de la mesure ;
  // - drums : "x" coup fort, "o" coup doux.
  // bass, comp et drums peuvent tenir en une seule mesure, répétée sur tout le morceau.
  //
  // Les effets sonores (combat, achats) passent par un bus séparé et ont leur propre interrupteur.

  const PREF_KEY = "chatons-multiplicateurs-son-v1";
  const LOOKAHEAD_SECONDS = 0.15;
  const SCHEDULER_INTERVAL_MS = 25;
  const FADE_IN_SECONDS = 0.8;
  const FADE_OUT_SECONDS = 1.2;

  const TRACKS = {
    village: {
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
    },

    donjon: {
      title: "Les couloirs de l'Arbre à Chat",
      bpm: 76,
      stepsPerBeat: 2,
      stepsPerBar: 8,
      swing: 0,
      reverb: 0.6,
      echoTime: 0.59,
      chords: "D3 F3 A3 | G3 B3 D4 | D3 F3 A3 | C3 E3 G3 | Bb2 D3 F3 | C3 E3 G3 | D3 F3 A3 | A2 C#3 E3",
      melody:
        ". . A4 . D5 . E5 . | F5 - - . D5 . B4 . | A4 - - . . . . . | . . G4 . C5 . E5 . | " +
        "F5 - - . D5 . Bb4 . | C5 - - . E5 . G5 . | F5 - E5 . D5 . . . | C#5 - - . E5 - - .",
      bass: "1 - - - - - - -",
      comp: "x - - - - - - -",
      drums: { kick: "x . o . . . . .", hat: ". . . . . . o ." },
      drumLevels: { kick: 0.45, hat: 0.2 },
      voices: {
        melody: { oscillators: [{ wave: "sine" }, { wave: "sine", ratio: 2, level: 0.3 }, { wave: "sine", ratio: 3.01, level: 0.12 }], gain: 0.11, attack: 0.004, decay: 0.6, sustain: 0, release: 0.5, cutoff: 6000, echo: 0.45 },
        bass: { oscillators: [{ wave: "sawtooth", detune: -5 }, { wave: "sawtooth", detune: 5 }], gain: 0.07, attack: 1, decay: 1, sustain: 1, release: 1, cutoff: 380 },
        comp: { oscillators: [{ wave: "sawtooth", detune: -8 }, { wave: "sawtooth", detune: 8 }], gain: 0.025, attack: 1.5, decay: 1, sustain: 1, release: 1.5, cutoff: 1100 }
      }
    },

    combat: {
      title: "Griffes et dés",
      bpm: 140,
      stepsPerBeat: 2,
      stepsPerBar: 8,
      swing: 0,
      reverb: 0.15,
      echoTime: 0.32,
      chords: "A3 C4 E4 | F3 A3 C4 | G3 B3 D4 | E3 G#3 B3 | A3 C4 E4 | F3 A3 C4 | D3 F3 A3 | E3 G#3 B3",
      melody:
        "E5 . E5 D5 C5 . B4 C5 | A4 - - . C5 . F5 . | G5 . F5 E5 D5 . B4 D5 | E5 - - . G#4 . B4 . | " +
        "A5 . G5 . E5 . C5 E5 | F5 - E5 . C5 . A4 . | D5 . F5 . A5 . F5 D5 | E5 - - - G#5 - B5 .",
      bass: "1 1 8 1 1 1 8 5",
      comp: ". . x . . . x .",
      drums: { kick: "x . . . x x . .", snare: ". . x . . . x .", hat: "o o x o o o x o" },
      drumLevels: { kick: 0.9, snare: 0.6, hat: 0.35 },
      voices: {
        melody: { oscillators: [{ wave: "square" }, { wave: "square", detune: 6 }], gain: 0.07, attack: 0.005, decay: 0.15, sustain: 0.6, release: 0.06, cutoff: 2800, cutoffEnvelope: 2.5, echo: 0.12 },
        bass: { oscillators: [{ wave: "sawtooth" }], gain: 0.12, attack: 0.005, decay: 0.12, sustain: 0.4, release: 0.05, cutoff: 700, cutoffEnvelope: 3 },
        comp: { oscillators: [{ wave: "sawtooth" }], gain: 0.03, attack: 0.003, decay: 0.08, sustain: 0, release: 0.05, cutoff: 2000 }
      }
    },

    boutique: {
      title: "Le marchand malicieux",
      bpm: 132,
      stepsPerBeat: 2,
      stepsPerBar: 6,
      swing: 0.1,
      reverb: 0.3,
      echoTime: 0.34,
      chords: "F3 A3 C4 | D3 F3 A3 | G3 Bb3 D4 | C3 E3 G3 | F3 A3 C4 | Bb3 D4 F4 | C3 E3 G3 | F3 A3 C4",
      melody:
        "C5 . A4 . F4 A4 | D5 - - . C5 D5 | Bb4 . G4 . D5 Bb4 | C5 - E5 . G5 . | " +
        "A5 . F5 . C5 F5 | D5 - F5 . D5 Bb4 | E5 . D5 . C5 Bb4 | A4 - - . . .",
      bass: "1 . . . . 5",
      comp: ". . x . x .",
      drums: { kick: "o . . . . .", hat: ". . o . o ." },
      drumLevels: { kick: 0.4, hat: 0.3 },
      voices: {
        melody: { oscillators: [{ wave: "square", level: 0.6 }, { wave: "triangle" }], gain: 0.1, attack: 0.03, decay: 0.2, sustain: 0.7, release: 0.1, cutoff: 1600, echo: 0.1 },
        bass: { oscillators: [{ wave: "sine" }, { wave: "triangle", ratio: 2, level: 0.3 }], gain: 0.25, attack: 0.004, decay: 0.12, sustain: 0, release: 0.1, cutoff: 1200 },
        comp: { oscillators: [{ wave: "triangle" }], gain: 0.045, attack: 0.003, decay: 0.1, sustain: 0, release: 0.08, cutoff: 3000 }
      }
    }
  };

  // ───────────────────────────────────────────── lecture des partitions

  const SEMITONES = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const DEGREES = { 1: 0, 3: 1, 5: 2 };

  function noteToMidi(name) {
    const match = /^([A-G])(#|b)?(\d)$/.exec(name);
    if (!match) throw new Error("Note inconnue : " + name);
    const accidental = match[2] === "#" ? 1 : match[2] === "b" ? -1 : 0;
    return 12 * (Number(match[3]) + 1) + SEMITONES[match[1]] + accidental;
  }

  function midiToFrequency(midi) {
    return 440 * Math.pow(2, (midi - 69) / 12);
  }

  function splitTokens(line) {
    return line.split(/\s+/).filter(function (token) { return token && token !== "|"; });
  }

  // Renvoie un tableau indexé par pas : { value, steps } au début de chaque note, null ailleurs.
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

  // Une partie d'une seule mesure est répétée ; sinon elle doit couvrir tout le morceau.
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

  function bassNote(chord, degree) {
    if (degree === "8") return chord[0];
    if (!(degree in DEGREES)) throw new Error("Degré de basse inconnu : " + degree);
    return chord[DEGREES[degree]] - 12;
  }

  function compileTrack(id, definition) {
    const chords = definition.chords.split("|").map(function (chord) { return splitTokens(chord).map(noteToMidi); });
    const length = chords.length * definition.stepsPerBar;
    const stepsPerBar = definition.stepsPerBar;
    const chordAt = function (step) { return chords[Math.floor(step / stepsPerBar)]; };

    const melody = parsePart(id, "melody", definition.melody, stepsPerBar, length).map(function (event) {
      return event && { midi: noteToMidi(event.value), steps: event.steps };
    });
    const bass = parsePart(id, "bass", definition.bass, stepsPerBar, length).map(function (event, step) {
      return event && { midi: bassNote(chordAt(step), event.value), steps: event.steps };
    });
    const comp = parsePart(id, "comp", definition.comp, stepsPerBar, length).map(function (event, step) {
      return event && { chord: chordAt(step), steps: event.steps };
    });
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
      bass: bass,
      comp: comp,
      drums: drums
    });
  }

  const COMPILED = {};
  Object.keys(TRACKS).forEach(function (id) { COMPILED[id] = compileTrack(id, TRACKS[id]); });

  // ───────────────────────────────────────────── synthèse

  function createRoomImpulse(ctx, seconds) {
    const length = Math.floor(ctx.sampleRate * seconds);
    const buffer = ctx.createBuffer(2, length, ctx.sampleRate);
    for (let channel = 0; channel < 2; channel++) {
      const data = buffer.getChannelData(channel);
      for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, 2.5);
    }
    return buffer;
  }

  // Bus de sortie : entrée vers le maître, envoi de réverbération et ligne d'écho ({ input, echo }).
  function createBus(target, reverbAmount, echoTime) {
    const ctx = target.ctx;
    const input = ctx.createGain();
    input.connect(target.master);
    const reverbSend = ctx.createGain();
    reverbSend.gain.value = reverbAmount;
    input.connect(reverbSend).connect(target.reverb);
    const echo = ctx.createGain();
    const delay = ctx.createDelay(1);
    delay.delayTime.value = echoTime;
    const echoFilter = ctx.createBiquadFilter();
    echoFilter.type = "lowpass";
    echoFilter.frequency.value = 2500;
    const feedback = ctx.createGain();
    feedback.gain.value = 0.35;
    echo.connect(delay).connect(echoFilter).connect(feedback).connect(delay);
    echoFilter.connect(input);
    return { input: input, echo: echo };
  }

  function createEngine(ctx) {
    const compressor = ctx.createDynamicsCompressor();
    compressor.threshold.value = -18;
    compressor.ratio.value = 3;
    const master = ctx.createGain();
    master.gain.value = pref.volume;
    master.connect(compressor).connect(ctx.destination);
    const reverb = ctx.createConvolver();
    reverb.buffer = createRoomImpulse(ctx, 2.5);
    reverb.connect(master);
    const noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const noiseData = noise.getChannelData(0);
    for (let i = 0; i < noiseData.length; i++) noiseData[i] = Math.random() * 2 - 1;
    const created = { ctx: ctx, master: master, reverb: reverb, noise: noise };
    created.effects = createBus(created, 0.2, 0.18);
    created.effects.input.gain.value = pref.effets ? 1 : 0;
    return created;
  }

  function playVoice(destination, voice, midi, time, duration) {
    const ctx = engine.ctx;
    const frequency = midiToFrequency(midi);
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(voice.cutoff * (voice.cutoffEnvelope || 1), time);
    if (voice.cutoffEnvelope) filter.frequency.setTargetAtTime(voice.cutoff, time, voice.decay);
    const envelope = ctx.createGain();
    envelope.gain.setValueAtTime(0.0001, time);
    envelope.gain.linearRampToValueAtTime(voice.gain, time + voice.attack);
    envelope.gain.setTargetAtTime(voice.gain * voice.sustain, time + voice.attack, voice.decay);
    envelope.gain.setTargetAtTime(0.0001, time + Math.max(duration, voice.attack), voice.release / 3);
    filter.connect(envelope).connect(destination.input);
    if (voice.echo) {
      const send = ctx.createGain();
      send.gain.value = voice.echo;
      envelope.connect(send).connect(destination.echo);
    }
    const stopTime = time + Math.max(duration, voice.attack) + voice.release * 2;
    voice.oscillators.forEach(function (layer) {
      const oscillator = ctx.createOscillator();
      oscillator.type = layer.wave;
      oscillator.frequency.value = frequency * (layer.ratio || 1);
      oscillator.detune.value = layer.detune || 0;
      const level = ctx.createGain();
      level.gain.value = layer.level === undefined ? 1 : layer.level;
      oscillator.connect(level).connect(filter);
      oscillator.start(time);
      oscillator.stop(stopTime);
    });
  }

  function playNoise(destination, time, length, filterType, frequency, gain) {
    const ctx = engine.ctx;
    const source = ctx.createBufferSource();
    source.buffer = engine.noise;
    const filter = ctx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.value = frequency;
    const envelope = ctx.createGain();
    envelope.gain.setValueAtTime(gain, time);
    envelope.gain.exponentialRampToValueAtTime(0.0001, time + length);
    source.connect(filter).connect(envelope).connect(destination.input);
    source.start(time, Math.random() * 0.5);
    source.stop(time + length + 0.02);
  }

  const DRUMS = {
    kick: function (destination, time, gain) {
      const ctx = engine.ctx;
      const oscillator = ctx.createOscillator();
      oscillator.frequency.setValueAtTime(150, time);
      oscillator.frequency.exponentialRampToValueAtTime(45, time + 0.12);
      const envelope = ctx.createGain();
      envelope.gain.setValueAtTime(gain * 0.5, time);
      envelope.gain.exponentialRampToValueAtTime(0.0001, time + 0.35);
      oscillator.connect(envelope).connect(destination.input);
      oscillator.start(time);
      oscillator.stop(time + 0.4);
    },
    snare: function (destination, time, gain) {
      playNoise(destination, time, 0.15, "highpass", 1500, gain * 0.25);
      playVoice(destination, { oscillators: [{ wave: "triangle" }], gain: gain * 0.12, attack: 0.002, decay: 0.03, sustain: 0, release: 0.05, cutoff: 3000 }, 55, time, 0.04);
    },
    hat: function (destination, time, gain) {
      playNoise(destination, time, 0.04, "highpass", 7000, gain * 0.12);
    }
  };

  function playStep(session, step, time) {
    const track = session.track;
    const start = time + (step % 2 ? track.swing * track.stepDuration : 0);
    const seconds = function (steps) { return steps * track.stepDuration; };
    const melody = track.melody[step];
    const bass = track.bass[step];
    const comp = track.comp[step];
    if (melody) playVoice(session, track.voices.melody, melody.midi, start, seconds(melody.steps) * 0.9);
    if (bass) playVoice(session, track.voices.bass, bass.midi, start, seconds(bass.steps) * 0.9);
    if (comp) comp.chord.forEach(function (midi) { playVoice(session, track.voices.comp, midi, start, seconds(comp.steps) * 0.9); });
    Object.keys(track.drums).forEach(function (kind) {
      const velocity = track.drums[kind][step];
      if (velocity) DRUMS[kind](session, start, velocity * track.drumLevels[kind]);
    });
  }

  // ───────────────────────────────────────────── effets sonores

  const FX_VOICES = {
    coin: { oscillators: [{ wave: "square" }], gain: 0.06, attack: 0.002, decay: 0.15, sustain: 0, release: 0.1, cutoff: 5000 },
    brass: { oscillators: [{ wave: "sawtooth", detune: -6 }, { wave: "sawtooth", detune: 6 }], gain: 0.05, attack: 0.02, decay: 0.3, sustain: 0.5, release: 0.15, cutoff: 1800, cutoffEnvelope: 2 },
    bell: { oscillators: [{ wave: "sine" }, { wave: "sine", ratio: 2, level: 0.3 }, { wave: "sine", ratio: 3.01, level: 0.12 }], gain: 0.12, attack: 0.003, decay: 0.4, sustain: 0, release: 0.4, cutoff: 8000, echo: 0.3 },
    pluck: { oscillators: [{ wave: "triangle" }], gain: 0.14, attack: 0.002, decay: 0.15, sustain: 0, release: 0.1, cutoff: 6000 },
    sad: { oscillators: [{ wave: "triangle" }, { wave: "square", level: 0.2 }], gain: 0.12, attack: 0.02, decay: 0.3, sustain: 0.6, release: 0.2, cutoff: 1400 },
    buzz: { oscillators: [{ wave: "square" }], gain: 0.05, attack: 0.005, decay: 0.1, sustain: 0.8, release: 0.05, cutoff: 900 }
  };

  // Bruit filtré dont la fréquence balaie de `from` à `to` : le « whoosh » d'un coup de griffe.
  function playSweep(destination, time, length, from, to, gain) {
    const ctx = engine.ctx;
    const source = ctx.createBufferSource();
    source.buffer = engine.noise;
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.Q.value = 1.5;
    filter.frequency.setValueAtTime(from, time);
    filter.frequency.exponentialRampToValueAtTime(to, time + length);
    const envelope = ctx.createGain();
    envelope.gain.setValueAtTime(0.0001, time);
    envelope.gain.exponentialRampToValueAtTime(gain, time + length * 0.7);
    envelope.gain.exponentialRampToValueAtTime(0.0001, time + length);
    source.connect(filter).connect(envelope).connect(destination.input);
    source.start(time, Math.random() * 0.5);
    source.stop(time + length + 0.02);
  }

  // Note qui glisse d'une hauteur à l'autre : le grognement de la riposte ennemie.
  function playSlide(destination, time, length, fromMidi, toMidi, gain) {
    const ctx = engine.ctx;
    const oscillator = ctx.createOscillator();
    oscillator.type = "sawtooth";
    oscillator.frequency.setValueAtTime(midiToFrequency(fromMidi), time);
    oscillator.frequency.exponentialRampToValueAtTime(midiToFrequency(toMidi), time + length);
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 900;
    const envelope = ctx.createGain();
    envelope.gain.setValueAtTime(0.0001, time);
    envelope.gain.linearRampToValueAtTime(gain, time + 0.02);
    envelope.gain.exponentialRampToValueAtTime(0.0001, time + length);
    oscillator.connect(filter).connect(envelope).connect(destination.input);
    oscillator.start(time);
    oscillator.stop(time + length + 0.02);
  }

  // notes : [nom, début en secondes, durée en secondes]
  function playNotes(destination, voice, time, notes) {
    notes.forEach(function (note) { playVoice(destination, voice, noteToMidi(note[0]), time + note[1], note[2]); });
  }

  const EFFECTS = {
    "combat-debut": function (bus, t) {
      DRUMS.kick(bus, t, 1);
      DRUMS.kick(bus, t + 0.15, 0.8);
      playNotes(bus, FX_VOICES.brass, t + 0.3, [["A3", 0, 0.45], ["E4", 0, 0.45], ["A4", 0, 0.45]]);
    },
    coup: function (bus, t) {
      playSweep(bus, t, 0.18, 800, 6000, 0.3);
      DRUMS.kick(bus, t + 0.12, 1);
      playNotes(bus, FX_VOICES.pluck, t + 0.13, [["E6", 0, 0.1]]);
    },
    "coup-faible": function (bus, t) {
      playSweep(bus, t, 0.18, 600, 2500, 0.15);
      DRUMS.kick(bus, t + 0.12, 0.5);
    },
    riposte: function (bus, t) {
      playSlide(bus, t, 0.3, 62, 38, 0.14);
      playNoise(bus, t, 0.2, "lowpass", 400, 0.5);
    },
    soin: function (bus, t) {
      playNotes(bus, FX_VOICES.bell, t, [["C6", 0, 0.3], ["E6", 0.07, 0.3], ["G6", 0.14, 0.3], ["C7", 0.21, 0.5]]);
    },
    relance: function (bus, t) {
      for (let i = 0; i < 5; i++) playNoise(bus, t + i * 0.045 + Math.random() * 0.015, 0.03, "bandpass", 3000, 0.25);
      playNotes(bus, FX_VOICES.pluck, t + 0.27, [["A5", 0, 0.1]]);
    },
    victoire: function (bus, t) {
      playNotes(bus, FX_VOICES.coin, t, [["G4", 0, 0.09], ["C5", 0.1, 0.09], ["E5", 0.2, 0.09], ["G5", 0.3, 0.09]]);
      playNotes(bus, FX_VOICES.brass, t + 0.45, [["C4", 0, 0.8], ["E4", 0, 0.8], ["G4", 0, 0.8], ["C5", 0, 0.8]]);
    },
    "victoire-boss": function (bus, t) {
      EFFECTS.victoire(bus, t);
      EFFECTS.soin(bus, t + 1);
      playNotes(bus, FX_VOICES.brass, t + 1.3, [["F4", 0, 0.25], ["A4", 0, 0.25], ["G4", 0.3, 1], ["B4", 0.3, 1], ["D5", 0.3, 1], ["G5", 0.3, 1]]);
    },
    defaite: function (bus, t) {
      playNotes(bus, FX_VOICES.sad, t, [["G4", 0, 0.25], ["F#4", 0.3, 0.25], ["F4", 0.6, 0.25], ["E4", 0.9, 0.8]]);
    },
    marchandage: function (bus, t) {
      playNotes(bus, FX_VOICES.bell, t, [["E6", 0, 0.3], ["C6", 0.18, 0.5]]);
    },
    achat: function (bus, t) {
      DRUMS.hat(bus, t, 1);
      playNotes(bus, FX_VOICES.coin, t, [["B5", 0, 0.08], ["E6", 0.08, 0.4]]);
    },
    "achat-supplement": function (bus, t) {
      EFFECTS.achat(bus, t);
      playNotes(bus, FX_VOICES.sad, t + 0.3, [["G3", 0, 0.2], ["F#3", 0.25, 0.2], ["F3", 0.5, 0.5]]);
    },
    "achat-refuse": function (bus, t) {
      playNotes(bus, FX_VOICES.buzz, t, [["C3", 0, 0.14], ["C3", 0.18, 0.22]]);
    }
  };

  // ───────────────────────────────────────────── lecture

  const pref = { musique: true, effets: true, volume: 0.5 };
  try { Object.assign(pref, JSON.parse(root.localStorage.getItem(PREF_KEY) || "{}")); } catch (error) { /* préférences absentes ou illisibles */ }

  let engine = null;
  let session = null;
  let requestedTrackId = null;

  function savePrefs() {
    try { root.localStorage.setItem(PREF_KEY, JSON.stringify(pref)); } catch (error) { /* stockage indisponible */ }
  }

  function createSession(track) {
    const startTime = engine.ctx.currentTime + 0.05;
    const bus = createBus(engine, track.reverb, track.echoTime);
    bus.input.gain.setValueAtTime(0.0001, startTime);
    bus.input.gain.exponentialRampToValueAtTime(1, startTime + FADE_IN_SECONDS);
    return { track: track, input: bus.input, echo: bus.echo, step: 0, nextTime: startTime, timer: null };
  }

  function schedule(current) {
    const now = engine.ctx.currentTime;
    // Après une suspension (onglet caché), on reprend sans rattraper les pas manqués.
    if (current.nextTime < now) current.nextTime = now + 0.05;
    while (current.nextTime < now + LOOKAHEAD_SECONDS) {
      playStep(current, current.step, current.nextTime);
      current.step = (current.step + 1) % current.track.length;
      current.nextTime += current.track.stepDuration;
    }
  }

  function startTrack(id) {
    stopTrack();
    const current = createSession(COMPILED[id]);
    session = current;
    schedule(current);
    current.timer = root.setInterval(function () { schedule(current); }, SCHEDULER_INTERVAL_MS);
  }

  function stopTrack() {
    const current = session;
    if (!current) return;
    session = null;
    root.clearInterval(current.timer);
    const now = engine.ctx.currentTime;
    current.input.gain.cancelScheduledValues(now);
    current.input.gain.setValueAtTime(Math.max(0.0001, current.input.gain.value), now);
    current.input.gain.exponentialRampToValueAtTime(0.0001, now + FADE_OUT_SECONDS);
    root.setTimeout(function () { current.input.disconnect(); }, (FADE_OUT_SECONDS + 0.5) * 1000);
  }

  function play(id) {
    if (!COMPILED[id]) throw new Error("Morceau inconnu : " + id);
    requestedTrackId = id;
    if (!engine || !pref.musique) return;
    if (session && session.track.id === id) return;
    startTrack(id);
  }

  function unlock(event) {
    if (!engine) {
      const AudioContextClass = root.AudioContext || root.webkitAudioContext;
      if (!AudioContextClass) return;
      engine = createEngine(new AudioContextClass());
    }
    if (engine.ctx.state === "suspended" && !root.document.hidden) engine.ctx.resume();
    // Le bouton de musique décide lui-même : ne pas lancer la musique pour qu'il la coupe aussitôt.
    const isMusicToggle = event.target && event.target.closest && event.target.closest('[data-action="toggle-music"]');
    if (!isMusicToggle && pref.musique && requestedTrackId) play(requestedTrackId);
  }

  if (root.document) {
    root.addEventListener("pointerdown", unlock, { capture: true });
    root.addEventListener("keydown", unlock, { capture: true });
    // Onglet caché : le contexte est suspendu, l'horloge audio s'arrête et aucune note ne s'empile.
    root.document.addEventListener("visibilitychange", function () {
      if (!engine) return;
      if (root.document.hidden) engine.ctx.suspend();
      else engine.ctx.resume();
    });
  }

  const api = {
    tracks: Object.keys(TRACKS).map(function (id) { return { id: id, title: TRACKS[id].title }; }),
    // Demande un morceau ; il démarre dès que le son est débloqué et que la musique est active.
    play: play,
    stop: stopTrack,
    isMusicEnabled: function () { return pref.musique; },
    toggleMusic: function () {
      pref.musique = !pref.musique;
      savePrefs();
      if (!pref.musique) stopTrack();
      else if (requestedTrackId) play(requestedTrackId);
      return pref.musique;
    },
    effects: Object.keys(EFFECTS),
    // Joue un effet sonore, éventuellement après un délai (en secondes) pour l'enchaîner à un autre.
    effect: function (name, delay) {
      if (!EFFECTS[name]) throw new Error("Effet inconnu : " + name);
      if (!engine || !pref.effets) return;
      EFFECTS[name](engine.effects, engine.ctx.currentTime + 0.02 + (delay || 0));
    },
    areEffectsEnabled: function () { return pref.effets; },
    toggleEffects: function () {
      pref.effets = !pref.effets;
      savePrefs();
      if (engine) engine.effects.input.gain.setTargetAtTime(pref.effets ? 1 : 0, engine.ctx.currentTime, 0.03);
      return pref.effets;
    },
    setVolume: function (volume) {
      pref.volume = Math.max(0, Math.min(1, volume));
      savePrefs();
      if (engine) engine.master.gain.setTargetAtTime(pref.volume, engine.ctx.currentTime, 0.05);
    }
  };

  root.GameSound = api;
  if (typeof module !== "undefined" && module.exports) {
    module.exports = { tracks: api.tracks, effects: api.effects, compileTrack: compileTrack, TRACKS: TRACKS };
  }
})(typeof window !== "undefined" ? window : globalThis);
