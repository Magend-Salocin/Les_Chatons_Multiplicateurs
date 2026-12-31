// Dessine les cartes du royaume des territoires qui n'ont pas de portrait, dans src/minijeux/cartes/images/.
// Usage : node tools/dessiner_cartes.js
// Pour remplacer un dessin par une illustration, retirer sa ligne de DRAWINGS et changer image dans catalog.js.
"use strict";

const fs = require("node:fs");
const path = require("node:path");

const OUT = path.join(__dirname, "..", "src", "minijeux", "cartes", "images");
const INK = "#3b2415";

function eyes(color, y) {
  return `<g fill="#fff" stroke="${INK}" stroke-width="2.5"><ellipse cx="48" cy="${y}" rx="9.5" ry="11"/><ellipse cx="82" cy="${y}" rx="9.5" ry="11"/></g>
<g fill="${color}"><ellipse cx="49" cy="${y + 1}" rx="7" ry="8.500"/><ellipse cx="81" cy="${y + 1}" rx="7" ry="8.500"/></g>
<g fill="#1d120b"><ellipse cx="50" cy="${y + 1}" rx="4" ry="6.500"/><ellipse cx="80" cy="${y + 1}" rx="4" ry="6.500"/></g>
<g fill="#fff"><circle cx="47" cy="${y - 3}" r="2.800"/><circle cx="77" cy="${y - 3}" r="2.800"/></g>`;
}

const SMILE = `<path d="M65 67c-1 5-7 6-10 2M65 67c1 5 7 6 10 2" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>`;
const WHISKERS = `<path d="M34 65l-15-3M34 71l-14 4M96 65l15-3M96 71l14 4" stroke="${INK}" stroke-width="1.8" stroke-linecap="round" opacity=".7"/>`;
const NOSE = `<path d="M61 62h8l-4 4.5z" fill="#e2736e" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>`;
const HEAD = "M65 18c24 0 38 14 38 33S88 84 65 84 27 70 27 51s14-33 38-33z";

function outline(content) {
  return `<g stroke="${INK}" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round">${content}</g>`;
}

function body(color) {
  return `<path d="M27 112c0-22 15-33 38-33s38 11 38 33z" fill="${color}"/>`;
}

