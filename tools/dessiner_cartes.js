// Dessine les 102 cartes du royaume des territoires dans src/minijeux/cartes/images/ : un personnage devant le lieu où il vit.
// Usage : node tools/dessiner_cartes.js [identifiant…]
// Les personnages, leurs tenues et leurs lieux se règlent dans tools/cartes/personnages.js.
"use strict";

const fs = require("node:fs");
const path = require("node:path");
const catalog = require("../src/minijeux/cartes/catalog.js");
const KittenDrawing = require("../src/chaton/drawings.js");
const gear = require("../src/chaton/gear.js");
const decors = require("./cartes/decors.js");
const objects = require("./cartes/objets.js");
const animals = require("./cartes/animaux.js");
const characters = require("./cartes/personnages.js");

const OUT = path.join(__dirname, "..", "src", "minijeux", "cartes", "images");
// Du chapeau à la taille : le visage reste lisible sur une petite carte.
const PLACE = { x: 74, y: 22, scale: 0.84 };

function heldObject(figure) {
  return figure.object && (objects[figure.object] || gear.HELD[figure.object]);
}

function drawFigure(figure) {
  const place = Object.assign({}, PLACE, figure);
  let content;
  if (figure.creature) {
    content = `<g stroke-linejoin="round" stroke-linecap="round">${animals.drawCreature(Object.assign({}, figure, { held: heldObject(figure) }))}</g>`;
  } else {
    const parts = Object.assign({}, animals.PARTS[figure.animal]);
    if (figure.fur) parts.fur = figure.fur;
    if (figure.object) parts.held = heldObject(figure);
    if (figure.hardHat) {
      const onHead = parts.onHead;
      parts.onHead = (kit) => onHead(kit) + animals.hardHat(kit);
    }
    content = KittenDrawing.draw(figure.look, { fragment: true, shadow: false, mood: figure.mood, parts });
  }
  return `<g transform="translate(${place.x} ${place.y}) scale(${place.scale})">${content}</g>`;
}

// Retire ce qui ne sert qu'aux animations, et ce qui changerait d'une génération à l'autre.
function compact(svg) {
  const ids = new Map();
  return svg
    .replace(/ (?:class|style)="[^"]*"/g, "")
    .replace(/kitten-\d+|(?<=["#])k(?=-clip-)/g, (id) => ids.get(id) || ids.set(id, "c" + ids.size).get(id))
    .replace(/-?\d+\.\d{2,}/g, (number) => String(Math.round(number * 100) / 100))
    .replace(/>\s+</g, "><").replace(/\n\s*/g, " ");
}

function drawCard(id) {
  const character = characters[id];
  const halo = '<radialGradient id="halo"><stop offset="0" stop-color="#fffdf2" stop-opacity=".7"/><stop offset="1" stop-color="#fffdf2" stop-opacity="0"/></radialGradient><ellipse cx="250" cy="230" rx="230" ry="215" fill="url(#halo)"/>';
  return compact(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 440" width="500" height="440">${decors.draw(character.scene)}${halo}${(character.group || [character]).map(drawFigure).join("")}</svg>\n`);
}

const wanted = process.argv.length > 2 ? process.argv.slice(2) : catalog.CARDS.map((card) => card.id);
wanted.forEach((id) => fs.writeFileSync(path.join(OUT, "carte-" + id + ".svg"), drawCard(id)));
console.log(wanted.length + " cartes dessinées dans " + path.relative(process.cwd(), OUT));
