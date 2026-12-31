// Le Restaurant des Moustaches : règles de gestion, sans DOM (partagées avec les tests).
// Chaque action reçoit l'état de la partie, le modifie et renvoie { ok, message }.
(function (root) {
  "use strict";
  const D = root.TaverneData || require("./data.js");

  const SAVE_KEY = "taverne-des-moustaches";
  const SAVE_VERSION = 1;
  const BASE_PATIENCE_SECONDS = 34;
  const MAX_REPUTATION_LOSS = 2;

  function newGame() {
    return {
      version: SAVE_VERSION,
      day: 1,
      coins: 40,
      reputation: 0,
      ingredients: { poisson: 7, farine: 3, legumes: 3, lait: 1 },
      tavernLevel: 1,
      unlockedRecipes: D.RECIPES.filter(function (recipe) { return recipe.starter; }).map(function (recipe) { return recipe.id; }),
      menu: ["soupe", "croquettes", "poisson"],
      staff: {},
      equipment: [],
      completedObjectives: [],
      regulars: [],
      stats: { servedTotal: 0, bestDayRevenue: 0, goodCalculations: 0, perfectDays: 0, eventsWon: 0 },
      ingredientSpendToday: 0
    };
  }

  // ---------- Lecture ----------

  // ---------- Stock d'ingrédients ({ poisson, farine, legumes, lait }) ----------

  const INGREDIENT_IDS = D.INGREDIENTS.map(function (ingredient) { return ingredient.id; });

  function stockOf(values) {
    const stock = {};
    INGREDIENT_IDS.forEach(function (id) { stock[id] = Math.max(0, Math.floor((values && values[id]) || 0)); });
    return stock;
  }

  function stockTotal(stock) {
    return INGREDIENT_IDS.reduce(function (sum, id) { return sum + (stock[id] || 0); }, 0);
  }

  function recipeIngredientCount(recipeEntry) {
    return stockTotal(recipeEntry.ingredients);
  }

  function canCook(stock, recipeEntry) {
    return INGREDIENT_IDS.every(function (id) { return (stock[id] || 0) >= (recipeEntry.ingredients[id] || 0); });
  }

  function takeIngredients(stock, recipeEntry) {
    INGREDIENT_IDS.forEach(function (id) { stock[id] -= recipeEntry.ingredients[id] || 0; });
  }

  // Familles qui manquent pour une recette, pour le dire au joueur (« 🐟 Poisson »).
  function missingFor(stock, recipeEntry) {
    return D.INGREDIENTS.filter(function (ingredient) { return (stock[ingredient.id] || 0) < (recipeEntry.ingredients[ingredient.id] || 0); });
  }

  function byId(list, id) {
    return list.find(function (entry) { return entry.id === id; });
  }
  function recipe(id) { return byId(D.RECIPES, id); }
  function tavernLevel(state) { return D.TAVERN_LEVELS[state.tavernLevel - 1]; }
  function nextTavernLevel(state) { return D.TAVERN_LEVELS[state.tavernLevel] || null; }
  function hasEquipment(state, id) { return state.equipment.indexOf(id) !== -1; }
  function staffLevel(state, id) { return state.staff[id] ? state.staff[id].level : 0; }

  function staffBonus(state, id) {
    const level = staffLevel(state, id);
    return level ? byId(D.STAFF, id).levels[level - 1].bonus : 0;
  }

  function burnerCount(state) {
    return tavernLevel(state).burners + (hasEquipment(state, "fourneau") ? 1 : 0);
  }

  function prepSeconds(state, recipeId) {
    const speed = 1 - staffBonus(state, "minette") - (hasEquipment(state, "marmite") ? 0.2 : 0);
    return Math.max(1, recipe(recipeId).prepSeconds * speed);
  }

  function patienceSeconds(state, customer) {
    const bonus = 1 + staffBonus(state, "felix") + (hasEquipment(state, "clochette") ? 0.15 : 0);
    return BASE_PATIENCE_SECONDS * customer.patience * bonus;
  }

  function tipMultiplier(state) {
    return 1 + staffBonus(state, "plume") + (hasEquipment(state, "lanternes") ? 0.2 : 0);
  }

  function costDiscount(state) { return staffBonus(state, "gaston"); }

  function packPrice(state, pack) {
    return Math.max(1, Math.round(pack.price * (1 - costDiscount(state))));
  }

  function dailyWages(state) {
    const levels = Object.keys(state.staff).reduce(function (sum, id) { return sum + state.staff[id].level; }, 0);
    return Math.round(levels * D.WAGE_PER_LEVEL * (1 - costDiscount(state)));
  }

  function staffCount(state) { return Object.keys(state.staff).length; }

  function eventForDay(day) {
    const scheduled = D.EVENTS.find(function (event) { return event.day === day; });
    if (scheduled) return scheduled;
    const lastScheduledDay = D.EVENTS[D.EVENTS.length - 1].day;
    if (day > lastScheduledDay && (day - lastScheduledDay) % 3 === 0) {
      return D.EVENTS[((day - lastScheduledDay) / 3 - 1) % D.EVENTS.length];
    }
    return null;
  }

  function customerCount(state, event) {
    const base = Math.min(tavernLevel(state).maxCustomers, 4 + state.day);
    return base + (event && event.extraCustomers ? event.extraCustomers : 0);
  }

  // Ingrédients conseillés par famille : chaque client de la journée commande un plat moyen du menu, avec une marge.
  function suggestedIngredients(state) {
    const event = eventForDay(state.day);
    const customers = customerCount(state, event);
    const suggested = {};
    INGREDIENT_IDS.forEach(function (id) {
      const average = state.menu.reduce(function (sum, recipeId) { return sum + (recipe(recipeId).ingredients[id] || 0); }, 0) / Math.max(1, state.menu.length);
      suggested[id] = Math.ceil(customers * average * 1.6);
    });
    return suggested;
  }

  function missingIngredients(state) {
    const suggested = suggestedIngredients(state);
    const missing = {};
    INGREDIENT_IDS.forEach(function (id) { missing[id] = Math.max(0, suggested[id] - state.ingredients[id]); });
    return missing;
  }

  function unitPrice(state) {
    return D.INGREDIENT_UNIT_PRICE * (1 - costDiscount(state));
  }

  function fillPrice(state) {
    const units = stockTotal(missingIngredients(state));
    return units ? Math.max(1, Math.round(units * unitPrice(state))) : 0;
  }

  // ---------- Actions de préparation ----------

  function fail(message) { return { ok: false, message: message }; }
  function done(message) { return { ok: true, message: message }; }

  function spend(state, amount) {
    if (state.coins < amount) return false;
    state.coins -= amount;
    return true;
  }

  function buyIngredients(state, ingredientId, packId) {
    const ingredient = byId(D.INGREDIENTS, ingredientId);
    const pack = byId(D.INGREDIENT_PACKS, packId);
    const price = packPrice(state, pack);
    if (!spend(state, price)) return fail("Pas assez de pièces pour ce panier.");
    state.ingredients[ingredientId] += pack.quantity;
    state.ingredientSpendToday += price;
    return done("+" + pack.quantity + " " + ingredient.icon + " " + ingredient.name + " !");
  }

  // Achète d'un coup ce qui manque dans chaque famille pour la journée, au prix unitaire.
  function buyMissing(state) {
    const missing = missingIngredients(state);
    const price = fillPrice(state);
    if (!price) return fail("Le garde-manger est déjà prêt pour aujourd'hui.");
    if (!spend(state, price)) return fail("Il faut " + price + " pièces pour tout compléter. Achète famille par famille.");
    INGREDIENT_IDS.forEach(function (id) { state.ingredients[id] += missing[id]; });
    state.ingredientSpendToday += price;
    return done("Garde-manger complété : +" + stockTotal(missing) + " ingrédients !");
  }

  // Évite le blocage : sans pièces ni ingrédients, Bernique fait crédit d'un petit panier.
  function needsCharity(state) {
    const cheapest = Math.min.apply(null, D.INGREDIENT_PACKS.map(function (pack) { return packPrice(state, pack); }));
    return stockTotal(state.ingredients) < 3 && state.coins < cheapest;
  }

  function takeCharity(state) {
    if (!needsCharity(state)) return fail("Bernique garde ses paniers pour ceux qui en ont besoin.");
    INGREDIENT_IDS.forEach(function (id) { state.ingredients[id] += 1; });
    return done("Bernique t'offre un ingrédient de chaque famille. « Tu me rembourseras en soupe ! »");
  }

  function toggleMenu(state, recipeId) {
    const index = state.menu.indexOf(recipeId);
    if (index !== -1) {
      if (state.menu.length === 1) return fail("Il faut au moins un plat au menu.");
      state.menu.splice(index, 1);
      return done(recipe(recipeId).name + " retiré du menu.");
    }
    if (state.unlockedRecipes.indexOf(recipeId) === -1) return fail("Cette recette n'est pas encore débloquée.");
    if (state.menu.length >= tavernLevel(state).menuSlots) return fail("Le menu est plein. Retire d'abord un plat.");
    state.menu.push(recipeId);
    return done(recipe(recipeId).name + " ajouté au menu.");
  }

  function unlockRecipe(state, recipeId) {
    const entry = recipe(recipeId);
    if (state.unlockedRecipes.indexOf(recipeId) !== -1) return fail("Recette déjà connue.");
    if (entry.event) return fail("Cette recette se gagne pendant un événement.");
    if (state.reputation < entry.reputation) return fail("Il faut " + entry.reputation + " points de réputation.");
    if (!spend(state, entry.cost)) return fail("Pas assez de pièces.");
    state.unlockedRecipes.push(recipeId);
    return done("Nouvelle recette : " + entry.name + " !");
  }

  function hire(state, staffId) {
    const member = byId(D.STAFF, staffId);
    if (state.staff[staffId]) return fail(member.name + " travaille déjà ici.");
    if (!spend(state, member.hireCost)) return fail("Pas assez de pièces pour recruter " + member.name + ".");
    state.staff[staffId] = { level: 1, xp: 0 };
    return done(member.name + " rejoint l'équipe !");
  }

  function trainingCost(state, staffId) {
    const level = staffLevel(state, staffId);
    return level >= 1 && level <= D.TRAINING.length ? D.TRAINING[level - 1] : null;
  }

  function train(state, staffId) {
    const member = byId(D.STAFF, staffId);
    const training = trainingCost(state, staffId);
    if (!training) return fail(member.name + " est déjà au niveau maximum.");
    if (state.staff[staffId].xp < training.xp) return fail(member.name + " manque encore d'expérience.");
    if (!spend(state, training.cost)) return fail("Pas assez de pièces pour la formation.");
    state.staff[staffId].level += 1;
    state.staff[staffId].xp -= training.xp;
    return done(member.name + " passe au niveau " + state.staff[staffId].level + " !");
  }

  function buyEquipment(state, equipmentId) {
    const item = byId(D.EQUIPMENT, equipmentId);
    if (hasEquipment(state, equipmentId)) return fail("Déjà installé.");
    if (item.minLevel && state.tavernLevel < item.minLevel) return fail("Demande un restaurant de niveau " + item.minLevel + ".");
    if (!spend(state, item.cost)) return fail("Pas assez de pièces.");
    state.equipment.push(equipmentId);
    return done(item.name + " installé !");
  }

  function upgradeTavern(state) {
    const next = nextTavernLevel(state);
    if (!next) return fail("Ton restaurant est déjà le plus beau du village !");
    if (state.reputation < next.reputation) return fail("Il faut " + next.reputation + " points de réputation.");
    if (!spend(state, next.cost)) return fail("Pas assez de pièces.");
    state.tavernLevel = next.level;
    return done("Bienvenue dans ta " + next.name + " !");
  }

  // ---------- Clients et commandes ----------

  function pick(list, random) {
    return list[Math.floor(random() * list.length)];
  }

  // Tire un client : les habitués et les invités de l'événement viennent deux fois plus souvent.
  function pickCustomer(state, event, random) {
    const pool = [];
    D.CUSTOMERS.forEach(function (customer) {
      if (customer.minDay && state.day < customer.minDay) return;
      let weight = 1;
      if (state.regulars.indexOf(customer.id) !== -1) weight += 1;
      if (event && event.guests && event.guests.indexOf(customer.id) !== -1) weight += 2;
      for (let i = 0; i < weight; i++) pool.push(customer);
    });
    return pick(pool, random);
  }

  function makeOrder(state, customer, event, random) {
    const onMenu = function (ids) { return ids.filter(function (id) { return state.menu.indexOf(id) !== -1; }); };
    const focus = event && event.focus ? onMenu(event.focus) : [];
    const liked = onMenu(customer.likes);
    let recipeId;
    if (focus.length && random() < 0.5) recipeId = pick(focus, random);
    else if (liked.length && random() < 0.6) recipeId = pick(liked, random);
    else recipeId = pick(state.menu, random);
    let quantity = 1;
    if (customer.group) quantity = 2 + Math.floor(random() * 2);
    else if (state.day >= 2 && random() < 0.25) quantity = 2;
    return { recipeId: recipeId, quantity: quantity };
  }

  // Note du service selon la patience restante : 2 parfait, 1 correct, 0 lent.
  function serviceGrade(patienceRatio) {
    if (patienceRatio > 0.55) return 2;
    if (patienceRatio > 0.25) return 1;
    return 0;
  }

  function payment(state, customer, order, patienceRatio, isRegular) {
    const grade = serviceGrade(patienceRatio);
    const price = recipe(order.recipeId).price * order.quantity;
    const tipRate = [0, 0.1, 0.2][grade];
    const regularBonus = isRegular ? 1.2 : 1;
    const tip = Math.round(price * tipRate * customer.tip * tipMultiplier(state) * regularBonus);
    let reputation = grade === 2 ? 1 : 0;
    if (grade >= 1 && hasEquipment(state, "piano")) reputation += 1;
    if (customer.royal && grade >= 1) reputation += 3;
    return { price: price, tip: tip, reputation: reputation, grade: grade };
  }

  // Trois réponses possibles pour « quantité × prix », dont la bonne, dans un ordre mélangé.
  function calculationChoices(quantity, unitPrice, random) {
    const answer = quantity * unitPrice;
    const candidates = [answer + unitPrice, answer - unitPrice, answer + quantity, answer - quantity, answer + 10, answer + 1]
      .filter(function (value) { return value > 0 && value !== answer; });
    const choices = [answer];
    while (choices.length < 3 && candidates.length) {
      const value = candidates.splice(Math.floor(random() * candidates.length), 1)[0];
      if (choices.indexOf(value) === -1) choices.push(value);
    }
    for (let i = choices.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      const swap = choices[i]; choices[i] = choices[j]; choices[j] = swap;
    }
    return { answer: answer, choices: choices };
  }

  // ---------- Fin de journée ----------

  function eventProgress(event, served) {
    if (!event) return 0;
    return served.reduce(function (sum, entry) {
      if (event.goal.royal) return sum + (entry.royal ? 1 : 0);
      if (event.goal.recipes) return sum + (event.goal.recipes.indexOf(entry.recipeId) !== -1 ? entry.quantity : 0);
      return sum + 1;
    }, 0);
  }

  // result : bilan du service (TaverneService.result()). Applique le bilan et passe au jour suivant.
  function settleDay(state, result) {
    const event = eventForDay(state.day);
    const revenue = result.served.reduce(function (sum, entry) { return sum + entry.price; }, 0);
    const tips = result.served.reduce(function (sum, entry) { return sum + entry.tip; }, 0);
    const reputationGain = result.served.reduce(function (sum, entry) { return sum + entry.reputation; }, 0) + result.mouseCaught;
    const reputationLoss = result.left.length * MAX_REPUTATION_LOSS;
    const wagesDue = dailyWages(state);
    const income = revenue + tips + result.calculationBonus;
    const wagesPaid = Math.min(wagesDue, state.coins + income);

    state.coins += income - wagesPaid;
    state.ingredients = stockOf(result.ingredientsLeft);
    const reputationBefore = state.reputation;
    state.reputation = Math.max(0, state.reputation + reputationGain - reputationLoss);

    const progress = eventProgress(event, result.served);
    const eventWon = !!event && progress >= event.goal.count;
    let rewardRecipe = null;
    if (eventWon) {
      state.coins += event.reward.coins;
      state.reputation += event.reward.reputation;
      state.stats.eventsWon += 1;
      if (event.reward.recipe && state.unlockedRecipes.indexOf(event.reward.recipe) === -1) {
        state.unlockedRecipes.push(event.reward.recipe);
        rewardRecipe = recipe(event.reward.recipe);
      }
    }

    const xp = result.served.length;
    const staffXp = Object.keys(state.staff).map(function (id) {
      state.staff[id].xp += xp;
      return { id: id, name: byId(D.STAFF, id).name, xp: xp, total: state.staff[id].xp };
    });

    state.stats.servedTotal += result.served.length;
    state.stats.bestDayRevenue = Math.max(state.stats.bestDayRevenue, revenue + tips);
    state.stats.goodCalculations += result.goodCalculations;
    const perfect = result.served.length > 0 && result.left.length === 0;
    if (perfect) state.stats.perfectDays += 1;
    state.regulars = result.served.filter(function (entry) { return entry.grade === 2; })
      .map(function (entry) { return entry.customerId; })
      .filter(function (id, index, list) { return list.indexOf(id) === index; });

    const report = {
      day: state.day,
      served: result.served.length,
      left: result.left.length,
      revenue: revenue,
      tips: tips,
      calculationBonus: result.calculationBonus,
      goodCalculations: result.goodCalculations,
      ingredientSpend: state.ingredientSpendToday,
      wages: wagesPaid,
      unpaidWages: wagesDue - wagesPaid,
      reputationDelta: state.reputation - reputationBefore,
      perfect: perfect,
      event: event,
      eventProgress: progress,
      eventWon: eventWon,
      rewardRecipe: rewardRecipe,
      staffXp: staffXp,
      freeIngredients: 0,
      objectives: []
    };
    report.profit = income - report.wages - report.ingredientSpend;

    state.day += 1;
    state.ingredientSpendToday = 0;
    if (hasEquipment(state, "garde-manger")) {
      INGREDIENT_IDS.forEach(function (id) { state.ingredients[id] += 1; });
      report.freeIngredients = INGREDIENT_IDS.length;
    }
    report.objectives = checkObjectives(state);
    return report;
  }

  // ---------- Objectifs ----------

  function objectiveValue(state, stat) {
    switch (stat) {
      case "staffCount": return staffCount(state);
      case "recipesUnlocked": return state.unlockedRecipes.length;
      case "equipmentCount": return state.equipment.length;
      case "reputation": return state.reputation;
      case "tavernLevel": return state.tavernLevel;
      default: return state.stats[stat] || 0;
    }
  }

  function openObjectives(state, limit) {
    return D.OBJECTIVES.filter(function (objective) { return state.completedObjectives.indexOf(objective.id) === -1; }).slice(0, limit || 3);
  }

  // Valide les objectifs atteints parmi les trois affichés et verse leur récompense.
  function checkObjectives(state) {
    const completed = [];
    let found = true;
    while (found) {
      found = false;
      openObjectives(state).forEach(function (objective) {
        if (objectiveValue(state, objective.stat) >= objective.target) {
          state.completedObjectives.push(objective.id);
          state.coins += objective.reward;
          completed.push(objective);
          found = true;
        }
      });
    }
    return completed;
  }

  // ---------- Sauvegarde ----------

  // Une partie par profil du jeu principal ; la page ouverte seule garde la clé de base.
  function saveKey(profileId) {
    return profileId ? SAVE_KEY + ":" + profileId : SAVE_KEY;
  }

  function serialize(state) { return JSON.stringify(state); }

  // Recolle une sauvegarde sur une partie neuve : un champ ajouté plus tard prend sa valeur par défaut.
  function deserialize(text) {
    try {
      const saved = JSON.parse(text);
      if (!saved || saved.version !== SAVE_VERSION) return null;
      const state = newGame();
      Object.keys(state).forEach(function (key) {
        if (saved[key] !== undefined) state[key] = saved[key];
      });
      state.stats = Object.assign(newGame().stats, saved.stats || {});
      // Avant les familles d'ingrédients, le stock était un seul nombre : il est partagé entre les familles.
      if (typeof saved.ingredients === "number") {
        const share = Math.floor(saved.ingredients / INGREDIENT_IDS.length);
        state.ingredients = stockOf({});
        INGREDIENT_IDS.forEach(function (id, index) { state.ingredients[id] = share + (index < saved.ingredients % INGREDIENT_IDS.length ? 1 : 0); });
      } else {
        state.ingredients = stockOf(state.ingredients);
      }
      return state;
    } catch (error) {
      return null;
    }
  }

  const api = {
    SAVE_KEY, BASE_PATIENCE_SECONDS, newGame, recipe, byId, tavernLevel, nextTavernLevel, hasEquipment, staffLevel,
    staffBonus, staffCount, burnerCount, prepSeconds, patienceSeconds, tipMultiplier, packPrice, dailyWages,
    INGREDIENT_IDS, stockOf, stockTotal, recipeIngredientCount, canCook, takeIngredients, missingFor,
    eventForDay, customerCount, suggestedIngredients, missingIngredients, fillPrice, buyIngredients, buyMissing, needsCharity, takeCharity, toggleMenu,
    unlockRecipe, hire, trainingCost, train, buyEquipment, upgradeTavern, pickCustomer, makeOrder, serviceGrade,
    payment, calculationChoices, eventProgress, settleDay, objectiveValue, openObjectives, checkObjectives,
    saveKey, serialize, deserialize
  };
  root.TaverneRules = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
