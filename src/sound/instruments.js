(function (root) {
  "use strict";

  // Instruments partagés par les morceaux : voices: { melody: play.violon, comp: play.cordes… }.
  // louder(instrument, 1.3) : le même, joué plus fort.
  const saw = function (spread, more) {
    return [{ wave: "sawtooth", detune: -spread }, { wave: "sawtooth", detune: spread }].concat(more || []);
  };

  const play = {
    // Cordes frottées
    violon: { oscillators: saw(5, [{ wave: "triangle", level: 0.5 }]), gain: 0.045, attack: 0.07, decay: 0.2, sustain: 0.85, release: 0.3, cutoff: 3000, cutoffEnvelope: 1.3, echo: 0.16, vibrato: { rate: 5.4, depth: 14, delay: 0.22 } },
    violoncelle: { oscillators: saw(4, [{ wave: "triangle", level: 0.8 }]), gain: 0.06, attack: 0.1, decay: 0.3, sustain: 0.85, release: 0.4, cutoff: 1300, cutoffEnvelope: 1.4, echo: 0.1, vibrato: { rate: 4.8, depth: 12, delay: 0.28 } },
    cordes: { oscillators: saw(9), gain: 0.014, attack: 0.5, decay: 0.8, sustain: 0.9, release: 0.9, cutoff: 1500 },
    // Cordes pincées et frappées
    pizzicato: { oscillators: [{ wave: "triangle" }, { wave: "sawtooth", level: 0.2 }], gain: 0.13, attack: 0.003, decay: 0.09, sustain: 0, release: 0.08, cutoff: 1700, cutoffEnvelope: 2, echo: 0.08 },
    contrebasse: { oscillators: [{ wave: "triangle" }, { wave: "sine", level: 0.6 }], gain: 0.2, attack: 0.006, decay: 0.35, sustain: 0.05, release: 0.15, cutoff: 700 },
    guitare: { oscillators: [{ wave: "triangle" }, { wave: "sine", ratio: 2, level: 0.35 }, { wave: "square", level: 0.06 }], gain: 0.06, attack: 0.003, decay: 0.3, sustain: 0, release: 0.15, cutoff: 2400, cutoffEnvelope: 2.5, echo: 0.08 },
    harpe: { oscillators: [{ wave: "triangle" }, { wave: "sine", ratio: 2, level: 0.4 }, { wave: "sine", ratio: 3, level: 0.1 }], gain: 0.07, attack: 0.003, decay: 0.5, sustain: 0, release: 0.5, cutoff: 4200, echo: 0.25 },
    piano: { oscillators: [{ wave: "triangle" }, { wave: "sine", ratio: 2, level: 0.45 }, { wave: "sine", ratio: 3, level: 0.18 }, { wave: "sine", ratio: 4.02, level: 0.07 }], gain: 0.12, attack: 0.004, decay: 0.55, sustain: 0.08, release: 0.35, cutoff: 3200, cutoffEnvelope: 2, echo: 0.1 },
    // Vents
    flute: { oscillators: [{ wave: "sine" }, { wave: "triangle", level: 0.35 }, { wave: "sine", ratio: 2, level: 0.12 }], gain: 0.1, attack: 0.05, decay: 0.2, sustain: 0.8, release: 0.2, cutoff: 3600, echo: 0.25, vibrato: { rate: 5, depth: 9, delay: 0.25 } },
    clarinette: { oscillators: [{ wave: "square", level: 0.5 }, { wave: "sine", level: 0.8 }], gain: 0.065, attack: 0.03, decay: 0.15, sustain: 0.8, release: 0.12, cutoff: 1500, echo: 0.12 },
    cor: { oscillators: saw(3, [{ wave: "sine", level: 0.9 }]), gain: 0.06, attack: 0.09, decay: 0.3, sustain: 0.8, release: 0.3, cutoff: 950, cutoffEnvelope: 1.5, echo: 0.22 },
    accordeon: { oscillators: saw(8, [{ wave: "square", ratio: 2, level: 0.15 }]), gain: 0.04, attack: 0.03, decay: 0.1, sustain: 0.85, release: 0.1, cutoff: 2300, echo: 0.08 },
    // Claviers et lames
    celesta: { oscillators: [{ wave: "sine" }, { wave: "sine", ratio: 4, level: 0.2 }, { wave: "sine", ratio: 2, level: 0.15 }], gain: 0.13, attack: 0.003, decay: 0.45, sustain: 0, release: 0.5, cutoff: 7000, echo: 0.35 },
    marimba: { oscillators: [{ wave: "sine" }, { wave: "sine", ratio: 3.9, level: 0.2 }], gain: 0.17, attack: 0.002, decay: 0.16, sustain: 0, release: 0.12, cutoff: 4000, echo: 0.25 }
  };

  function louder(instrument, factor) { return Object.assign({}, instrument, { gain: instrument.gain * factor }); }

  root.GameSoundParts.instruments = { play: play, louder: louder };
})(typeof window !== "undefined" ? window : globalThis);
