(function (root) {
  "use strict";

  // Babillage des personnages : une petite note par syllabe, comme une voix de jeu vidéo.
  // La hauteur dépend de la voyelle : une même phrase donne toujours le même babillage.

  const parts = root.GameSoundParts;
  const core = parts.core;

  // Une phrase longue ne babille pas plus de ce nombre de syllabes.
  const MAX_SYLLABLES = 14;
  // Écart entre deux syllabes, en secondes.
  const SYLLABLE_GAP = 0.075;
  // Décalage de hauteur (en demi-tons) selon la voyelle de la syllabe.
  const VOWEL_OFFSETS = { a: 0, e: 2, i: 5, o: -2, u: -4, y: 4 };
  // Note de base de chaque voix, au format MIDI : les chatons parlent aigu.
  const VOICE_PITCH = { cat: 76, merchant: 67 };

  const CHIRP = { oscillators: [{ wave: "triangle" }, { wave: "square", level: 0.15 }], gain: 0.11, attack: 0.004, decay: 0.04, sustain: 0.35, release: 0.03, cutoff: 2600 };

  /**
   * Découpe un texte en syllabes approximatives et renvoie la note de chacune.
   * @param {string} text Phrase prononcée.
   * @param {string} voice Voix utilisée (« cat » ou « merchant »).
   * @returns {Array<{ midi: number, start: number }>} Notes à jouer, dans l'ordre.
   */
  function babbleNotes(text, voice) {
    const base = VOICE_PITCH[voice] || VOICE_PITCH.cat;
    const plain = String(text).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
    const vowels = plain.match(/[aeiouy]+/g) || [];
    return vowels.slice(0, MAX_SYLLABLES).map(function (group, index) {
      // La fin de phrase descend un peu, comme une vraie intonation.
      const fall = index === Math.min(vowels.length, MAX_SYLLABLES) - 1 ? -3 : 0;
      return { midi: base + VOWEL_OFFSETS[group[0]] + fall, start: index * SYLLABLE_GAP };
    });
  }

  /**
   * Joue le babillage d'une phrase.
   * @param {Object} bus Bus des effets sonores.
   * @param {number} time Instant de départ.
   * @param {string} text Phrase prononcée.
   * @param {string} voice Voix utilisée.
   */
  function babble(bus, time, text, voice) {
    babbleNotes(text, voice).forEach(function (note) {
      core.playVoice(bus, CHIRP, note.midi, time + note.start, SYLLABLE_GAP * 0.6);
    });
  }

  parts.voice = { babble: babble, babbleNotes: babbleNotes };
})(typeof window !== "undefined" ? window : globalThis);
