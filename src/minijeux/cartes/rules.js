// Le royaume des territoires : partie de cartes contre un commerçant, règles pures (aucun accès au DOM).
// Joueur 0 : le chaton. Joueur 1 : le commerçant, joué par l'ordinateur (merchantStep).
(function (root) {
  "use strict";

  const GOAL = 10;
  const ROUNDS = 6;
  const ACTIONS_PER_TURN = 2;
  // La main se remplit seule jusqu'à HAND_SIZE au début de chaque tour : pas d'action « piocher ».
  const HAND_SIZE = 5;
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

  // Un seul effet par famille : la famille dit ce que fait la carte. ask : l'effet demande une bonne réponse.
  const FAMILIES = {
    "+": { name: "Addition", effect: "food", amount: 1, ask: true, text: "Bonne réponse : +1 croquette." },
    "×": { name: "Multiplication", effect: "boost", amount: 2, ask: true, text: "Bonne réponse : +2 influence." },
    "−": { name: "Soustraction", effect: "weaken", amount: 1, ask: false, text: "Retire 1 influence au chat adverse le plus fort du lieu." },
    "÷": { name: "Division", effect: "far", amount: 0, ask: false, text: "Peut aller jusqu'à deux chemins de tes chats." }
  };

  // Les cartes ne diffèrent que par leur famille, leur coût et leur influence.
  const CARDS = [
    { id: "milo", name: "Milo tricoteur", icon: "🧶", family: "+", cost: 2, inf: 2 },
    { id: "mina", name: "Mina poissonnière", icon: "🐟", family: "+", cost: 2, inf: 2 },
    { id: "brindille", name: "Brindille forgeronne", icon: "🔨", family: "+", cost: 3, inf: 3 },
    { id: "pistache", name: "Pistache bondissant", icon: "🐈", family: "×", cost: 2, inf: 2 },
    { id: "miaouline", name: "Professeure Miaouline", icon: "📚", family: "×", cost: 3, inf: 3 },
    { id: "etoile", name: "Étoile des Pelotes", icon: "🌟", family: "×", cost: 4, inf: 4 },
    { id: "grisette", name: "Grisette rusée", icon: "🐈‍⬛", family: "−", cost: 2, inf: 2 },
    { id: "ombre", name: "Ombre moustachue", icon: "🌙", family: "−", cost: 3, inf: 3 },
    { id: "comtesse", name: "Comtesse Griffe-Douce", icon: "🎀", family: "−", cost: 4, inf: 4 },
    { id: "partageur", name: "Partageur moustachu", icon: "🍰", family: "÷", cost: 2, inf: 2 },
    { id: "divina", name: "Divina la sage", icon: "🧠", family: "÷", cost: 3, inf: 3 },
    { id: "capitaine", name: "Capitaine Barbe-Grise", icon: "⚓", family: "÷", cost: 4, inf: 4 }
  ].map(function (entry) { return Object.assign({}, FAMILIES[entry.family], entry); });

  // Positions en % du plateau (portrait). Le Trésor est à deux chemins du Village, quel que soit le passage.
  const TERRITORIES = [
    { id: "village", name: "Village des Chatons", short: "Village", icon: "🏡", x: 20, y: 17, def: 2, pts: 2, food: 1 },
    { id: "port", name: "Port des Moustaches", short: "Port", icon: "⚓", x: 80, y: 17, def: 4, pts: 3, food: 1 },
    { id: "jardin", name: "Jardin des Croquettes", short: "Jardin", icon: "🥕", x: 50, y: 48, def: 5, pts: 3, food: 2 },
    { id: "arbre", name: "Arbre à Chat", short: "Arbre à Chat", icon: "🌳", x: 20, y: 83, def: 6, pts: 4, food: 1 },
    { id: "tresor", name: "Trésor Royal", short: "Trésor", icon: "🏰", x: 80, y: 83, def: 8, pts: 6, food: 0 }
  ];
  const PATHS = [["village", "jardin"], ["village", "arbre"], ["jardin", "port"], ["jardin", "arbre"], ["port", "tresor"], ["arbre", "tresor"]];

  const DECK = CARDS.map(function (entry) { return entry.id; });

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

  // Paquet vide et défausse vide : le joueur reçoit un nouveau jeu des 12 cartes, pour ne jamais rester sans main.
  function refillHand(match, who) {
    const side = match.players[who];
    while (side.hand.length < HAND_SIZE) {
      if (!side.deck.length) {
        side.deck = shuffle(side.discard.length ? side.discard : DECK.slice(), match.random);
        side.discard = [];
      }
      side.hand.push(side.deck.pop());
    }
  }

  function addLog(match, who, text) {
    match.log.push({ who: who, text: text });
    if (match.log.length > 30) match.log.shift();
  }

  function territory(match, id) {
    return match.territories.find(function (entry) { return entry.id === id; });
  }

  function createMatch(random) {
    const draw = random || Math.random;
    const match = {
      random: draw,
      players: [0, 1].map(function () {
        return { food: FOOD_START, score: 0, deck: shuffle(DECK.concat(DECK), draw), hand: [], discard: [], actions: 0 };
      }),
      territories: TERRITORIES.map(function (entry) { return { id: entry.id, owner: null, units: [] }; }),
      current: 0,
      round: 1,
      pending: null,
      over: false,
      winner: null,
      log: []
    };
    refillHand(match, 0);
    refillHand(match, 1);
    match.players[0].actions = ACTIONS_PER_TURN;
    territory(match, "village").units = [{ owner: 0, card: "milo", bonus: 0 }, { owner: 1, card: "grisette", bonus: 0 }];
    return match;
  }

  function unitValue(unit) {
    return Math.max(0, card(unit.card).inf + unit.bonus);
  }

  function influence(match, id, who) {
    return territory(match, id).units.reduce(function (sum, unit) { return sum + (unit.owner === who ? unitValue(unit) : 0); }, 0);
  }

  function takes(owner, who, value, def, enemy) {
    return owner !== who && value >= def && value > enemy;
  }

  // Un lieu passe à qui atteint sa défense en dépassant l'adversaire ; il reste tenu si les chats partent.
  function updateOwners(match) {
    match.territories.forEach(function (place) {
      const def = territoryInfo(place.id).def;
      [0, 1].forEach(function (who) {
        if (takes(place.owner, who, influence(match, place.id, who), def, influence(match, place.id, 1 - who))) place.owner = who;
      });
    });
  }

  // Lieux où poser une carte : ceux tenus ou occupés, et leurs voisins (deux chemins pour la famille ÷).
  function reachable(match, who, cardId) {
    let open = match.territories.filter(function (place) {
      return place.owner === who || place.units.some(function (unit) { return unit.owner === who; });
    }).map(function (place) { return place.id; });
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
    return units.reduce(function (best, unit) { return !best || unitValue(unit) > unitValue(best) ? unit : best; }, null);
  }

  // Ce que donnerait la carte sur ce lieu, affiché avant de jouer : « 4 → 7 / 6 ».
  // bonus : influence en plus si le calcul est juste (famille ×) ; takes / takesWithBonus : le lieu serait pris.
  function preview(match, who, cardId, placeId) {
    const def = card(cardId);
    const place = territory(match, placeId);
    const info = territoryInfo(placeId);
    const before = influence(match, placeId, who);
    const after = before + def.inf;
    const enemyBefore = influence(match, placeId, 1 - who);
    const target = def.effect === "weaken" ? strongest(place.units.filter(function (unit) { return unit.owner !== who; })) : null;
    const enemyAfter = target ? enemyBefore - Math.min(def.amount, unitValue(target)) : enemyBefore;
    const bonus = def.effect === "boost" ? def.amount : 0;
    return {
      before: before, after: after, bonus: bonus, def: info.def, enemyBefore: enemyBefore, enemyAfter: enemyAfter,
      takes: takes(place.owner, who, after, info.def, enemyAfter),
      takesWithBonus: takes(place.owner, who, after + bonus, info.def, enemyAfter)
    };
  }

  // Effet de famille de la carte qui vient d'arriver. Renvoie une phrase pour le journal.
  function applyEffect(match, who, unit, placeId, correct) {
    const def = card(unit.card);
    if (def.ask && !correct) return "pas de bonus";
    if (def.effect === "food") {
      match.players[who].food = Math.min(FOOD_MAX, match.players[who].food + def.amount);
      return "+" + def.amount + " croquette";
    }
    if (def.effect === "boost") {
      unit.bonus += def.amount;
      return "+" + def.amount + " influence";
    }
    if (def.effect === "weaken") {
      const enemy = strongest(territory(match, placeId).units.filter(function (other) { return other.owner !== who; }));
      if (!enemy || !unitValue(enemy)) return "";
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

  // Joue une carte. Si son effet demande un calcul, match.pending attend answerPending (le commerçant, lui, répond tout seul).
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
    if (def.ask && who === 0) {
      match.pending = { kind: "card", card: id, place: placeId, question: makeQuestion(tables, match.random) };
      addLog(match, who, def.name + " arrive sur " + territoryInfo(placeId).name + ".");
      return event;
    }
    event.effect = applyEffect(match, who, unit, placeId, !def.ask || match.random() < MERCHANT_RIGHT);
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
    refillHand(match, match.current);
    return result;
  }

  // Valeur d'un coup pour le commerçant : prise d'un lieu, rapprochement de sa défense, puis influence posée.
  function playValue(match, handIndex, placeId) {
    const id = match.players[1].hand[handIndex];
    const info = territoryInfo(placeId);
    const owner = territory(match, placeId).owner;
    const look = preview(match, 1, id, placeId);
    const expected = look.after + look.bonus * MERCHANT_RIGHT;
    let value = card(id).inf + (look.enemyBefore - look.enemyAfter);
    if (look.takes || look.takesWithBonus && match.random() < MERCHANT_RIGHT) value += 10 + info.pts * 2;
    else if (owner !== 1) value += Math.max(0, 5 - (info.def - expected));
    if (owner === 1) value -= 4;
    return value - card(id).cost * 0.5;
  }

  // Une action du commerçant : la meilleure carte à poser (parfois une au hasard), sinon récolter, sinon finir son tour.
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
    return harvest(match, 1);
  }

  // Or gagné : victoire seulement, moins après la première contre ce commerçant.
  function reward(match, winsBefore) {
    if (match.winner !== 0) return 0;
    return winsBefore ? REWARD_REPLAY_WIN : REWARD_FIRST_WIN;
  }

  const api = {
    GOAL: GOAL, ROUNDS: ROUNDS, HAND_SIZE: HAND_SIZE, FOOD_MAX: FOOD_MAX, ACTIONS_PER_TURN: ACTIONS_PER_TURN,
    HARVEST_RIGHT: HARVEST_RIGHT, HARVEST_WRONG: HARVEST_WRONG,
    FAMILIES: FAMILIES, CARDS: CARDS, TERRITORIES: TERRITORIES, PATHS: PATHS,
    card: card, territoryInfo: territoryInfo, territory: territory, neighbours: neighbours, unlocked: unlocked,
    createMatch: createMatch, influence: influence, reachable: reachable, canAct: canAct, canPlay: canPlay, preview: preview,
    playCard: playCard, moveUnit: moveUnit, harvest: harvest, answerPending: answerPending,
    income: income, endTurn: endTurn, merchantStep: merchantStep, reward: reward
  };
  root.GameCards = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
