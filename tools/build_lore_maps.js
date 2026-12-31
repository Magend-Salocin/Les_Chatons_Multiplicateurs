// Cartes de voyage du lore, en SVG, dans docs/lore/map/.
// Usage : node tools/build_lore_maps.js
// Les noms des villages, boutiques, tavernes et salles de donjon viennent de src/data.js ;
// la géographie (positions, décor) et les lieux de lore sans équivalent en jeu sont fixés ici.
"use strict";

const fs = require("node:fs");
const path = require("node:path");
const data = require("../src/data.js");

const OUT = path.join(__dirname, "..", "docs", "lore", "map");
const W = 1200;
const H = 800;
const C = {
  ink: "#4a2e1b", inkSoft: "#7a5b41", paper: "#fbefd2", paperDark: "#ecd3a0", line: "#c9a46a",
  sea: "#9fd3e8", seaDark: "#5aa9cc", grass: "#cfe5a0", grassDark: "#8fbf5a", forest: "#5f9e4a", forestDark: "#3e7234",
  rock: "#c8b8a2", rockDark: "#8f7d66", snow: "#ffffff", sand: "#f3dca0", wood: "#e8b26a", woodDark: "#9b5e28",
  red: "#ec4a3e", orange: "#f8a928", gold: "#f6c445", blue: "#3e9ff0", violet: "#8a63c9"
};

// ---------- Helpers ----------

