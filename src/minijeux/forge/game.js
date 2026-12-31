// La Forge de Brindille : dessin de la forge, commandes de chaque étape et boucle de jeu. Les règles sont dans rules.js.
(function () {
  "use strict";
  const rules = window.GameForge;
  const fx = window.GameFx;
  const page = window.GameMiniGamePage;
  const LEAVE_WARNING = "L'objet n'est pas terminé : il faudra recommencer à le forger.";

  const STEP_NAMES = { heat: "Chauffer", hammer: "Marteler", quench: "Tremper", temper: "Adoucir", polish: "Polir" };
  const PART_NAMES = ["Gauche", "Milieu", "Droite"];
  const BLOW_TEXTS = {
    perfect: { word: "Parfait !", tone: "gold", advice: "Très beau coup ! Le métal chante." },
    good: { word: "Bien !", tone: "gain", advice: "Bon coup. Vise le milieu pour aller plus vite." },
    weak: { word: "Trop tôt ou trop tard", tone: "loss", advice: "Attends que le marteau passe au milieu." },
    cold: { word: "Trop froid !", tone: "loss", advice: "L'acier est trop froid. Tiens le soufflet pour le réchauffer." }
  };
  const BLOW_SOUNDS = { perfect: "mini-enclume-parfaite", good: "mini-enclume", weak: "mini-enclume-sourde", cold: "mini-enclume-sourde" };
  const HAMMER_ICON = '<svg class="btn-icon" viewBox="0 0 32 32" aria-hidden="true"><g stroke="#4a2e1b" stroke-width="2.500" stroke-linejoin="round"><path d="M13 13l4-3 12 16-4 3z" fill="#e8b26a"/><path d="M3 12L16 2l6 8L9 20z" fill="#c3ccd2"/></g></svg>';
  const BELLOWS_SECONDS = .45;
  const QUENCH_PAUSE_MS = 2200;
  const NEEDLE_SPEED = 85;
  const POLISH_BY_PIXEL = .09;
  const POLISH_BY_TAP = 12;

  const parts = {};
  ["steps", "advice", "scene", "controls"].forEach(function (id) { parts[id] = document.getElementById(id); });

  let run = null;
  let started = false;
  let paused = false;        // Le bain de trempe est montré avant l'étape suivante.
  let held = false;
  let needle = 0;
  let needleWay = 1;
  let lastTime = null;
  let bellowsWait = 0;       // Temps avant la prochaine poussée du soufflet.
  let wasInZone = false;

  // La page reste muette si les sons du jeu ne sont pas chargés.
  function sound(name, delay) {
    if (window.GameSound) window.GameSound.effect(name, delay);
  }

  function setupSoundButton() {
    const button = document.getElementById("sound");
    if (!window.GameSound) return;
    const show = function () {
      const on = window.GameSound.areEffectsEnabled();
      button.textContent = on ? "🔊" : "🔇";
      button.setAttribute("aria-label", on ? "Couper les sons" : "Remettre les sons");
    };
    button.hidden = false;
    button.addEventListener("click", function () { window.GameSound.toggleEffects(); show(); });
    show();
  }

  function advise(text) {
    parts.advice.textContent = text;
  }

  // ---------- Dessin ----------

  function sceneSvg() {
    const bricks = Array.from({ length: 40 }, function (unused, index) {
      const row = Math.floor(index / 8);
      return `<rect x="${index % 8 * 52 - (row % 2 ? 26 : 0)}" y="${row * 34}" width="49" height="31" rx="5"/>`;
    }).join("");
    return `<svg viewBox="0 0 360 250" role="img" aria-label="La forge : le foyer, l'enclume et le seau d'eau">
      <defs>
        <radialGradient id="glow"><stop offset="0" stop-color="#ffb347" stop-opacity=".75"/><stop offset="1" stop-color="#ffb347" stop-opacity="0"/></radialGradient>
        <linearGradient id="shineBand"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
      </defs>
      <rect width="360" height="250" fill="#e3bd86"/><g fill="#f3d9ae">${bricks}</g>
      <path d="M0 0h360v12H0z" fill="#9b5e28" stroke="#4a2e1b" stroke-width="3"/>
      <rect y="196" width="360" height="54" fill="#d99a5b"/><path d="M0 196h360M0 222h360M90 196v26M250 196v26M40 222v28M180 222v28M310 222v28" stroke="#9b5e28" stroke-width="3"/>
      <g fill="none" stroke="#4a2e1b" stroke-width="4" stroke-linecap="round"><path d="M226 34h112" stroke-width="13"/><path d="M226 34h112" stroke="#e8b26a" stroke-width="7"/>
        <path d="M244 36v24M282 36v18M320 36v28"/></g>
      <g stroke="#4a2e1b" stroke-width="3" stroke-linejoin="round"><path d="M234 60h20v10h-20z" fill="#aab4bc"/><circle cx="282" cy="66" r="12" fill="#e8b26a"/><path d="M312 64h16l-4 22h-8z" fill="#aab4bc"/></g>
      <circle class="fire-glow" id="fireGlow" cx="70" cy="150" r="120" fill="url(#glow)"/>
      <g stroke="#4a2e1b" stroke-width="4" stroke-linejoin="round"><path d="M10 206V94q0-44 60-44t60 44v112z" fill="#c9b8a6"/><path d="M42 6h56v50H42z" fill="#b5a290"/>
        <path d="M42 30h56M70 6v24M12 90l24 8M10 126h22M10 164h20M128 90l-24 8M130 126h-22M130 164h-20M58 51l4 40M86 52l-4 39" fill="none" stroke="#8d7a69" stroke-width="3"/><path d="M30 206v-62q0-34 40-34t40 34v62z" fill="#5a2c1a"/></g>
      <g id="fire" class="fire"><path d="M70 122c26 26 32 44 28 78H42c-4-34 2-52 28-78z" fill="#f2692e"/><path d="M70 144c18 20 22 32 19 56H51c-3-24 1-36 19-56z" fill="#ffb038"/><path d="M70 168c10 10 12 18 10 32H60c-2-14 0-22 10-32z" fill="#fff0a8"/></g>
      <path d="M26 200h88v10H26z" fill="#4a2e1b"/>
      <g stroke="#4a2e1b" stroke-width="4" stroke-linejoin="round"><path d="M288 168h58l-6 52h-46z" fill="#c98b4a"/><path d="M291 188h52M293 206h48" stroke="#6f7680" stroke-width="5"/><ellipse cx="317" cy="168" rx="29" ry="8" fill="#9fdcf7"/></g>
      <g stroke="#4a2e1b" stroke-width="4" stroke-linejoin="round"><path d="M148 214v26q0 8 52 8t52-8v-26z" fill="#b97a45"/><ellipse cx="200" cy="214" rx="52" ry="10" fill="#fbdca6"/><path d="M170 228v14M200 230v14M230 228v14" stroke="#8a5a30" stroke-width="3"/></g>
      <g stroke="#4a2e1b" stroke-width="4" stroke-linejoin="round"><path d="M128 158h142c-6 20-26 22-42 24l6 30h-72l6-30c-20-2-36-6-40-24z" fill="#6f7b86"/><path d="M128 158h142v8H132z" fill="#a3aeb7"/></g>
      <g id="metal"><path id="metalGlow" fill="#ff8a2a"/><path id="metalShape" stroke="#4a2e1b" stroke-width="3.500" stroke-linejoin="round"/><g clip-path="url(#metalClip)"><rect id="metalShine" class="shine" x="-24" y="-40" width="48" height="80" fill="url(#shineBand)"/></g><path id="partMark" d="M0-44l9-14h-18z" fill="#ffd34d" stroke="#4a2e1b" stroke-width="2.500" stroke-linejoin="round"/></g>
      <clipPath id="metalClip"><path id="metalClipShape"/></clipPath>
      <g id="hammer" class="hammer"><path d="M0-4l70-34" stroke="#4a2e1b" stroke-width="13" stroke-linecap="round"/><path d="M0-4l70-34" stroke="#b97a45" stroke-width="7" stroke-linecap="round"/><rect x="-18" y="-28" width="34" height="42" rx="6" fill="#aab4bc" stroke="#4a2e1b" stroke-width="4"/></g>
    </svg>`;
  }

  // Couleur de l'acier selon sa chaleur, comme sur une vraie pièce : gris, rouge sombre, orange, jaune.
  const STEEL = [[20, [150, 160, 168]], [420, [140, 96, 92]], [620, [205, 62, 38]], [800, [245, 126, 34]], [930, [255, 196, 70]], [1000, [255, 240, 190]]];
  function steelColor(temp) {
    const index = Math.max(1, STEEL.findIndex(function (entry) { return entry[0] >= temp; }));
    const low = STEEL[index - 1];
    const high = STEEL[index];
    const ratio = Math.max(0, (temp - low[0]) / (high[0] - low[0]));
    return "rgb(" + low[1].map(function (value, i) { return Math.round(value + (high[1][i] - value) * ratio); }).join(",") + ")";
  }

  const METAL_WIDTH = 116;
  function metalPath(grow) {
    const shape = rules.outline(run);
    const last = shape.top.length - 1;
    const x = function (index) { return -METAL_WIDTH / 2 + METAL_WIDTH * index / last; };
    const points = shape.top.map(function (height, index) { return [x(index), -height - grow]; })
      .concat(shape.bottom.map(function (height, index) { return [x(index), height + grow]; }).reverse());
    const middle = function (a, b) { return ((a[0] + b[0]) / 2).toFixed(1) + " " + ((a[1] + b[1]) / 2).toFixed(1); };
    return "M" + middle(points[points.length - 1], points[0]) + points.map(function (point, index) {
      return "Q" + point[0].toFixed(1) + " " + point[1].toFixed(1) + " " + middle(point, points[(index + 1) % points.length]);
    }).join("") + "Z";
  }

  const PLACES = { heat: [70, 184, .62], hammer: [200, 142, 1], quench: [200, 142, 1], temper: [70, 184, .62], polish: [200, 136, 1.15], result: [200, 122, 1.3] };

  function byId(id) {
    return document.getElementById(id);
  }

  function drawMetal() {
    const path = metalPath(0);
    byId("metalShape").setAttribute("d", path);
    byId("metalClipShape").setAttribute("d", path);
    byId("metalGlow").setAttribute("d", metalPath(7));
    byId("metalShape").setAttribute("fill", run.shine ? `color-mix(in srgb, #eef6fb ${run.shine}%, ${steelColor(run.temp)})` : steelColor(run.temp));
    byId("metalGlow").style.opacity = Math.max(0, Math.min(.65, (run.temp - 450) / 600));
    byId("metalShine").style.display = run.step === "result" ? "" : "none";
    const place = paused ? [317, 172, .62] : PLACES[run.step];
    byId("metal").style.transform = `translate(${place[0]}px, ${place[1]}px) scale(${place[2]})`;
    const mark = byId("partMark");
    mark.style.display = run.step === "hammer" ? "" : "none";
    mark.setAttribute("transform", `translate(${(run.part - 1) * METAL_WIDTH / 3} 0)`);
    byId("hammer").style.display = run.step === "hammer" ? "" : "none";
    byId("hammer").style.setProperty("--x", 200 + (run.part - 1) * METAL_WIDTH / 3 + "px");
  }

  // ---------- Commandes ----------

  function gauge(zone, max, label) {
    return `<div class="gauge" role="img" aria-label="${label}"><span class="gauge-zone" style="left:${zone.min / max * 100}%;width:${(zone.max - zone.min) / max * 100}%"></span><i id="gaugeNeedle"></i></div>
      <p class="gauge-label"><span>Froid</span><b id="tempLabel"></b><span>Brûlant</span></p>`;
  }

  function bellows(text) {
    return `<button type="button" class="btn btn-fire" data-hold>${text}</button>`;
  }

  const CONTROLS = {
    heat: function () {
      return gauge(rules.HOT, rules.MAX_TEMP, "Chaleur de l'acier, à amener dans la zone orange") +
        `<div class="row">${bellows("Tenir le soufflet")}<button type="button" class="btn btn-go" data-action="heat-done" id="heatDone">Sortir l'acier</button></div>`;
    },
    hammer: function () {
      return `<div class="parts" role="group" aria-label="Partie à marteler">${PART_NAMES.map(function (name, index) {
        const done = run.parts[index] >= 100;
        return `<button type="button" class="part ${index === run.part ? "is-current" : ""}" data-action="part" data-part="${index}" aria-pressed="${index === run.part}" ${done ? "disabled" : ""}>${name}${done ? " ✓" : ""}<span class="meter"><span style="width:${run.parts[index]}%"></span></span></button>`;
      }).join("")}</div>
      <div class="track" aria-hidden="true"><span class="track-good"></span><span class="track-perfect"></span><i id="needle"></i></div>
      <button type="button" class="btn btn-go btn-big" data-action="strike">Frapper ! ${HAMMER_ICON}</button>
      ${gauge(rules.HOT, rules.MAX_TEMP, "Chaleur de l'acier")}
      ${bellows("Réchauffer (tenir)")}`;
    },
    quench: function () {
      const quench = run.quench;
      if (paused) return `<p class="quench-answer ${quench.picked === quench.answer ? "is-right" : ""}">${quench.left} × ${quench.right} = ${quench.answer}</p>`;
      return `<p class="question">La pièce a <b>${quench.left} couches</b>. Chaque couche demande <b>${quench.right} secondes</b> dans l'eau.</p>
        <p class="sum">${quench.left} × ${quench.right} = ?</p>
        <div class="choices">${quench.choices.map(function (value) { return `<button type="button" class="btn" data-action="quench" data-value="${value}">${value} s</button>`; }).join("")}</div>`;
    },
    temper: function () {
      return gauge(rules.GENTLE, 450, "Chaleur douce, à relâcher dans la zone verte") + `<div class="row">${bellows("Tenir, puis relâcher")}</div>`;
    },
    polish: function () {
      return `<div class="meter meter-big"><span id="shine" style="width:${run.shine}%"></span></div><p class="hint">Frotte la pièce avec le doigt, ou :</p>
        <button type="button" class="btn btn-go btn-big" data-action="polish">Un coup de chiffon</button>`;
    },
    result: function () {
      const result = rules.result(run);
      const rows = rules.STEPS.map(function (step) {
        return `<li><span>${STEP_NAMES[step]}</span><span class="meter"><span style="width:${run.scores[step]}%"></span></span></li>`;
      }).join("");
      return `<h2>${run.object.name}</h2>
        <p class="stars" role="img" aria-label="${result.stars} étoiles sur 3">${[1, 2, 3].map(function (star) { return `<span class="${star <= result.stars ? "is-won" : ""}" style="--delay:${star * .22}s">★</span>`; }).join("")}</p>
        <ul class="scores">${rows}</ul>
        <button type="button" class="btn btn-go btn-big" data-action="again">Forger un autre objet</button>
        ${page.embedded ? '<button type="button" class="btn" data-action="finish">Terminé</button>' : ""}`;
    }
  };

  const ADVICE = {
    heat: "Tiens le soufflet, et lâche-le quand l'acier devient orange.",
    hammer: "Tape quand le curseur passe au milieu. Fais les trois parties !",
    quench: "Combien de secondes dans l'eau ? Il faut toujours réfléchir avant de tremper !",
    temper: "Maintenant, une chaleur toute douce. Relâche dans la zone verte.",
    polish: "Presque fini ! Fais briller ton ouvrage."
  };

  function resultAdvice() {
    return { 3: "Un chef-d'œuvre ! Mon grand-père serait fier de toi.", 2: "Très bel ouvrage ! Encore un peu d'entraînement et ce sera parfait.", 1: "Un premier essai encourageant. On recommence ?" }[rules.result(run).stars];
  }

  function renderSteps() {
    const current = run.step === "result" ? rules.STEPS.length : rules.STEPS.indexOf(run.step);
    parts.steps.innerHTML = rules.STEPS.map(function (step, index) {
      const active = started && index === current;
      return `<li class="${started && index < current ? "is-done" : active ? "is-current" : ""}" ${active ? 'aria-current="step"' : ""}>${STEP_NAMES[step]}${started && index < current ? '<span class="sr-only"> (fait)</span>' : ""}</li>`;
    }).join("");
  }

  function render() {
    renderSteps();
    if (!started) {
      parts.controls.innerHTML = `<h2>Commande : ${run.object.name}</h2><p class="hint">Cinq étapes, de la barre d'acier à l'objet brillant.</p>
        <button type="button" class="btn btn-go btn-big" data-action="start">Allumer la forge</button>`;
    } else {
      parts.controls.innerHTML = CONTROLS[run.step]();
    }
    drawMetal();
    updateGauges();
  }

  function enterStep() {
    held = false;
    page.guardLeave("forge", run.step === "result" ? "" : LEAVE_WARNING);
    render();
    advise(run.step === "result" ? resultAdvice() : ADVICE[run.step]);
    const first = parts.controls.querySelector("button:not([disabled])");
    if (first) first.focus({ preventScroll: true });
    if (run.step !== "result") return;
    const stars = rules.result(run).stars;
    for (let star = 1; star <= stars; star += 1) sound("mini-etoile", star * .22);
    if (stars > 1) {
      sound("victoire", 1);
      fx.confetti();
    }
  }

  function updateGauges() {
    const needleElement = byId("gaugeNeedle");
    if (needleElement) {
      needleElement.style.left = Math.min(100, run.temp / (run.step === "temper" ? 450 : rules.MAX_TEMP) * 100) + "%";
      const label = Math.round(run.temp / 10) * 10 + " °C";
      if (byId("tempLabel").textContent !== label) byId("tempLabel").textContent = label;
    }
    const done = byId("heatDone");
    if (done && done.disabled === rules.isHot(run)) done.disabled = !rules.isHot(run);
    parts.scene.classList.toggle("is-blowing", held);
    parts.scene.classList.toggle("is-burning", run.burning);
  }

  // ---------- Effets ----------

  function metalPoint() {
    return fx.centerOfElement(byId("metalShape"));
  }

  function strikeEffects(blow) {
    const text = BLOW_TEXTS[blow.kind];
    const point = metalPoint();
    const box = byId("metalShape").getBoundingClientRect();
    point.x += (blow.part - 1) * box.width / 3;
    if (!fx.reducedMotion()) {
      byId("hammer").animate([{ rotate: "0deg" }, { rotate: "-62deg", offset: .3 }, { rotate: "0deg" }], { duration: 210, easing: "ease-out" });
    }
    if (blow.kind !== "cold") fx.burst(point, "#ffc14d", { count: blow.kind === "perfect" ? 22 : 11, spread: blow.kind === "perfect" ? 74 : 44 });
    if (blow.kind === "perfect") fx.shake(parts.scene);
    fx.floatText({ x: point.x, y: point.y - 46 }, text.word, text.tone);
  }

  function steam() {
    const bucket = byId("scene").getBoundingClientRect();
    const from = { x: bucket.left + bucket.width * .88, y: bucket.top + bucket.height * .64 };
    for (let i = 0; i < 12; i += 1) {
      const x = (Math.random() - .5) * 90;
      fx.spawn("forge-steam", "", from, [
        { transform: `translate(calc(-50% + ${x * .3}px), -50%) scale(.4)`, opacity: 0 },
        { opacity: .85, offset: .25 },
        { transform: `translate(calc(-50% + ${x}px), calc(-50% - ${70 + Math.random() * 70}px)) scale(1.9)`, opacity: 0 }
      ], { duration: 1200, delay: i * 70 });
    }
  }

  // ---------- Actions ----------

  const ACTIONS = {
    start: function () {
      started = true;
      sound("mini-depart");
      enterStep();
    },
    "heat-done": function () {
      if (!rules.finishHeat(run)) return;
      sound("mini-depart");
      enterStep();
    },
    part: function (button) {
      if (!rules.choosePart(run, Number(button.dataset.part))) return;
      sound("mini-appui");
      render();
    },
    strike: function () {
      const blow = rules.strike(run, needle);
      if (!blow) return;
      strikeEffects(blow);
      sound(BLOW_SOUNDS[blow.kind]);
      if (blow.partDone) sound("mini-lieu-pris", .15);
      if (blow.finished) {
        enterStep();
        return;
      }
      render();
      advise(blow.partDone ? "Cette partie est prête. À la suivante !" : BLOW_TEXTS[blow.kind].advice);
      parts.controls.querySelector('[data-action="strike"]').focus({ preventScroll: true });
    },
    quench: function (button) {
      const quench = run.quench;
      quench.picked = Number(button.dataset.value);
      paused = true;
      render();
      steam();
      sound("mini-vapeur");
      sound(quench.picked === quench.answer ? "mini-lieu-pris" : "mini-rate", .5);
      advise(quench.picked === quench.answer ? "Pile le bon temps ! La trempe est réussie." : "Presque ! Regarde : " + quench.left + " × " + quench.right + " = " + quench.answer + ". On s'en souviendra.");
      window.setTimeout(function () {
        paused = false;
        rules.answerQuench(run, quench.picked);
        enterStep();
      }, QUENCH_PAUSE_MS);
    },
    polish: function () { rub(POLISH_BY_TAP); },
    finish: function () { page.close("forge"); },
    again: function () {
      sound("mini-depart");
      fx.clear();
      newRun(run.object.id);
      started = true;
      enterStep();
    }
  };

  function rub(amount, at) {
    if (run.step !== "polish") return;
    const before = run.shine;
    const finished = rules.polish(run, amount);
    if (finished || Math.floor(before / 8) !== Math.floor(run.shine / 8)) {
      sound("mini-frotte");
      fx.burst(at || metalPoint(), "#f8a928", { count: 5, spread: 26 });
    }
    if (finished) {
      enterStep();
      return;
    }
    byId("shine").style.width = run.shine + "%";
    drawMetal();
  }

  function release() {
    if (!held) return;
    held = false;
    if (run.step !== "temper") return;
    const outcome = rules.releaseTemper(run);
    if (outcome === "done") {
      fx.floatText(metalPoint(), "Tout doux !", "gain");
      sound("mini-lieu-pris");
      enterStep();
    } else {
      if (outcome === "high") sound("mini-rate");
      advise(outcome === "low" ? "Encore un peu de chaleur." : "Oups, trop chaud ! Laisse refroidir et recommence plus doucement.");
    }
  }

  // Le soufflet souffle tant qu'on le tient ; une clochette dit que la bonne chaleur est atteinte.
  function heatSounds(seconds) {
    bellowsWait = held ? bellowsWait - seconds : 0;
    if (held && bellowsWait <= 0) {
      sound("mini-soufflet");
      bellowsWait = BELLOWS_SECONDS;
    }
    const inZone = run.temp >= (run.step === "temper" ? rules.GENTLE : rules.HOT).min;
    if (held && inZone && !wasInZone) sound("mini-chaud");
    wasInZone = inZone;
  }

  // Le curseur et la chaleur avancent à chaque image ; la page cachée se met en pause.
  function frame(now) {
    const seconds = lastTime === null ? 0 : Math.min(.05, (now - lastTime) / 1000);
    lastTime = now;
    window.requestAnimationFrame(frame);
    if (!started || paused || ["heat", "hammer", "temper"].indexOf(run.step) === -1) return;
    if (rules.heat(run, seconds, held)) {
      sound("mini-alerte");
      advise("Attention, l'acier brûle ! Lâche le soufflet.");
    }
    heatSounds(seconds);
    if (run.step === "hammer") {
      if (!held) needle += needleWay * NEEDLE_SPEED * seconds;
      if (needle >= 100 || needle <= 0) {
        needle = Math.max(0, Math.min(100, needle));
        needleWay = needle ? -1 : 1;
      }
      byId("needle").style.left = needle + "%";
    }
    drawMetal();
    updateGauges();
  }

  function newRun(previousId) {
    run = rules.createRun(Math.random, previousId);
    needle = 0;
    needleWay = 1;
  }

  parts.controls.addEventListener("click", function (event) {
    const button = event.target.closest("[data-action]");
    if (button && !button.disabled) ACTIONS[button.dataset.action](button);
  });
  parts.controls.addEventListener("pointerdown", function (event) {
    if (!event.target.closest("[data-hold]")) return;
    event.preventDefault();
    held = true;
  });
  parts.controls.addEventListener("contextmenu", function (event) { event.preventDefault(); });
  parts.controls.addEventListener("keydown", function (event) {
    if (!event.target.closest("[data-hold]") || (event.key !== " " && event.key !== "Enter")) return;
    event.preventDefault();
    held = true;
  });
  ["pointerup", "pointercancel", "keyup", "blur"].forEach(function (type) { window.addEventListener(type, release); });
  document.addEventListener("visibilitychange", function () { if (document.hidden) release(); });
  parts.scene.addEventListener("pointermove", function (event) {
    if (event.pointerType === "mouse" && !event.buttons) return;
    rub(Math.min(40, Math.hypot(event.movementX, event.movementY)) * POLISH_BY_PIXEL, { x: event.clientX, y: event.clientY });
  });

  parts.scene.innerHTML = sceneSvg();
  setupSoundButton();
  // Dans le jeu, le bandeau porte déjà le nom : le bouton du son rejoint la bulle.
  if (page.embedded) {
    document.body.classList.add("is-embedded");
    document.querySelector(".advice").appendChild(document.getElementById("sound"));
  }
  newRun();
  render();
  advise("Bienvenue à la forge ! On m'a commandé un bel objet. Tu m'aides ?");
  window.requestAnimationFrame(frame);
})();
