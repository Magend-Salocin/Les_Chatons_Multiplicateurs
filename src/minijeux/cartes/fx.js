// Le royaume des territoires : effets visuels, sans son. Le jeu compare l'état affiché avant et après chaque rendu
// (snapshot, changes) et anime les différences. Rien ne bloque la partie : un effet perdu ne change aucune règle.
(function (root) {
  "use strict";

  const FLY_MS = 420;
  const STAR_MS = 650;
  const SIDE_COLORS = ["#e46a8f", "#3d9be9"];
  const CONFETTI_COLORS = ["#ffd34d", "#e46a8f", "#3d9be9", "#6cc05a", "#8b5cc7"];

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

  function reducedMotion() {
    return !root.matchMedia || root.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  let layer = null;
  function fxLayer() {
    if (!layer) {
      layer = root.document.createElement("div");
      layer.className = "cards-fx";
      layer.setAttribute("aria-hidden", "true");
      root.document.body.appendChild(layer);
    }
    return layer;
  }

  function clear() {
    if (layer) layer.replaceChildren();
  }

  function centerOf(rect) {
    return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
  }

  // Ajoute un élément centré sur un point, l'anime puis le retire.
  function spawn(className, content, point, frames, options) {
    const node = root.document.createElement("div");
    node.className = className;
    if (typeof content === "string") node.textContent = content;
    else if (content) node.appendChild(content);
    node.style.left = point.x + "px";
    node.style.top = point.y + "px";
    fxLayer().appendChild(node);
    node.animate(frames, Object.assign({ fill: "both", easing: "ease-out" }, options)).onfinish = function () { node.remove(); };
    return node;
  }

  function shift(x, y, rest) {
    return "translate(calc(-50% + " + x + "px), calc(-50% + " + y + "px)) " + (rest || "");
  }

  function fly(className, content, from, to, duration, delay, lift) {
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    spawn(className, content, from, [
      { transform: shift(0, 0, "scale(1)"), opacity: 1 },
      { transform: shift(dx * .5, dy * .5 - lift, "scale(1.2) rotate(-6deg)"), opacity: 1, offset: .5 },
      { transform: shift(dx, dy, "scale(.45)"), opacity: .9 }
    ], { duration: duration, delay: delay, easing: "ease-in-out", fill: delay ? "both" : "forwards" });
  }

  function burst(point, color, delay, count, symbol) {
    for (let i = 0; i < count; i += 1) {
      const angle = (i / count) * Math.PI * 2 + .3;
      const distance = 46 + (i % 3) * 14;
      const node = spawn("cards-fx-spark", symbol && i % 2 ? symbol : "", point, [
        { transform: shift(0, 0, "scale(.3)"), opacity: 0 },
        { transform: shift(Math.cos(angle) * distance * .6, Math.sin(angle) * distance * .6, "scale(1.2)"), opacity: 1, offset: .35 },
        { transform: shift(Math.cos(angle) * distance, Math.sin(angle) * distance + 12, "scale(.2) rotate(120deg)"), opacity: 0 }
      ], { duration: 700, delay: delay });
      if (!node.textContent) node.style.background = color;
    }
  }

  function floatText(point, text, tone, delay) {
    spawn("cards-fx-float cards-fx-float--" + tone, text, point, [
      { transform: shift(0, 6, "scale(.5)"), opacity: 0 },
      { transform: shift(0, -10, "scale(1.25)"), opacity: 1, offset: .25 },
      { transform: shift(0, -18, "scale(1)"), opacity: 1, offset: .7 },
      { transform: shift(0, -36, "scale(1)"), opacity: 0 }
    ], { duration: 1150, delay: delay });
  }

  function confetti() {
    for (let i = 0; i < 70; i += 1) {
      const drift = (Math.random() - .5) * 160;
      const node = spawn("cards-fx-confetti", "", { x: Math.random() * root.innerWidth, y: -20 }, [
        { transform: shift(0, 0, "rotate(0deg)"), opacity: 1 },
        { transform: shift(drift, root.innerHeight * .8, "rotate(" + (300 + Math.random() * 500) + "deg)"), opacity: 1, offset: .8 },
        { transform: shift(drift * 1.2, root.innerHeight + 40, "rotate(900deg)"), opacity: 0 }
      ], { duration: 1900 + Math.random() * 1500, delay: Math.random() * 600, easing: "linear" });
      node.style.background = CONFETTI_COLORS[i % CONFETTI_COLORS.length];
    }
  }

  function banner(board, text, who, delay) {
    const rect = board.getBoundingClientRect();
    spawn("cards-fx-banner cards-fx-banner--" + who, text, centerOf(rect), [
      { transform: shift(-60, 0, "scale(.8)"), opacity: 0 },
      { transform: shift(0, 0, "scale(1.05)"), opacity: 1, offset: .2 },
      { transform: shift(0, 0, "scale(1)"), opacity: 1, offset: .75 },
      { transform: shift(60, 0, "scale(.9)"), opacity: 0 }
    ], { duration: 1050, delay: delay });
  }

  function tileOf(app, placeId) {
    return app.querySelector('.cards-place[data-place-id="' + placeId + '"]');
  }

  // Avant le rendu : d'où part la carte ou le chat, et les couleurs des lieux, gardées jusqu'à l'atterrissage.
  function capture(app, event) {
    if (reducedMotion() || !app.querySelector(".cards-board")) return null;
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
    const app = options.app;
    const board = app.querySelector(".cards-board");
    if (!options.captured || !board) return;
    const diff = changes(options.before, options.after);
    const event = options.event;
    const target = event && event.place && tileOf(app, event.place);
    let landing = 0;
    if (target && options.captured.origin) {
      landing = FLY_MS;
      fly("cards-fx-card cards-fx-card--" + event.who, flyingCard(options.rules.card(event.card)), centerOf(options.captured.origin), centerOf(target.getBoundingClientRect()), FLY_MS, 0, 40);
      target.animate([{ scale: "1" }, { scale: "1.1 .9" }, { scale: ".97 1.05" }, { scale: "1" }], { duration: 320, delay: landing });
    }
    diff.influence.forEach(function (change) {
      const tile = tileOf(app, change.place);
      const rect = tile.getBoundingClientRect();
      const point = { x: rect.left + rect.width * (change.who === 0 ? .25 : .75), y: rect.bottom - 14 };
      const presence = tile.querySelector(".cards-presence--" + change.who);
      if (presence) presence.animate([{ scale: ".2", opacity: 0 }, { scale: "1.3", opacity: 1 }, { scale: "1", opacity: 1 }], { duration: 300, delay: landing, fill: "backwards" });
      if (event && event.kind === "move" && change.delta < 0) return;
      floatText(point, (change.delta > 0 ? "+" : "−") + Math.abs(change.delta), change.delta > 0 ? "side-" + change.who : "loss", landing);
      if (change.delta < 0) tile.animate([{ translate: "0" }, { translate: "-5px" }, { translate: "5px" }, { translate: "-3px" }, { translate: "0" }], { duration: 300, delay: landing });
    });
    diff.owners.forEach(function (change) {
      const tile = tileOf(app, change.place);
      const old = options.captured.colors[change.place];
      if (old) tile.animate([old, old], { duration: 1, delay: landing, fill: "backwards" });
      burst(centerOf(tile.getBoundingClientRect()), SIDE_COLORS[change.who], landing, 14, "🐾");
      tile.animate([{ scale: "1" }, { scale: "1.16" }, { scale: "1" }], { duration: 420, delay: landing + 60, easing: "ease-out" });
    });
    diff.food.forEach(function (change) {
      const food = app.querySelector(".cards-side--" + change.who + " small");
      if (food) floatText(centerOf(food.getBoundingClientRect()), (change.delta > 0 ? "+" : "−") + Math.abs(change.delta) + " 🍗", change.delta > 0 ? "gain" : "loss", 0);
    });
    diff.scores.forEach(function (change) { animateScore(app, change); });
    if (diff.turn !== null) banner(board, diff.turn === 0 ? "À toi de jouer !" : "Au tour de " + options.names[1], diff.turn, diff.scores.length ? STAR_MS + 250 : 0);
    if (diff.turn === 0) deal(app);
    if (diff.won) confetti();
  }

  // Fin de manche : une étoile part de chaque lieu tenu et fait monter le score.
  function animateScore(app, change) {
    const score = app.querySelector(".cards-side--" + change.who + " b");
    if (!score) return;
    const to = centerOf(score.getBoundingClientRect());
    change.places.forEach(function (id, index) {
      fly("cards-fx-star", "⭐", centerOf(tileOf(app, id).getBoundingClientRect()), to, STAR_MS, index * 80, 30);
    });
    score.textContent = change.from;
    root.setTimeout(function () {
      score.textContent = change.to;
      score.animate([{ scale: "1" }, { scale: "1.7" }, { scale: "1" }], { duration: 380, easing: "ease-out" });
    }, STAR_MS);
  }

  // Les cartes de la main arrivent une par une au début du tour.
  function deal(app) {
    if (reducedMotion()) return;
    app.querySelectorAll(".cards-hand-card").forEach(function (card, index) {
      card.animate([{ transform: "translateY(50px) rotate(8deg)", opacity: 0 }, { transform: "translateY(-6px)", opacity: 1, offset: .7 }, { transform: "none", opacity: 1 }], { duration: 340, delay: index * 65, easing: "ease-out", fill: "backwards" });
    });
  }

  const api = { snapshot: snapshot, changes: changes, capture: capture, animate: animate, deal: deal, clear: clear };
  root.GameCardsFx = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