// options : fur (pelage), light (museau), cloth (vêtement), eye (yeux).
const SPECIES = {
  cat: function (o) {
    return outline(body(o.cloth) + `<path d="M33 40 32 8c10 2 19 8 24 15zM97 40l1-32c-10 2-19 8-24 15z" fill="${o.fur}"/><path d="M38 28l-1-12c5 2 9 5 12 9zM92 28l1-12c-5 2-9 5-12 9z" fill="#f2a7a7" stroke="none"/><path d="${HEAD}" fill="${o.fur}"/>`) +
      `<path d="M65 21v10M56 23l2 8M74 23l-2 8M31 50l8 2M99 50l-8 2" stroke="${INK}" stroke-width="3.5" stroke-linecap="round" opacity=".3"/><ellipse cx="65" cy="68" rx="17" ry="11" fill="${o.light}"/>` + eyes(o.eye, 52) + NOSE + SMILE + WHISKERS;
  },
  mouse: function (o) {
    return outline(body(o.cloth) + `<circle cx="30" cy="28" r="19" fill="${o.fur}"/><circle cx="100" cy="28" r="19" fill="${o.fur}"/><g fill="#f4b3b0" stroke="none"><circle cx="30" cy="29" r="11"/><circle cx="100" cy="29" r="11"/></g><path d="M65 22c21 0 35 13 35 31S84 84 65 84 30 71 30 53s14-31 35-31z" fill="${o.fur}"/>`) +
      `<ellipse cx="65" cy="69" rx="16" ry="11" fill="${o.light}"/>` + eyes(o.eye, 53) + `<circle cx="65" cy="63" r="4.500" fill="#e2736e" stroke="${INK}" stroke-width="1.800"/>` + SMILE + `<path d="M61 73h8v6h-8z" fill="#fff" stroke="${INK}" stroke-width="1.800"/>` + WHISKERS;
  },
  bird: function (o) {
    return outline(body(o.fur) + `<path d="M24 100c-10-14-6-28 6-32l8 30zM106 100c10-14 6-28-6-32l-8 30z" fill="${o.cloth}"/><path d="M58 20c-4-8 0-14 6-16 0 5 3 7 8 6-2 4-3 7-3 10z" fill="${o.fur}"/><path d="${HEAD}" fill="${o.fur}"/>`) +
      `<ellipse cx="65" cy="66" rx="24" ry="14" fill="${o.light}"/>` + eyes(o.eye, 48) + outline(`<path d="M52 62q13-9 26 0l-13 17z" fill="#f0a32b"/><path d="M54 64q11 4 22 0" fill="none" stroke-width="2.400"/>`);
  },
  octopus: function (o) {
    return outline(`<path d="M30 66C14 72 12 92 22 98c4-8 10-8 13-3 4 6 11 6 14 0 4 6 11 6 16 0 5 6 12 6 16 0 3 6 10 6 14 0 3-5 9-5 13 3 10-6 8-26-8-32z" fill="${o.fur}"/><path d="M65 10c26 0 40 18 40 38S89 82 65 82 25 68 25 48s14-38 40-38z" fill="${o.fur}"/>`) +
      `<g fill="${o.light}"><circle cx="44" cy="26" r="5"/><circle cx="58" cy="19" r="3.500"/><circle cx="88" cy="28" r="4"/></g>` + eyes(o.eye, 50) + SMILE;
  },
  fish: function (o) {
    return outline(`<path d="M22 44C8 34 6 46 10 54c-4 8 0 18 12 10zM108 44c14-10 16 2 12 10 4 8 0 18-12 10zM52 16l13-12 13 12z" fill="${o.cloth}"/><circle cx="65" cy="54" r="42" fill="${o.fur}"/><path d="M27 30l-7-6M35 20l-4-8M103 30l7-6M95 20l4-8M30 80l-7 6M100 80l7 6" fill="none"/>`) +
      `<path d="M29 66c8 18 20 28 36 28s28-10 36-28c-20 8-52 8-72 0z" fill="${o.light}"/>` + eyes(o.eye, 48) + outline(`<ellipse cx="65" cy="70" rx="7" ry="5" fill="#e2736e"/>`);
  },
  seahorse: function (o) {
    return outline(`<path d="M46 82c-8 8-6 18 2 24h38c4-10 2-18-4-26z" fill="${o.fur}"/><path d="M42 24 34 8l14 6 6-12 11 11L76 2l6 12 14-6-8 16z" fill="${o.cloth}"/><path d="M65 18c24 0 38 12 38 30S90 78 65 78 27 66 27 48s14-30 38-30z" fill="${o.fur}"/><path d="M52 62h26v18c0 8-26 8-26 0z" fill="${o.light}"/>`) +
      `<g fill="${INK}"><circle cx="60" cy="79" r="2"/><circle cx="70" cy="79" r="2"/></g>` + eyes(o.eye, 46);
  },
  sprite: function (o) {
    return outline(`<path d="M30 112c-2-20 12-32 35-32s37 12 35 32z" fill="${o.cloth}"/><path d="M65 20C58 8 46 6 40 10c4 8 14 12 25 10zM65 20c4-14 16-18 25-14-3 9-13 15-25 14z" fill="${o.cloth}"/><path d="M65 18c25 0 40 12 40 34 0 20-18 34-40 34S25 72 25 52c0-22 15-34 40-34z" fill="${o.fur}"/>`) +
      `<path d="M35 38q7-6 13-3M95 38q-7-6-13-3" fill="none" stroke="${INK}" stroke-width="2.400" stroke-linecap="round"/><g fill="#f2a7a7" opacity=".75"><circle cx="36" cy="66" r="6"/><circle cx="94" cy="66" r="6"/></g>` + eyes(o.eye, 52) + SMILE;
  }
};

