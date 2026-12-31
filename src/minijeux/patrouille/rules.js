// La Patrouille du Chaton : règles sans DOM. Le chaton court seul, dans le sens choisi, fonce dans les chapardeurs et finit devant un chef.
// L'équilibrage se fait dans les tableaux du haut ; tests/patrouille.test.js le vérifie avec un robot.
(function (root) {
  "use strict";

  const SAVE_KEY = "patrouille-du-chaton";
  const SAVE_VERSION = 1;

  // Une route par village. host : tavernier qui propose la patrouille, d'où la page choisit la route.
  // tables : tables déjà apprises en arrivant au village, ou les deux premières à apprendre au Village des Chatons. power : force des chapardeurs.
  const ROUTES = [
    {
      id: "chatons", host: "Tavernier Moustache", portrait: "pnj-tavernier.webp", name: "Le chemin du village", tables: [2, 3], power: 0.7, boss: "Groin-de-Foin",
      welcome: "Des chapardeurs lorgnent mes tartes ! Moi, j'en ai chassé cent d'un coup de louche. À ton tour !"
    },
    {
      id: "epave", host: "Père Hublot", portrait: "pnj-pere-hublot.webp", name: "La plage de l'Épave", tables: [4, 5], power: 1, boss: "Groin-de-Sel",
      welcome: "Des chapardeurs rôdent sur la plage ! Prends ta lance et ouvre-moi la route, petit mousse."
    },
    {
      id: "foret", host: "Sylve la gardienne", portrait: "pnj-sylve.webp", name: "Le sentier des Racines", tables: [6, 7], power: 1.2, boss: "Groin-de-Mousse",
      welcome: "Les chapardeurs ont pris le sentier. Avance sans crainte, la forêt est avec toi."
    },
    {
      id: "montagnes", host: "Maître Rocaille", portrait: "pnj-maitre-rocaille.webp", name: "Le col des Bâtisseurs", tables: [8, 9], power: 1.45, boss: "Groin-de-Roc",
      welcome: "Le col est bloqué par les chapardeurs. Il faut une lance solide pour passer !"
    }
  ];

  const DIFFICULTIES = [
    { name: "Balade", power: 1, bonus: 15 },
    { name: "Aventure", power: 1.2, bonus: 30 },
    { name: "Exploit", power: 1.45, bonus: 50 }
  ];

  const FOES = {
    souris: { name: "Souris chapardeuse", hp: 18, atk: 3, xp: 5, croquettes: 2, speed: 55 },
    rat: { name: "Rat costaud", hp: 30, atk: 5, xp: 8, croquettes: 3, speed: 45 },
    herisson: { name: "Hérisson grognon", hp: 40, atk: 7, xp: 11, croquettes: 4, speed: 35 },
    blaireau: { name: "Blaireau bagarreur", hp: 60, atk: 8, xp: 16, croquettes: 6, speed: 35 },
    boss: { name: "Chef", hp: 200, atk: 10, xp: 0, croquettes: 15, speed: 25 }
  };
  const WAVES = ["souris", "souris", "rat", "souris", "herisson", "rat", "souris", "blaireau", "rat", "herisson", "blaireau", "boss"];

  // Prix de chaque niveau d'équipement, le même pour les quatre objets.
  const PRICES = [15, 30, 50, 75, 110];
  const GEAR = [
    { id: "lance", name: "Lance", effect: "+{step} de force", step: 3 },
    { id: "casque", name: "Casque", effect: "+{step} de vie", step: 14 },
    { id: "bouclier", name: "Bouclier", effect: "−{step} dégât reçu par choc", step: 1 },
    { id: "bottes", name: "Bottes", effect: "−{step} s entre deux charges", step: -0.25 }
  ];

  const FIRST_FOE = 300;
  const FOE_GAP = 230;
  const HALT_GAP = 150;
  const REACH = 62;
  const HERO_SPEED = 105;
  const KNOCK_SPEED = 170;
  const KNOCK_TIME = 0.24;
  const BOSS_KNOCK_TIME = 0.1;
  const AGGRO = 240;
  const CHARGE_SPEED = 2.4;
  const CHARGE_TIME = 0.9;
  const CHARGE_WAIT = 3.4;
  const CHARGE_DAMAGE = 2;
  const CHARGE_GUARD = 0.4;
  // Part de sa vie qu'un chapardeur retrouve chaque seconde quand le chaton recule : fuir sans cesse ne suffit pas pour gagner.
  const FOE_REST = 0.03;
  const MILK_BOTTLES = 2;
  // Part de la vie rendue, selon la réponse : une erreur aide moins, mais aide toujours.
  const HEAL = { milk: { right: 0.45, wrong: 0.2 }, halt: { right: 0.7, wrong: 0.35 } };
  const LEVEL_XP = 16;
  const LEVEL_HP = 6;
  const LEVEL_ATK = 2;
  const LEVEL_HEAL = 0.25;

  // ---------- Progression gardée d'une patrouille à l'autre ----------

  function newSave() {
    return { version: SAVE_VERSION, croquettes: 0, gear: { lance: 0, casque: 0, bouclier: 0, bottes: 0 }, wins: {} };
  }

  function saveKey(profileId) {
    return profileId ? SAVE_KEY + ":" + profileId : SAVE_KEY;
  }

  function count(value, max) {
    return Number.isSafeInteger(value) && value > 0 ? Math.min(value, max) : 0;
  }

  // Relit une sauvegarde ; tout champ absent ou abîmé reprend sa valeur de départ.
  function readSave(text) {
    const save = newSave();
    let saved = null;
    try {
      saved = JSON.parse(text);
    } catch (error) {
      return save;
    }
    if (!saved || saved.version !== SAVE_VERSION) return save;
    save.croquettes = count(saved.croquettes, 999999);
    GEAR.forEach(function (item) { save.gear[item.id] = count((saved.gear || {})[item.id], PRICES.length); });
    ROUTES.forEach(function (route) {
      const wins = count((saved.wins || {})[route.id], DIFFICULTIES.length);
      if (wins) save.wins[route.id] = wins;
    });
    return save;
  }

  function routeForHost(host) {
    return ROUTES.find(function (route) { return route.host === host; }) || ROUTES[0];
  }

  // wins[route] : nombre de difficultés réussies. La suivante est ouverte.
  function isOpen(save, routeId, difficulty) {
    return difficulty <= (save.wins[routeId] || 0) && difficulty < DIFFICULTIES.length;
  }

  function heroStats(gear) {
    return {
      atk: 8 + gear.lance * GEAR[0].step,
      maxHp: 70 + gear.casque * GEAR[1].step,
      guard: gear.bouclier * GEAR[2].step,
      chargeWait: CHARGE_WAIT + gear.bottes * GEAR[3].step
    };
  }

  // Ce qu'apporte un niveau de plus, pour l'enfant.
  function gearEffect(item) {
    return item.effect.replace("{step}", String(Math.abs(item.step)).replace(".", ","));
  }

  // Prix du prochain niveau, null si l'objet est au maximum.
  function nextPrice(save, gearId) {
    const price = PRICES[save.gear[gearId]];
    return price === undefined ? null : price;
  }

  function buy(save, gearId) {
    const price = nextPrice(save, gearId);
    if (price === null || save.croquettes < price) return false;
    save.croquettes -= price;
    save.gear[gearId] += 1;
    return true;
  }

  // ---------- Patrouille ----------

  function createRun(routeId, difficulty, gear, random) {
    const route = ROUTES.find(function (entry) { return entry.id === routeId; });
    const power = route.power * DIFFICULTIES[difficulty].power;
    const stats = heroStats(gear);
    const bossIndex = WAVES.length - 1;
    const foes = WAVES.map(function (type, index) {
      const base = FOES[type];
      const hp = Math.round(base.hp * power);
      return {
        id: index, type: type, boss: type === "boss", name: type === "boss" ? route.boss : base.name,
        x: FIRST_FOE + index * FOE_GAP + (index === bossIndex ? HALT_GAP : 0),
        hp: hp, maxHp: hp, atk: base.atk * power, speed: base.speed, xp: base.xp, knock: 0,
        croquettes: Math.round(base.croquettes * (1 + (power - 1) * 0.6))
      };
    });
    return {
      route: route, difficulty: difficulty, random: random || Math.random, time: 0, status: "run", question: null,
      hero: { x: 0, way: 1, hp: stats.maxHp, maxHp: stats.maxHp, atk: stats.atk, guard: stats.guard, chargeWait: stats.chargeWait, level: 1, xp: 0, knock: 0, charge: 0, wait: 0 },
      foes: foes, halt: { x: foes[bossIndex].x - AGGRO - 30, done: false }, length: foes[bossIndex].x,
      milk: MILK_BOTTLES, croquettes: 0, bonus: 0
    };
  }

  function levelXp(level) {
    return LEVEL_XP + (level - 1) * 6;
  }

  function heal(hero, share) {
    const before = hero.hp;
    hero.hp = Math.min(hero.maxHp, hero.hp + Math.round(hero.maxHp * share));
    return hero.hp - before;
  }

  function canCharge(run) {
    return run.status === "run" && !run.question && run.hero.wait <= 0;
  }

  // way : 1 vers le chef, -1 vers le départ. Reculer laisse la charge se recharger, mais le chapardeur suit et reprend des forces.
  function turn(run, way) {
    if (run.status !== "run" || run.question || run.hero.way === way) return false;
    run.hero.way = way;
    run.hero.charge = 0;
    return true;
  }

  // Charger en reculant fait faire demi-tour.
  function charge(run) {
    if (!canCharge(run)) return false;
    run.hero.way = 1;
    run.hero.charge = CHARGE_TIME;
    run.hero.wait = run.hero.chargeWait;
    return true;
  }

  function shuffle(list, random) {
    for (let i = list.length - 1; i > 0; i -= 1) {
      const j = Math.floor(random() * (i + 1));
      const kept = list[i];
      list[i] = list[j];
      list[j] = kept;
    }
    return list;
  }

  // Trois réponses : la bonne, une ligne de table à côté, et le voisin de l'autre facteur.
  function createQuestion(run, source) {
    const tables = run.route.tables;
    const left = tables[Math.floor(run.random() * tables.length)];
    const right = 3 + Math.floor(run.random() * 7);
    const answer = left * right;
    const side = run.random() < 0.5 ? -1 : 1;
    const choices = [answer, answer + left * side, answer - right * side];
    if (choices[1] === choices[2]) choices[2] = answer - left * side;
    return { source: source, left: left, right: right, answer: answer, choices: shuffle(choices, run.random) };
  }

  function canDrink(run) {
    return run.status === "run" && !run.question && run.milk > 0 && run.hero.hp < run.hero.maxHp;
  }

  function drink(run) {
    if (!canDrink(run)) return false;
    run.milk -= 1;
    run.question = createQuestion(run, "milk");
    return true;
  }

  function answer(run, value) {
    if (!run.question) return null;
    const question = run.question;
    const right = value === question.answer;
    run.question = null;
    return { right: right, question: question, healed: heal(run.hero, HEAL[question.source][right ? "right" : "wrong"]) };
  }

  function gainXp(run, amount, events) {
    const hero = run.hero;
    hero.xp += amount;
    while (hero.xp >= levelXp(hero.level)) {
      hero.xp -= levelXp(hero.level);
      hero.level += 1;
      hero.maxHp += LEVEL_HP;
      hero.atk += LEVEL_ATK;
      heal(hero, LEVEL_HEAL);
      events.push({ type: "level", level: hero.level });
    }
  }

  function spread(run) {
    return 0.85 + run.random() * 0.3;
  }

  // Le choc : le chaton frappe d'abord, un chapardeur battu ne rend pas le coup.
  function clash(run, foe, events) {
    const hero = run.hero;
    const charged = hero.charge > 0;
    const damage = Math.max(1, Math.round(hero.atk * spread(run) * (charged ? CHARGE_DAMAGE : 1)));
    foe.hp = Math.max(0, foe.hp - damage);
    hero.charge = 0;
    events.push({ type: "hit", foe: foe, damage: damage, charged: charged });
    if (!foe.hp) {
      run.croquettes += foe.croquettes;
      events.push({ type: "beaten", foe: foe });
      gainXp(run, foe.xp, events);
      if (!foe.boss) return;
      run.status = "won";
      run.bonus = DIFFICULTIES[run.difficulty].bonus;
      events.push({ type: "won" });
      return;
    }
    const received = Math.max(1, Math.round((foe.atk * spread(run) - hero.guard) * (charged ? CHARGE_GUARD : 1)));
    hero.hp = Math.max(0, hero.hp - received);
    hero.knock = charged ? KNOCK_TIME / 2 : KNOCK_TIME;
    foe.knock = foe.boss ? BOSS_KNOCK_TIME : KNOCK_TIME;
    events.push({ type: "hurt", foe: foe, damage: received });
    if (hero.hp) return;
    run.status = "lost";
    events.push({ type: "lost" });
  }

  function nextFoe(run) {
    return run.foes.find(function (foe) { return foe.hp > 0; }) || null;
  }

  // Fait avancer la patrouille de seconds et renvoie ce qui s'est passé.
  function step(run, seconds) {
    const events = [];
    if (run.status !== "run" || run.question) return events;
    const hero = run.hero;
    const foe = nextFoe(run);
    run.time += seconds;
    hero.wait = Math.max(0, hero.wait - seconds);

    if (hero.knock > 0) {
      hero.x -= KNOCK_SPEED * seconds;
      hero.knock -= seconds;
    } else {
      hero.x += hero.way * HERO_SPEED * (hero.charge > 0 ? CHARGE_SPEED : 1) * seconds;
      hero.charge = Math.max(0, hero.charge - seconds);
    }
    // Au départ de la route, le chaton ne peut plus reculer : il refait face.
    if (hero.x <= 0) {
      hero.x = 0;
      hero.way = 1;
    }
    if (hero.way === -1) foe.hp = Math.min(foe.maxHp, foe.hp + foe.maxHp * FOE_REST * seconds);
    if (foe.knock > 0) {
      foe.x += KNOCK_SPEED * seconds;
      foe.knock -= seconds;
    } else if (foe.x - hero.x < AGGRO) {
      foe.x -= foe.speed * seconds;
    }

    if (!run.halt.done && hero.x >= run.halt.x) {
      run.halt.done = true;
      run.question = createQuestion(run, "halt");
      events.push({ type: "halt" });
      return events;
    }
    if (foe.x - hero.x <= REACH && hero.knock <= 0) {
      hero.x = foe.x - REACH;
      clash(run, foe, events);
    }
    return events;
  }

  // Range les croquettes gagnées, même après une défaite, et ouvre la difficulté suivante après une victoire.
  function finish(save, run) {
    const total = run.croquettes + run.bonus;
    const wins = save.wins[run.route.id] || 0;
    const opened = run.status === "won" && run.difficulty === wins;
    save.croquettes += total;
    if (opened) save.wins[run.route.id] = wins + 1;
    return { total: total, opened: opened && wins + 1 < DIFFICULTIES.length ? DIFFICULTIES[wins + 1].name : "" };
  }

  const api = {
    ROUTES: ROUTES, DIFFICULTIES: DIFFICULTIES, FOES: FOES, GEAR: GEAR, PRICES: PRICES, HEAL: HEAL,
    newSave: newSave, saveKey: saveKey, readSave: readSave, routeForHost: routeForHost, isOpen: isOpen, heroStats: heroStats, gearEffect: gearEffect, nextPrice: nextPrice, buy: buy,
    createRun: createRun, levelXp: levelXp, canCharge: canCharge, turn: turn, charge: charge, canDrink: canDrink, drink: drink, answer: answer, nextFoe: nextFoe, step: step, finish: finish
  };
  root.GamePatrol = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
