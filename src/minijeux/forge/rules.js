// La Forge de Brindille : règles pures, partagées avec les tests. Aucune image ici, seulement l'état de la pièce.
// Une commande passe par cinq étapes ; chacune donne une note sur 100, et la moyenne donne les étoiles.
(function (root) {
  "use strict";

  const STEPS = ["heat", "hammer", "quench", "temper", "polish"];
  const PARTS = 3;
  const COLD = 20;
  const HOT = { min: 780, max: 900 };       // Chaleur de travail visée.
  const TOO_COLD = 560;                     // En dessous, le marteau ne fait presque rien.
  const BURN = 950;                         // Au-delà, l'acier brûle et la note baisse.
  const MAX_TEMP = 1000;
  const GENTLE = { min: 220, max: 300 };    // Revenu : une chaleur douce.
  const BLOWS = {
    perfect: { shape: 50, score: 100 },
    good: { shape: 34, score: 75 },
    weak: { shape: 17, score: 40 },
    cold: { shape: 6, score: 20 }
  };

  // outline : demi-hauteur du dessus et du dessous de l'objet fini, d'un bout à l'autre de la barre.
  const OBJECTS = [
    { id: "poisson", name: "Le poisson porte-bonheur", top: [22, 15, 6, 11, 19, 24, 26, 24, 19, 12, 5], bottom: [22, 15, 6, 11, 19, 24, 26, 24, 19, 12, 5] },
    { id: "cuillere", name: "La cuillère de Moustache", top: [5, 5, 4, 4, 4, 5, 12, 20, 23, 19, 8], bottom: [5, 5, 4, 4, 4, 5, 12, 20, 23, 19, 8] },
    { id: "griffe", name: "La griffe d'aventurier", top: [10, 12, 12, 16, 20, 23, 23, 20, 13, 3, -10], bottom: [10, 12, 12, 6, 0, -4, -4, -1, 5, 10, 12] }
  ];
  const BAR = 12;
  const QUENCH_TABLES = [2, 3, 4, 5];

  function pick(list, random) {
    return list[Math.floor(random() * list.length)];
  }

  // Bain de trempe : tant de couches, tant de secondes par couche. Trois réponses, dont deux voisines dans la table.
  function createQuench(random) {
    const right = pick(QUENCH_TABLES, random);
    const left = 3 + Math.floor(random() * 7);
    const answer = left * right;
    const choices = [answer - right, answer, answer + right];
    const shift = Math.floor(random() * 3);
    return { left: left, right: right, answer: answer, choices: choices.slice(shift).concat(choices.slice(0, shift)), picked: null };
  }

  function createRun(random, previousId) {
    const draw = random || Math.random;
    return {
      object: pick(OBJECTS.filter(function (object) { return object.id !== previousId; }), draw),
      step: STEPS[0],
      temp: COLD,
      burning: false,
      burns: 0,
      parts: [0, 0, 0],
      part: 0,
      blows: [],
      quench: createQuench(draw),
      overheats: 0,
      shine: 0,
      scores: {}
    };
  }

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function nextStep(run, score) {
    run.scores[run.step] = clamp(Math.round(score), 0, 100);
    run.step = STEPS[STEPS.indexOf(run.step) + 1] || "result";
  }

  // Le soufflet chauffe tant qu'on le tient ; sinon la pièce refroidit doucement. Renvoie true quand l'acier se met à brûler.
  function heat(run, seconds, held) {
    const gentle = run.step === "temper";
    if (held) run.temp += (gentle ? 95 : 260) * seconds;
    else run.temp -= (gentle ? 30 : 14) * seconds;
    run.temp = clamp(run.temp, COLD, MAX_TEMP);
    const burning = run.temp > BURN;
    const started = burning && !run.burning;
    run.burning = burning;
    if (started) run.burns += 1;
    return started;
  }

  function isHot(run) {
    return run.temp >= HOT.min;
  }

  function finishHeat(run) {
    if (run.step !== "heat" || !isHot(run)) return false;
    nextStep(run, (run.temp <= HOT.max ? 100 : 75) - run.burns * 20);
    return true;
  }

  // needle : position du curseur de 0 à 100, le milieu est le bon moment.
  function blowQuality(needle) {
    const gap = Math.abs(needle - 50);
    return gap <= 6 ? "perfect" : gap <= 17 ? "good" : "weak";
  }

  function strike(run, needle) {
    if (run.step !== "hammer") return null;
    const kind = run.temp < TOO_COLD ? "cold" : blowQuality(needle);
    const part = run.part;
    run.parts[part] = Math.min(100, run.parts[part] + BLOWS[kind].shape);
    run.blows.push(kind);
    run.temp = Math.max(COLD, run.temp - 40);
    const partDone = run.parts[part] >= 100;
    if (partDone) {
      const next = run.parts.findIndex(function (value) { return value < 100; });
      if (next !== -1) run.part = next;
      else {
        const total = run.blows.reduce(function (sum, blow) { return sum + BLOWS[blow].score; }, 0);
        nextStep(run, total / run.blows.length);
      }
    }
    return { kind: kind, part: part, partDone: partDone, finished: run.step !== "hammer" };
  }

  function choosePart(run, part) {
    if (run.step !== "hammer" || !(run.parts[part] < 100)) return false;
    run.part = part;
    return true;
  }

  // Une seule réponse : juste ou non, la pièce passe à la suite et le bon calcul est montré.
  function answerQuench(run, value) {
    if (run.step !== "quench") return null;
    run.quench.picked = value;
    const correct = value === run.quench.answer;
    run.temp = COLD;
    run.burning = false;
    nextStep(run, correct ? 100 : 40);
    return correct;
  }

  // Appelé quand on relâche le soufflet : "low" (encore un peu), "done" ou "high" (trop chaud, à laisser refroidir).
  function releaseTemper(run) {
    if (run.step !== "temper") return null;
    if (run.temp < GENTLE.min) return "low";
    if (run.temp > GENTLE.max) {
      run.overheats += 1;
      run.temp = GENTLE.min - 60;
      return "high";
    }
    nextStep(run, 100 - run.overheats * 25);
    return "done";
  }

  function polish(run, amount) {
    if (run.step !== "polish") return false;
    run.shine = Math.min(100, run.shine + amount);
    if (run.shine < 100) return false;
    nextStep(run, 100);
    return true;
  }

  function result(run) {
    const values = STEPS.map(function (step) { return run.scores[step] || 0; });
    const quality = Math.round(values.reduce(function (sum, value) { return sum + value; }, 0) / STEPS.length);
    return { quality: quality, stars: quality >= 88 ? 3 : quality >= 70 ? 2 : 1 };
  }

  // Demi-hauteurs actuelles : chaque tiers de la barre prend la forme de l'objet au fil des coups.
  function outline(run) {
    const last = run.object.top.length - 1;
    const blend = function (profile) {
      return profile.map(function (height, index) {
        const done = run.parts[Math.min(PARTS - 1, Math.floor(index / (last + 1) * PARTS))] / 100;
        return BAR + (height - BAR) * done;
      });
    };
    return { top: blend(run.object.top), bottom: blend(run.object.bottom) };
  }

  const api = {
    STEPS: STEPS, OBJECTS: OBJECTS, PARTS: PARTS, HOT: HOT, GENTLE: GENTLE, TOO_COLD: TOO_COLD, BURN: BURN, MAX_TEMP: MAX_TEMP,
    createRun: createRun, heat: heat, isHot: isHot, finishHeat: finishHeat, blowQuality: blowQuality, strike: strike, choosePart: choosePart,
    answerQuench: answerQuench, releaseTemper: releaseTemper, polish: polish, result: result, outline: outline
  };
  root.GameForge = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