// Accessoires, posés sur la tête ou au cou.
const HATS = {
  sailor: (c) => `<path d="M40 20c0-14 50-14 50 0l-4 8H44z" fill="#fff"/><path d="M42 21h46v8H42z" fill="${c}"/><circle cx="65" cy="6" r="4.500" fill="${c}"/>`,
  chef: (c) => `<path d="M46 26C34 22 36 8 48 9c2-9 32-9 34 0 12-1 14 13 2 17z" fill="#fff"/><path d="M45 23h40v8H45z" fill="${c}"/>`,
  cap: (c) => `<path d="M38 27c0-24 54-24 54 0z" fill="${c}"/><path d="M36 27h62c6 0 6 7 0 7H42z" fill="${c}"/>`,
  top: (c) => `<path d="M46 24V1h38v23z" fill="${c}"/><path d="M47 14h36v8H47z" fill="#d6457a"/><path d="M34 23h62v7H34z" fill="${c}"/>`,
  wool: (c) => `<path d="M34 32c0-28 62-28 62 0z" fill="${c}"/><path d="M32 28h66v9H32z" fill="#fff"/><circle cx="65" cy="6" r="6.500" fill="#fff"/>`,
  straw: (c) => `<path d="M46 22c0-20 38-20 38 0z" fill="#f3d27a"/><path d="M26 24q39-10 78 0-39 14-78 0z" fill="#f3d27a"/><path d="M46 17q19-6 38 0v5q-19-5-38 0z" fill="${c}"/>`,
  goggles: (c) => `<path d="M30 30q35-14 70 0" fill="none" stroke-width="6"/><circle cx="50" cy="25" r="10" fill="${c}"/><circle cx="80" cy="25" r="10" fill="${c}"/>`,
  flower: (c) => `<g fill="${c}"><circle cx="84" cy="14" r="6"/><circle cx="95" cy="20" r="6"/><circle cx="92" cy="32" r="6"/><circle cx="80" cy="32" r="6"/><circle cx="75" cy="21" r="6"/></g><circle cx="85" cy="24" r="5.500" fill="#ffd24a"/>`,
  leaf: (c) => `<path d="M64 20C52 0 34 6 32 10c8 14 20 16 32 10zM66 20C72-2 94 0 98 8c-8 14-20 18-32 12z" fill="${c}"/>`,
  mushroom: (c) => `<path d="M30 28c2-34 68-34 70 0-20 8-50 8-70 0z" fill="${c}"/><g fill="#fff" stroke="none"><circle cx="50" cy="16" r="5"/><circle cx="68" cy="9" r="4"/><circle cx="82" cy="19" r="5"/></g>`,
  scarf: (c) => `<path d="M33 80c18 11 46 11 64 0l3 9c-20 12-50 12-70 0z" fill="${c}"/><path d="M84 88l14 14-15 2z" fill="${c}"/>`,
  bow: (c) => `<path d="M65 86 46 76v20zM65 86l19-10v20z" fill="${c}"/><circle cx="65" cy="86" r="5" fill="${c}"/>`,
  quill: (c) => `<path d="M84 34C82 14 96 0 112 2c0 16-10 28-26 30z" fill="${c}"/><path d="M80 40 104 10" fill="none" stroke-width="2.400"/>`,
  nurse: (c) => `<path d="M44 26c-4-18 46-18 42 0z" fill="#fff"/><path d="M65 23c-10-6-6-13 0-9 6-4 10 3 0 9z" fill="${c}"/>`,
  candle: (c) => `<path d="M58 22V8h14v14z" fill="#fff6e6"/><path d="M65 8c-6-5 0-9 0-13 5 5 5 9 0 13z" fill="${c}"/><path d="M50 21h30v6H50z" fill="#c98a1c"/>`,
  yarn: (c) => `<circle cx="65" cy="13" r="13" fill="${c}"/><path d="M54 8q12 0 20 12M58 3q12 2 17 12M53 15q8 0 14 9" fill="none" stroke-width="2"/>`,
  rope: (c) => `<path d="M32 30q33-16 66 0" fill="none" stroke-width="11"/><path d="M32 30q33-16 66 0" fill="none" stroke="${c}" stroke-width="6"/>`,
  band: (c) => `<path d="M29 36q36-16 72 0l-1-9q-35-15-70 0z" fill="${c}"/><path d="M99 30l16-8-3 17z" fill="${c}"/>`
};

const GREEN = "#79b84a";
const BLUE = "#4aa3c9";
const AMBER = "#e0a526";

