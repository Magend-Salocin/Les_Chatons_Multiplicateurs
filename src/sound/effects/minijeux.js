(function (root) {
  "use strict";

  // Petits sons d'interaction des mini-jeux : gestes, cartes, cale, route et forge.
  // Ils reviennent souvent : ils restent courts et plus doux que les effets de victoire, de défaite ou de combat.
  const parts = root.GameSoundParts;
  const core = parts.core;
  const effects = parts.effects;
  const voices = core.FX_VOICES;

  const SOFT = Object.assign({}, voices.pluck, { gain: 0.07 });
  const WOOD = { oscillators: [{ wave: "triangle" }], gain: 0.16, attack: 0.001, decay: 0.04, sustain: 0, release: 0.04, cutoff: 1800 };
  // Partiels désaccordés : le tintement d'une enclume.
  const ANVIL = { oscillators: [{ wave: "sine" }, { wave: "sine", ratio: 2.76, level: 0.5 }, { wave: "sine", ratio: 5.4, level: 0.25 }], gain: 0.13, attack: 0.001, decay: 0.18, sustain: 0, release: 0.3, cutoff: 9000, echo: 0.15 };
  const HORN = { oscillators: [{ wave: "sawtooth", detune: -5 }, { wave: "sawtooth", detune: 5 }], gain: 0.05, attack: 0.08, decay: 0.3, sustain: 0.8, release: 0.3, cutoff: 700 };

  // ───────────────────────────────────────────── gestes communs

  // Bouton touché.
  effects["mini-appui"] = function (bus, t) {
    core.playNotes(bus, WOOD, t, [["A5", 0, 0.03]]);
  };

  // Déplacement d'un côté ou de l'autre.
  effects["mini-glisse"] = function (bus, t) {
    core.playSweep(bus, t, 0.09, 900, 2200, 0.4);
  };

  effects["mini-depart"] = function (bus, t) {
    core.playNotes(bus, SOFT, t, [["G5", 0, 0.06], ["C6", 0.08, 0.1]]);
  };

  // Erreur sans gravité : deux notes qui descendent doucement.
  effects["mini-rate"] = function (bus, t) {
    core.playNotes(bus, SOFT, t, [["E5", 0, 0.1], ["C5", 0.12, 0.16]]);
  };

  effects["mini-etoile"] = function (bus, t) {
    core.playNotes(bus, Object.assign({}, voices.bell, { gain: 0.08 }), t, [["E6", 0, 0.08], ["B6", 0.05, 0.2]]);
  };

  // Attention : la cale est presque pleine, l'acier brûle.
  effects["mini-alerte"] = function (bus, t) {
    core.playNotes(bus, voices.coin, t, [["A5", 0, 0.07], ["A5", 0.14, 0.1]]);
  };

  // Les dernières secondes.
  effects["mini-tic"] = function (bus, t) {
    core.playNotes(bus, WOOD, t, [["E6", 0, 0.02]]);
  };

  // ───────────────────────────────────────────── mosaïque

  // Souris rentrée au terrier.
  effects["mini-terrier"] = function (bus, t) {
    core.playNotes(bus, SOFT, t, [["D6", 0, 0.04], ["A5", 0.05, 0.05], ["E5", 0.1, 0.06]]);
  };

  // Les souris attendent : une petite question.
  effects["mini-attente"] = function (bus, t) {
    core.playNotes(bus, SOFT, t, [["C6", 0, 0.08], ["F6", 0.12, 0.14]]);
  };

  // ───────────────────────────────────────────── cargaison

  effects["mini-tourne"] = function (bus, t) {
    core.playNotes(bus, SOFT, t, [["E5", 0, 0.03], ["B5", 0.035, 0.04]]);
  };

  // Pelotes posées sur le bois de la cale.
  effects["mini-pose"] = function (bus, t) {
    core.playNoise(bus, t, 0.07, "lowpass", 500, 0.35);
    core.playNotes(bus, WOOD, t, [["E4", 0, 0.04]]);
  };

  // Réaction en chaîne, par-dessus la clochette du lot.
  effects["mini-chaine"] = function (bus, t) {
    core.playNotes(bus, voices.bell, t, [["G6", 0, 0.1], ["C7", 0.07, 0.1], ["E7", 0.14, 0.25]]);
  };

  // Corne du bateau qui part.
  effects["mini-corne"] = function (bus, t) {
    core.playNotes(bus, HORN, t, [["F3", 0, 0.7], ["C4", 0, 0.7]]);
  };

  // ───────────────────────────────────────────── livraison

  effects["mini-turbo"] = function (bus, t) {
    core.playSweep(bus, t, 0.45, 500, 4500, 0.2);
    core.playNotes(bus, SOFT, t, [["C5", 0, 0.05], ["G5", 0.07, 0.05], ["C6", 0.14, 0.12]]);
  };

  effects["mini-flaque"] = function (bus, t) {
    core.playSweep(bus, t, 0.22, 2600, 500, 0.3);
    core.playNotes(bus, SOFT, t + 0.08, [["D5", 0, 0.03], ["A5", 0.05, 0.04]]);
  };

  // Souris bousculée : un couinement.
  effects["mini-couic"] = function (bus, t) {
    core.playNotes(bus, voices.pluck, t, [["E7", 0, 0.04], ["B6", 0.06, 0.06]]);
  };

  // ───────────────────────────────────────────── cartes

  effects["mini-carte"] = function (bus, t) {
    core.playNoise(bus, t, 0.05, "highpass", 3500, 0.32);
  };

  effects["mini-carte-posee"] = function (bus, t) {
    core.playNoise(bus, t, 0.05, "bandpass", 1600, 0.3);
    core.playNotes(bus, WOOD, t, [["A4", 0, 0.04]]);
  };

  effects["mini-lieu-pris"] = function (bus, t) {
    core.playNotes(bus, voices.pluck, t, [["G5", 0, 0.07], ["B5", 0.07, 0.07], ["D6", 0.14, 0.16]]);
  };

  effects["mini-lieu-perdu"] = function (bus, t) {
    core.playNotes(bus, SOFT, t, [["A4", 0, 0.1], ["F4", 0.12, 0.18]]);
  };

  // Croquettes récoltées.
  effects["mini-recolte"] = function (bus, t) {
    for (let i = 0; i < 4; i++) core.playNoise(bus, t + i * 0.05, 0.03, "bandpass", 2400 + i * 300, 0.4);
  };

  effects["mini-tour"] = function (bus, t) {
    core.playNotes(bus, SOFT, t, [["C6", 0, 0.08], ["E6", 0.1, 0.14]]);
  };

  // ───────────────────────────────────────────── forge

  // Une poussée du soufflet, relancée tant qu'on le tient.
  effects["mini-soufflet"] = function (bus, t) {
    core.playSweep(bus, t, 0.4, 250, 700, 0.6);
  };

  effects["mini-chaud"] = function (bus, t) {
    core.playNotes(bus, voices.bell, t, [["A5", 0, 0.2]]);
  };

  effects["mini-enclume"] = function (bus, t) {
    core.playNoise(bus, t, 0.03, "highpass", 3000, 0.2);
    core.playNotes(bus, ANVIL, t, [["A5", 0, 0.12]]);
  };

  effects["mini-enclume-parfaite"] = function (bus, t) {
    effects["mini-enclume"](bus, t);
    core.playNotes(bus, ANVIL, t, [["E6", 0.02, 0.2]]);
  };

  // Coup mal placé ou acier trop froid : un choc étouffé.
  effects["mini-enclume-sourde"] = function (bus, t) {
    core.playNoise(bus, t, 0.08, "lowpass", 700, 0.35);
    core.playNotes(bus, WOOD, t, [["C4", 0, 0.05]]);
  };

  // Acier plongé dans l'eau.
  effects["mini-vapeur"] = function (bus, t) {
    core.playNoise(bus, t, 1.1, "highpass", 2500, 0.22);
    core.playSweep(bus, t, 0.3, 2000, 400, 0.2);
  };

  effects["mini-frotte"] = function (bus, t) {
    core.playSweep(bus, t, 0.1, 2500, 5000, 0.32);
  };
})(typeof window !== "undefined" ? window : globalThis);
