// Effets visuels communs aux mini-jeux, sans son : étincelles, chiffres flottants, objets qui volent, bannières, confettis.
// Styles dans fx.css. Rien ne s'affiche si l'appareil demande de réduire les animations.
(function (root) {
  "use strict";

  const CONFETTI_COLORS = ["#ffd34d", "#e46a8f", "#3d9be9", "#6cc05a", "#8b5cc7"];

  function reducedMotion() {
    return !root.matchMedia || root.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  let layer = null;
  function fxLayer() {
    if (!layer) {
      layer = root.document.createElement("div");
      layer.className = "mini-fx";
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

  function centerOfElement(element) {
    return centerOf(element.getBoundingClientRect());
  }

  function shift(x, y, rest) {
    return "translate(calc(-50% + " + x + "px), calc(-50% + " + y + "px)) " + (rest || "");
  }

  // Ajoute un élément centré sur un point de l'écran, l'anime puis le retire. content : texte ou élément.
  function spawn(className, content, point, frames, options) {
    if (reducedMotion()) return null;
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

  // options : { className, duration, delay, lift, endScale }.
  function fly(content, from, to, options) {
    const settings = Object.assign({ className: "mini-fx-star", duration: 450, delay: 0, lift: 40, endScale: .45 }, options);
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    return spawn(settings.className, content, from, [
      { transform: shift(0, 0, "scale(1)"), opacity: 1 },
      { transform: shift(dx * .5, dy * .5 - settings.lift, "scale(1.2) rotate(-6deg)"), opacity: 1, offset: .5 },
      { transform: shift(dx, dy, "scale(" + settings.endScale + ")"), opacity: .9 }
    ], { duration: settings.duration, delay: settings.delay, easing: "ease-in-out", fill: settings.delay ? "both" : "forwards" });
  }

  // options : { delay, count, symbol (une étincelle sur deux), spread (rayon en pixels) }.
  function burst(point, color, options) {
    const settings = Object.assign({ delay: 0, count: 12, symbol: "", spread: 46 }, options);
    for (let i = 0; i < settings.count; i += 1) {
      const angle = (i / settings.count) * Math.PI * 2 + .3;
      const distance = settings.spread * (1 + (i % 3) * .3);
      const node = spawn("mini-fx-spark", settings.symbol && i % 2 ? settings.symbol : "", point, [
        { transform: shift(0, 0, "scale(.3)"), opacity: 0 },
        { transform: shift(Math.cos(angle) * distance * .6, Math.sin(angle) * distance * .6, "scale(1.2)"), opacity: 1, offset: .35 },
        { transform: shift(Math.cos(angle) * distance, Math.sin(angle) * distance + 12, "scale(.2) rotate(120deg)"), opacity: 0 }
      ], { duration: 700, delay: settings.delay });
      if (node && !node.textContent) node.style.background = color;
    }
  }

  // tone : gain, loss, gold, side-0 ou side-1.
  function floatText(point, text, tone, delay) {
    spawn("mini-fx-float mini-fx-float--" + tone, text, point, [
      { transform: shift(0, 6, "scale(.5)"), opacity: 0 },
      { transform: shift(0, -10, "scale(1.25)"), opacity: 1, offset: .25 },
      { transform: shift(0, -18, "scale(1)"), opacity: 1, offset: .7 },
      { transform: shift(0, -36, "scale(1)"), opacity: 0 }
    ], { duration: 1150, delay: delay || 0 });
  }

  // tone : 0 (rose), 1 (bleu) ou gold.
  function banner(element, text, tone, delay) {
    spawn("mini-fx-banner mini-fx-banner--" + tone, text, centerOfElement(element), [
      { transform: shift(-60, 0, "scale(.8)"), opacity: 0 },
      { transform: shift(0, 0, "scale(1.05)"), opacity: 1, offset: .2 },
      { transform: shift(0, 0, "scale(1)"), opacity: 1, offset: .75 },
      { transform: shift(60, 0, "scale(.9)"), opacity: 0 }
    ], { duration: 1050, delay: delay || 0 });
  }

  function confetti() {
    for (let i = 0; i < 70; i += 1) {
      const drift = (Math.random() - .5) * 160;
      const node = spawn("mini-fx-confetti", "", { x: Math.random() * root.innerWidth, y: -20 }, [
        { transform: shift(0, 0, "rotate(0deg)"), opacity: 1 },
        { transform: shift(drift, root.innerHeight * .8, "rotate(" + (300 + Math.random() * 500) + "deg)"), opacity: 1, offset: .8 },
        { transform: shift(drift * 1.2, root.innerHeight + 40, "rotate(900deg)"), opacity: 0 }
      ], { duration: 1900 + Math.random() * 1500, delay: Math.random() * 600, easing: "linear" });
      if (node) node.style.background = CONFETTI_COLORS[i % CONFETTI_COLORS.length];
    }
  }

  // Petite secousse ou rebond d'un élément de la page.
  function nudge(element, frames, duration) {
    if (element && !reducedMotion()) element.animate(frames, { duration: duration, easing: "ease-out" });
  }
  function shake(element) {
    nudge(element, [{ translate: "0" }, { translate: "-6px" }, { translate: "6px" }, { translate: "-3px" }, { translate: "0" }], 320);
  }
  function pop(element) {
    nudge(element, [{ scale: "1" }, { scale: "1.18" }, { scale: "1" }], 320);
  }

  root.GameFx = {
    reducedMotion: reducedMotion, clear: clear, centerOf: centerOf, centerOfElement: centerOfElement, spawn: spawn, fly: fly,
    burst: burst, floatText: floatText, banner: banner, confetti: confetti, shake: shake, pop: pop
  };
})(typeof window !== "undefined" ? window : globalThis);
