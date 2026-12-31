// La Patrouille du Chaton : écrans, commandes et boucle de jeu. Les règles sont dans rules.js, les dessins dans drawings.js.
(function () {
  "use strict";
  const rules = window.GamePatrol;
  const drawings = window.GamePatrolDrawings;
  const fx = window.GameFx;
  const page = window.GameMiniGamePage;

  const GAME_ID = "patrouille";
  const LEAVE_WARNING = "La patrouille n'est pas terminée : les croquettes ramassées seront perdues.";
  const HERO_SCREEN_X = 92;
  const CAMERA_SPEED = 7;
  const ANSWER_PAUSE_MS = 1700;
  const END_PAUSE_MS = 900;
  const LOW_LIFE = 0.35;

  const parts = {};
  ["host", "advice", "hud", "stage", "scene", "controls", "gear", "sound"].forEach(function (id) { parts[id] = document.getElementById(id); });

  function hashValue(name) {
    const match = new RegExp(name + "=([^&]+)").exec(window.location.hash);
    return match ? decodeURIComponent(match[1]) : "";
  }

  const saveKey = rules.saveKey(hashValue("profil"));
  const route = rules.routeForHost(hashValue("hote"));
  const save = loadSave();
  // Apparence du chaton de l'enfant, ou null : le chaton lancier habituel.
  const kittenLook = window.KittenCatalog.decode(hashValue("chaton"));

  const kittenUnit = kittenLook ? 1 / drawings.KITTEN_SCALE : 1;

  let screen = "ready";      // ready | play | question | answer | paused | ending | result
  let difficulty = Math.min(save.wins[route.id] || 0, rules.DIFFICULTIES.length - 1);
  let run = null;
  let outcome = null;
  let answered = null;
  let camera = 0;
  let lastTime = null;
  let warned = false;        // Le conseil de boire du lait n'est donné qu'une fois.
  let foeNodes = [];

  function loadSave() {
    try {
      return rules.readSave(window.localStorage.getItem(saveKey) || "");
    } catch (error) {
      return rules.newSave();
    }
  }

  function writeSave() {
    try {
      window.localStorage.setItem(saveKey, JSON.stringify(save));
    } catch (error) {
      // Navigation privée ou stockage plein : la partie continue sans sauvegarde.
    }
  }

  // La page reste muette si les sons du jeu ne sont pas chargés.
  function sound(name, delay) {
    if (window.GameSound) window.GameSound.effect(name, delay);
  }

  function setupSoundButton() {
    if (!window.GameSound) return;
    const show = function () {
      const on = window.GameSound.areEffectsEnabled();
      parts.sound.textContent = on ? "🔊" : "🔇";
      parts.sound.setAttribute("aria-label", on ? "Couper les sons" : "Remettre les sons");
    };
    parts.sound.hidden = false;
    parts.sound.addEventListener("click", function () { window.GameSound.toggleEffects(); show(); });
    show();
  }

  function byId(id) {
    return document.getElementById(id);
  }

  function advise(text) {
    parts.advice.textContent = text;
  }

  // ---------- Route ----------

  function buildScene() {
    parts.scene.innerHTML = drawings.sceneSvg(route.id);
    byId("hero").innerHTML = drawings.heroSvg(save.gear, kittenLook);
    byId("foes").innerHTML = run.foes.map(function (foe) {
      const top = -drawings.foeHeight(foe.type) - 12;
      return `<g class="foe" style="display:none"><g class="foe-body">${drawings.foeSvg(foe.type, route.id)}</g>
        <g class="foe-life"><rect x="-25" y="${top}" width="50" height="9" rx="4" fill="#fffdf6" stroke="#4a2e1b" stroke-width="2.500"/><rect class="foe-meter" x="-23" y="${top + 2}" width="46" height="5" rx="2" fill="#d8433c"/></g></g>`;
    }).join("");
    foeNodes = Array.from(byId("foes").children).map(function (node) {
      return { node: node, body: node.querySelector(".foe-body"), life: node.querySelector(".foe-life"), meter: node.querySelector(".foe-meter"), legs: node.querySelectorAll(".leg") };
    });
    byId("volumes").innerHTML = drawings.volumeDefs();
    camera = 0;
    drawScene();
  }

  // unit : taille d'un point de la route dans le repère des pattes.
  function swingLegs(legs, moving, rate, unit) {
    const swing = moving ? Math.sin(run.time * rate) * 5 * (unit || 1) : 0;
    legs[0].setAttribute("transform", `translate(${swing} ${-Math.max(0, swing) * 0.6})`);
    legs[1].setAttribute("transform", `translate(${-swing} ${-Math.max(0, -swing) * 0.6})`);
  }

  function drawScene() {
    const scroll = function (id, speed) { byId(id).setAttribute("transform", `translate(${-(((camera * speed) % drawings.WIDTH) + drawings.WIDTH) % drawings.WIDTH} 0)`); };
    const screenX = function (x) { return (x - camera + HERO_SCREEN_X).toFixed(1); };
    scroll("clouds", 0.08);
    scroll("far", 0.2);
    scroll("near", 0.6);
    scroll("stones", 1);
    scroll("front", 1.3);
    byId("halt").setAttribute("transform", `translate(${screenX(run.halt.x + 40)} ${drawings.GROUND})`);
    const moving = screen === "play";
    const hero = byId("hero");
    const hop = moving ? Math.abs(Math.sin(run.time * 11)) * 3 : 0;
    const lean = run.status === "lost" ? -80 : run.hero.knock > 0 ? -12 : run.hero.charge > 0 ? 10 : 0;
    hero.setAttribute("transform", `translate(${screenX(run.hero.x)} ${drawings.GROUND + 8 - hop}) scale(${run.hero.way} 1) rotate(${lean})`);
    byId("speed").style.display = moving && run.hero.charge > 0 ? "" : "none";
    swingLegs(hero.querySelectorAll(".leg, .kitten-leg"), moving, 14, kittenUnit);
    run.foes.forEach(function (foe, index) {
      const view = foeNodes[index];
      const visible = foe.x - camera < drawings.WIDTH + 40 && foe.x - camera > -HERO_SCREEN_X - 80;
      view.node.style.display = visible ? "" : "none";
      if (!visible) return;
      view.node.setAttribute("transform", `translate(${screenX(foe.x)} ${drawings.GROUND + 8})`);
      view.meter.setAttribute("width", 46 * foe.hp / foe.maxHp);
      if (foe.hp) swingLegs(view.legs, moving, 9);
    });
  }

  // ---------- Compteurs ----------

  function renderHud() {
    parts.hud.hidden = screen === "ready" || screen === "result";
    if (parts.hud.hidden) return;
    parts.hud.innerHTML = `<div class="hud-level"><small>Niveau</small><span id="hudLevel"></span></div>
      <span class="meter hud-life" role="img" aria-label="Vie du chaton"><span id="hudLife"></span></span><span class="hud-number" id="hudHp"></span>
      <span class="meter hud-xp" role="img" aria-label="Expérience"><span id="hudXp"></span></span><span class="hud-number" id="hudCroquettes"></span>`;
    updateHud();
  }

  function setText(id, text) {
    const node = byId(id);
    if (node && node.textContent !== text) node.textContent = text;
  }

  function updateHud() {
    const hero = run.hero;
    setText("hudLevel", String(hero.level));
    setText("hudHp", hero.hp + " / " + hero.maxHp);
    setText("hudCroquettes", "🍗 " + run.croquettes);
    byId("hudLife").style.width = hero.hp / hero.maxHp * 100 + "%";
    byId("hudXp").style.width = hero.xp / rules.levelXp(hero.level) * 100 + "%";
    if (screen !== "play") return;
    byId("road").style.width = Math.max(0, Math.min(100, hero.x / run.length * 100)) + "%";
    byId("chargeMeter").style.transform = `scaleX(${1 - hero.wait / hero.chargeWait})`;
    parts.stage.querySelectorAll(".way").forEach(function (button) { button.setAttribute("aria-pressed", String(Number(button.dataset.way) === hero.way)); });
    byId("charge").setAttribute("aria-disabled", String(!rules.canCharge(run)));
    byId("milk").setAttribute("aria-disabled", String(!rules.canDrink(run)));
  }

  // ---------- Écrans ----------

  const CONTROLS = {
    ready: function () {
      return `<h2>${route.name}</h2>
        <div class="levels" role="group" aria-label="Difficulté">${rules.DIFFICULTIES.map(function (entry, index) {
          const open = rules.isOpen(save, route.id, index);
          const won = index < (save.wins[route.id] || 0);
          return `<button type="button" class="level" data-action="level" data-level="${index}" aria-pressed="${index === difficulty}" ${open || won ? "" : "disabled"}>${entry.name}<small>${won ? "Réussie ✓" : open ? "À tenter" : "🔒 Fermée"}</small></button>`;
        }).join("")}</div>
        <button type="button" class="btn btn-go btn-big" data-action="start">Partir en patrouille</button>
        <p class="hint">Le chaton court tout seul. Touche la gauche ou la droite de la route pour changer de sens, et charge juste avant le choc !</p>`;
    },
    play: function () {
      return `<div class="road" aria-hidden="true"><span id="road"></span></div>
        <div class="play"><button type="button" class="btn btn-go btn-big btn-charge" id="charge" data-action="charge">Charger !<i id="chargeMeter"></i></button>
        <button type="button" class="btn" id="milk" data-action="milk">🥛 Lait<br>${run.milk} sur 2</button></div>`;
    },
    question: function () {
      const question = run.question;
      return `<h2>${question.source === "halt" ? "Halte ! Le chef est tout près" : "Une gorgée de lait"}</h2>
        <p class="hint">${question.source === "halt" ? "Une bonne réponse pour bien te reposer." : "Une bonne réponse pour une grande gorgée."}</p>
        <p class="sum">${question.left} × ${question.right} = ?</p>
        <div class="choices">${question.choices.map(function (value) { return `<button type="button" class="btn btn-big" data-action="answer" data-value="${value}">${value}</button>`; }).join("")}</div>`;
    },
    answer: function () {
      const question = answered.question;
      return `<p class="sum ${answered.right ? "is-right" : "is-wrong"}">${question.left} × ${question.right} = ${question.answer}</p><p class="hint">+${answered.healed} de vie</p>`;
    },
    paused: function () {
      return '<h2>Pause</h2><button type="button" class="btn btn-go btn-big" data-action="resume">Reprendre</button>';
    },
    result: function () {
      const won = run.status === "won";
      return `<h2>${won ? "La route est libre !" : "Une petite pause s'impose !"}</h2>
        <ul class="gains"><li><b>+${outcome.total} 🍗</b></li><li>${won ? route.boss + " est battu, prime de " + run.bonus + " croquettes comprise." : "Tu gardes tes croquettes : renforce ton équipement et repars."}</li>
        ${outcome.opened ? `<li>Nouvelle difficulté ouverte : ${outcome.opened} !</li>` : ""}</ul>
        <button type="button" class="btn btn-go btn-big" data-action="prepare">Préparer la prochaine patrouille</button>
        ${page.embedded ? '<button type="button" class="btn" data-action="finish">Terminé</button>' : ""}`;
    }
  };

  function renderGear() {
    parts.gear.hidden = screen !== "ready";
    if (parts.gear.hidden) return;
    parts.gear.innerHTML = `<h2 id="gear-title">Mon équipement · 🍗 ${save.croquettes}</h2><ul class="gear-list">${rules.GEAR.map(function (item) {
      const level = save.gear[item.id];
      const price = rules.nextPrice(save, item.id);
      const pips = rules.PRICES.map(function (unused, index) { return `<i class="${index < level ? "is-on" : ""}"></i>`; }).join("");
      const button = price === null ? "<b>Au maximum</b>"
        : `<button type="button" class="btn" data-action="buy" data-gear="${item.id}" aria-label="Améliorer : ${item.name}, ${price} croquettes" ${save.croquettes < price ? "disabled" : ""}>🍗 ${price}</button>`;
      return `<li>${drawings.gearIcon(item.id, level)}<div><strong>${item.name}</strong><span class="pips" role="img" aria-label="Niveau ${level} sur ${rules.PRICES.length}">${pips}</span><small>${rules.gearEffect(item)}</small></div>${button}</li>`;
    }).join("")}</ul>`;
  }

  function show(next, focus) {
    screen = next;
    document.body.classList.toggle("is-playing", next === "play");
    if (CONTROLS[next]) parts.controls.innerHTML = CONTROLS[next]();
    renderHud();
    renderGear();
    const target = focus && parts.controls.querySelector(".btn-go, .btn");
    if (target) target.focus({ preventScroll: true });
  }

  function newRun() {
    run = rules.createRun(route.id, difficulty, save.gear, Math.random);
    warned = false;
    buildScene();
  }

  // ---------- Événements de la route ----------

  // Point de l'écran au-dessus d'un personnage, pour les textes flottants.
  function pointAt(x, height) {
    const box = parts.scene.getBoundingClientRect();
    const scale = box.width / drawings.WIDTH;
    return { x: box.left + (x - camera + HERO_SCREEN_X) * scale, y: box.top + (drawings.GROUND - height) * scale };
  }

  function animate(node, frames, duration) {
    if (node && !fx.reducedMotion()) node.animate(frames, { duration: duration, easing: "ease-out" });
  }

  const EVENTS = {
    hit: function (event) {
      const point = pointAt(event.foe.x, drawings.foeHeight(event.foe.type));
      fx.floatText(point, (event.charged ? "Charge ! " : "") + "−" + event.damage, event.charged ? "gold" : "side-1");
      fx.burst(pointAt(event.foe.x - 22, 34), event.charged ? "#ffd34d" : "#fff4dc", { count: event.charged ? 16 : 7, spread: event.charged ? 52 : 26 });
      animate(byId("hero").querySelector(".lance, .kitten-arm--held"), [{ transform: `translateX(${-6 * kittenUnit}px)` }, { transform: `translateX(${18 * kittenUnit}px)` }, { transform: "none" }], 220);
      animate(foeNodes[event.foe.id].body, [{ filter: "brightness(1.8)" }, { filter: "none" }], 200);
      if (event.charged) fx.shake(parts.scene);
      sound(event.charged ? "coup" : "coup-faible");
    },
    hurt: function (event) {
      fx.floatText(pointAt(run.hero.x, 84), "−" + event.damage, "loss");
      animate(byId("hero").firstElementChild, [{ filter: "brightness(1.7)" }, { filter: "none" }], 220);
      if (warned || !run.milk || run.hero.hp / run.hero.maxHp > LOW_LIFE) return;
      warned = true;
      sound("mini-alerte");
      advise("Ta vie est basse. Bois un peu de lait !");
    },
    beaten: function (event) {
      const view = foeNodes[event.foe.id];
      view.life.remove();
      view.body.classList.add("is-beaten");
      fx.floatText(pointAt(event.foe.x, 40), "+" + event.foe.croquettes + " 🍗", "gain", 150);
    },
    level: function (event) {
      fx.banner(parts.scene, "Niveau " + event.level + " !", "gold", 150);
      sound("mini-lieu-pris", 0.1);
      advise("Niveau " + event.level + " ! Plus de force, plus de vie.");
    },
    halt: function () {
      advise("Repose-toi un peu. " + route.boss + " t'attend juste derrière !");
      sound("mini-tour");
      show("question", true);
    },
    won: function () {
      sound("victoire-boss");
      fx.confetti();
      end("Bravo ! Le voilà qui file, et la route est à nous !");
    },
    lost: function () {
      sound("defaite");
      end("Ouille ! Ils ont la tête dure. Repose-toi, puis repars mieux équipé !");
    }
  };

  // Les gains sont gardés tout de suite ; le bilan attend la fin de la chute.
  function end(text) {
    outcome = rules.finish(save, run);
    writeSave();
    page.guardLeave(GAME_ID, "");
    show("ending");
    parts.controls.innerHTML = "";
    advise(text);
    window.setTimeout(function () { show("result", true); }, END_PAUSE_MS);
  }

  // ---------- Commandes ----------

  function charge() {
    if (screen === "play" && rules.charge(run)) sound("mini-turbo");
  }

  function turn(way) {
    if (screen === "play" && rules.turn(run, way)) sound("mini-glisse");
  }

  const WAY_KEYS = { ArrowLeft: -1, ArrowRight: 1 };

  const ACTIONS = {
    level: function (button) {
      difficulty = Number(button.dataset.level);
      sound("mini-appui");
      show("ready");
      parts.controls.querySelector(`[data-level="${difficulty}"]`).focus({ preventScroll: true });
    },
    buy: function (button) {
      const id = button.dataset.gear;
      if (!rules.buy(save, id)) return;
      writeSave();
      sound("mini-enclume-parfaite");
      newRun();
      show("ready");
      const again = parts.gear.querySelector(`[data-gear="${id}"]:not(:disabled)`);
      if (again) again.focus({ preventScroll: true });
      fx.pop(parts.scene);
      advise("Voilà qui te va bien !");
    },
    start: function () {
      newRun();
      sound("mini-depart");
      page.guardLeave(GAME_ID, LEAVE_WARNING);
      advise("En avant ! Recule pour reprendre ton élan, puis charge.");
      show("play", true);
      parts.scene.scrollIntoView({ block: "nearest" });
    },
    charge: charge,
    milk: function () {
      if (!rules.drink(run)) return;
      sound("mini-appui");
      show("question", true);
    },
    answer: function (button) {
      answered = rules.answer(run, Number(button.dataset.value));
      sound(answered.right ? "soin" : "mini-rate");
      advise(answered.right ? "Bien joué ! Te voilà en pleine forme." : "Pas tout à fait, mais une petite gorgée fait du bien quand même.");
      show("answer");
      window.setTimeout(function () { if (screen === "answer") show("play", true); }, ANSWER_PAUSE_MS);
    },
    resume: function () { show("play", true); },
    prepare: function () {
      difficulty = Math.min(save.wins[route.id] || 0, rules.DIFFICULTIES.length - 1);
      newRun();
      advise("Regarde ton équipement avant de repartir.");
      show("ready", true);
    },
    finish: function () { page.close(GAME_ID); }
  };

  function pause() {
    if (screen === "play" || screen === "answer") show("paused", true);
  }

  function frame(now) {
    const seconds = lastTime === null ? 0 : Math.min(0.04, (now - lastTime) / 1000);
    lastTime = now;
    window.requestAnimationFrame(frame);
    if (screen !== "play") return;
    rules.step(run, seconds).forEach(function (event) { EVENTS[event.type](event); });
    camera += (run.hero.x - camera) * Math.min(1, CAMERA_SPEED * seconds);
    drawScene();
    if (!parts.hud.hidden) updateHud();
  }

  function handleClick(event) {
    const button = event.target.closest("[data-action]");
    if (!button || button.disabled) return;
    // La charge part dès l'appui (pointerdown) ; le clic ne sert qu'au clavier.
    if (button.dataset.action === "charge" && event.detail !== 0) return;
    ACTIONS[button.dataset.action](button);
  }

  parts.controls.addEventListener("click", handleClick);
  parts.gear.addEventListener("click", handleClick);
  parts.controls.addEventListener("pointerdown", function (event) { if (event.target.closest('[data-action="charge"]')) charge(); });
  parts.stage.addEventListener("pointerdown", function (event) {
    const box = parts.stage.getBoundingClientRect();
    turn(event.clientX < box.left + box.width / 2 ? -1 : 1);
  });
  // Au doigt, le sens change dès l'appui ; le clic des flèches ne sert qu'au clavier.
  parts.stage.addEventListener("click", function (event) {
    const button = event.target.closest(".way");
    if (button && event.detail === 0) turn(Number(button.dataset.way));
  });
  document.addEventListener("keydown", function (event) {
    if (screen !== "play" || !WAY_KEYS[event.key]) return;
    event.preventDefault();
    turn(WAY_KEYS[event.key]);
  });
  document.addEventListener("visibilitychange", function () { if (document.hidden) pause(); });
  window.addEventListener("message", function (event) {
    if (event.source === window.parent && event.origin === window.location.origin && event.data && event.data.game === GAME_ID && event.data.type === "pause") pause();
  });

  parts.host.src = "../../../assets/visuel/game/pnj/" + route.portrait;
  parts.host.alt = route.host;
  setupSoundButton();
  // Dans le jeu, le bandeau porte déjà le nom : le bouton du son rejoint la bulle.
  if (page.embedded) {
    document.body.classList.add("is-embedded");
    document.querySelector(".advice").appendChild(parts.sound);
  }
  newRun();
  show("ready");
  advise(route.welcome);
  window.requestAnimationFrame(frame);
})();