// [espèce, pelage, museau, vêtement, yeux, accessoires : [nom, couleur]…]
const DRAWINGS = {
  "sardinette": ["cat", "#f2c48a", "#fff6e6", "#3f7fb5", GREEN, ["straw", "#3f7fb5"]],
  "bobine": ["cat", "#f6e7d2", "#fff", "#c9578a", BLUE, ["yarn", "#e46a8f"], ["bow", "#c9578a"]],
  "souris-mosaique": ["mouse", "#b9a5cf", "#f3ecfa", "#46c2b4", BLUE, ["cap", "#e0a526"]],
  "souris-chapeau": ["mouse", "#a39a94", "#f1ebe4", "#5d3f6f", AMBER, ["top", "#3b3550"]],
  "perlette": ["cat", "#cfd9e6", "#fff", "#2f8f8a", BLUE, ["goggles", "#9fe0ee"]],
  "ficelle": ["cat", "#a9714a", "#f4dfc4", "#e8b26a", GREEN, ["rope", "#e8c07a"]],
  "vigie": ["cat", "#8c98a8", "#eceff4", "#3f7fb5", AMBER, ["sailor", "#3f7fb5"]],
  "souris-quai": ["mouse", "#8e8078", "#eee4da", "#3f7fb5", GREEN, ["band", "#d5483c"]],
  "petit-poulpe": ["octopus", "#f09a8c", "#ffd3c9", "#f09a8c", BLUE, ["sailor", "#d5483c"]],
  "moussaillon": ["cat", "#f4a950", "#fff6e6", "#ffffff", BLUE, ["sailor", "#d5483c"], ["scarf", "#d5483c"]],
  "bulle": ["fish", "#f6d365", "#fffbe6", "#f0a03c", BLUE],
  "louche": ["cat", "#6f625a", "#e9dccd", "#ffffff", AMBER, ["chef", "#3f7fb5"]],
  "souris-cale": ["mouse", "#77808c", "#e4e8ee", "#7a5230", AMBER, ["wool", "#8a5a3a"]],
  "hippolyte": ["seahorse", "#7fc9a8", "#c9efdc", "#f0a03c", AMBER],
  "soudure": ["cat", "#d99560", "#fff0dd", "#5f6f80", BLUE, ["goggles", "#ffd24a"], ["scarf", "#d5483c"]],
  "epi": ["cat", "#f7dc9a", "#fffaf0", "#79a850", GREEN, ["straw", "#79a850"]],
  "souris-levure": ["mouse", "#f1e6d6", "#ffffff", "#e8b26a", BLUE, ["chef", "#e8b26a"]],
  "corbeau": ["bird", "#4b4a63", "#7d7c9c", "#35344a", AMBER, ["scarf", "#e0a526"]],
  "ressort": ["cat", "#b8b3ad", "#f5f2ee", "#c9803a", GREEN, ["cap", "#5f6f80"]],
  "girouette": ["cat", "#ffffff", "#fff3e4", "#6fb7dc", BLUE, ["band", "#6fb7dc"]],
  "racinette": ["sprite", "#f0a05a", "#f0a05a", "#5cae48", GREEN],
  "souris-racines": ["mouse", "#a8825f", "#f0dfc9", "#5cae48", GREEN, ["mushroom", "#d5483c"]],
  "copeau": ["cat", "#c98a55", "#f9e6cc", "#4f7f4a", AMBER, ["cap", "#4f7f4a"]],
  "fondue": ["cat", "#fbe3a8", "#fffaf0", "#d5483c", BLUE, ["chef", "#d5483c"]],
  "souris-neiges": ["mouse", "#e4edf5", "#ffffff", "#6f9fd0", BLUE, ["wool", "#6f9fd0"]],
  "edelweiss": ["cat", "#d7cfe8", "#ffffff", "#8a6fb5", GREEN, ["flower", "#ffffff"]],
  "choucas": ["bird", "#3f4a5c", "#8b9bb0", "#2d3543", BLUE, ["wool", "#d5483c"]],
  "cordee": ["cat", "#9a8f86", "#f1ebe4", "#d5483c", GREEN, ["band", "#d5483c"], ["scarf", "#e8c07a"]],
  "tisane": ["cat", "#f8efe2", "#ffffff", "#8fc6b0", GREEN, ["nurse", "#d5483c"]],
  "souris-encre": ["mouse", "#5a6288", "#cfd4ea", "#2f3557", AMBER, ["quill", "#ffffff"]],
  "veilleuse": ["cat", "#8d7a9c", "#efe6f5", "#4b3b63", AMBER, ["candle", "#ffb52e"]],
  "plume": ["cat", "#e9c9a4", "#fffaf0", "#7a4b36", BLUE, ["quill", "#46c2b4"], ["bow", "#46c2b4"]]
};

Object.keys(DRAWINGS).forEach(function (id) {
  const [species, fur, light, cloth, eye, ...hats] = DRAWINGS[id];
  const accessories = hats.map(function (hat) { return HATS[hat[0]](hat[1]); }).join("");
  const drawing = SPECIES[species]({ fur: fur, light: light, cloth: cloth, eye: eye });
  // viewBox : une marge en haut pour les chapeaux.
  fs.writeFileSync(path.join(OUT, id + ".svg"), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -8 130 108">\n${drawing}\n<g stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">${accessories}</g>\n</svg>\n`);
});
console.log(Object.keys(DRAWINGS).length + " dessins écrits dans " + path.relative(process.cwd(), OUT));
