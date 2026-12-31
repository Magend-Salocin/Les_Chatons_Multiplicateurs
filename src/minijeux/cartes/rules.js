// Le royaume des territoires : partie de cartes contre un commerçant, règles pures (aucun accès au DOM).
// Joueur 0 : le chaton. Joueur 1 : le commerçant, joué par l'ordinateur (merchantStep).
(function (root) {
  "use strict";

  const catalog = root.GameCardsCatalog || require("./catalog.js");
  const collection = root.GameCardsCollection || require("./collection.js");
  const card = catalog.card;

  const GOAL = 12;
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
  const REWARD_FIRST_WIN = 30;
  const REWARD_REPLAY_WIN = 12;
  // Le commerçant n'est pas parfait : il rate parfois ses calculs (right) et joue parfois un coup au hasard (whim).
  // Il progresse d'un village à l'autre (level, de 0 à 6).
  const MERCHANT_RIGHT = 0.45;
  const MERCHANT_RIGHT_STEP = 0.03;
  const MERCHANT_WHIM = 0.35;
  const MERCHANT_WHIM_STEP = 0.03;
  // Chaîne : des chats différents du même village ou de la même équipe, réunis sur un lieu.
  // Chaque chat de la chaîne rapporte +1 influence, jusqu'à CHAIN_MAX.
  const CHAIN_MAX = 4;

  const DRAWINGS = catalog.DRAWINGS;

  // the, at, from : le nom du lieu dans une phrase (« tu prends le Port », « arrive au Port », « part du Port »).
  // Positions en % du plateau (portrait). Le Trésor est à deux chemins du Village, quel que soit le passage.
  const TERRITORIES = [
    { id: "village", name: "Village des Chatons", short: "Village", the: "le Village", at: "au Village", from: "du Village", icon: "🏡", image: "assets/visuel/game/village/place-tavern.webp", x: 20, y: 17, def: 2, pts: 2, food: 1 },
    { id: "port", name: "Port des Moustaches", short: "Port", the: "le Port", at: "au Port", from: "du Port", icon: "⚓", image: "assets/visuel/game/village/place-quay.webp", x: 80, y: 17, def: 4, pts: 3, food: 1 },
    { id: "jardin", name: "Jardin des Croquettes", short: "Jardin", the: "le Jardin", at: "au Jardin", from: "du Jardin", icon: "🥕", image: DRAWINGS + "lieu-jardin.svg", x: 50, y: 48, def: 5, pts: 3, food: 2 },
    { id: "arbre", name: "Arbre à Chat", short: "Arbre à Chat", the: "l'Arbre à Chat", at: "à l'Arbre à Chat", from: "de l'Arbre à Chat", icon: "🌳", image: DRAWINGS + "lieu-arbre.svg", x: 20, y: 83, def: 6, pts: 4, food: 1 },
    { id: "tresor", name: "Trésor Royal", short: "Trésor", the: "le Trésor", at: "au Trésor", from: "du Trésor", icon: "🏰", image: DRAWINGS + "lieu-tresor.svg", x: 80, y: 83, def: 8, pts: 6, food: 0 }
  ];
  const PATHS = [["village", "jardin"], ["village", "arbre"], ["jardin", "port"], ["jardin", "arbre"], ["port", "tresor"], ["arbre", "tresor"]];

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

  // Paquet vide : la défausse est mélangée. Défausse vide aussi : le joueur reçoit de nouveau son paquet complet, pour ne jamais rester sans main.
  function drawCard(match, who) {
    const side = match.players[who];
    if (!side.deck.length) {
      side.deck = shuffle(side.discard.length ? side.discard : side.cards.slice(), match.random);
      side.discard = [];
    }
    side.hand.push(side.deck.pop());
  }

  function refillHand(match, who) {
    while (match.players[who].hand.length < HAND_SIZE) drawCard(match, who);
  }

  function addLog(match, who, text) {
    match.log.push({ who: who, text: text });
    if (match.log.length > 30) match.log.shift();
  }

  function territory(match, id) {
    return match.territories.find(function (entry) { return entry.id === id; });
  }

  function starterDeck() {
    return collection.deckList({ cardCollection: {}, cardDeck: {} });
  }

  // options.decks : paquets du chaton et du commerçant (celui de départ sinon). options.level : niveau du commerçant.
  function createMatch(random, options) {
    const draw = random || Math.random;
    const level = options && options.level || 0;
    const decks = options && options.decks || [starterDeck(), starterDeck()];
    const match = {
      random: draw,
      merchant: { right: MERCHANT_RIGHT + level * MERCHANT_RIGHT_STEP, whim: MERCHANT_WHIM - level * MERCHANT_WHIM_STEP },
      players: decks.map(function (cards) {
        return { food: FOOD_START, score: 0, cards: cards, deck: shuffle(cards.slice(), draw), hand: [], discard: [], actions: 0 };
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

  // Chaînes formées par les chats d'un même camp sur un lieu. Deux exemplaires d'une carte comptent pour un seul chat.
  function chains(units) {
    const cats = units.map(function (unit) { return card(unit.card); }).filter(function (entry, index, all) { return all.indexOf(entry) === index; });
    return [["village", catalog.VILLAGES], ["team", catalog.TEAMS]].reduce(function (list, link) {
      Object.keys(link[1]).forEach(function (id) {
        const size = cats.filter(function (entry) { return entry[link[0]] === id; }).length;
        if (size > 1) list.push({ id: id, name: link[1][id].name, icon: link[1][id].icon, size: size, bonus: Math.min(CHAIN_MAX, size) });
      });
      return list;
    }, []);
  }

  function chainBonus(units) {
    return chains(units).reduce(function (sum, chain) { return sum + chain.bonus; }, 0);
  }

  // Influence d'un groupe de chats du même camp : la leur, plus celle de leurs chaînes.
  function groupInfluence(units) {
    return units.reduce(function (sum, unit) { return sum + unitValue(unit); }, chainBonus(units));
  }

  function unitsOf(match, who, placeId) {
    return territory(match, placeId).units.filter(function (unit) { return unit.owner === who; });
  }

  function influence(match, id, who) {
    return groupInfluence(unitsOf(match, who, id));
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
    const steps = cardId && card(cardId).kind === "far" ? 2 : 1;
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

  function withBonus(units, targets, amount) {
    return units.map(function (unit) {
      return targets.indexOf(unit) === -1 ? unit : { owner: unit.owner, card: unit.card, bonus: unit.bonus + amount };
    });
  }

  // Chats adverses touchés par une carte −.
  function weakened(def, enemies) {
    const standing = enemies.filter(unitValue);
    if (def.kind !== "weaken" || !standing.length) return [];
    return def.all ? standing : [strongest(standing)];
  }

  // Résultat d'une arrivée sur un lieu, affiché avant de jouer. mine, enemies : les chats des deux camps après le coup.
  // chain : influence gagnée grâce aux chaînes, déjà comptée dans after.
  // bonus : influence en plus si le calcul est juste (famille ×) ; takes / takesWithBonus : le lieu serait pris.
  // missing : influence qui manquerait encore pour le prendre, sans le bonus (0 si le lieu est déjà tenu).
  function arrival(match, who, placeId, mine, enemies, bonus) {
    const owner = territory(match, placeId).owner;
    const def = territoryInfo(placeId).def;
    const after = groupInfluence(mine);
    const enemyAfter = groupInfluence(enemies);
    return {
      before: influence(match, placeId, who), after: after, chain: chainBonus(mine) - chainBonus(unitsOf(match, who, placeId)), bonus: bonus, def: def,
      enemyBefore: influence(match, placeId, 1 - who), enemyAfter: enemyAfter,
      takes: takes(owner, who, after, def, enemyAfter),
      takesWithBonus: takes(owner, who, after + bonus, def, enemyAfter),
      missing: owner === who ? 0 : Math.max(0, Math.max(def, enemyAfter + 1) - after)
    };
  }

  function preview(match, who, cardId, placeId) {
    const def = card(cardId);
    const friends = unitsOf(match, who, placeId);
    const enemies = unitsOf(match, 1 - who, placeId);
    const mine = (def.kind === "share" ? withBonus(friends, friends, def.amount) : friends).concat({ owner: who, card: cardId, bonus: 0 });
    return arrival(match, who, placeId, mine, withBonus(enemies, weakened(def, enemies), -def.amount), def.kind === "boost" ? def.amount : 0);
  }

  // loses : le départ du chat donnerait le lieu quitté à l'adversaire.
  function movePreview(match, who, fromId, unitIndex, toId) {
    const unit = unitsOf(match, who, fromId)[unitIndex];
    const left = unitsOf(match, who, fromId).filter(function (other) { return other !== unit; });
    const enemy = 1 - who;
    const loses = takes(territory(match, fromId).owner, enemy, influence(match, fromId, enemy), territoryInfo(fromId).def, groupInfluence(left));
    return Object.assign(arrival(match, who, toId, unitsOf(match, who, toId).concat(unit), unitsOf(match, enemy, toId), 0), { loses: loses });
  }

  // Effet de la carte qui vient d'arriver. Renvoie une phrase pour le journal.
  function applyEffect(match, who, unit, placeId, correct) {
    const def = card(unit.card);
    if (def.ask && !correct) return "pas de bonus";
    const side = match.players[who];
    const rival = match.players[1 - who];
    if (def.kind === "food") {
      side.food = Math.min(FOOD_MAX, side.food + def.amount);
      return "+" + def.amount + " croquette" + (def.amount > 1 ? "s" : "");
    }
    if (def.kind === "draw") {
      drawCard(match, who);
      return "+1 carte";
    }
    if (def.kind === "boost") {
      unit.bonus += def.amount;
      return "+" + def.amount + " influence";
    }
    if (def.kind === "weaken") {
      const targets = weakened(def, unitsOf(match, 1 - who, placeId));
      targets.forEach(function (enemy) { enemy.bonus -= def.amount; });
      return targets.map(function (enemy) { return card(enemy.card).name + " −" + def.amount; }).join(", ");
    }
    if (def.kind === "steal") {
      const taken = Math.min(def.amount, rival.food, FOOD_MAX - side.food);
      rival.food -= taken;
      side.food += taken;
      return taken ? "prend " + taken + " croquette" : "";
    }
    if (def.kind === "share") {
      const friends = unitsOf(match, who, placeId).filter(function (other) { return other !== unit; });
      friends.forEach(function (friend) { friend.bonus += def.amount; });
      return friends.length ? "+" + def.amount + " à " + friends.length + " chat" + (friends.length > 1 ? "s" : "") : "";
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
      addLog(match, who, def.name + " arrive " + territoryInfo(placeId).at + ".");
      return event;
    }
    event.effect = applyEffect(match, who, unit, placeId, !def.ask || match.random() < match.merchant.right);
    event.captured = afterChange(match, placeId, who);
    addLog(match, who, def.name + " arrive " + territoryInfo(placeId).at + (event.effect ? " (" + event.effect + ")" : "") + "." + (event.captured ? " Territoire pris !" : ""));
    finishIfOver(match);
    return event;
  }

  function moveUnit(match, who, fromId, unitIndex, toId) {
    if (!canAct(match, who) || neighbours(fromId).indexOf(toId) === -1) return null;
    const from = territory(match, fromId);
    const unit = unitsOf(match, who, fromId)[unitIndex];
    if (!unit) return null;
    const lost = movePreview(match, who, fromId, unitIndex, toId).loses;
    from.units.splice(from.units.indexOf(unit), 1);
    territory(match, toId).units.push(unit);
    match.players[who].actions -= 1;
    const captured = afterChange(match, toId, who);
    addLog(match, who, card(unit.card).name + " part " + territoryInfo(fromId).from + " et arrive " + territoryInfo(toId).at + "." + (captured ? " Territoire pris !" : "") + (lost ? " Le lieu quitté passe à l'adversaire !" : ""));
    return { kind: "move", who: who, card: unit.card, from: fromId, place: toId, captured: captured, lost: lost };
  }

  function canHarvest(match, who) {
    return canAct(match, who) && match.players[who].food < FOOD_MAX;
  }

  // Récolte : une action, puis un calcul (le commerçant répond tout seul).
  function harvest(match, who, tables) {
    if (!canHarvest(match, who)) return null;
    match.players[who].actions -= 1;
    if (who === 0) {
      match.pending = { kind: "harvest", question: makeQuestion(tables, match.random) };
      return { kind: "harvest", who: who };
    }
    const gain = match.random() < match.merchant.right ? HARVEST_RIGHT : HARVEST_WRONG;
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

  // Points que rapportent les lieux tenus à la fin de la manche.
  function roundPoints(match, who) {
    return match.territories.reduce(function (sum, place) { return sum + (place.owner === who ? territoryInfo(place.id).pts : 0); }, 0);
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
      result.scored = [0, 1].map(function (who) { return roundPoints(match, who); });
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
    const expected = look.after + look.bonus * match.merchant.right;
    let value = look.after - look.before + (look.enemyBefore - look.enemyAfter);
    if (look.takes || look.takesWithBonus && match.random() < match.merchant.right) value += 10 + info.pts * 2;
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
    const best = moves.length && match.random() < match.merchant.whim ? moves[Math.floor(match.random() * moves.length)]
      : moves.reduce(function (top, move) { return !top || move.value > top.value ? move : top; }, null);
    if (best && best.value > 0) return playCard(match, 1, best.index, best.place);
    return harvest(match, 1) || { kind: "end", result: endTurn(match) };
  }

  // Or gagné : victoire seulement, plus la première fois contre ce commerçant.
  function reward(match, winsBefore) {
    if (match.winner !== 0) return 0;
    return winsBefore ? REWARD_REPLAY_WIN : REWARD_FIRST_WIN;
  }

  const api = {
    GOAL: GOAL, ROUNDS: ROUNDS, HAND_SIZE: HAND_SIZE, FOOD_MAX: FOOD_MAX, ACTIONS_PER_TURN: ACTIONS_PER_TURN,
    HARVEST_RIGHT: HARVEST_RIGHT, HARVEST_WRONG: HARVEST_WRONG,
    CHAIN_MAX: CHAIN_MAX,
    FAMILIES: catalog.FAMILIES, EFFECTS: catalog.EFFECTS, VILLAGES: catalog.VILLAGES, TEAMS: catalog.TEAMS, CARDS: catalog.CARDS, TERRITORIES: TERRITORIES, PATHS: PATHS,
    card: card, territoryInfo: territoryInfo, territory: territory, neighbours: neighbours, unlocked: unlocked,
    createMatch: createMatch, influence: influence, chains: chains, reachable: reachable, canAct: canAct, canPlay: canPlay, canHarvest: canHarvest,
    unitsOf: unitsOf, preview: preview, movePreview: movePreview, roundPoints: roundPoints,
    playCard: playCard, moveUnit: moveUnit, harvest: harvest, answerPending: answerPending,
    income: income, endTurn: endTurn, merchantStep: merchantStep, reward: reward
  };
  root.GameCards = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
