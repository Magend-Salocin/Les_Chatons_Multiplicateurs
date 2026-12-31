(function (root) {
  "use strict";

  // Musique et effets sonores synthétisés en Web Audio, sans fichier audio.
  // Les navigateurs n'ouvrent le son qu'après un geste : le contexte audio naît au premier clic ou à la première touche.
  // Les effets sonores (combat, achats) passent par un bus séparé et ont leur propre interrupteur.
  //
  // Ordre de chargement : core.js, sequencer.js, instruments.js, soundtracks/*.js, effects/*.js, puis ce fichier.

  // Sous Node (tests), charge les modules dans l'ordre que le navigateur suit via index.html.
  if (typeof module !== "undefined" && module.exports) {
    [
      "./core.js",
      "./sequencer.js",
      "./instruments.js",
      "./soundtracks/village.js",
      "./soundtracks/donjon.js",
      "./soundtracks/combat.js",
      "./soundtracks/boutique.js",
      "./soundtracks/atelier.js",
      "./soundtracks/cargaison.js",
      "./soundtracks/livraison.js",
      "./soundtracks/cartes.js",
      "./soundtracks/taverne.js",
      "./soundtracks/forge.js",
      "./soundtracks/enigmes.js",
      "./soundtracks/croquettes.js",
      "./soundtracks/lieux.js",
      "./soundtracks/tavernes.js",
      "./soundtracks/donjons.js",
      "./effects/combat.js",
      "./effects/boutique.js",
      "./effects/mosaique.js",
      "./effects/voix.js",
      "./effects/interface.js",
      "./effects/taverne.js",
      "./effects/minijeux.js"
    ].forEach(function (file) { require(file); });
  }

  // Clé du stockage local qui mémorise les réglages (musique, effets, volume).
  const PREF_KEY = "chatons-multiplicateurs-son-v1";
  // Avance avec laquelle les notes sont programmées sur l'horloge audio, en secondes.
  const LOOKAHEAD_SECONDS = 0.15;
  // Fréquence de réveil du programmateur, en millisecondes : bien inférieure à l'avance pour ne jamais manquer un pas.
  const SCHEDULER_INTERVAL_MS = 25;
  // Durées des fondus à l'entrée et à la sortie d'un morceau.
  const FADE_IN_SECONDS = 0.8;
  const FADE_OUT_SECONDS = 1.2;

  const parts = root.GameSoundParts;
  const core = parts.core;
  const sequencer = parts.sequencer;
  const TRACKS = parts.tracks;
  const EFFECTS = parts.effects;
  const audio = core.audio;

  // Morceaux compilés une fois au chargement : une partition invalide lève une erreur dès le démarrage.
  const COMPILED = {};
  Object.keys(TRACKS).forEach(function (id) { COMPILED[id] = sequencer.compileTrack(id, TRACKS[id]); });

  // Réglages par défaut, écrasés par ceux enregistrés lors d'une visite précédente.
  const pref = { musique: true, effets: true, volume: 0.5 };
  try { Object.assign(pref, JSON.parse(root.localStorage.getItem(PREF_KEY) || "{}")); } catch (error) { /* préférences absentes ou illisibles */ }

  // Lecture en cours (null si aucune musique ne joue).
  let session = null;
  // Dernier morceau demandé par le jeu, lancé dès que le son est débloqué et la musique active.
  let requestedTrackId = null;
  // Où chaque morceau s'est arrêté ({ step, pass }) : il reprend là, au début de la mesure, au lieu de rejouer ses premières notes.
  const positions = {};

  /** Enregistre les réglages dans le stockage local, si le navigateur le permet. */
  function savePrefs() {
    try { root.localStorage.setItem(PREF_KEY, JSON.stringify(pref)); } catch (error) { /* stockage indisponible */ }
  }

  /**
   * Prépare la lecture d'un morceau : bus de sortie dédié et fondu d'entrée.
   * @param {Object} track Morceau compilé.
   * @returns {Object} Lecture { track, input, echo, step, pass, nextTime, timer }.
   */
  function createSession(track) {
    const startTime = audio.engine.ctx.currentTime + 0.05;
    const bus = core.createBus(audio.engine, track.reverb, track.echoTime);
    bus.input.gain.setValueAtTime(0.0001, startTime);
    bus.input.gain.exponentialRampToValueAtTime(track.level || 1, startTime + FADE_IN_SECONDS);
    const position = positions[track.id] || { step: 0, pass: 0 };
    return { track: track, input: bus.input, echo: bus.echo, step: position.step, pass: position.pass, nextTime: startTime, timer: null };
  }

  /**
   * Programme sur l'horloge audio tous les pas qui tombent dans la fenêtre d'avance.
   * Appelé régulièrement par un minuteur : la précision vient de l'horloge audio, pas du minuteur.
   * @param {Object} current Lecture à faire avancer.
   */
  function schedule(current) {
    const now = audio.engine.ctx.currentTime;
    // Après une suspension (onglet caché), on reprend sans rattraper les pas manqués.
    if (current.nextTime < now) current.nextTime = now + 0.05;
    while (current.nextTime < now + LOOKAHEAD_SECONDS) {
      sequencer.playStep(current, current.step, current.nextTime);
      current.step = (current.step + 1) % current.track.length;
      if (current.step === 0) current.pass += 1;
      current.nextTime += current.track.stepDuration;
    }
  }

  /**
   * Arrête le morceau en cours puis démarre le morceau demandé, là où il s'était arrêté.
   * @param {string} id Identifiant du morceau.
   */
  function startTrack(id) {
    stopTrack();
    const current = createSession(COMPILED[id]);
    session = current;
    schedule(current);
    current.timer = root.setInterval(function () { schedule(current); }, SCHEDULER_INTERVAL_MS);
  }

  /** Arrête le morceau en cours avec un fondu de sortie, puis débranche son bus. */
  function stopTrack() {
    const current = session;
    if (!current) return;
    session = null;
    positions[current.track.id] = { step: current.step - current.step % current.track.stepsPerBar, pass: current.pass };
    root.clearInterval(current.timer);
    const now = audio.engine.ctx.currentTime;
    current.input.gain.cancelScheduledValues(now);
    current.input.gain.setValueAtTime(Math.max(0.0001, current.input.gain.value), now);
    current.input.gain.exponentialRampToValueAtTime(0.0001, now + FADE_OUT_SECONDS);
    root.setTimeout(function () { current.input.disconnect(); }, (FADE_OUT_SECONDS + 0.5) * 1000);
  }

  /**
   * Demande un morceau. Il est mémorisé et ne démarre que si le son est débloqué
   * et la musique active ; redemander le morceau en cours ne le relance pas.
   * @param {string} id Identifiant du morceau.
   * @throws {Error} Si le morceau n'existe pas.
   */
  function play(id) {
    if (!COMPILED[id]) throw new Error("Morceau inconnu : " + id);
    requestedTrackId = id;
    if (!audio.engine || !pref.musique) return;
    if (session && session.track.id === id) return;
    startTrack(id);
  }

  /**
   * Débloque le son au premier geste de l'utilisateur : crée le moteur, réveille le contexte
   * audio et lance le morceau demandé.
   * @param {Event} event Clic ou touche qui a déclenché le déblocage.
   */
  function unlock(event) {
    if (!audio.engine) {
      const AudioContextClass = root.AudioContext || root.webkitAudioContext;
      if (!AudioContextClass) return;
      audio.engine = core.createEngine(new AudioContextClass(), pref.volume, pref.effets);
    }
    if (audio.engine.ctx.state === "suspended" && !root.document.hidden) audio.engine.ctx.resume();
    // Le bouton de musique décide lui-même : ne pas lancer la musique pour qu'il la coupe aussitôt.
    const isMusicToggle = event.target && event.target.closest && event.target.closest('[data-action="toggle-music"]');
    if (!isMusicToggle && pref.musique && requestedTrackId) play(requestedTrackId);
  }

  if (root.document) {
    root.addEventListener("pointerdown", unlock, { capture: true });
    root.addEventListener("keydown", unlock, { capture: true });
    // Onglet caché : le contexte est suspendu, l'horloge audio s'arrête et aucune note ne s'empile.
    root.document.addEventListener("visibilitychange", function () {
      if (!audio.engine) return;
      if (root.document.hidden) audio.engine.ctx.suspend();
      else audio.engine.ctx.resume();
    });
  }

  // API publique, utilisée par app.js via window.GameSound.
  const api = {
    // Liste des morceaux disponibles : { id, title }.
    tracks: Object.keys(TRACKS).map(function (id) { return { id: id, title: TRACKS[id].title }; }),
    // Demande un morceau ; il démarre dès que le son est débloqué et que la musique est active.
    play: play,
    stop: stopTrack,
    isMusicEnabled: function () { return pref.musique; },
    // Active ou coupe la musique, enregistre le choix et renvoie le nouvel état.
    toggleMusic: function () {
      pref.musique = !pref.musique;
      savePrefs();
      if (!pref.musique) stopTrack();
      else if (requestedTrackId) play(requestedTrackId);
      return pref.musique;
    },
    // Noms des effets sonores disponibles.
    effects: Object.keys(EFFECTS),
    // Joue un effet sonore, éventuellement après un délai (en secondes) pour l'enchaîner à un autre.
    effect: function (name, delay) {
      if (!EFFECTS[name]) throw new Error("Effet inconnu : " + name);
      if (!audio.engine || !pref.effets) return;
      EFFECTS[name](audio.engine.effects, audio.engine.ctx.currentTime + 0.02 + (delay || 0));
    },
    // Fait babiller une phrase (une note par syllabe) ; suit l'interrupteur des effets sonores.
    speak: function (text, voice) {
      if (!audio.engine || !pref.effets) return;
      parts.voice.babble(audio.engine.effects, audio.engine.ctx.currentTime + 0.02, text, voice);
    },
    areEffectsEnabled: function () { return pref.effets; },
    // Active ou coupe les effets sonores (fondu court sur leur bus) et renvoie le nouvel état.
    toggleEffects: function () {
      pref.effets = !pref.effets;
      savePrefs();
      if (audio.engine) audio.engine.effects.input.gain.setTargetAtTime(pref.effets ? 1 : 0, audio.engine.ctx.currentTime, 0.03);
      return pref.effets;
    },
    // Règle le volume général entre 0 et 1 et l'enregistre.
    setVolume: function (volume) {
      pref.volume = Math.max(0, Math.min(1, volume));
      savePrefs();
      if (audio.engine) audio.engine.master.gain.setTargetAtTime(pref.volume, audio.engine.ctx.currentTime, 0.05);
    }
  };

  root.GameSound = api;
  // Sous Node, expose aussi les partitions et le compilateur pour les tests.
  if (typeof module !== "undefined" && module.exports) {
    module.exports = { tracks: api.tracks, effects: api.effects, compileTrack: sequencer.compileTrack, TRACKS: TRACKS, babbleNotes: parts.voice.babbleNotes };
  }
})(typeof window !== "undefined" ? window : globalThis);
