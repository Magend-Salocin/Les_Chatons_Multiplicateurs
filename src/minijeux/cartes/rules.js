// Le royaume des territoires : partie de cartes contre un commerçant, règles pures (aucun accès au DOM).
// Joueur 0 : le chaton. Joueur 1 : le commerçant, joué par l'ordinateur (merchantStep).
(function (root) {
  "use strict";

  const GOAL = 15;
  const ROUNDS = 8;
  const ACTIONS_PER_TURN = 2;
  const HAND_START = 5;
  const HAND_MAX = 7;
  const FOOD_START = 4;
  const FOOD_MAX = 10;
  const BASE_INCOME = 2;
  // Récolte : bonne réponse au calcul, sinon une croquette quand même.
  const HARVEST_RIGHT = 3;
  const HARVEST_WRONG = 1;
  const UNLOCK_QUEST = "mouse-king";
  const REWARD_FIRST_WIN = 15;
  const REWARD_REPLAY_WIN = 6;
  // Le commerçant n'est pas parfait : il rate parfois ses calculs et joue parfois un coup au hasard.
  const MERCHANT_RIGHT = 0.6;
  const MERCHANT_WHIM = 0.3;

  // effect: food (+1 croquette), boost (+n influence à la carte), ally (+1 à un allié ici), weaken (−n à un ennemi ici),
  // prestige (+n points), far (posée jusqu'à deux chemins de tes chats). ask: le bonus demande une bonne réponse.
  // onlyOn: l'effet ne joue que sur ce territoire.
  const CARDS = [
    { id: "milo", name: "Milo tricoteur", icon: "🧶", family: "+", cost: 2, inf: 2, text: "Famille + : deux chats + sur un lieu donnent +1." },
    { id: "mina", name: "Mina poissonnière", icon: "🐟", family: "+", cost: 2, inf: 2, effect: "food", amount: 1, ask: true, text: "Bonne réponse : +1 croquette." },
    { id: "brindille", name: "Brindille forgeronne", icon: "🔨", family: "+", cost: 3, inf: 3, effect: "ally", amount: 1, text: "Donne +1 à un de tes chats sur ce lieu." },
    { id: "miaouline", name: "Professeure Miaouline", icon: "📚", family: "×", cost: 3, inf: 2, effect: "boost", amount: 2, ask: true, text: "Bonne réponse : +2 influence." },
    { id: "pistache", name: "Pistache bondissant", icon: "🐈", family: "×", cost: 2, inf: 2, effect: "far", text: "Peut sauter jusqu'à deux chemins de tes chats." },
    { id: "etoile", name: "Étoile des Pelotes", icon: "🌟", family: "×", cost: 4, inf: 4, effect: "boost", amount: 2, onlyOn: "arbre", text: "Sur l'Arbre à Chat : +2 influence." },
    { id: "ombre", name: "Ombre moustachue", icon: "🌙", family: "−", cost: 3, inf: 2, effect: "weaken", amount: 1, text: "Retire 1 influence à un adversaire sur ce lieu." },
    { id: "grisette", name: "Grisette rusée", icon: "🐈‍⬛", family: "−", cost: 2, inf: 2, effect: "food", amount: 1, ask: true, text: "Bonne réponse : +1 croquette." },
    { id: "comtesse", name: "Comtesse Griffe-Douce", icon: "🎀", family: "−", cost: 4, inf: 3, effect: "weaken", amount: 2, text: "Retire 2 influence à un adversaire sur ce lieu." },
    { id: "partageur", name: "Partageur moustachu", icon: "🍰", family: "÷", cost: 2, inf: 2, effect: "food", amount: 1, ask: true, text: "Bonne réponse : +1 croquette." },
    { id: "divina", name: "Divina la sage", icon: "🧠", family: "÷", cost: 3, inf: 3, effect: "boost", amount: 1, ask: true, text: "Bonne réponse : +1 influence." },
    { id: "capitaine", name: "Capitaine Barbe-Grise", icon: "⚓", family: "÷", cost: 4, inf: 4, effect: "far", text: "Peut naviguer jusqu'à deux chemins de tes chats." },
    { id: "roi", name: "Roi des Souris", icon: "👑", family: "²", cost: 5, inf: 5, effect: "boost", amount: 2, ask: true, onlyOn: "tresor", text: "Sur le Trésor Royal, bonne réponse : +2 influence." },
    { id: "pince", name: "Capitaine Pince-d'Or", icon: "🦀", family: "³", cost: 5, inf: 5, effect: "prestige", amount: 2, ask: true, text: "Bonne réponse : +2 points." }
  ];

  // Positions en % du plateau (portrait). adj : chemins, dans les deux sens.
  const TERRITORIES = [
    { id: "village", name: "Village des Chatons", short: "Village", icon: "🏡", x: 18, y: 13, def: 2, pts: 2, food: 1 },
    { id: "port", name: "Port des Moustaches", short: "Port", icon: "⚓", x: 82, y: 13, def: 4, pts: 3, food: 1 },
    { id: "jardin", name: "Jardin des Croquettes", short: "Jardin", icon: "🥕", x: 50, y: 32, def: 5, pts: 3, food: 2 },
    { id: "tresor", name: "Trésor Royal", short: "Trésor", icon: "🏰", x: 82, y: 54, def: 8, pts: 6, food: 0 },
    { id: "arbre", name: "Arbre à Chat", short: "Arbre à Chat", icon: "🌳", x: 33, y: 62, def: 6, pts: 4, food: 1 },
    { id: "epave", name: "Épave du Grand Thon", short: "Épave", icon: "🚢", x: 18, y: 88, def: 6, pts: 4, food: 0 },
    { id: "foret", name: "Forêt Interdite", short: "Forêt", icon: "🌲", x: 70, y: 88, def: 7, pts: 5, food: 1 }
  ];
  const PATHS = [["village", "jardin"], ["village", "arbre"], ["jardin", "arbre"], ["jardin", "port"], ["port", "tresor"],
    ["arbre", "foret"], ["arbre", "epave"], ["epave", "foret"], ["foret", "tresor"]];

  const DECKS = [
    ["milo", "mina", "brindille", "miaouline", "pistache", "etoile", "grisette", "ombre", "partageur", "divina", "capitaine", "comtesse"],
    ["grisette", "ombre", "partageur", "divina", "capitaine", "pince", "roi", "milo", "mina", "pistache", "miaouline", "brindille"]
  ];

  function card(id) {
    return CARDS.find(function (entry) { return entry.id === id; });
  }

  function territoryInfo(id) {
    return TERRITORIES.find(function (entry) { return entry.id === id; });
  }

  function neighbours(id) {
    return PATHS.reduce(function (list, path) {
      if (path[0] === id) list.push(path[1]);
      else if (path[1] === id) list.push(path[0]);
      return list;
    }, []);
  }

  function shuffle(list, random) {
    for (let i = list.length - 1; i > 0; i -= 1) {
      const j = Math.floor(random() * (i + 1));
      const swap = list[i];
      list[i] = list[j];
      list[j] = swap;
    }
    return list;
  }

  function unlocked(player) {
    return player.completedQuests.indexOf(UNLOCK_QUEST) !== -1;
  }

  // Les calculs reprennent les tables gagnées par le chaton (sinon 2 à 5).
  function makeQuestion(tables, random) {
    const pool = tables && tables.length ? tables : [2, 3, 4, 5];
    return { left: pool[Math.floor(random() * pool.length)], right: 1 + Math.floor(random() * 10) };
  }

  function drawCard(match, who) {
    const side = match.players[who];
    if (side.hand.length >= HAND_MAX) return false;
    if (!side.deck.length) {
      side.deck = shuffle(side.discard, match.random);
      side.discard = [];
    }
    if (!side.deck.length) return false;
    side.hand.push(side.deck.pop());
    return true;
  }

  function addLog(match, who, text) {
    match.log.push({ who: who, text: text });
    if (match.log.length > 30) match.log.shift();
  }

  function createMatch(random) {
    const match = {
      random: random || Math.random,
      players: DECKS.map(function (base) {
        return { food: FOOD_START, score: 0, deck: shuffle(base.concat(base), random || Math.random), hand: [], discard: [], actions: 0 };
      }),
      territories: TERRITORIES.map(function (entry) { return { id: entry.id, owner: null, units: [] }; }),
      current: 0,
      round: 1,
      pending: null,
      over: false,
      winner: null,
      log: []
    };
    match.players.forEach(function (side, who) {
      for (let k = 0; k < HAND_START; k += 1) drawCard(match, who);
    });
    match.players[0].actions = ACTIONS_PER_TURN;
    territory(match, "village").units = [{ owner: 0, card: "milo", bonus: 0 }, { owner: 1, card: "grisette", bonus: 0 }];
    return match;
  }

  function territory(match, id) {
    return match.territories.find(function (entry) { return entry.id === id; });
  }

  function influence(match, id, who) {
    const place = territory(match, id);
    const mine = place.units.filter(function (unit) { return unit.owner === who; });
    let total = mine.reduce(function (sum, unit) { return sum + Math.max(0, card(unit.card).inf + unit.bonus); }, 0);
    const count = function (family) { return mine.filter(function (unit) { return card(unit.card).family === family; }).length; };
    if (count("+") >= 2) total += 1;
    if (count("×") >= 2) total += 1;
    if (id === "arbre" && count("×") >= 1) total += 1;
    return total;
  }

  // Un lieu neutre passe à qui atteint sa défense en dépassant l'adversaire ; un lieu tenu change de camp de la même façon.
  function updateOwners(match) {
    match.territories.forEach(function (place) {
      const info = territoryInfo(place.id);
      [0, 1].forEach(function (who) {
        const own = influence(match, place.id, who);
        if (place.owner !== who && own >= info.def && own > influence(match, place.id, 1 - who)) place.owner = who;
      });
    });
  }

  function present(match, who) {
    return match.territories.filter(function (place) {
      return place.units.some(function (unit) { return unit.owner === who; });
    }).map(function (place) { return place.id; });
  }

  // Lieux où poser une carte : ceux tenus ou occupés, et leurs voisins (deux chemins pour l'effet far).
  function reachable(match, who, cardId) {
    const start = present(match, who).concat(match.territories.filter(function (place) { return place.owner === who; }).map(function (place) { return place.id; }));
    let open = start.slice();
    const steps = cardId && card(cardId).effect === "far" ? 2 : 1;
    for (let step = 0; step < steps; step += 1) {
      open.slice().forEach(function (id) { open = open.concat(neighbours(id)); });
    }
    return TERRITORIES.map(function (entry) { return entry.id; }).filter(function (id) { return open.indexOf(id) !== -1; });
  }

  function canAct(match, who) {
    return !match.over && !match.pending && match.current === who && match.players[who].actions > 0;
  }

  function canPlay(match, who, handIndex, placeId) {
    const side = match.players[who];
    const id = side.hand[handIndex];
    return canAct(match, who) && Boolean(id) && side.food >= card(id).cost && reachable(match, who, id).indexOf(placeId) !== -1;
  }

  function strongest(units) {
    return units.reduce(function (best, unit) {
      return !best || card(unit.card).inf + unit.bonus > card(best.card).inf + best.bonus ? unit : best;
    }, null);
  }

  // Effet immédiat ou bonus en attente d'une réponse (match.pending). Renvoie une phrase pour le journal.
  function applyEffect(match, who, unit, placeId, correct) {
    const def = card(unit.card);
    const side = match.players[who];
    const place = territory(match, placeId);
    if (def.onlyOn && def.onlyOn !== placeId) return "";
    if (def.ask && !correct) return "pas de bonus";
    if (def.effect === "food") {
      side.food = Math.min(FOOD_MAX, side.food + def.amount);
      return "+" + def.amount + " croquette";
    }
    if (def.effect === "boost") {
      unit.bonus += def.amount;
      return "+" + def.amount + " influence";
    }
    if (def.effect === "prestige") {
      side.score += def.amount;
      return "+" + def.amount + " points";
    }
    if (def.effect === "ally") {
      const ally = strongest(place.units.filter(function (other) { return other.owner === who && other !== unit; }));
      if (!ally) return "";
      ally.bonus += def.amount;
      return card(ally.card).name + " +" + def.amount;
    }
    if (def.effect === "weaken") {
      const enemy = strongest(place.units.filter(function (other) { return other.owner !== who; }));
      if (!enemy) return "";
      enemy.bonus -= def.amount;
      return card(enemy.card).name + " −" + def.amount;
    }
    return "";
  }

  function afterChange(match, placeId, who) {
    const before = territory(match, placeId).owner;
    updateOwners(match);
    return before !== who && territory(match, placeId).owner === who;
  }

  // Joue une carte. Si son bonus demande un calcul, match.pending attend answerPending (le commerçant, lui, répond tout seul).
  function playCard(match, who, handIndex, placeId, tables) {
    if (!canPlay(match, who, handIndex, placeId)) return null;
    const side = match.players[who];
    const id = side.hand.splice(handIndex, 1)[0];
    const def = card(id);
    const unit = { owner: who, card: id, bonus: 0 };
    side.food -= def.cost;
    side.discard.push(id);
    side.actions -= 1;
    territory(match, placeId).units.push(unit);
    const event = { kind: "play", who: who, card: id, place: placeId, captured: false, effect: "" };
    const asks = def.ask && (!def.onlyOn || def.onlyOn === placeId);
    if (asks && who === 0) {
      match.pending = { kind: "card", card: id, place: placeId, question: makeQuestion(tables, match.random) };
      addLog(match, who, def.name + " arrive sur " + territoryInfo(placeId).name + ".");
      return event;
    }
    event.effect = applyEffect(match, who, unit, placeId, !asks || match.random() < MERCHANT_RIGHT);
    event.captured = afterChange(match, placeId, who);
    addLog(match, who, def.name + " arrive sur " + territoryInfo(placeId).name + (event.effect ? " (" + event.effect + ")" : "") + "." + (event.captured ? " Territoire pris !" : ""));
    finishIfOver(match);
    return event;
  }

  function moveUnit(match, who, fromId, unitIndex, toId) {
    if (!canAct(match, who) || neighbours(fromId).indexOf(toId) === -1) return null;
    const from = territory(match, fromId);
    const mine = from.units.filter(function (unit) { return unit.owner === who; });
    const unit = mine[unitIndex];
    if (!unit) return null;
    from.units.splice(from.units.indexOf(unit), 1);
    territory(match, toId).units.push(unit);
    match.players[who].actions -= 1;
    const captured = afterChange(match, toId, who);
    addLog(match, who, card(unit.card).name + " va de " + territoryInfo(fromId).name + " à " + territoryInfo(toId).name + "." + (captured ? " Territoire pris !" : ""));
    return { kind: "move", who: who, card: unit.card, from: fromId, place: toId, captured: captured };
  }

  function draw(match, who) {
    if (!canAct(match, who) || !drawCard(match, who)) return null;
    match.players[who].actions -= 1;
    addLog(match, who, "pioche une carte.");
    return { kind: "draw", who: who };
  }

  // Récolte : une action, puis un calcul (le commerçant répond tout seul).
  function harvest(match, who, tables) {
    if (!canAct(match, who)) return null;
    match.players[who].actions -= 1;
    if (who === 0) {
      match.pending = { kind: "harvest", question: makeQuestion(tables, match.random) };
      return { kind: "harvest", who: who };
    }
    const gain = match.random() < MERCHANT_RIGHT ? HARVEST_RIGHT : HARVEST_WRONG;
    match.players[who].food = Math.min(FOOD_MAX, match.players[who].food + gain);
    addLog(match, who, "récolte " + gain + " croquette" + (gain > 1 ? "s" : "") + ".");
    return { kind: "harvest", who: who };
  }

  function answerPending(match, value) {
    const pending = match.pending;
    if (!pending) return null;
    const correct = value === pending.question.left * pending.question.right;
    match.pending = null;
    if (pending.kind === "harvest") {
      const gain = correct ? HARVEST_RIGHT : HARVEST_WRONG;
      match.players[0].food = Math.min(FOOD_MAX, match.players[0].food + gain);
      addLog(match, 0, "récolte " + gain + " croquette" + (gain > 1 ? "s" : "") + ".");
      return { correct: correct, text: "+" + gain + " 🍗" };
    }
    const place = territory(match, pending.place);
    const unit = place.units.filter(function (entry) { return entry.owner === 0 && entry.card === pending.card; }).pop();
    const effect = applyEffect(match, 0, unit, pending.place, correct);
    const captured = afterChange(match, pending.place, 0);
    addLog(match, 0, card(pending.card).name + " : " + effect + "." + (captured ? " Territoire pris !" : ""));
    finishIfOver(match);
    return { correct: correct, text: effect, captured: captured };
  }

  function income(match, who) {
    return BASE_INCOME + match.territories.reduce(function (sum, place) {
      return sum + (place.owner === who ? territoryInfo(place.id).food : 0);
    }, 0);
  }

  function finishIfOver(match) {
    const scores = match.players.map(function (side) { return side.score; });
    if (Math.max(scores[0], scores[1]) < GOAL && match.round <= ROUNDS) return false;
    match.over = true;
    match.winner = scores[0] === scores[1] ? null : scores[0] > scores[1] ? 0 : 1;
    return true;
  }

  // Fin du tour ; après le commerçant, les lieux tenus rapportent leurs points et la manche suivante commence.
  function endTurn(match) {
    if (match.over || match.pending) return null;
    const result = { scored: null };
    match.players[match.current].actions = 0;
    if (match.current === 1) {
      result.scored = [0, 1].map(function (who) {
        return match.territories.reduce(function (sum, place) { return sum + (place.owner === who ? territoryInfo(place.id).pts : 0); }, 0);
      });
      match.players.forEach(function (side, who) { side.score += result.scored[who]; });
      match.round += 1;
      if (finishIfOver(match)) return result;
    }
    match.current = 1 - match.current;
    const side = match.players[match.current];
    side.actions = ACTIONS_PER_TURN;
    side.food = Math.min(FOOD_MAX, side.food + income(match, match.current));
    if (side.hand.length < HAND_START) drawCard(match, match.current);
    return result;
  }

  // Valeur d'un coup pour le commerçant : prise d'un lieu, rapprochement de sa défense, puis influence posée.
  function playValue(match, handIndex, placeId) {
    const id = match.players[1].hand[handIndex];
    const info = territoryInfo(placeId);
    const place = territory(match, placeId);
    const own = influence(match, placeId, 1);
    const gain = card(id).inf + (card(id).onlyOn === placeId ? card(id).amount : 0);
    const after = own + gain;
    const enemy = influence(match, placeId, 0);
    let value = gain;
    if (place.owner !== 1 && after >= info.def && after > enemy) value += 10 + info.pts * 2;
    else if (place.owner !== 1) value += Math.max(0, 5 - (info.def - after));
    if (place.owner === 1) value -= 4;
    return value - card(id).cost * 0.5;
  }

  // Une action du commerçant : la meilleure carte à poser (parfois une au hasard), sinon récolter ou piocher, sinon finir son tour.
  function merchantStep(match) {
    if (match.over || match.current !== 1) return null;
    const side = match.players[1];
    if (side.actions <= 0) return { kind: "end", result: endTurn(match) };
    const moves = [];
    side.hand.forEach(function (id, index) {
      reachable(match, 1, id).forEach(function (placeId) {
        if (canPlay(match, 1, index, placeId)) moves.push({ index: index, place: placeId, value: playValue(match, index, placeId) });
      });
    });
    const best = moves.length && match.random() < MERCHANT_WHIM ? moves[Math.floor(match.random() * moves.length)]
      : moves.reduce(function (top, move) { return !top || move.value > top.value ? move : top; }, null);
    if (best && best.value > 0) return playCard(match, 1, best.index, best.place);
    if (side.food < 4 || side.hand.length >= HAND_MAX) return harvest(match, 1);
    return draw(match, 1) || harvest(match, 1);
  }

  // Or gagné : victoire seulement, moins après la première contre ce commerçant.
  function reward(match, winsBefore) {
    if (match.winner !== 0) return 0;
    return winsBefore ? REWARD_REPLAY_WIN : REWARD_FIRST_WIN;
  }

  const api = {
    GOAL: GOAL, ROUNDS: ROUNDS, HAND_MAX: HAND_MAX, FOOD_MAX: FOOD_MAX, ACTIONS_PER_TURN: ACTIONS_PER_TURN,
    HARVEST_RIGHT: HARVEST_RIGHT, HARVEST_WRONG: HARVEST_WRONG,
    CARDS: CARDS, TERRITORIES: TERRITORIES, PATHS: PATHS,
    card: card, territoryInfo: territoryInfo, territory: territory, neighbours: neighbours, unlocked: unlocked,
    createMatch: createMatch, influence: influence, reachable: reachable, canAct: canAct, canPlay: canPlay,
    playCard: playCard, moveUnit: moveUnit, draw: draw, harvest: harvest, answerPending: answerPending,
    income: income, endTurn: endTurn, merchantStep: merchantStep, reward: reward
  };
  root.GameCards = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
