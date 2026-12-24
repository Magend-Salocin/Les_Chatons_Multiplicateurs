// La Taverne des Moustaches : dessins (chats, taverne) et effets visuels (plats qui volent, pièces, messages).
(function (root) {
  "use strict";

  function escapeHtml(text) {
    return String(text).replace(/[&<>"']/g, function (char) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char];
    });
  }

  // Chat dessiné en CSS. mood : neutral, happy, angry, eating. size : largeur de la tête en pixels.
  function cat(fur, accessory, mood, size, withMoustache) {
    return '<span class="cat mood-' + (mood || "neutral") + '" style="--fur:' + fur + ';--size:' + (size || 56) + 'px" aria-hidden="true">' +
      '<span class="cat-body"></span>' +
      '<span class="cat-ear cat-ear-left"></span><span class="cat-ear cat-ear-right"></span>' +
      '<span class="cat-head"><span class="cat-eye cat-eye-left"></span><span class="cat-eye cat-eye-right"></span>' +
      '<span class="cat-cheek cat-cheek-left"></span><span class="cat-cheek cat-cheek-right"></span>' +
      '<span class="cat-nose"></span><span class="cat-mouth"></span>' +
      (withMoustache ? '<span class="cat-moustache"></span>' : "") + "</span>" +
      (accessory ? '<span class="cat-accessory">' + accessory + "</span>" : "") +
      "</span>";
  }

  // Le Tavernier Moustache, hôte de la taverne.
  function moustache(mood, size) {
    return cat("#e9b98a", "🎩", mood, size, true);
  }

  // La salle vue de face : tables, décor et équipements selon le niveau de la taverne.
  function tavernScene(state, data, rules) {
    const level = rules.tavernLevel(state);
    const has = function (id) { return rules.hasEquipment(state, id); };
    let tables = "";
    for (let i = 0; i < level.tables; i++) {
      tables += '<span class="scene-table"><span class="scene-dish">' + (i % 2 ? "🍲" : "🍘") + "</span></span>";
    }
    const staff = data.STAFF.filter(function (member) { return state.staff[member.id]; })
      .map(function (member) { return '<span class="scene-staff" title="' + member.name + '">' + cat(member.fur, member.accessory, "happy", 34) + "</span>"; })
      .join("");
    return '<div class="scene scene-level-' + level.level + '">' +
      '<div class="scene-wall">' +
      (level.level >= 2 ? '<div class="scene-garland">' + "▼".repeat(14) + "</div>" : "") +
      '<div class="scene-sign">' + (level.level === 4 ? "⭐ " : "") + "Taverne des Moustaches" + (level.level === 4 ? " ⭐" : "") + "<small>" + level.name + "</small></div>" +
      '<div class="scene-window"><span>🌙</span></div>' +
      (level.level >= 3 ? '<div class="scene-window scene-window-2"><span>✨</span></div>' : "") +
      '<div class="scene-shelf">🍯🧀🐟' + (level.level >= 2 ? "🥖" : "") + (level.level >= 3 ? "🍓🧁" : "") + "</div>" +
      (has("lanternes") ? '<div class="scene-lanterns"><span>🏮</span><span>🏮</span></div>' : "") +
      (has("clochette") ? '<div class="scene-bell">🔔</div>' : "") +
      "</div>" +
      '<div class="scene-floor">' +
      '<div class="scene-counter">' + moustache("happy", 40) + (has("fourneau") || level.burners > 1 ? '<span class="scene-fire">🔥🔥</span>' : '<span class="scene-fire">🔥</span>') + (has("marmite") ? "🫕" : "🍲") + "</div>" +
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
    escapeHtml: escapeHtml, cat: cat, moustache: moustache, tavernScene: tavernScene,
    floatText: floatText, fly: fly, pop: pop, shake: shake, toast: toast
  };
})(typeof window !== "undefined" ? window : globalThis);
