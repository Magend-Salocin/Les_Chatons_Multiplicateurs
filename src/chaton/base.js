// Dessin du chaton : couleurs, traits et formes communs à toutes les pièces.
// Repère : le corps est centré sur x = 200, la tête vers y = 220 et les pieds vers y = 564.
(function (root) {
  "use strict";

  const INK = "#3f2616";
  const GOLD = "#e6b23c";
  const LEATHER = "#84532b";
  const STEEL = "#b9c0c0";
  const LINEN = "#f3e6c8";
  const TROUSERS = "#6d7444";

  function mix(from, to, ratio) {
    const channel = function (hex, start) { return parseInt(hex.slice(start, start + 2), 16); };
    return "#" + [1, 3, 5].map(function (start) {
      return Math.round(channel(from, start) * (1 - ratio) + channel(to, start) * ratio).toString(16).padStart(2, "0");
    }).join("");
  }

  const dark = function (color, ratio) { return mix(color, INK, ratio || 0.35); };
  const light = function (color, ratio) { return mix(color, "#fff3d2", ratio || 0.35); };
  const line = function (d, width, color) { return `<path d="${d}" fill="none" stroke="${color || INK}" stroke-width="${width || 4}"/>`; };
  const patch = function (d, color) { return `<path d="${d}" fill="${color}"/>`; };
  // Traits effilés [x1, y1, cx, cy, x2, y2, épaisseur] : pointus aux deux bouts, pour les rayures, les mèches et les plis.
  const brush = function (strokes, color, opacity) {
    const d = strokes.map(function ([x1, y1, cx, cy, x2, y2, width]) {
      const length = Math.hypot(x2 - x1, y2 - y1);
      const offsetX = (y1 - y2) / length * width;
      const offsetY = (x2 - x1) / length * width;
      const point = function (x, y) { return x.toFixed(1) + " " + y.toFixed(1); };
      return `M${x1} ${y1}Q${point(cx + offsetX, cy + offsetY)} ${x2} ${y2}Q${point(cx - offsetX, cy - offsetY)} ${x1} ${y1}Z`;
    }).join("");
    return `<path d="${d}" fill="${color}" opacity="${opacity || 1}"/>`;
  };
  // Plis d'un tissu : creux larges, lumières, puis traits sombres.
  const folds = function (color, parts) {
    return (parts.hollows ? `<path d="${parts.hollows}" fill="${dark(color, 0.6)}" opacity=".32"/>` : "") +
      (parts.lights ? brush(parts.lights, light(color, 0.45), 0.55) : "") + brush(parts.creases, dark(color, 0.75));
  };
  const mirror = function (content) { return `<g transform="matrix(-1 0 0 1 400 0)">${content}</g>`; };
  const both = function (content) { return content + mirror(content); };
  // Détails du devant (boutons, boucle, ventre) : décalés comme le regard de trois quarts, absents de dos.
  const turn = function (kit, content) {
    if (kit.view === "dos") return "";
    return kit.view === "face" ? content : `<g transform="translate(18 0)">${content}</g>`;
  };
  const circlePath = function (x, y, r) { return `M${x - r} ${y}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0Z`; };

  // Une forme coloriée : aplat, ombre du côté bas droit, détails découpés à la forme, puis contour.
  // thinOutline : épaisseur d'un contour fin, sans ombre, pour les petites formes comme les yeux.
  function createShaper(prefix) {
    let clipCount = 0;
    return function (d, fill, details, thinOutline) {
      const clipId = prefix + "-clip-" + (clipCount += 1);
      return `<clipPath id="${clipId}"><path d="${d}" clip-rule="evenodd"/></clipPath><path d="${d}" fill="${fill}" fill-rule="evenodd"/>
        <g clip-path="url(#${clipId})">${details || ""}${thinOutline ? "" : `<path d="${d}" fill="none" stroke="${INK}" stroke-opacity=".17" stroke-width="22" transform="translate(-4 -6)"/>`}</g>
        <path d="${d}" fill="none" stroke="${INK}" stroke-width="${thinOutline || 6.5}"/>`;
    };
  }

  function starPath(x, y, r) {
    const points = Array.from({ length: 10 }, function (_, index) {
      const radius = index % 2 ? r * 0.45 : r;
      const angle = Math.PI * (index / 5 - 0.5);
      return (x + radius * Math.cos(angle)).toFixed(1) + " " + (y + radius * Math.sin(angle)).toFixed(1);
    });
    return "M" + points.join("L") + "Z";
  }

  function flower(x, y, r, color, heart) {
    const petals = [0, 72, 144, 216, 288].map(function (angle) {
      const radians = angle * Math.PI / 180;
      return `<circle cx="${(x + Math.sin(radians) * r).toFixed(1)}" cy="${(y - Math.cos(radians) * r).toFixed(1)}" r="${(r * 0.72).toFixed(1)}" fill="${color}" stroke="${INK}" stroke-width="${r > 10 ? 3 : 1.5}"/>`;
    }).join("");
    return petals + `<circle cx="${x}" cy="${y}" r="${(r * 0.55).toFixed(1)}" fill="${heart}"/>`;
  }

  const api = { flower: flower,  INK: INK, GOLD: GOLD, LEATHER: LEATHER, STEEL: STEEL, LINEN: LINEN, TROUSERS: TROUSERS, dark: dark, light: light, line: line, patch: patch, brush: brush, folds: folds, mirror: mirror, both: both, turn: turn, circlePath: circlePath, starPath: starPath, createShaper: createShaper };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.KittenParts = { base: api };
})(typeof window !== "undefined" ? window : globalThis);
