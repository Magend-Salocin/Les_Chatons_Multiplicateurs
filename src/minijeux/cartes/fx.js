// Le royaume des territoires : effets visuels, sans son. Le jeu compare l'état affiché avant et après chaque rendu
// (snapshot, changes) et anime les différences. Rien ne bloque la partie : un effet perdu ne change aucune règle.
(function (root) {
  "use strict";

  const FLY_MS = 420;
  const STAR_MS = 650;
  const SIDE_COLORS = ["#e46a8f", "#3d9be9"];

  // État affiché de la partie : ce qui peut s'animer.
  function snapshot(match, rules) {
    return {
      current: match.current, round: match.round, over: match.over, winner: match.winner,
      sides: match.players.map(function (side) { return { score: side.score, food: side.food }; }),
      places: match.territories.map(function (place) {
        return { id: place.id, owner: place.owner, influence: [0, 1].map(function (who) { return rules.influence(match, place.id, who); }) };
      })
    };
  }

  // Différences entre deux états. turn : le joueur dont le tour commence, ou null.
  function changes(before, after) {
    const list = { influence: [], owners: [], food: [], scores: [], turn: before.current !== after.current && !after.over ? after.current : null, won: !before.over && after.over && after.winner === 0 };
    after.places.forEach(function (place, index) {
      const old = before.places[index];
      [0, 1].forEach(function (who) {
        const delta = place.influence[who] - old.influence[who];
        if (delta) list.influence.push({ place: place.id, who: who, delta: delta });
      });
      if (place.owner !== old.owner) list.owners.push({ place: place.id, who: place.owner });
    });
    after.sides.forEach(function (side, who) {
      const old = before.sides[who];
      if (side.food !== old.food) list.food.push({ who: who, delta: side.food - old.food });
      if (side.score !== old.score) list.scores.push({ who: who, from: old.score, to: side.score, places: after.places.filter(function (place) { return place.owner === who; }).map(function (place) { return place.id; }) });
    });
    return list;
  }

  function tileOf(app, placeId) {
    return app.querySelector('.cards-place[data-place-id="' + placeId + '"]');
  }

  // Avant le rendu : d'où part la carte ou le chat, et les couleurs des lieux, gardées jusqu'à l'atterrissage.
  function capture(app, event) {
    if (root.GameFx.reducedMotion() || !app.querySelector(".cards-board")) return null;
    let origin = null;
    if (event && event.kind === "move") origin = tileOf(app, event.from);
    else if (event && event.kind === "play") origin = event.who === 0 ? app.querySelector(".cards-hand-card.is-chosen") : app.querySelector(".cards-side--1 img");
    const colors = {};
    app.querySelectorAll(".cards-place").forEach(function (tile) {
      const style = root.getComputedStyle(tile);
      colors[tile.dataset.placeId] = { borderColor: style.borderColor, backgroundColor: style.backgroundColor };
    });
    return { origin: origin && origin.getBoundingClientRect(), colors: colors };
  }

  function flyingCard(def) {
    const card = root.document.createElement("img");
    card.src = def.image;
    card.alt = "";
    return card;
  }

  // Après le rendu : la carte vole, puis les lieux et les scores réagissent.
  // options : { app, captured, before, after, event, rules, names }.
  function animate(options) {
    const fx = root.GameFx;
    const app = options.app;
    const board = app.querySelector(".cards-board");
    if (!options.captured || !board) return;
    const diff = changes(options.before, options.after);
    const event = options.event;
    const target = event && event.place && tileOf(app, event.place);
    let landing = 0;
    if (target && options.captured.origin) {
      landing = FLY_MS;
      fx.fly(flyingCard(options.rules.card(event.card)), fx.centerOf(options.captured.origin), fx.centerOfElement(target), { className: "cards-fx-card cards-fx-card--" + event.who, duration: FLY_MS });
      target.animate([{ scale: "1" }, { scale: "1.1 .9" }, { scale: ".97 1.05" }, { scale: "1" }], { duration: 320, delay: landing });
    }
    diff.influence.forEach(function (change) {
      const tile = tileOf(app, change.place);
      const rect = tile.getBoundingClientRect();
      const point = { x: rect.left + rect.width * (change.who === 0 ? .25 : .75), y: rect.bottom - 14 };
      const presence = tile.querySelector(".cards-presence--" + change.who);
      if (presence) presence.animate([{ scale: ".2", opacity: 0 }, { scale: "1.3", opacity: 1 }, { scale: "1", opacity: 1 }], { duration: 300, delay: landing, fill: "backwards" });
      if (event && event.kind === "move" && change.delta < 0) return;
      fx.floatText(point, (change.delta > 0 ? "+" : "−") + Math.abs(change.delta), change.delta > 0 ? "side-" + change.who : "loss", landing);
      if (change.delta < 0) tile.animate([{ translate: "0" }, { translate: "-5px" }, { translate: "5px" }, { translate: "-3px" }, { translate: "0" }], { duration: 300, delay: landing });
    });
    diff.owners.forEach(function (change) {
      const tile = tileOf(app, change.place);
      const old = options.captured.colors[change.place];
      if (old) tile.animate([old, old], { duration: 1, delay: landing, fill: "backwards" });
      fx.burst(fx.centerOfElement(tile), SIDE_COLORS[change.who], { delay: landing, count: 14, symbol: "🐾" });
      tile.animate([{ scale: "1" }, { scale: "1.16" }, { scale: "1" }], { duration: 420, delay: landing + 60, easing: "ease-out" });
    });
    diff.food.forEach(function (change) {
      const food = app.querySelector(".cards-side--" + change.who + " small");
      if (food) fx.floatText(fx.centerOfElement(food), (change.delta > 0 ? "+" : "−") + Math.abs(change.delta) + " 🍗", change.delta > 0 ? "gain" : "loss", 0);
    });
    diff.scores.forEach(function (change) { animateScore(app, change); });
    if (diff.turn !== null) fx.banner(board, diff.turn === 0 ? "À toi de jouer !" : "Au tour de " + options.names[1], diff.turn, diff.scores.length ? STAR_MS + 250 : 0);
    if (diff.turn === 0) deal(app);
    if (diff.won) fx.confetti();
  }

  // Fin de manche : une étoile part de chaque lieu tenu et fait monter le score.
  function animateScore(app, change) {
    const score = app.querySelector(".cards-side--" + change.who + " b");
    if (!score) return;
    const fx = root.GameFx;
    const to = fx.centerOfElement(score);
    change.places.forEach(function (id, index) {
      fx.fly("⭐", fx.centerOfElement(tileOf(app, id)), to, { duration: STAR_MS, delay: index * 80, lift: 30 });
    });
    score.textContent = change.from;
    root.setTimeout(function () {
      score.textContent = change.to;
      score.animate([{ scale: "1" }, { scale: "1.7" }, { scale: "1" }], { duration: 380, easing: "ease-out" });
    }, STAR_MS);
  }

  // Les cartes de la main arrivent une par une au début du tour.
  function deal(app) {
    if (root.GameFx.reducedMotion()) return;
    app.querySelectorAll(".cards-hand-card").forEach(function (card, index) {
      card.animate([{ transform: "translateY(50px) rotate(8deg)", opacity: 0 }, { transform: "translateY(-6px)", opacity: 1, offset: .7 }, { transform: "none", opacity: 1 }], { duration: 340, delay: index * 65, easing: "ease-out", fill: "backwards" });
    });
  }

  const api = { snapshot: snapshot, changes: changes, capture: capture, animate: animate, deal: deal };
  api.FLY_MS = FLY_MS;
  api.STAR_MS = STAR_MS;
  root.GameCardsFx = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
