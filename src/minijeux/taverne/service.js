// Le Restaurant des Moustaches : le service en temps réel (clients, cuisine, comptoir, incidents), sans DOM.
// L'interface appelle tick(dt) à chaque image et les actions au toucher ; le service lui signale ses
// événements par onEvent(type, détail) pour les animations. L'état de la partie n'est modifié qu'au bilan.
(function (root) {
  "use strict";
  const D = root.TaverneData || require("./data.js");
  const R = root.TaverneRules || require("./rules.js");

  const COUNTER_CAPACITY = 6;
  const EAT_SECONDS = 2.5;
  const LEAVE_SECONDS = 1.6;
  const CLEAN_SECONDS = 1.5;          // nettoyage automatique quand Félix est là
  const CLEAN_SECONDS_ALONE = 8;      // sans Félix, Moustache finit par nettoyer : la journée ne bloque jamais
  const ORDERING_DRAIN = 0.5;         // la patience baisse moitié moins vite avant la prise de commande
  const ORDER_TAKEN_BONUS = 0.15;     // part de la jauge rendue quand on prend la commande
  const WRONG_DISH_PENALTY = 0.15;
  const MOUSE_SECONDS = 5;
  const ROYAL_ARRIVAL_INDEX = 2;      // la cliente royale est la troisième de la journée

  function createService(state, options) {
    const random = (options && options.random) || Math.random;
    const event = R.eventForDay(state.day);
    const level = R.tavernLevel(state);
    let customerUid = 0;
    let spawnIndex = 0;

    const service = {
      event: event,
      paused: false,
      finished: false,
      time: 0,
      ingredients: R.stockOf(state.ingredients),
      queue: R.customerCount(state, event),
      totalCustomers: R.customerCount(state, event),
      tables: [],
      burners: [],
      counter: {},
      selected: null,
      mouse: null,
      pendingCalculation: null,
      served: [],
      left: [],
      goodCalculations: 0,
      calculationBonus: 0,
      mouseCaught: 0,
      mouseThefts: 0,
      onEvent: function () {}
    };
    for (let i = 0; i < level.tables; i++) service.tables.push({ index: i, status: "empty", customer: null, timer: 0 });
    for (let i = 0; i < R.burnerCount(state); i++) service.burners.push(null);
    let spawnTimer = 1;
    let mouseTimer = 20 + random() * 15;

    function emit(type, detail) { service.onEvent(type, detail || {}); }
    function pickLine(customer, kind) {
      const lines = customer.def.lines[kind];
      return lines[Math.floor(random() * lines.length)];
    }
    function counterTotal() {
      return Object.keys(service.counter).reduce(function (sum, id) { return sum + service.counter[id]; }, 0);
    }

    // ---------- Arrivées et départs ----------

    function seatCustomer(table) {
      const royal = event && event.goal.royal && spawnIndex === ROYAL_ARRIVAL_INDEX;
      const def = royal ? D.ROYAL_CUSTOMER : R.pickCustomer(state, event, random);
      const patience = R.patienceSeconds(state, def);
      const customer = {
        uid: ++customerUid, def: def, order: R.makeOrder(state, def, event, random),
        patience: patience, remaining: patience, phase: "ordering", timer: 0, line: "",
        regular: state.regulars.indexOf(def.id) !== -1, patienceAtServe: 0
      };
      spawnIndex += 1;
      service.queue -= 1;
      table.status = "occupied";
      table.customer = customer;
      emit("arrive", { table: table.index });
    }

    function startLeaving(table, kind) {
      const customer = table.customer;
      customer.phase = "leaving";
      customer.mood = kind;
      customer.line = pickLine(customer, kind);
      customer.timer = LEAVE_SECONDS;
    }

    function leaveAngry(table) {
      service.left.push(table.customer.def.id);
      startLeaving(table, "angry");
      emit("left", { table: table.index });
    }

    function freeTable(table) {
      table.customer = null;
      table.status = "dirty";
      table.timer = R.staffLevel(state, "felix") ? CLEAN_SECONDS : CLEAN_SECONDS_ALONE;
    }

    // ---------- Paiement ----------

    function finishMeal(table) {
      const customer = table.customer;
      const bill = R.payment(state, customer.def, customer.order, customer.patienceAtServe, customer.regular);
      if (customer.order.quantity > 1) {
        const unitPrice = R.recipe(customer.order.recipeId).price;
        const quiz = R.calculationChoices(customer.order.quantity, unitPrice, random);
        service.pendingCalculation = {
          table: table.index, customerName: customer.def.name, recipe: R.recipe(customer.order.recipeId),
          quantity: customer.order.quantity, unitPrice: unitPrice, answer: quiz.answer, choices: quiz.choices, bill: bill
        };
        emit("calculation", service.pendingCalculation);
      } else {
        collect(table, bill, 0);
      }
    }

    function collect(table, bill, bonus) {
      const customer = table.customer;
      service.served.push({
        customerId: customer.def.id, recipeId: customer.order.recipeId, quantity: customer.order.quantity,
        price: bill.price, tip: bill.tip, reputation: bill.reputation, grade: bill.grade, royal: !!customer.def.royal
      });
      startLeaving(table, "happy");
      emit("paid", { table: table.index, price: bill.price, tip: bill.tip, bonus: bonus, grade: bill.grade });
    }

    // ---------- Boucle ----------

    function tickTables(dt) {
      service.tables.forEach(function (table) {
        const customer = table.customer;
        if (table.status === "dirty") {
          table.timer -= dt;
          if (table.timer <= 0) table.status = "empty";
          return;
        }
        if (!customer) return;
        if (customer.phase === "ordering" || customer.phase === "waiting") {
          customer.remaining -= dt * (customer.phase === "ordering" ? ORDERING_DRAIN : 1);
          if (customer.remaining <= 0) leaveAngry(table);
        } else if (customer.phase === "eating") {
          customer.timer -= dt;
          if (customer.timer <= 0) finishMeal(table);
        } else if (customer.phase === "leaving") {
          customer.timer -= dt;
          if (customer.timer <= 0) freeTable(table);
        }
      });
    }

    function tickBurners(dt) {
      service.burners.forEach(function (burner, index) {
        if (!burner) return;
        burner.elapsed = Math.min(burner.total, burner.elapsed + dt);
        if (burner.elapsed >= burner.total && counterTotal() < COUNTER_CAPACITY) {
          service.counter[burner.recipeId] = (service.counter[burner.recipeId] || 0) + 1;
          service.burners[index] = null;
          emit("dish-ready", { recipeId: burner.recipeId, burner: index });
        }
      });
    }

    function tickMouse(dt) {
      if (service.mouse) {
        service.mouse.timeLeft -= dt;
        if (service.mouse.timeLeft <= 0) {
          service.mouse = null;
          const available = R.INGREDIENT_IDS.filter(function (id) { return service.ingredients[id] > 0; });
          if (available.length) {
            const stolen = available[Math.floor(random() * available.length)];
            service.ingredients[stolen] -= 1;
            service.mouseThefts += 1;
            emit("mouse-stole", { ingredient: R.byId(D.INGREDIENTS, stolen) });
          }
        }
        return;
      }
      mouseTimer -= dt;
      if (mouseTimer <= 0) {
        mouseTimer = 25 + random() * 20;
        if (R.stockTotal(service.ingredients) > 0) {
          service.mouse = { timeLeft: MOUSE_SECONDS, position: Math.round(random() * 70) + 10 };
          emit("mouse");
        }
      }
    }

    service.tick = function (dt) {
      if (service.paused || service.pendingCalculation || service.finished) return;
      service.time += dt;
      spawnTimer -= dt;
      if (spawnTimer <= 0 && service.queue > 0) {
        const table = service.tables.find(function (entry) { return entry.status === "empty"; });
        if (table) {
          seatCustomer(table);
          spawnTimer = 3 + random() * 3;
        }
      }
      tickTables(dt);
      tickBurners(dt);
      tickMouse(dt);
      const busy = service.tables.some(function (table) { return table.customer; });
      if (service.queue === 0 && !busy) {
        service.finished = true;
        emit("finished");
      }
    };

    // ---------- Actions du joueur ----------

    function fail(message) { return { ok: false, message: message }; }

    service.takeOrder = function (tableIndex) {
      const customer = service.tables[tableIndex].customer;
      if (!customer || customer.phase !== "ordering") return fail("");
      customer.phase = "waiting";
      customer.line = pickLine(customer, "order");
      customer.remaining = Math.min(customer.patience, customer.remaining + customer.patience * ORDER_TAKEN_BONUS);
      emit("order", { table: tableIndex });
      return { ok: true };
    };

    service.cook = function (recipeId) {
      const recipe = R.recipe(recipeId);
      const index = service.burners.indexOf(null);
      if (index === -1) return fail("Tous les feux sont occupés.");
      const missing = R.missingFor(service.ingredients, recipe);
      if (missing.length) {
        return fail("Il manque " + missing.map(function (ingredient) { return ingredient.icon + " " + ingredient.name; }).join(" et ") + " pour " + recipe.name + ".");
      }
      R.takeIngredients(service.ingredients, recipe);
      service.burners[index] = { recipeId: recipeId, elapsed: 0, total: R.prepSeconds(state, recipeId) };
      emit("cook", { burner: index, recipeId: recipeId });
      return { ok: true };
    };

    service.selectDish = function (recipeId) {
      if (!service.counter[recipeId]) return fail("");
      service.selected = service.selected === recipeId ? null : recipeId;
      return { ok: true };
    };

    service.serve = function (tableIndex) {
      const table = service.tables[tableIndex];
      const customer = table.customer;
      if (!customer) return fail("");
      if (customer.phase === "ordering") return service.takeOrder(tableIndex);
      if (customer.phase !== "waiting") return fail("");
      if (!service.selected) return fail("Choisis d'abord un plat sur le comptoir.");
      const order = customer.order;
      if (service.selected !== order.recipeId) {
        customer.remaining = Math.max(1, customer.remaining - customer.patience * WRONG_DISH_PENALTY);
        customer.line = "Ce n'est pas ce que j'ai commandé !";
        emit("wrong", { table: tableIndex });
        return fail("Mauvais plat ! Regarde bien la bulle du client.");
      }
      if (service.counter[order.recipeId] < order.quantity) {
        return fail("Il faut " + order.quantity + " portions. Cuisine-en encore " + (order.quantity - service.counter[order.recipeId]) + ".");
      }
      service.counter[order.recipeId] -= order.quantity;
      if (!service.counter[order.recipeId]) {
        delete service.counter[order.recipeId];
        service.selected = null;
      }
      customer.phase = "eating";
      customer.timer = EAT_SECONDS;
      customer.patienceAtServe = customer.remaining / customer.patience;
      emit("served", { table: tableIndex, recipeId: order.recipeId, quantity: order.quantity });
      return { ok: true };
    };

    // Réponse au calcul de la caisse : une bonne réponse rapporte une pièce par portion.
    service.answerCalculation = function (value) {
      const quiz = service.pendingCalculation;
      if (!quiz) return fail("");
      const correct = value === quiz.answer;
      const bonus = correct ? quiz.quantity : 0;
      if (correct) {
        service.goodCalculations += 1;
        service.calculationBonus += bonus;
      }
      service.pendingCalculation = null;
      collect(service.tables[quiz.table], quiz.bill, bonus);
      return { ok: true, correct: correct, answer: quiz.answer };
    };

    service.cleanTable = function (tableIndex) {
      const table = service.tables[tableIndex];
      if (table.status !== "dirty") return fail("");
      table.status = "empty";
      emit("clean", { table: tableIndex });
      return { ok: true };
    };

    service.chaseMouse = function () {
      if (!service.mouse) return fail("");
      service.mouse = null;
      service.mouseCaught += 1;
      emit("mouse-caught");
      return { ok: true };
    };

    service.togglePause = function () { service.paused = !service.paused; };

    // ---------- Lecture ----------

    service.earnings = function () {
      return service.served.reduce(function (sum, entry) { return sum + entry.price + entry.tip; }, 0) + service.calculationBonus;
    };
    service.eventProgress = function () { return R.eventProgress(event, service.served); };
    service.counterCapacity = COUNTER_CAPACITY;
    service.counterTotal = counterTotal;
    service.result = function () {
      return {
        served: service.served, left: service.left, ingredientsLeft: service.ingredients,
        goodCalculations: service.goodCalculations, calculationBonus: service.calculationBonus, mouseCaught: service.mouseCaught
      };
    };

    return service;
  }

  const api = { createService: createService, COUNTER_CAPACITY: COUNTER_CAPACITY };
  root.TaverneService = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
