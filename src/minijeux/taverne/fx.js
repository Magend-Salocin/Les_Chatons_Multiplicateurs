// Le Restaurant des Moustaches : dessins (chats, restaurant) et effets visuels (plats qui volent, pièces, messages).
(function (root) {
  "use strict";

  function escapeHtml(text) {
    return String(text).replace(/[&<>"']/g, function (char) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char];
    });
  }

  // Attitudes d'un personnage : options de dessin (KittenDrawing.draw).
  const ATTITUDES = {
    neutral: { animation: "idle" }, happy: { animation: "idle", mood: "happy" }, cheer: { animation: "cheer" }, eating: { animation: "eat" },
    angry: { animation: "angry" }, sad: { animation: "sad" }, cooking: { animation: "cook" }
  };

  function catUrl(character, attitude) {
    return root.KittenSprites.imageUrl(character.look, Object.assign({ crop: "bust", shadow: false, prop: character.prop }, ATTITUDES[attitude]));
  }

  // character : { look, prop }. size : hauteur en pixels.
  function cat(character, attitude, size) {
    return '<img class="cat" src="' + catUrl(character, attitude) + '" alt="" style="--size:' + size + 'px">';
  }

  // Images préparées avant d'être montrées, et gardées en mémoire : un personnage change d'humeur sans clignoter.
  const preloaded = new Map();
  function preload(character, attitudes) {
    attitudes.forEach(function (attitude) {
      const url = catUrl(character, attitude);
      if (preloaded.has(url)) return;
      const image = new Image();
      image.src = url;
      preloaded.set(url, image);
    });
  }

  // La salle vue de face : tables, décor et équipements selon le niveau du restaurant.
  // chef : le chaton de l'enfant, ou le tavernier.
  function tavernScene(state, data, rules, chef) {
    const level = rules.tavernLevel(state);
    const has = function (id) { return rules.hasEquipment(state, id); };
    let tables = "";
    for (let i = 0; i < level.tables; i++) {
      tables += '<span class="scene-table"><span class="scene-dish">' + (i % 2 ? "🍲" : "🍘") + "</span></span>";
    }
    const staff = data.STAFF.filter(function (member) { return state.staff[member.id]; })
      .map(function (member) { return '<span class="scene-staff" title="' + member.name + '">' + cat(member, "happy", 48) + "</span>"; })
      .join("");
    return '<div class="scene scene-level-' + level.level + '">' +
      '<div class="scene-wall">' +
      (level.level >= 2 ? '<div class="scene-garland">' + "▼".repeat(14) + "</div>" : "") +
      '<div class="scene-sign">' + (level.level === 4 ? "⭐ " : "") + "Restaurant des Moustaches" + (level.level === 4 ? " ⭐" : "") + "<small>" + level.name + "</small></div>" +
      '<div class="scene-window"><span>🌙</span></div>' +
      (level.level >= 3 ? '<div class="scene-window scene-window-2"><span>✨</span></div>' : "") +
      '<div class="scene-shelf">🍯🧀🐟' + (level.level >= 2 ? "🥖" : "") + (level.level >= 3 ? "🍓🧁" : "") + "</div>" +
      (has("lanternes") ? '<div class="scene-lanterns"><span>🏮</span><span>🏮</span></div>' : "") +
      (has("clochette") ? '<div class="scene-bell">🔔</div>' : "") +
      "</div>" +
      '<div class="scene-floor">' +
      '<div class="scene-counter">' + cat(chef, "cooking", 76) + (has("fourneau") || level.burners > 1 ? '<span class="scene-fire">🔥🔥</span>' : '<span class="scene-fire">🔥</span>') + (has("marmite") ? "🫕" : "🍲") + "</div>" +
      '<div class="scene-tables">' + tables + "</div>" +
      "</div>" +
      '<div class="scene-extras">' + staff + (has("piano") ? '<span class="scene-item">🎹</span>' : "") + (has("garde-manger") ? '<span class="scene-item">🧺</span>' : "") + (level.level >= 3 ? '<span class="scene-item">🪴</span>' : "") + "</div>" +
      "</div>";
  }

  // ---------- Effets ----------

  let layer = null;
  function fxLayer() {
    if (!layer) {
      layer = document.createElement("div");
      layer.className = "fx-layer";
      layer.setAttribute("aria-hidden", "true");
      document.body.appendChild(layer);
    }
    return layer;
  }

  function centerOf(element) {
    const rect = element.getBoundingClientRect();
    return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
  }

  // Texte qui monte et s'efface au-dessus d'un élément (pièces gagnées, réputation...).
  function floatText(element, text, kind, delay) {
    if (!element) return;
    const point = centerOf(element);
    const node = document.createElement("div");
    node.className = "fx-float fx-" + (kind || "coin");
    node.textContent = text;
    node.style.left = point.x + "px";
    node.style.top = point.y + "px";
    node.style.animationDelay = (delay || 0) + "ms";
    fxLayer().appendChild(node);
    setTimeout(function () { node.remove(); }, 1600 + (delay || 0));
  }

  // Un plat qui vole du comptoir jusqu'à la table.
  function fly(fromElement, toElement, emoji, duration) {
    if (!fromElement || !toElement) return;
    const from = centerOf(fromElement);
    const to = centerOf(toElement);
    const node = document.createElement("div");
    node.className = "fx-fly";
    node.textContent = emoji;
    node.style.left = from.x + "px";
    node.style.top = from.y + "px";
    fxLayer().appendChild(node);
    const time = duration || 450;
    node.animate([
      { transform: "translate(-50%, -50%) scale(1)" },
      { transform: "translate(calc(-50% + " + (to.x - from.x) / 2 + "px), calc(-50% + " + ((to.y - from.y) / 2 - 60) + "px)) scale(1.4)" },
      { transform: "translate(calc(-50% + " + (to.x - from.x) + "px), calc(-50% + " + (to.y - from.y) + "px)) scale(1)" }
    ], { duration: time, easing: "ease-in-out" });
    setTimeout(function () { node.remove(); }, time);
  }

  // Le client entre par la gauche et rejoint sa chaise.
  function walkIn(element) {
    if (!element || window.GameFx.reducedMotion()) return;
    element.animate([
      { transform: "translateX(-90px)", opacity: 0 },
      { transform: "translate(-45px, -8px)", opacity: 1, offset: .4 },
      { transform: "translate(-18px, 0)", offset: .7 },
      { transform: "none" }
    ], { duration: 520, easing: "ease-out" });
  }

  // Les pièces d'un client rejoignent la caisse, cinq au plus.
  function coins(fromElement, toElement, count) {
    if (!fromElement || !toElement) return;
    const from = window.GameFx.centerOfElement(fromElement);
    const to = window.GameFx.centerOfElement(toElement);
    for (let i = 0; i < Math.min(5, count); i += 1) {
      window.GameFx.fly("🪙", from, to, { duration: 600, delay: i * 80, lift: 50 });
    }
    setTimeout(function () { window.GameFx.pop(toElement.parentElement); }, 600);
  }

  // Les nombres du bilan montent de zéro à leur valeur, en gardant le texte autour.
  function countUp(elements) {
    if (window.GameFx.reducedMotion()) return;
    const start = performance.now();
    const targets = Array.from(elements, function (element) { return { element: element, text: element.textContent }; });
    const step = function (now) {
      const ratio = Math.min(1, (now - start) / 900);
      targets.forEach(function (target) {
        target.element.textContent = ratio === 1 ? target.text : target.text.replace(/\d+/, function (value) { return Math.round(value * ratio); });
      });
      if (ratio < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  function replayClass(element, className) {
    if (!element) return;
    element.classList.remove(className);
    void element.offsetWidth;
    element.classList.add(className);
  }
  function pop(element) { replayClass(element, "fx-pop"); }
  function shake(element) { replayClass(element, "fx-shake"); }

  let toastBox = null;
  function toast(message, kind) {
    if (!message) return;
    if (!toastBox) {
      toastBox = document.createElement("div");
      toastBox.className = "toasts";
      toastBox.setAttribute("role", "status");
      toastBox.setAttribute("aria-live", "polite");
      document.body.appendChild(toastBox);
    }
    const node = document.createElement("div");
    node.className = "toast toast-" + (kind || "info");
    node.textContent = message;
    toastBox.appendChild(node);
    while (toastBox.children.length > 3) toastBox.firstChild.remove();
    setTimeout(function () { node.classList.add("toast-out"); }, 2400);
    setTimeout(function () { node.remove(); }, 2800);
  }

  root.TaverneFx = {
    escapeHtml: escapeHtml, cat: cat, preload: preload, tavernScene: tavernScene,
    floatText: floatText, fly: fly, walkIn: walkIn, coins: coins, countUp: countUp, pop: pop, shake: shake, toast: toast
  };
})(typeof window !== "undefined" ? window : globalThis);