function esc(text) {
  return String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function wrap(text, max) {
  const lines = [];
  let line = "";
  String(text).split(" ").forEach(function (word) {
    if (line && (line + " " + word).length > max) {
      lines.push(line);
      line = word;
    } else {
      line = line ? line + " " + word : word;
    }
  });
  if (line) lines.push(line);
  return lines;
}

function label(x, y, text, options) {
  const o = Object.assign({ size: 15, weight: 700, anchor: "middle", max: 18, fill: C.ink, halo: true }, options);
  const lines = wrap(text, o.max);
  const tspans = lines.map(function (line, i) {
    return `<tspan x="${x}" dy="${i === 0 ? 0 : o.size * 1.15}">${esc(line)}</tspan>`;
  }).join("");
  const halo = o.halo ? ` stroke="${C.paper}" stroke-width="4" paint-order="stroke" stroke-linejoin="round"` : "";
  return `<text x="${x}" y="${y}" font-size="${o.size}" font-weight="${o.weight}" text-anchor="${o.anchor}" fill="${o.fill}"${halo}>${tspans}</text>`;
}

function seeded(seed) {
  let s = seed;
  return function () {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

// ---------- Pictos (dessinés autour de 0,0, environ 40 px de haut) ----------

const PICTOS = {
  house: (c) => `<path d="M-16 2 L0 -14 L16 2 Z" fill="${c || C.red}" stroke="${C.ink}" stroke-width="2" stroke-linejoin="round"/><rect x="-12" y="2" width="24" height="16" fill="${C.paper}" stroke="${C.ink}" stroke-width="2"/><rect x="-4" y="8" width="8" height="10" fill="${C.woodDark}"/>`,
  tavern: () => PICTOS.house(C.woodDark) + `<circle cx="16" cy="-4" r="6" fill="${C.gold}" stroke="${C.ink}" stroke-width="2"/>`,
  market: () => `<rect x="-18" y="-2" width="36" height="18" fill="${C.paper}" stroke="${C.ink}" stroke-width="2"/><path d="M-20 -2 L-14 -14 L14 -14 L20 -2 Z" fill="${C.orange}" stroke="${C.ink}" stroke-width="2" stroke-linejoin="round"/><path d="M-8 -14 L-6 -2 M2 -14 L2 -2 M10 -14 L12 -2" stroke="${C.paper}" stroke-width="3"/>`,
  school: () => PICTOS.house(C.blue) + `<circle cx="0" cy="-17" r="3" fill="${C.gold}" stroke="${C.ink}" stroke-width="1.5"/>`,
  workshop: () => PICTOS.house(C.violet) + `<rect x="-6" y="-24" width="5" height="5" fill="${C.red}"/><rect x="1" y="-24" width="5" height="5" fill="${C.blue}"/><rect x="-6" y="-31" width="5" height="5" fill="${C.gold}"/><rect x="1" y="-31" width="5" height="5" fill="${C.forest}"/>`,
  forge: () => PICTOS.house(C.rockDark) + `<rect x="8" y="-20" width="5" height="12" fill="${C.rockDark}" stroke="${C.ink}" stroke-width="1.5"/><circle cx="13" cy="-25" r="4" fill="#ddd" opacity="0.8"/>`,
  well: () => `<ellipse cx="0" cy="10" rx="13" ry="6" fill="${C.rock}" stroke="${C.ink}" stroke-width="2"/><path d="M-10 10 V-8 M10 10 V-8" stroke="${C.woodDark}" stroke-width="3"/><path d="M-14 -8 L0 -16 L14 -8 Z" fill="${C.red}" stroke="${C.ink}" stroke-width="2"/>`,
  star: (c) => `<path d="M0 -16 L4.5 -5 L16 -5 L7 2 L10 14 L0 7 L-10 14 L-7 2 L-16 -5 L-4.5 -5 Z" fill="${c || C.gold}" stroke="${C.ink}" stroke-width="2" stroke-linejoin="round"/>`,
  tree: (c) => `<rect x="-3" y="4" width="6" height="12" fill="${C.woodDark}"/><circle cx="0" cy="-4" r="13" fill="${c || C.forest}" stroke="${C.ink}" stroke-width="2"/>`,
  pine: () => `<rect x="-2.5" y="8" width="5" height="8" fill="${C.woodDark}"/><path d="M0 -18 L12 8 L-12 8 Z" fill="${C.forestDark}" stroke="${C.ink}" stroke-width="2" stroke-linejoin="round"/>`,
  bigtree: () => `<path d="M-8 20 Q-4 0 -6 -6 L6 -6 Q4 0 8 20 Z" fill="${C.woodDark}" stroke="${C.ink}" stroke-width="2"/><circle cx="-12" cy="-16" r="14" fill="${C.forest}" stroke="${C.ink}" stroke-width="2"/><circle cx="12" cy="-16" r="14" fill="${C.forest}" stroke="${C.ink}" stroke-width="2"/><circle cx="0" cy="-28" r="16" fill="${C.forest}" stroke="${C.ink}" stroke-width="2"/><circle cx="0" cy="10" r="4" fill="${C.ink}"/>`,
  garden: () => `<rect x="-18" y="-10" width="36" height="24" rx="4" fill="${C.sand}" stroke="${C.ink}" stroke-width="2"/><path d="M-12 -4 H12 M-12 3 H12 M-12 10 H12" stroke="${C.grassDark}" stroke-width="3" stroke-dasharray="3 3"/>`,
  chest: () => `<rect x="-14" y="-4" width="28" height="16" fill="${C.wood}" stroke="${C.ink}" stroke-width="2"/><path d="M-14 -4 Q0 -18 14 -4 Z" fill="${C.woodDark}" stroke="${C.ink}" stroke-width="2"/><rect x="-3" y="-2" width="6" height="7" fill="${C.gold}" stroke="${C.ink}" stroke-width="1.5"/>`,
  lighthouse: () => `<path d="M-8 18 L-5 -10 L5 -10 L8 18 Z" fill="${C.paper}" stroke="${C.ink}" stroke-width="2"/><path d="M-7 6 H7 M-6 -2 H6" stroke="${C.red}" stroke-width="4"/><rect x="-7" y="-18" width="14" height="8" fill="${C.gold}" stroke="${C.ink}" stroke-width="2"/><path d="M-8 -18 L0 -25 L8 -18 Z" fill="${C.red}" stroke="${C.ink}" stroke-width="2"/>`,
  boat: () => `<path d="M-18 4 H18 L12 14 H-12 Z" fill="${C.woodDark}" stroke="${C.ink}" stroke-width="2" stroke-linejoin="round"/><path d="M0 4 V-18 L14 0 Z" fill="${C.paper}" stroke="${C.ink}" stroke-width="2" stroke-linejoin="round"/>`,
  wreck: () => `<path d="M-22 6 Q-10 18 14 12 L22 -2 L-18 -4 Z" fill="${C.woodDark}" stroke="${C.ink}" stroke-width="2" stroke-linejoin="round" transform="rotate(-12)"/><path d="M-2 -4 L4 -24" stroke="${C.ink}" stroke-width="3"/><path d="M4 -24 L14 -16" stroke="${C.ink}" stroke-width="2"/><circle cx="-12" cy="2" r="3" fill="${C.sea}" stroke="${C.ink}" stroke-width="1.5"/>`,
  cave: () => `<path d="M-20 14 Q-18 -16 0 -16 Q18 -16 20 14 Z" fill="${C.rock}" stroke="${C.ink}" stroke-width="2"/><path d="M-8 14 Q-8 -2 0 -2 Q8 -2 8 14 Z" fill="${C.ink}"/>`,
  nest: () => `<ellipse cx="0" cy="8" rx="16" ry="7" fill="${C.wood}" stroke="${C.ink}" stroke-width="2"/><path d="M-8 2 Q0 -10 8 2" fill="${C.paper}" stroke="${C.ink}" stroke-width="2"/>`,
  dock: () => `<rect x="-20" y="-2" width="40" height="8" fill="${C.wood}" stroke="${C.ink}" stroke-width="2"/><path d="M-14 6 V16 M0 6 V16 M14 6 V16" stroke="${C.woodDark}" stroke-width="3"/><rect x="-10" y="-14" width="12" height="12" fill="${C.woodDark}" stroke="${C.ink}" stroke-width="1.5"/><circle cx="9" cy="-7" r="5" fill="${C.red}" stroke="${C.ink}" stroke-width="1.5"/>`,
  windmill: () => `<path d="M-8 18 L-5 -6 L5 -6 L8 18 Z" fill="${C.paper}" stroke="${C.ink}" stroke-width="2"/><g stroke="${C.ink}" stroke-width="2" fill="${C.wood}"><path d="M0 -6 L-4 -26 L4 -26 Z"/><path d="M0 -6 L20 -10 L20 -2 Z"/><path d="M0 -6 L4 14 L-4 14 Z" opacity="0"/><path d="M0 -6 L-20 -2 L-20 -10 Z"/></g><circle cx="0" cy="-6" r="3" fill="${C.ink}"/>`,
  mountain: (snow) => `<path d="M-24 16 L-4 -18 L18 16 Z" fill="${C.rock}" stroke="${C.ink}" stroke-width="2" stroke-linejoin="round"/>` + (snow === false ? "" : `<path d="M-10 -8 L-4 -18 L2 -8 L-1 -5 L-4 -8 L-7 -5 Z" fill="${C.snow}"/>`),
  bridge: () => `<path d="M-22 -4 Q0 10 22 -4" fill="none" stroke="${C.woodDark}" stroke-width="3"/><path d="M-22 -14 V4 M22 -14 V4" stroke="${C.ink}" stroke-width="3"/><path d="M-22 -12 Q0 0 22 -12" fill="none" stroke="${C.ink}" stroke-width="1.5"/>`,
  fortress: () => `<rect x="-16" y="-8" width="32" height="24" fill="${C.rock}" stroke="${C.ink}" stroke-width="2"/><path d="M-16 -8 V-14 H-10 V-8 M-4 -8 V-14 H4 V-8 M10 -8 V-14 H16 V-8" fill="${C.rock}" stroke="${C.ink}" stroke-width="2"/><path d="M-5 16 V6 Q0 0 5 6 V16 Z" fill="${C.ink}"/>`,
  library: () => `<path d="M-22 -6 L0 -20 L22 -6 Z" fill="${C.paperDark}" stroke="${C.ink}" stroke-width="2" stroke-linejoin="round"/><rect x="-20" y="-6" width="40" height="22" fill="${C.paper}" stroke="${C.ink}" stroke-width="2"/><path d="M-12 -4 V14 M-4 -4 V14 M4 -4 V14 M12 -4 V14" stroke="${C.line}" stroke-width="3"/><circle cx="0" cy="-12" r="3" fill="${C.gold}"/>`,
  book: () => `<path d="M0 -10 Q-10 -16 -20 -12 V12 Q-10 8 0 14 Q10 8 20 12 V-12 Q10 -16 0 -10 Z" fill="${C.paper}" stroke="${C.ink}" stroke-width="2" stroke-linejoin="round"/><path d="M0 -10 V14" stroke="${C.ink}" stroke-width="2"/>`,
  ruins: () => `<rect x="-16" y="-6" width="8" height="22" fill="${C.rock}" stroke="${C.ink}" stroke-width="2"/><rect x="8" y="-14" width="8" height="30" fill="${C.rock}" stroke="${C.ink}" stroke-width="2"/><path d="M-18 -6 H-6 M6 -14 H18" stroke="${C.ink}" stroke-width="3"/><path d="M-4 16 Q2 4 10 2" fill="none" stroke="${C.forest}" stroke-width="3"/>`,
  lift: () => `<path d="M-16 -20 V18 M16 -20 V18" stroke="${C.woodDark}" stroke-width="3"/><path d="M-18 -20 H18" stroke="${C.ink}" stroke-width="3"/><path d="M0 -20 V-4" stroke="${C.ink}" stroke-width="1.5"/><rect x="-9" y="-4" width="18" height="12" fill="${C.wood}" stroke="${C.ink}" stroke-width="2"/>`,
  window: () => `<path d="M-14 16 V-4 Q-14 -18 0 -18 Q14 -18 14 -4 V16 Z" fill="${C.paper}" stroke="${C.ink}" stroke-width="2"/><path d="M-14 -2 H14 M0 -18 V16" stroke="${C.ink}" stroke-width="1.5"/><path d="M-12 0 H-2 V14 H-12 Z" fill="${C.blue}" opacity="0.6"/><path d="M2 0 H12 V14 H2 Z" fill="${C.red}" opacity="0.6"/><path d="M-10 -4 Q-8 -14 -2 -16 V-4 Z" fill="${C.gold}" opacity="0.7"/>`,
  post: () => `<rect x="-14" y="-6" width="28" height="22" fill="${C.wood}" stroke="${C.ink}" stroke-width="2"/><path d="M-14 -6 L0 4 L14 -6" fill="none" stroke="${C.ink}" stroke-width="2"/><path d="M-4 -20 L-4 -6" stroke="${C.ink}" stroke-width="2"/><path d="M-4 -20 L8 -16 L-4 -12" fill="${C.red}" stroke="${C.ink}" stroke-width="1.5"/>`,
  lights: () => [[-12, -6], [6, -14], [14, 4], [-2, 8]].map(function (p) { return `<circle cx="${p[0]}" cy="${p[1]}" r="5" fill="${C.gold}" opacity="0.35"/><circle cx="${p[0]}" cy="${p[1]}" r="2.2" fill="#fff6b0"/>`; }).join(""),
  quarry: () => `<path d="M-22 16 L-22 -6 L-8 -6 L-8 4 L8 4 L8 -14 L22 -14 L22 16 Z" fill="${C.rock}" stroke="${C.ink}" stroke-width="2" stroke-linejoin="round"/><rect x="-4" y="8" width="8" height="6" fill="${C.rockDark}"/>`,
  broken: () => `<path d="M-22 -2 Q-12 6 -4 2" fill="none" stroke="${C.woodDark}" stroke-width="3"/><path d="M4 8 L6 14 M-4 2 L-2 10" stroke="${C.woodDark}" stroke-width="2"/><path d="M8 4 Q14 6 22 -2" fill="none" stroke="${C.woodDark}" stroke-width="3"/><path d="M-22 -12 V6 M22 -12 V6" stroke="${C.ink}" stroke-width="3"/>`,
  reef: () => `<path d="M-20 10 Q-14 -4 -8 10 Q-2 -8 4 10 Q10 -2 18 10 Z" fill="${C.rockDark}" stroke="${C.ink}" stroke-width="2"/>`,
  crown: () => `<path d="M-14 8 L-14 -8 L-7 0 L0 -12 L7 0 L14 -8 L14 8 Z" fill="${C.gold}" stroke="${C.ink}" stroke-width="2" stroke-linejoin="round"/>`
};

function picto(name, x, y, scale, arg) {
  return `<g transform="translate(${x} ${y}) scale(${scale || 1})">${PICTOS[name](arg)}</g>`;
}

// Lieu de carte : picto, nom, puis une ligne de détail plus petite.
function place(p) {
  const out = [picto(p.icon, p.x, p.y, p.scale || 1.15, p.arg)];
  const ty = p.y + (p.labelDy || 36);
  out.push(label(p.x, ty, p.name, { size: p.size || 15, max: p.max || 20 }));
  if (p.detail) {
    const nameLines = wrap(p.name, p.max || 20).length;
    out.push(label(p.x, ty + nameLines * 17 + 1, p.detail, { size: 12, weight: 600, fill: C.inkSoft, max: p.detailMax || 26 }));
  }
  return out.join("");
}

// ---------- Décor ----------

function frame(title, subtitle, body) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Nunito, 'Trebuchet MS', system-ui, sans-serif">
<title>${esc(title)}</title>
<defs>
  <pattern id="waves" width="60" height="24" patternUnits="userSpaceOnUse"><path d="M4 14 Q12 6 20 14 T36 14" fill="none" stroke="${C.seaDark}" stroke-width="2" opacity="0.45"/></pattern>
  <pattern id="grassdots" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M8 20 l3 -6 l3 6 M28 34 l3 -6 l3 6" fill="none" stroke="${C.grassDark}" stroke-width="1.5" opacity="0.6"/></pattern>
  <filter id="soft" x="-5%" y="-5%" width="110%" height="110%"><feDropShadow dx="0" dy="3" stdDeviation="3" flood-color="${C.ink}" flood-opacity="0.25"/></filter>
</defs>
<rect width="${W}" height="${H}" fill="${C.paper}"/>
${body}
<rect x="10" y="10" width="${W - 20}" height="${H - 20}" rx="18" fill="none" stroke="${C.woodDark}" stroke-width="6"/>
<rect x="20" y="20" width="${W - 40}" height="${H - 40}" rx="12" fill="none" stroke="${C.line}" stroke-width="2"/>
<g filter="url(#soft)"><path d="M${W / 2 - 300} 26 H${W / 2 + 300} L${W / 2 + 280} 62 L${W / 2 + 300} 98 H${W / 2 - 300} L${W / 2 - 280} 62 Z" fill="${C.wood}" stroke="${C.woodDark}" stroke-width="3" stroke-linejoin="round"/></g>
${label(W / 2, 60, title, { size: 30, weight: 800, max: 60, halo: false })}
${label(W / 2, 86, subtitle, { size: 14, weight: 700, max: 90, fill: C.ink, halo: false })}
</svg>
`;
}

function compass(x, y) {
  return `<g transform="translate(${x} ${y})"><circle r="30" fill="${C.paper}" stroke="${C.woodDark}" stroke-width="2"/><path d="M0 -26 L7 0 L0 26 L-7 0 Z" fill="${C.red}" stroke="${C.ink}" stroke-width="1.5"/><path d="M0 0 L7 0 L0 26 Z" fill="${C.paperDark}"/><path d="M-26 0 L0 -6 L26 0 L0 6 Z" fill="${C.ink}" opacity="0.25"/>${label(0, -34, "N", { size: 14, weight: 800 })}</g>`;
}

function scatter(name, count, box, seed, scale, arg) {
  const rand = seeded(seed);
  let out = "";
  for (let i = 0; i < count; i += 1) {
    const x = box[0] + rand() * (box[2] - box[0]);
    const y = box[1] + rand() * (box[3] - box[1]);
    out += picto(name, Math.round(x), Math.round(y), (scale || 0.7) * (0.85 + rand() * 0.3), arg);
  }
  return out;
}

function route(points, options) {
  const o = Object.assign({ color: C.woodDark, width: 5, dash: "12 9" }, options);
  const d = points.map(function (p, i) { return (i === 0 ? "M" : "L") + p[0] + " " + p[1]; }).join(" ");
  return `<path d="${d}" fill="none" stroke="${C.paper}" stroke-width="${o.width + 5}" stroke-linecap="round" stroke-linejoin="round" opacity="0.8"/><path d="${d}" fill="none" stroke="${o.color}" stroke-width="${o.width}" stroke-dasharray="${o.dash}" stroke-linecap="round" stroke-linejoin="round"/>`;
}

function badge(x, y, text, color) {
  return `<g transform="translate(${x} ${y})"><circle r="15" fill="${color || C.red}" stroke="${C.ink}" stroke-width="2"/>${label(0, 5, text, { size: 15, weight: 800, fill: "#fff", halo: false })}</g>`;
}

function note(x, y, width, lines, options) {
  const o = Object.assign({ title: "", size: 13 }, options);
  const rows = [];
  if (o.title) rows.push({ text: o.title, size: 15, weight: 800, fill: C.ink });
  lines.forEach(function (line) {
    wrap(line, Math.floor(width / (o.size * 0.52))).forEach(function (part, i) {
      rows.push({ text: part, size: o.size, weight: 600, fill: C.inkSoft, indent: i > 0 });
    });
  });
  const height = 20 + rows.reduce(function (sum, row) { return sum + row.size * 1.35; }, 0);
  let cy = y + 18;
  const texts = rows.map(function (row) {
    const t = `<text x="${x + 14}" y="${cy + row.size * 0.4}" font-size="${row.size}" font-weight="${row.weight}" fill="${row.fill}">${esc(row.text)}</text>`;
    cy += row.size * 1.35;
    return t;
  }).join("");
  return `<g filter="url(#soft)"><rect x="${x}" y="${y}" width="${width}" height="${height}" rx="10" fill="${C.paper}" stroke="${C.line}" stroke-width="2"/></g>${texts}`;
}

// ---------- Carte du royaume ----------

const villages = Object.fromEntries(data.villages.map(function (v) { return [v.id, v]; }));
const dungeons = data.dungeons;

// Ordre du voyage, géographie et informations de région (tables et boss : docs/lore/05-scenario.md).
const REGIONS = [
  { id: "chatons", n: 1, x: 470, y: 560, icon: "house", tables: "Tables 2, 3 et 4", boss: "Roi des Souris", unlock: "Point de départ" },
  { id: "port", n: 2, x: 250, y: 560, icon: "lighthouse", tables: "Tables 5 et 6", boss: "Capitaine Pince-d'Or", unlock: "Table de 5 réussie" },
  { id: "grand-thon", n: 3, x: 140, y: 705, icon: "wreck", tables: "Tables 6 et 7", boss: "Octave le Gardien", unlock: "Phare rallumé" },
  { id: "collines", n: 4, x: 730, y: 590, icon: "windmill", tables: "Tables 7 et 8", boss: "Le Grand Grincheux", unlock: "Plans du Grand Thon" },
  { id: "foret", n: 5, x: 640, y: 330, icon: "bigtree", tables: "Tables 8 et 9", boss: "Le Gardien Mousseux", unlock: "Moulin des Engrenages exploré" },
  { id: "montagnes", n: 6, x: 905, y: 330, icon: "fortress", tables: "Tables 9 et 10", boss: "Rocambole le Gardien", unlock: "Vieille carte du Sanctuaire" },
  { id: "bibliotheque", n: 7, x: 1050, y: 175, icon: "library", tables: "Révision générale", boss: "Le Roi des Souris, sans vrai combat", unlock: "Grands Ouvrages terminés" }
];

function worldMap() {
  const body = [];
  // Mer à l'ouest et au sud-ouest, avec une baie pour le port.
  const coast = "M20 20 H330 Q300 120 340 220 Q300 300 330 380 Q360 440 320 480 Q300 520 330 600 Q360 660 300 720 Q260 760 280 780 H20 Z";
  body.push(`<path d="${coast}" fill="${C.sea}"/><path d="${coast}" fill="url(#waves)"/>`);
  body.push(`<path d="M330 20 Q300 120 340 220 Q300 300 330 380 Q360 440 320 480 Q300 520 330 600 Q360 660 300 720 Q260 760 280 780" fill="none" stroke="${C.sand}" stroke-width="10"/>`);
  // Prairies du centre et du sud.
  body.push(`<path d="M340 400 Q520 360 820 430 Q880 520 860 640 Q700 760 340 760 Z" fill="${C.grass}" opacity="0.7"/><path d="M340 400 Q520 360 820 430 Q880 520 860 640 Q700 760 340 760 Z" fill="url(#grassdots)"/>`);
  // Forêt au nord, montagnes au nord-est.
  body.push(`<path d="M420 210 Q560 160 780 220 Q820 320 760 420 Q600 450 450 410 Q390 320 420 210 Z" fill="${C.forest}" opacity="0.35"/>`);
  body.push(scatter("pine", 26, [440, 220, 770, 400], 7, 0.75));
  body.push(scatter("tree", 10, [450, 240, 760, 400], 11, 0.6));
  body.push(`<path d="M820 120 Q980 90 1170 130 V470 Q1040 460 900 430 Q820 330 820 120 Z" fill="${C.rock}" opacity="0.35"/>`);
  body.push(scatter("mountain", 18, [850, 260, 1160, 450], 5, 1.1));
  // Collines et moulins à l'est.
  body.push(`<path d="M640 650 Q700 600 760 650 M700 690 Q770 630 840 690 M760 560 Q810 520 860 560" fill="none" stroke="${C.grassDark}" stroke-width="4"/>`);
  body.push(picto("windmill", 815, 530, 0.8) + picto("windmill", 620, 690, 0.75));
  // Récifs de l'épave.
  body.push(picto("reef", 95, 660, 0.8) + picto("reef", 205, 745, 0.7) + picto("reef", 60, 740, 0.6));
  // Petits repères de lore.
  body.push(picto("bigtree", 410, 470, 0.7) + label(410, 510, "Arbre à Chat", { size: 12, max: 20 }));
  body.push(picto("lighthouse", 175, 500, 0.8));
  body.push(picto("lights", 560, 260, 1) + label(560, 290, "Lumières étranges", { size: 11, weight: 600, fill: C.inkSoft }));
  body.push(picto("bridge", 990, 400, 0.9) + label(990, 425, "Ponts suspendus", { size: 11, weight: 600, fill: C.inkSoft }));

  // Route du voyage, dans l'ordre des arcs.
  const pts = REGIONS.map(function (r) { return [r.x, r.y]; });
  body.push(route([pts[0], [360, 575], pts[1]]));
  body.push(route([pts[1], [190, 640], pts[2]], { color: C.blue, dash: "4 10" }));
  body.push(route([pts[2], [330, 700], [560, 650], pts[3]]));
  body.push(route([pts[3], [720, 470], pts[4]]));
  body.push(route([pts[4], [780, 360], pts[5]]));
  body.push(route([pts[5], [990, 260], pts[6]]));
  body.push(label(200, 676, "Par la mer", { size: 12, weight: 700, fill: C.blue, anchor: "start" }));

  REGIONS.forEach(function (r) {
    const v = villages[r.id];
    body.push(`<circle cx="${r.x}" cy="${r.y + 2}" r="32" fill="${C.paper}" stroke="${C.woodDark}" stroke-width="3" filter="url(#soft)"/>`);
    body.push(picto(r.icon, r.x, r.y + 2, 1));
    body.push(badge(r.x - 28, r.y - 26, String(r.n)));
    body.push(label(r.x, r.y + 52, v.name, { size: 16, weight: 800, max: 22 }));
    body.push(label(r.x, r.y + 52 + 18 * wrap(v.name, 22).length, r.tables, { size: 12, weight: 700, fill: C.inkSoft }));
  });

  body.push(compass(1110, 690));
  body.push(note(40, 120, 250, REGIONS.map(function (r) {
    return r.n + ". " + villages[r.id].shortName + " : " + dungeons[villages[r.id].dungeonId].name;
  }), { title: "Les donjons du voyage", size: 12 }));
  return frame("Le Royaume des Chatons", "Le voyage du héros, du Village des Chatons à la Grande Bibliothèque", body.join("\n"));
}

// ---------- Cartes de région ----------

const KIND_COLORS = {
  start: C.grassDark, victory: C.gold, boss: C.red, quiz: C.blue, quest: C.violet, treasure: C.orange,
  fight: "#d9734e", mouse: "#d9734e", magpie: "#d9734e", passage: C.rock, bridge: C.wood, clearing: C.grass, yarn: "#f39ac0"
};
const KIND_LABELS = [
  ["start", "Entrée"], ["quiz", "Défi de calcul"], ["fight", "Combat"], ["treasure", "Trésor"],
  ["quest", "Quête"], ["passage", "Passage"], ["boss", "Boss"], ["victory", "Victoire"]
];

function shopNames(village) {
  return village.shopIds.map(function (id) {
    const shop = data.shops.find(function (s) { return s.id === id; });
    return shop ? shop.name : id;
  });
}

// Plan du donjon : la grille et les portes de src/data.js.
function dungeonPlan(dungeonId, box) {
  const rooms = data.rooms.filter(function (r) { return r.dungeon === dungeonId; });
  const cols = Math.max.apply(null, rooms.map(function (r) { return r.x; })) + 1;
  const rows = Math.max.apply(null, rooms.map(function (r) { return r.y; })) + 1;
  const [x0, y0, x1, y1] = box;
  const head = 58;
  const cell = Math.min((x1 - x0 - 20) / cols, (y1 - y0 - head - 60) / rows);
  const size = cell * 0.78;
  const ox = x0 + (x1 - x0 - cell * cols) / 2;
  const oy = y0 + head + (y1 - y0 - head - 50 - cell * rows) / 2;
  const center = function (r) { return [ox + cell * (r.x + 0.5), oy + cell * (r.y + 0.5)]; };
  const out = [`<g filter="url(#soft)"><rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" rx="14" fill="#f6e3b8" stroke="${C.woodDark}" stroke-width="3"/></g>`];
  out.push(label((x0 + x1) / 2, y0 + 30, dungeons[dungeonId].name, { size: 19, weight: 800, max: 40 }));
  out.push(label((x0 + x1) / 2, y0 + 48, "Plan du donjon", { size: 12, weight: 700, fill: C.inkSoft }));
  const offsets = { east: [1, 0], west: [-1, 0], south: [0, 1], north: [0, -1] };
  rooms.forEach(function (r) {
    const [cx, cy] = center(r);
    r.doors.forEach(function (dir) {
      const [dx, dy] = offsets[dir];
      if (dx < 0 || dy < 0) return;
      out.push(`<path d="M${cx} ${cy} L${cx + dx * cell} ${cy + dy * cell}" stroke="${C.woodDark}" stroke-width="8" stroke-linecap="round"/>`);
    });
  });
  rooms.forEach(function (r) {
    const [cx, cy] = center(r);
    const fill = KIND_COLORS[r.kind] || C.paperDark;
    out.push(`<rect x="${cx - size / 2}" y="${cy - size / 2}" width="${size}" height="${size}" rx="10" fill="${C.paper}" stroke="${C.ink}" stroke-width="2"/>`);
    out.push(`<rect x="${cx - size / 2}" y="${cy - size / 2}" width="${size}" height="10" rx="5" fill="${fill}" stroke="${C.ink}" stroke-width="1.5"/>`);
    if (r.kind === "boss") out.push(picto("crown", cx + size / 2 - 6, cy - size / 2 + 2, 0.7));
    if (r.kind === "victory") out.push(picto("star", cx + size / 2 - 6, cy - size / 2 + 2, 0.6));
    const lines = wrap(r.name, Math.max(9, Math.floor(size / 7.4)));
    const fs = lines.length > 3 ? 10.5 : 12;
    out.push(label(cx, cy + 6 - (lines.length - 1) * fs * 0.58, r.name, { size: fs, weight: 700, max: Math.max(9, Math.floor(size / 7.4)), halo: false }));
  });
  // Légende des types de salle.
  const colWidth = (x1 - x0 - 32) / 4;
  KIND_LABELS.forEach(function (k, i) {
    const lx = x0 + 16 + (i % 4) * colWidth;
    const ly = y1 - 36 + Math.floor(i / 4) * 20;
    out.push(`<rect x="${lx}" y="${ly - 10}" width="12" height="12" rx="3" fill="${KIND_COLORS[k[0]]}" stroke="${C.ink}" stroke-width="1"/>`);
    out.push(`<text x="${lx + 18}" y="${ly}" font-size="12" font-weight="700" fill="${C.inkSoft}">${esc(k[1])}</text>`);
  });
  return out.join("");
}

// Décor et lieux de la partie village, par région. Coordonnées dans la zone 30..650 × 110..770.
const SCENES = {
  chatons: function (v) {
    const shops = shopNames(v);
    return {
      decor: `<rect x="22" y="104" width="640" height="676" fill="${C.grass}" opacity="0.8"/><rect x="22" y="104" width="640" height="676" fill="url(#grassdots)"/>`
        + `<path d="M22 560 Q200 520 330 470 Q420 430 520 330 Q580 260 662 240" fill="none" stroke="${C.sand}" stroke-width="26" stroke-linecap="round"/>`
        + `<ellipse cx="330" cy="470" rx="95" ry="58" fill="${C.sand}" stroke="${C.line}" stroke-width="3"/>`
        + scatter("tree", 3, [540, 720, 640, 770], 3, 0.8) + scatter("tree", 6, [480, 120, 650, 220], 9, 0.8),
      places: [
        { icon: "star", x: 330, y: 462, name: "Place du village", detail: "Décoration abîmée de la Fête des étoiles", scale: 1.2 },
        { icon: "market", x: 470, y: 560, name: "Marché", detail: shops.join(", "), detailMax: 30 },
        { icon: "tavern", x: 180, y: 380, name: v.tavern.name, detail: v.tavern.keeper },
        { icon: "school", x: 470, y: 400, name: data.classroom.name, detail: "Professeure Miaouline" },
        { icon: "workshop", x: 215, y: 600, name: data.workshop.name, detail: "Milo, la Grande Dépixelisation" },
        { icon: "forge", x: 300, y: 710, name: "Forge de Brindille" },
        { icon: "well", x: 120, y: 470, name: "Puits du village", scale: 1 },
        { icon: "house", x: 590, y: 470, name: "Boulangerie de Biscotte", arg: C.orange, max: 14 },
        { icon: "house", x: 595, y: 640, name: "Officine du Docteur Ronron", arg: C.forest, max: 14 },
        { icon: "house", x: 440, y: 690, name: "Bibliothèque de Madame Page", arg: C.violet, max: 16, detail: "Après l'arc 2" },
        { icon: "windmill", x: 95, y: 700, name: "Vieux moulin", detail: "S'arrête parfois" },
        { icon: "bigtree", x: 560, y: 220, name: "Arbre à Chat", detail: "À la lisière : le donjon", labelDy: 42 },
        { icon: "garden", x: 370, y: 230, name: "Jardin des Croquettes", detail: "Annexe de l'arbre, la Pie" },
        { icon: "chest", x: 250, y: 200, name: "Trésor Royal", detail: "Derrière la salle du Roi" }
      ],
      exits: [{ x: 40, y: 530, text: "← Port des Moustaches" }]
    };
  },
  port: function (v) {
    const shops = shopNames(v);
    return {
      decor: `<rect x="22" y="104" width="640" height="676" fill="${C.sea}"/><rect x="22" y="104" width="640" height="676" fill="url(#waves)"/>`
        + `<path d="M662 104 V780 H300 Q260 700 330 640 Q260 560 360 500 Q300 420 400 360 Q330 260 430 200 Q420 150 470 104 Z" fill="${C.sand}" stroke="${C.line}" stroke-width="3"/>`
        + `<path d="M662 104 V780 H380 Q350 700 420 640 Q360 560 450 500 Q400 420 490 360 Q430 260 520 200 Q520 150 560 104 Z" fill="${C.grass}" opacity="0.85"/>`
        + `<ellipse cx="150" cy="300" rx="70" ry="34" fill="${C.rock}" stroke="${C.ink}" stroke-width="2"/>`
        + picto("boat", 250, 560, 0.9) + picto("boat", 180, 700, 0.8),
      places: [
        { icon: "lighthouse", x: 150, y: 270, name: "Le phare", detail: "Éteint depuis le vol de sa Pelote", scale: 1.4, labelDy: 70 },
        { icon: "tavern", x: 520, y: 260, name: v.tavern.name, detail: v.tavern.keeper },
        { icon: "market", x: 560, y: 430, name: "Marché du port", detail: shops.join(", ") },
        { icon: "dock", x: 330, y: 600, name: data.quay.name, detail: "Matelot Bigorneau, la Cargaison de Pelotes" },
        { icon: "cave", x: 400, y: 410, name: "Grotte aux Perles" },
        { icon: "nest", x: 300, y: 300, name: "Nid de la Mouette rieuse" },
        { icon: "cave", x: 520, y: 600, name: "Crique des Moustaches", detail: "Le donjon, derrière le port" },
        { icon: "house", x: 600, y: 160, name: "Quartiers des pêcheurs", arg: C.blue }
      ],
      exits: [{ x: 640, y: 760, text: "Village des Chatons →", anchor: "end" }, { x: 40, y: 760, text: "← Récifs du Grand Thon", anchor: "start" }]
    };
  },
  "grand-thon": function (v) {
    const shops = shopNames(v);
    return {
      decor: `<rect x="22" y="104" width="640" height="676" fill="${C.sea}"/><rect x="22" y="104" width="640" height="676" fill="url(#waves)"/>`
        + scatter("reef", 6, [80, 130, 640, 240], 21, 0.9) + scatter("reef", 6, [40, 600, 460, 740], 23, 0.9)
        + `<path d="M140 360 Q330 300 560 380 Q600 470 520 560 Q330 600 160 540 Q100 450 140 360 Z" fill="${C.sand}" stroke="${C.line}" stroke-width="3"/>`,
      places: [
        { icon: "wreck", x: 350, y: 440, name: "Épave du Grand Thon", detail: "Navire marchand échoué sur les récifs", scale: 2.2, labelDy: 56 },
        { icon: "tavern", x: 200, y: 440, name: v.tavern.name, detail: v.tavern.keeper },
        { icon: "market", x: 500, y: 430, name: "Comptoirs de l'épave", detail: shops.join(", "), detailMax: 24 },
        { icon: "workshop", x: 360, y: 300, name: v.places[0].name, detail: "Mini-jeu des hublots" },
        { icon: "boat", x: 560, y: 650, name: "Barque du port", detail: "Retour vers le Port des Moustaches" },
        { icon: "reef", x: 140, y: 230, name: "Récifs", scale: 1.4 }
      ],
      exits: [{ x: 640, y: 750, text: "Route des Collines →", anchor: "end" }]
    };
  },
  collines: function (v) {
    const shops = shopNames(v);
    return {
      decor: `<rect x="22" y="104" width="640" height="676" fill="${C.grass}"/><rect x="22" y="104" width="640" height="676" fill="url(#grassdots)"/>`
        + `<path d="M22 300 Q160 220 300 300 T662 280 V104 H22 Z" fill="${C.grassDark}" opacity="0.35"/><path d="M22 560 Q200 470 380 560 T662 520 V780 H22 Z" fill="${C.grassDark}" opacity="0.25"/>`
        + `<path d="M22 470 Q220 430 330 470 T662 430" fill="none" stroke="${C.sand}" stroke-width="22" stroke-linecap="round"/>`
        + `<path d="M60 700 Q200 650 300 720 T560 700" fill="none" stroke="${C.seaDark}" stroke-width="10" opacity="0.6"/>`
        + scatter("windmill", 4, [60, 160, 640, 260], 17, 0.8),
      places: [
        { icon: "windmill", x: 540, y: 300, name: "Le Grand Moulin", detail: "Le Moulin des Engrenages, donjon", scale: 2, labelDy: 52 },
        { icon: "tavern", x: 150, y: 390, name: v.tavern.name, detail: v.tavern.keeper },
        { icon: "market", x: 330, y: 400, name: "Marché des Collines", detail: shops.join(", "), detailMax: 28 },
        { icon: "post", x: 330, y: 580, name: data.post.name, detail: "Livraisons de ferme en ferme" },
        { icon: "forge", x: 520, y: 560, name: "Ateliers des inventeurs", detail: "Envahis de chapardeurs" },
        { icon: "house", x: 140, y: 590, name: "Fermes et vergers", arg: C.orange }
      ],
      exits: [{ x: 40, y: 508, text: "← Route du Grand Thon", anchor: "start" }, { x: 640, y: 140, text: "Forêt Interdite ↑", anchor: "end" }]
    };
  },
  foret: function (v) {
    const shops = shopNames(v);
    return {
      decor: `<rect x="22" y="104" width="640" height="676" fill="${C.forest}" opacity="0.55"/>`
        + scatter("pine", 30, [90, 170, 650, 770], 31, 0.9) + scatter("tree", 14, [90, 170, 650, 770], 37, 0.8)
        + `<path d="M40 760 Q160 640 300 600 Q420 560 470 450 Q520 330 640 240" fill="none" stroke="${C.sand}" stroke-width="20" stroke-linecap="round" opacity="0.9"/>`
        + `<ellipse cx="300" cy="420" rx="160" ry="110" fill="${C.grass}" stroke="${C.grassDark}" stroke-width="3"/>`,
      places: [
        { icon: "bigtree", x: 560, y: 230, name: "Le Sanctuaire des Racines", detail: "Autour d'un arbre immense", scale: 1.6, labelDy: 52 },
        { icon: "tavern", x: 210, y: 370, name: v.tavern.name, detail: v.tavern.keeper },
        { icon: "market", x: 390, y: 380, name: "Marché de la clairière", detail: shops.join(", "), detailMax: 24 },
        { icon: "post", x: 300, y: 500, name: v.places[0].name, detail: "Livraisons par les sentiers" },
        { icon: "ruins", x: 140, y: 620, name: "Ruines des premiers bâtisseurs" },
        { icon: "bridge", x: 470, y: 600, name: "Pont de racines" },
        { icon: "lights", x: 130, y: 210, name: "Lumières entre les arbres", scale: 1.6 }
      ],
      exits: [{ x: 50, y: 740, text: "↓ Collines des Moulins", anchor: "start" }, { x: 640, y: 140, text: "Montagnes →", anchor: "end" }]
    };
  },
  montagnes: function (v) {
    const shops = shopNames(v);
    return {
      decor: `<rect x="22" y="104" width="640" height="676" fill="${C.rock}" opacity="0.45"/>`
        + scatter("mountain", 12, [100, 150, 440, 300], 41, 1.5)
        + `<path d="M22 720 L180 600 L320 640 L480 500 L662 560 V780 H22 Z" fill="${C.grassDark}" opacity="0.35"/>`
        + `<path d="M80 740 L160 650 L120 590 L260 540 L220 470 L380 430 L340 360 L520 320" fill="none" stroke="${C.sand}" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/>`
        + `<path d="M60 460 H620 M60 600 H620" stroke="${C.rockDark}" stroke-width="2" stroke-dasharray="6 8" opacity="0.6"/>`
        + label(612, 455, "Quartier supérieur", { size: 11, anchor: "end", fill: C.inkSoft }) + label(612, 595, "Quartier du bas", { size: 11, anchor: "end", fill: C.inkSoft }),
      places: [
        { icon: "fortress", x: 540, y: 250, name: "La Forteresse des Sommets", detail: "Les Grands Ouvrages, donjon", scale: 1.6, labelDy: 46 },
        { icon: "tavern", x: 180, y: 400, name: v.tavern.name, detail: v.tavern.keeper },
        { icon: "market", x: 400, y: 390, name: "Marché suspendu", detail: shops.join(", "), detailMax: 26 },
        { icon: "lift", x: 300, y: 520, name: v.places[0].name, detail: "Chargements entre les niveaux" },
        { icon: "broken", x: 480, y: 540, name: "Le vieux pont effondré" },
        { icon: "quarry", x: 150, y: 660, name: "Ancienne carrière" },
        { icon: "house", x: 110, y: 530, name: "Village suspendu", arg: C.rockDark }
      ],
      exits: [{ x: 50, y: 760, text: "← Forêt Interdite", anchor: "start" }, { x: 640, y: 140, text: "Grande Bibliothèque →", anchor: "end" }]
    };
  },
  bibliotheque: function (v) {
    const shops = shopNames(v);
    return {
      decor: `<rect x="22" y="104" width="640" height="676" fill="${C.paperDark}" opacity="0.7"/>`
        + scatter("mountain", 8, [110, 130, 650, 200], 51, 1.2)
        + `<rect x="90" y="230" width="500" height="470" rx="20" fill="${C.paper}" stroke="${C.woodDark}" stroke-width="4"/>`
        + `<path d="M110 250 H570" stroke="${C.line}" stroke-width="3" stroke-dasharray="2 10"/>`,
      places: [
        { icon: "library", x: 340, y: 300, name: "Les Archives de la Grande Tricoteuse", detail: "Le donjon : une salle par famille de savoir", scale: 1.6, labelDy: 46, max: 26 },
        { icon: "book", x: 190, y: 450, name: v.tavern.name, detail: v.tavern.keeper },
        { icon: "market", x: 490, y: 450, name: "Comptoirs des Archives", detail: shops.join(", "), detailMax: 24 },
        { icon: "window", x: 340, y: 500, name: v.places[0].name, detail: "Vitraux à reconstituer" },
        { icon: "house", x: 340, y: 620, name: data.salon.name, detail: data.salon.keeper, arg: C.red },
        { icon: "house", x: 340, y: 390, name: data.house.name, detail: data.house.keeper, arg: C.forest },
        { icon: "star", x: 190, y: 620, name: "Salle secrète d'Ariane", detail: "Plans et symboles", arg: C.violet },
        { icon: "book", x: 490, y: 620, name: "Livre des Multiplications", detail: "Ses dernières pages" }
      ],
      exits: [{ x: 50, y: 760, text: "← Montagnes des Bâtisseurs", anchor: "start" }]
    };
  }
};

function regionMap(region) {
  const v = villages[region.id];
  const scene = SCENES[region.id](v);
  const body = [];
  body.push(`<clipPath id="scene"><rect x="22" y="104" width="640" height="676" rx="0"/></clipPath>`);
  body.push(`<g clip-path="url(#scene)">${scene.decor}</g>`);
  body.push(`<path d="M662 104 V780" stroke="${C.woodDark}" stroke-width="3"/>`);
  scene.places.forEach(function (p) { body.push(place(p)); });
  scene.exits.forEach(function (e) {
    body.push(label(e.x, e.y, e.text, { size: 14, weight: 800, anchor: e.anchor || "start", fill: C.woodDark, max: 40 }));
  });
  body.push(badge(56, 140, String(region.n)));
  body.push(dungeonPlan(v.dungeonId, [690, 120, 1170, 600]));
  body.push(note(690, 618, 480, [
    "« " + v.welcome + " »",
    region.tables,
    "Boss : " + region.boss,
    "Ouverture : " + region.unlock,
    "Marché : " + v.marketText
  ], { title: v.name }));
  return frame(v.name, "Région " + region.n + " sur 7 · " + dungeons[v.dungeonId].name, body.join("\n"));
}

// ---------- Écriture ----------

fs.mkdirSync(OUT, { recursive: true });
const files = [["00-royaume.svg", worldMap()]];
REGIONS.forEach(function (r) {
  files.push([String(r.n).padStart(2, "0") + "-" + r.id + ".svg", regionMap(r)]);
});
files.forEach(function (f) {
  fs.writeFileSync(path.join(OUT, f[0]), f[1], "utf8");
  console.log(f[0]);
});
