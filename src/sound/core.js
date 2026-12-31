(function (root) {
  "use strict";

  // Moteur audio partagé : notes, bus de sortie, voix synthétisées, bruit et percussions.
  // Les morceaux (soundtracks/) et les effets (effects/) s'enregistrent dans GameSoundParts ;
  // index.js assemble le tout et expose l'API publique GameSound.

  // Espace de noms partagé entre les fichiers du dossier sound/.
  const parts = root.GameSoundParts = root.GameSoundParts || { tracks: {}, effects: {} };

  // Moteur courant, créé par index.js au premier geste de l'utilisateur.
  // Les fonctions de synthèse le lisent ici plutôt que de le recevoir en paramètre.
  const audio = { engine: null };

  // ───────────────────────────────────────────── notes

  // Décalage en demi-tons de chaque lettre par rapport au Do de la même octave.
  const SEMITONES = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

  /**
   * Convertit une note écrite (par exemple « C4 », « F#5 » ou « Bb3 ») en numéro MIDI.
   * @param {string} name Nom de la note : lettre A à G, altération facultative, puis numéro d'octave.
   * @returns {number} Numéro MIDI correspondant à la hauteur.
   * @throws {Error} Si le nom de note n'est pas reconnu.
   */
  function noteToMidi(name) {
    const match = /^([A-G])(#|b)?(\d)$/.exec(name);
    if (!match) throw new Error("Note inconnue : " + name);
    const accidental = match[2] === "#" ? 1 : match[2] === "b" ? -1 : 0;
    return 12 * (Number(match[3]) + 1) + SEMITONES[match[1]] + accidental;
  }

  /**
   * Convertit un numéro MIDI en fréquence, exprimée en hertz.
   * Le numéro MIDI 69 correspond au La de référence à 440 Hz.
   * @param {number} midi Hauteur au format MIDI.
   * @returns {number} Fréquence à produire par l'oscillateur.
   */
  function midiToFrequency(midi) {
    return 440 * Math.pow(2, (midi - 69) / 12);
  }

  // ───────────────────────────────────────────── moteur et bus

  /**
   * Génère la réponse impulsionnelle d'une pièce : un bruit stéréo qui s'éteint progressivement.
   * Le convolueur s'en sert pour simuler la réverbération.
   * @param {AudioContext} ctx Contexte audio.
   * @param {number} seconds Durée de la queue de réverbération.
   * @returns {AudioBuffer} Tampon stéréo de la réponse impulsionnelle.
   */
  function createRoomImpulse(ctx, seconds) {
    const length = Math.floor(ctx.sampleRate * seconds);
    const buffer = ctx.createBuffer(2, length, ctx.sampleRate);
    for (let channel = 0; channel < 2; channel++) {
      const data = buffer.getChannelData(channel);
      for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, 2.5);
    }
    return buffer;
  }

  /**
   * Crée un bus de sortie relié au maître, avec un envoi vers la réverbération
   * et une ligne d'écho filtrée qui se réinjecte dans le bus.
   * @param {Object} target Moteur cible ({ ctx, master, reverb }).
   * @param {number} reverbAmount Proportion du signal envoyée à la réverbération (0 à 1).
   * @param {number} echoTime Délai de l'écho, en secondes.
   * @returns {{input: GainNode, echo: GainNode}} Entrée directe du bus et entrée de l'écho.
   */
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

  /**
   * Construit la chaîne audio globale : volume maître, compresseur, réverbération,
   * tampon de bruit blanc réutilisable et bus dédié aux effets sonores.
   * @param {AudioContext} ctx Contexte audio fraîchement créé.
   * @param {number} volume Volume maître initial (0 à 1).
   * @param {boolean} effectsEnabled Si faux, le bus des effets démarre muet.
   * @returns {Object} Moteur { ctx, master, reverb, noise, effects }.
   */
  function createEngine(ctx, volume, effectsEnabled) {
    const compressor = ctx.createDynamicsCompressor();
    compressor.threshold.value = -18;
    compressor.ratio.value = 3;
    const master = ctx.createGain();
    master.gain.value = volume;
    master.connect(compressor).connect(ctx.destination);
    const reverb = ctx.createConvolver();
    reverb.buffer = createRoomImpulse(ctx, 2.5);
    reverb.connect(master);
    const noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const noiseData = noise.getChannelData(0);
    for (let i = 0; i < noiseData.length; i++) noiseData[i] = Math.random() * 2 - 1;
    const created = { ctx: ctx, master: master, reverb: reverb, noise: noise };
    created.effects = createBus(created, 0.2, 0.18);
    created.effects.input.gain.value = effectsEnabled ? 1 : 0;
    return created;
  }

  // ───────────────────────────────────────────── synthèse

  /**
   * Joue une note avec un timbre donné : oscillateurs superposés, filtre passe-bas
   * et enveloppe attaque, décroissance, maintien, relâchement.
   * @param {Object} destination Bus de sortie ({ input, echo }).
   * @param {Object} voice Timbre : oscillateurs, gain, attack, decay, sustain, release, cutoff,
   * et facultativement cutoffEnvelope (ouverture du filtre à l'attaque), echo (envoi vers l'écho)
   * et vibrato ({ rate, depth, delay } : hertz, centièmes de demi-ton, secondes avant qu'il s'installe).
   * @param {number} midi Hauteur de la note au format MIDI.
   * @param {number} time Instant de départ, sur l'horloge du contexte audio.
   * @param {number} duration Durée tenue avant le relâchement, en secondes.
   */
  function playVoice(destination, voice, midi, time, duration) {
    const ctx = audio.engine.ctx;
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
    // Vibrato réservé aux notes assez longues pour l'entendre.
    let vibrato = null;
    if (voice.vibrato && duration > voice.vibrato.delay) {
      const wobble = ctx.createOscillator();
      wobble.frequency.value = voice.vibrato.rate;
      vibrato = ctx.createGain();
      vibrato.gain.setValueAtTime(0, time);
      vibrato.gain.setTargetAtTime(voice.vibrato.depth, time + voice.vibrato.delay, 0.15);
      wobble.connect(vibrato);
      wobble.start(time);
      wobble.stop(stopTime);
    }
    voice.oscillators.forEach(function (layer) {
      const oscillator = ctx.createOscillator();
      oscillator.type = layer.wave;
      oscillator.frequency.value = frequency * (layer.ratio || 1);
      oscillator.detune.value = layer.detune || 0;
      const level = ctx.createGain();
      level.gain.value = layer.level === undefined ? 1 : layer.level;
      if (vibrato) vibrato.connect(oscillator.detune);
      oscillator.connect(level).connect(filter);
      oscillator.start(time);
      oscillator.stop(stopTime);
    });
  }

  /**
   * Joue une courte phrase de notes avec le même timbre.
   * @param {Object} destination Bus de sortie.
   * @param {Object} voice Timbre utilisé pour toutes les notes.
   * @param {number} time Instant de départ de la phrase.
   * @param {Array<[string, number, number]>} notes Liste de [nom, début en secondes, durée en secondes].
   */
  function playNotes(destination, voice, time, notes) {
    notes.forEach(function (note) { playVoice(destination, voice, noteToMidi(note[0]), time + note[1], note[2]); });
  }

  /**
   * Joue une rafale de bruit filtré qui s'éteint rapidement (caisse claire, charleston, impact).
   * @param {Object} destination Bus de sortie.
   * @param {number} time Instant de départ.
   * @param {number} length Durée du son, en secondes.
   * @param {BiquadFilterType} filterType Type de filtre (« highpass », « lowpass », « bandpass »...).
   * @param {number} frequency Fréquence du filtre, en hertz.
   * @param {number} gain Volume au départ.
   */
  function playNoise(destination, time, length, filterType, frequency, gain) {
    const engine = audio.engine;
    const source = engine.ctx.createBufferSource();
    source.buffer = engine.noise;
    const filter = engine.ctx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.value = frequency;
    const envelope = engine.ctx.createGain();
    envelope.gain.setValueAtTime(gain, time);
    envelope.gain.exponentialRampToValueAtTime(0.0001, time + length);
    source.connect(filter).connect(envelope).connect(destination.input);
    source.start(time, Math.random() * 0.5);
    source.stop(time + length + 0.02);
  }

  /**
   * Bruit filtré dont la fréquence balaie de `from` à `to` : le « whoosh » d'un coup de griffe.
   * @param {Object} destination Bus de sortie.
   * @param {number} time Instant de départ.
   * @param {number} length Durée du balayage, en secondes.
   * @param {number} from Fréquence de départ du filtre, en hertz.
   * @param {number} to Fréquence d'arrivée du filtre, en hertz.
   * @param {number} gain Volume maximal, atteint aux deux tiers du balayage.
   */
  function playSweep(destination, time, length, from, to, gain) {
    const engine = audio.engine;
    const source = engine.ctx.createBufferSource();
    source.buffer = engine.noise;
    const filter = engine.ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.Q.value = 1.5;
    filter.frequency.setValueAtTime(from, time);
    filter.frequency.exponentialRampToValueAtTime(to, time + length);
    const envelope = engine.ctx.createGain();
    envelope.gain.setValueAtTime(0.0001, time);
    envelope.gain.exponentialRampToValueAtTime(gain, time + length * 0.7);
    envelope.gain.exponentialRampToValueAtTime(0.0001, time + length);
    source.connect(filter).connect(envelope).connect(destination.input);
    source.start(time, Math.random() * 0.5);
    source.stop(time + length + 0.02);
  }

  /**
   * Note qui glisse d'une hauteur à l'autre : le grognement de la riposte ennemie.
   * @param {Object} destination Bus de sortie.
   * @param {number} time Instant de départ.
   * @param {number} length Durée du glissement, en secondes.
   * @param {number} fromMidi Note MIDI de départ.
   * @param {number} toMidi Note MIDI d'arrivée.
   * @param {number} gain Volume maximal.
   */
  function playSlide(destination, time, length, fromMidi, toMidi, gain) {
    const ctx = audio.engine.ctx;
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

  // Percussions synthétisées, utilisées par les morceaux et par les effets.
  // Chacune reçoit (bus de sortie, instant de départ, volume).
  const DRUMS = {
    // Grosse caisse : sinus dont la hauteur chute rapidement de 150 Hz à 45 Hz.
    kick: function (destination, time, gain) {
      const ctx = audio.engine.ctx;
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
    // Caisse claire : bruit aigu et court, doublé d'une note grave pour le corps.
    snare: function (destination, time, gain) {
      playNoise(destination, time, 0.15, "highpass", 1500, gain * 0.25);
      playVoice(destination, { oscillators: [{ wave: "triangle" }], gain: gain * 0.12, attack: 0.002, decay: 0.03, sustain: 0, release: 0.05, cutoff: 3000 }, 55, time, 0.04);
    },
    // Charleston : bruit très aigu et très bref.
    hat: function (destination, time, gain) {
      playNoise(destination, time, 0.04, "highpass", 7000, gain * 0.12);
    }
  };

  // Timbres partagés par les effets sonores, au même format que les voix des morceaux.
  const FX_VOICES = {
    coin: { oscillators: [{ wave: "square" }], gain: 0.06, attack: 0.002, decay: 0.15, sustain: 0, release: 0.1, cutoff: 5000 },
    brass: { oscillators: [{ wave: "sawtooth", detune: -6 }, { wave: "sawtooth", detune: 6 }], gain: 0.05, attack: 0.02, decay: 0.3, sustain: 0.5, release: 0.15, cutoff: 1800, cutoffEnvelope: 2 },
    bell: { oscillators: [{ wave: "sine" }, { wave: "sine", ratio: 2, level: 0.3 }, { wave: "sine", ratio: 3.01, level: 0.12 }], gain: 0.12, attack: 0.003, decay: 0.4, sustain: 0, release: 0.4, cutoff: 8000, echo: 0.3 },
    pluck: { oscillators: [{ wave: "triangle" }], gain: 0.14, attack: 0.002, decay: 0.15, sustain: 0, release: 0.1, cutoff: 6000 },
    sad: { oscillators: [{ wave: "triangle" }, { wave: "square", level: 0.2 }], gain: 0.12, attack: 0.02, decay: 0.3, sustain: 0.6, release: 0.2, cutoff: 1400 },
    buzz: { oscillators: [{ wave: "square" }], gain: 0.05, attack: 0.005, decay: 0.1, sustain: 0.8, release: 0.05, cutoff: 900 }
  };

  parts.core = {
    audio: audio,
    noteToMidi: noteToMidi,
    midiToFrequency: midiToFrequency,
    createEngine: createEngine,
    createBus: createBus,
    playVoice: playVoice,
    playNotes: playNotes,
    playNoise: playNoise,
    playSweep: playSweep,
    playSlide: playSlide,
    DRUMS: DRUMS,
    FX_VOICES: FX_VOICES
  };
})(typeof window !== "undefined" ? window : globalThis);
