// Les autres habitants des cartes. Même trait et même repère que le chaton (tête vers y = 220, pieds vers y = 564).
// PARTS : pièces posées sur le corps du chaton, pour les animaux habillés. CREATURES : animaux dessinés en entier.
"use strict";

const { INK, GOLD, LINEN, dark, light, line, patch, brush, mirror, circlePath, createShaper } = require("../../src/chaton/base.js");
const { EYES, drawEye } = require("../../src/chaton/face.js");
const catalog = require("../../src/chaton/catalog.js");
const gear = require("../../src/chaton/gear.js");
const clothes = require("../../src/chaton/clothes.js");

const PINK = "#eba084";
const range = (count, draw) => Array.from({ length: count }, (unused, index) => draw(index)).join("");

// Même recul que l'oreille du fond du chaton.
const placeEar = (side, content) => side === "near" ? content : `<g transform="matrix(-.86 0 0 1 392 2)">${content}</g>`;
const ear = (shape, inner, tip) => (kit, side) => placeEar(side, kit.shape(shape, kit.fur.color, tip ? tip(kit) : "") + patch(inner, PINK));
const tail = (d, details) => (kit) => mirror(kit.shape(d, kit.fur.color, details ? details(kit) : ""));

const TEETH = (kit) => kit.shape("M222 288H248V306Q235 312 222 306Z", "#ffffff", line("M235 288V308", 3), 4);
const FACE_EAR = "M88 196C40 176 24 112 62 78C104 46 168 74 176 140Z";
const FACE_EAR_INNER = "M94 176C62 158 52 116 76 96C104 78 146 98 154 138Z";
const SMALL_EAR = "M92 190C66 160 70 112 104 106C140 102 168 122 176 142Z";
const SMALL_EAR_INNER = "M104 172C88 152 92 128 112 124C134 122 148 134 154 146Z";

const mouse = (tailColor) => ({
  ear: ear(FACE_EAR, FACE_EAR_INNER),
  tail: () => mirror(line("M250 494C330 520 372 470 352 416C336 372 380 340 400 372", 20) + line("M250 494C330 520 372 470 352 416C336 372 380 340 400 372", 9, tailColor || PINK)),
  onHead: TEETH
});

// Cornes de chèvre, de bélier ou de bouquetin, une de chaque côté.
const horns = (near, far, color, rings) => (kit) => kit.shape(far, color, line(rings[1], 5, dark(color, 0.35))) + kit.shape(near, color, line(rings[0], 5, dark(color, 0.35)));
const DROOP_EAR = "M96 214C54 196 14 214 4 246C32 268 76 258 104 238Z";
const DROOP_INNER = "M88 222C60 212 34 224 24 242C46 252 72 246 90 236Z";
const droopEar = (kit, side) => side === "near" ? kit.shape(DROOP_EAR, kit.fur.color) + patch(DROOP_INNER, PINK) : `<g transform="matrix(-.8 0 0 1 396 0)">${kit.shape(DROOP_EAR, kit.fur.color) + patch(DROOP_INNER, PINK)}</g>`;
const beard = (color) => (kit) => kit.shape("M206 316C204 344 220 372 240 384C250 366 262 344 258 314Q232 328 206 316Z", color, line("M226 330Q228 350 238 366M242 328Q244 346 242 358", 3, dark(color, 0.3)));
const BACK_HORNS = {
  near: "M160 132C150 84 110 48 62 52C88 66 112 100 118 146Z", far: "M238 128C246 82 288 46 336 54C312 66 288 98 284 138Z",
  rings: ["M146 104L118 112M126 80L102 92M102 64L84 74", "M252 100L282 110M272 78L298 90M298 62L316 74"]
};
const CURLED_HORNS = {
  near: "M150 140C110 100 26 116 16 188C8 250 74 278 104 244C126 214 96 184 74 204C62 216 76 230 86 224C78 240 48 232 48 200C50 156 104 146 136 172Z",
  far: "M262 134C306 98 380 118 386 186C390 244 334 270 308 240C290 214 314 188 334 204C344 214 334 228 324 222C332 236 356 228 356 200C354 160 308 146 280 168Z",
  rings: ["M112 122L116 152M72 126L82 160M34 154L58 174M18 200L48 202M40 246L60 226", "M298 116L298 150M338 128L326 160M370 156L348 176M386 200L356 202M362 242L344 226"]
};
const ANTLER_HORNS = {
  near: "M166 130C164 70 130 10 60 -8C86 24 104 74 116 148Z", far: "M232 126C236 68 274 10 340 -4C314 26 298 72 288 140Z",
  rings: ["M160 96L114 108M150 66L104 78M134 38L92 48M110 14L78 20", "M238 92L288 102M250 62L300 74M268 34L310 44M292 12L322 18"]
};

// Piquants en éventail derrière le corps.
const quills = (kit) => {
  const spikes = Array.from({ length: 23 }, (unused, index) => {
    const angle = (150 + index * 11) * Math.PI / 180;
    const point = (shift, radius) => `${(178 + Math.cos(angle + shift) * radius).toFixed(0)} ${(290 + Math.sin(angle + shift) * radius * 1.12).toFixed(0)}`;
    return `L${point(-0.09, 168)}L${point(0, 214 + (index % 2) * 14)}`;
  }).join("");
  return kit.shape("M60 480" + spikes + "L330 480Z", "#7a5638", brush(Array.from({ length: 13 }, (unused, index) => {
    const angle = (160 + index * 19) * Math.PI / 180;
    const x = 178 + Math.cos(angle) * 150, y = 290 + Math.sin(angle) * 165;
    return [Math.round(x), Math.round(y), Math.round(x + Math.cos(angle) * 20 + 3), Math.round(y + Math.sin(angle) * 20), Math.round(x + Math.cos(angle) * 46), Math.round(y + Math.sin(angle) * 46), 7];
  }), "#e8cfa4"));
};

const WOOL = (x, y, r, count) => "M" + Array.from({ length: count }, (unused, index) => {
  const point = (step) => `${(x + Math.cos(step * 2 * Math.PI / count) * r[0]).toFixed(0)} ${(y + Math.sin(step * 2 * Math.PI / count) * r[1]).toFixed(0)}`;
  return (index ? "" : point(0)) + `A${(r[0] * 3.4 / count).toFixed(0)} ${(r[1] * 3.4 / count).toFixed(0)} 0 0 1 ${point(index + 1)}`;
}).join("") + "Z";

const FOX_TAIL = "M250 476C300 486 322 452 304 404C286 346 320 280 390 262C384 284 396 292 404 306C428 352 420 420 392 462C360 512 310 526 250 512Q222 494 250 476Z";
const SQUIRREL_TAIL = "M246 470C300 486 310 440 290 390C262 316 270 210 340 190C412 172 448 236 418 282C398 308 372 292 376 268C348 296 396 344 408 404C418 480 340 534 250 512Q222 494 246 470Z";

const PARTS = {
  mouse: mouse(),
  vole: Object.assign(mouse("#a8765a"), { ear: ear(SMALL_EAR, SMALL_EAR_INNER) }),
  fox: {
    fur: { color: "#e8792f", mark: "#5a3325", light: "#fff3e0" },
    marks: {
      ear: patch("M60 40H200V100H60Z", "#5a3325"),
      cheek: patch("M40 236C90 232 136 254 172 300L190 340H40Z", "#fff3e0"), farCheek: patch("M352 236C326 240 300 256 288 290L280 330H360Z", "#fff3e0"),
      paw: patch("M20 340H210V460H20Z", "#5a3325"), tail: patch("M330 350Q376 330 430 344V240H300Z", "#fff3e0")
    },
    tail: (kit) => mirror(kit.shape(FOX_TAIL, kit.fur.color, kit.marks.tail))
  },
  squirrel: {
    fur: { color: "#d9622b", mark: "#8a3a1c", light: "#ffe9cf" },
    ear: (kit, side) => placeEar(side, kit.shape("M92 196C84 150 90 104 112 60C116 44 104 30 98 14C130 24 146 46 146 74C166 96 180 118 186 138Z", kit.fur.color, patch("M80 0H160V70H80Z", kit.fur.mark)) + patch("M108 180C102 146 108 118 120 92C140 108 152 126 162 144Z", PINK)),
    tail: tail(SQUIRREL_TAIL, () => brush([[300, 470, 380, 440, 330, 340, 10], [320, 320, 290, 250, 340, 214, 9], [370, 470, 396, 420, 372, 370, 6]], "#f7a45e")),
    onHead: TEETH
  },
  hedgehog: {
    fur: { color: "#e6bd8c", mark: "#a8764a", light: "#fff0d8" },
    ear: ear(SMALL_EAR, SMALL_EAR_INNER),
    tail: () => "", behindBody: quills,
    behindHead: (kit) => kit.shape("M52 236L22 206L58 188L34 146L80 142L70 96L116 106L122 58L160 86L186 44L210 84L250 54L262 98L308 82L304 126L346 128L326 168L362 188L326 214Z", "#7a5638", brush([[70, 190, 90, 176, 110, 170, 5], [96, 142, 112, 140, 128, 146, 5], [140, 108, 150, 116, 158, 130, 5], [196, 84, 200, 100, 204, 114, 5], [252, 98, 248, 110, 246, 122, 5], [300, 130, 290, 136, 282, 144, 5]], "#e8cfa4")),
    onHead: (kit) => kit.shape("M84 190L78 140L116 156L126 112L158 142L184 100L206 138L238 104L250 144L284 122L288 162L318 160L318 196Q206 128 84 190Z", "#7a5638", brush([[104, 172, 110, 162, 112, 150, 4], [146, 158, 148, 146, 144, 134, 4], [188, 144, 188, 132, 186, 118, 4], [230, 146, 232, 134, 236, 120, 4], [270, 156, 274, 146, 280, 136, 4]], "#e8cfa4"))
  },
  goat: {
    fur: { color: "#fbf5ea", mark: "#c9b69a", light: "#ffffff" }, ear: droopEar,
    behindHead: horns(BACK_HORNS.near, BACK_HORNS.far, "#c9b08a", BACK_HORNS.rings), onHead: beard("#fffdf6"),
    tail: tail("M256 470C292 474 306 452 316 434C330 418 356 428 352 452C344 494 304 516 256 508Q228 490 256 470Z")
  },
  ram: {
    fur: { color: "#a07a5c", mark: "#6b4a34", light: "#d9bd9e" }, ear: droopEar,
    behindBody: (kit) => kit.shape(WOOL(196, 410, [142, 124], 13), "#f7eedb", line("M96 370q14 -18 30 -2M88 430q14 -18 30 -2M280 380q14 -18 30 -2M276 450q14 -18 30 -2M110 490q14 -18 30 -2", 5, "#d3c2a2")),
    tail: () => "",
    onHead: (kit) => kit.shape(WOOL(204, 128, [82, 40], 10), "#f7eedb", line("M150 128q14 -18 30 -2M194 112q14 -18 30 -2M232 132q14 -18 30 -2", 5, "#d3c2a2")) + horns(CURLED_HORNS.near, CURLED_HORNS.far, "#e0a94e", CURLED_HORNS.rings)(kit)
  },
  ibex: {
    fur: { color: "#7c7f8d", mark: "#4b4c5a", light: "#cfcdd2" }, ear: droopEar,
    behindHead: horns(ANTLER_HORNS.near, ANTLER_HORNS.far, "#c9a45c", ANTLER_HORNS.rings), onHead: beard("#e6e1da"),
    tail: () => ""
  },
  marmot: {
    fur: { color: "#b98046", mark: "#7a4c26", light: "#f3d7a8" }, ear: ear(SMALL_EAR, SMALL_EAR_INNER),
    tail: tail("M256 470C292 474 306 452 316 434C330 418 356 428 352 452C344 494 304 516 256 508Q228 490 256 470Z"),
    onHead: TEETH
  }
};

// Casque de chantier, absent de la garde-robe.
const hardHat = (kit) => kit.shape("M80 184C76 112 136 78 202 78S326 116 324 184Z", "#ffc93c", line("M176 82Q172 130 176 176M228 82Q234 130 230 176", 5, "#c98a1c")) + kit.shape("M58 190Q200 146 344 188L340 208Q200 170 62 212Z", "#ffc93c");
const wormGlasses = `<g fill="#dff1f7" fill-opacity=".25" stroke="${INK}" stroke-width="10">${EYES.map((eye) => `<circle cx="${eye.x}" cy="${eye.y}" r="${eye.ry + 9}"/>`).join("")}</g>${line("M212 224Q226 212 236 224", 7)}`;

function createCreatureKit(options) {
  const look = catalog.normalize(options);
  const color = (fieldId) => catalog.choiceOf(fieldId, look[fieldId]).color;
  return { look, view: "cote", tints: {}, pose: {}, marks: {}, shape: createShaper("k"), lidColor: options.fur, colors: { eye: color("eyeColor"), hat: color("hatColor"), neck: color("neckColor") } };
}

const eyes = (kit) => EYES.map((eye, index) => drawEye(kit, eye, index, kit.look.eyes)).join("");
const blush = '<g fill="#ec6f52" opacity=".3"><ellipse cx="134" cy="284" rx="18" ry="10"/><ellipse cx="304" cy="278" rx="13" ry="9"/></g>';
const smile = line("M204 286Q234 312 262 284", 6);
const HEAD_DOME = "M200 104C280 104 330 160 330 226C330 296 280 336 204 336S74 296 74 226C74 160 122 104 200 104Z";
const hat = (kit) => { const chosen = gear.HATS[kit.look.hat]; return (chosen.crown ? chosen.crown(kit, kit.colors.hat) + chosen.brim(kit, kit.colors.hat) : chosen.overEars ? chosen.overEars(kit, kit.colors.hat) : ""); };
const neck = (kit) => `<g transform="translate(8 0)">${clothes.NECKS[kit.look.neck](kit, kit.colors.neck)}</g>`;
const heldAt = (kit, item, x, y) => item ? `<g transform="translate(${x} ${y}) rotate(${item.angle})">${item.draw(kit)}</g>` : "";

const claw = (color, item) => (kit) => heldAt(kit, item, 34, 128) + kit.shape("M40 316C2 300 -8 250 10 214L42 228C40 256 58 276 86 284Z", color) +
  kit.shape("M8 226C-54 196 -56 112 6 78C0 112 16 130 34 142C40 118 60 96 90 96C110 150 84 214 8 226Z", color, brush([[-18, 110, -30, 150, -8, 188, 7]], light(color, 0.6)));

const CREATURES = {
  // light : ventre et joues. wing : ailes. beak : bec.
  bird(kit, o) {
    const wing = "M96 336C40 344 14 400 6 470C30 462 40 468 48 484C60 466 74 466 86 482C96 462 112 456 128 452C140 410 130 360 96 336Z";
    const beak = o.hooked
      ? kit.shape("M214 254Q250 234 292 252C334 262 344 292 330 314C318 296 290 292 246 292Q218 280 214 254Z", o.beak, line("M224 270Q272 262 318 284", 5))
      : kit.shape("M208 256Q240 236 280 252L348 284Q288 304 238 296Q212 282 208 256Z", o.beak, line("M220 274Q276 268 334 284", 5));
    return kit.shape("M110 440C60 470 20 520 -10 580H90L160 500Z", o.wing) + kit.shape("M150 300C96 340 84 460 116 540H290C320 460 312 350 262 300Z", o.fur, patch("M206 320C280 330 284 470 240 560H172C140 470 146 340 206 320Z", o.light)) +
      kit.shape("M262 336C318 342 346 390 352 456C334 450 324 456 316 470C304 456 292 454 282 462C270 440 262 420 258 400Z", o.wing) + kit.shape(wing, o.wing, brush([[40, 440, 56, 400, 90, 372, 6], [74, 446, 84, 416, 104, 396, 5]], light(o.wing, 0.5))) + heldAt(kit, o.held, 316, 420) + neck(kit) +
      `<g transform="rotate(-4 200 320)">` + (kit.look.hat === "aucun" ? kit.shape("M178 116C160 84 170 58 196 44C192 64 202 70 212 72C224 58 238 54 252 58C238 76 234 94 236 118Z", o.fur) : "") +
      kit.shape(HEAD_DOME, o.fur, patch("M120 250C160 214 210 226 234 250C262 220 306 214 340 236V350H110Z", o.light)) + blush + eyes(kit) + beak + hat(kit) + "</g>";
  },
  crab(kit, o) {
    const legs = line("M70 420L10 450L-14 510M96 456L50 500L40 560M330 420L392 450L416 510M306 456L352 500L362 560", 25) + line("M70 420L10 450L-14 510M96 456L50 500L40 560M330 420L392 450L416 510M306 456L352 500L362 560", 13, o.fur);
    const shell = "M202 176C318 176 380 262 368 356C356 440 288 470 202 470S50 440 38 356C26 262 88 176 202 176Z";
    return legs + claw(o.fur)(kit) + `<g transform="translate(404 -14) scale(-1 1)">${claw(o.fur, o.held)(kit)}</g>` + kit.shape(shell, o.fur, patch("M60 380Q202 460 350 376V480H50Z", o.light) + brush([[84, 270, 96, 226, 140, 206, 8]], light(o.fur, 0.6))) +
      `<g transform="translate(-8 44)">${blush + eyes(kit) + line("M186 296Q222 326 260 292", 6) + kit.shape("M206 306L216 322L226 308Z", "#ffffff", "", 3)}</g><g transform="translate(4 78)">${hat(kit)}</g>`;
  },
  octopus(kit, o) {
    const arm = (d) => line(d, 58) + line(d, 45, o.fur);
    const cups = (places) => places.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7" fill="${o.light}"/>`).join("");
    return arm("M130 330C70 340 60 400 6 390C-22 380 -24 350 -4 340") + arm("M276 330C330 340 336 408 384 394") + arm("M150 350C120 420 100 440 60 480") + arm("M256 350C290 420 300 440 340 480") + arm("M204 350V500") +
      cups([[78, 380], [48, 404], [10, 404], [106, 440], [84, 466], [204, 420], [204, 452], [204, 484], [300, 440], [322, 466], [330, 392], [356, 408]]) + heldAt(kit, o.held, 386, 392) + kit.shape(circlePath(388, 392, 26), o.fur) +
      `<g transform="rotate(-4 200 320)">${kit.shape("M200 72C300 72 346 144 338 226C332 312 280 350 204 350S76 312 68 226C60 144 104 72 200 72Z", o.fur, `<g fill="${o.light}" opacity=".75"><circle cx="112" cy="150" r="13"/><circle cx="142" cy="122" r="9"/><circle cx="100" cy="182" r="7"/></g>`) + blush + eyes(kit) + smile + hat(kit)}</g>`;
  },
  puffer(kit, o) {
    const spikes = range(16, (index) => `<g transform="rotate(${index * 22.5} 204 270)">${kit.shape("M190 112L204 74L218 112Z", o.wing, "", 5)}</g>`);
    return kit.shape("M60 240C10 190 -24 200 -40 220C-16 240 -16 290 -42 316C-10 334 30 320 62 296Z", o.wing, line("M-20 224L40 256M-26 270H40M-20 310L40 282", 5, dark(o.wing, 0.3))) + kit.shape("M160 110C160 60 210 34 260 40C242 66 254 90 262 112Z", o.wing) + spikes +
      kit.shape(circlePath(204, 270, 164), o.fur, patch("M20 300Q204 400 390 290V450H20Z", o.light) + `<g fill="${dark(o.fur, 0.2)}"><circle cx="120" cy="160" r="12"/><circle cx="160" cy="142" r="8"/><circle cx="286" cy="160" r="10"/></g>`) +
      kit.shape("M96 330C60 350 60 400 84 416C110 404 134 380 132 350Z", o.wing) + kit.shape("M320 334C360 350 366 396 344 414C318 404 296 382 296 354Z", o.wing) + `<g transform="translate(0 18)">${blush + eyes(kit) + kit.shape(circlePath(234, 292, 16), "#8c2f2a")}</g>`;
  },
  seahorse(kit, o) {
    return kit.shape("M112 236C62 240 30 290 40 350C70 340 104 330 128 312Z", o.wing, line("M54 330L112 262M46 296L104 250", 5, dark(o.wing, 0.3))) +
      kit.shape("M130 296C96 372 110 440 156 482C196 520 158 560 122 536L104 566C170 620 260 560 230 480C216 440 268 390 268 300Z", o.fur, patch("M206 320C250 350 240 420 212 450C196 420 188 360 206 320Z", o.light) + line("M206 350H262M204 384H254M204 418H238M206 452H232", 4, dark(o.fur, 0.3))) + neck(kit) +
      kit.shape("M108 150L86 96L130 108L142 48L180 88L212 36L238 90L284 64L282 126Z", o.wing) + kit.shape("M200 104C272 104 322 154 324 214C356 230 384 238 396 254C402 274 394 292 376 294C346 292 326 290 306 288C284 322 246 336 204 336C124 336 74 296 74 226C74 160 122 104 200 104Z", o.fur, patch("M300 230L410 240V300H290Z", o.light) + `<g fill="${o.light}"><circle cx="112" cy="190" r="9"/><circle cx="128" cy="166" r="6"/></g>`) + blush + eyes(kit) + line("M262 304Q284 306 304 290", 6) + `<circle cx="384" cy="266" r="5" fill="${INK}"/>`;
  },
  worm(kit, o) {
    const ring = (x, y, r) => kit.shape(circlePath(x, y, r), o.fur, patch(`M${x - 6} ${y - r}H${x + r}V${y + r}H${x - 6}Z`, o.light));
    return ring(96, 420, 56) + ring(134, 370, 62) + ring(190, 350, 66) + line("M150 116C140 70 120 60 96 62M246 112C258 66 282 56 304 62", 9) + kit.shape(circlePath(94, 62, 15), "#f2b84a") + kit.shape(circlePath(306, 62, 15), "#f2b84a") +
      kit.shape(HEAD_DOME, o.fur, patch("M160 300Q236 250 320 280V350H150Z", o.light)) + blush + eyes(kit) + wormGlasses + smile +
      kit.shape("M204 440C150 396 60 396 -10 420V580H204Z", LINEN, line("M20 450Q90 430 170 462M20 484Q90 464 170 496", 5, "#b9a78e")) + kit.shape("M204 440C258 396 350 396 420 420V580H204Z", LINEN, line("M238 462Q318 430 390 450M238 496Q318 464 390 484", 5, "#b9a78e")) + kit.shape("M-22 520V414L-6 412V512Q120 492 204 530Q290 492 414 512V412L430 414V580H-22Z", "#b8432f") +
      kit.shape("M96 400C70 398 58 420 70 440C90 446 110 436 112 420Z", o.fur) + kit.shape("M300 400C326 398 338 420 326 440C306 446 286 436 284 420Z", o.fur);
  },
  bush(kit, o) {
    const leaves = (places) => places.map(([x, y, turn]) => `<g transform="translate(${x} ${y}) rotate(${turn})">${kit.shape("M0 0C-24 -20 -22 -54 0 -70C22 -54 24 -20 0 0Z", o.light, line("M0 -6V-54", 4, dark(o.light, 0.4)), 5)}</g>`).join("");
    const branch = "M90 360C40 370 10 330 -14 340M14 346L-10 384M320 360C366 370 392 330 416 338M390 346L414 384";
    return line(branch, 32) + line(branch, 20, "#8a5a3a") + kit.shape(WOOL(204, 420, [156, 130], 14), o.wing) + leaves([[110, 460, -30], [170, 500, -8], [240, 500, 10], [300, 460, 30], [150, 430, -16], [262, 430, 18]]) +
      leaves([[84, 160, -52], [120, 118, -30], [170, 96, -10], [230, 92, 8], [282, 112, 28], [322, 156, 50], [60, 220, -76], [346, 214, 74]]) + kit.shape(WOOL(204, 226, [138, 112], 15), o.fur, brush([[100, 170, 130, 130, 176, 124, 8], [90, 220, 88, 200, 98, 186, 7]], light(o.fur, 0.5))) +
      blush + eyes(kit) + line("M128 192Q160 172 198 198M250 196Q276 174 306 190", 13, "#5a4326") + smile + kit.shape("M226 252Q240 238 252 252Q248 268 238 268T226 252Z", "#8a5a3a", "", 5) + range(3, (index) => `<circle cx="${[96, 300, 210][index]}" cy="${[270, 130, 132][index]}" r="11" fill="#ffdf73" stroke="${INK}" stroke-width="4"/>`);
  },
  carrot(kit, o) {
    const arm = "M96 380C50 380 30 350 14 330M306 380C350 380 366 410 384 396";
    return line(arm, 30) + line(arm, 18, o.fur) + [-52, -24, 2, 30, 56].map((turn, index) => `<g transform="translate(202 128) rotate(${turn})">${kit.shape("M0 6C-34 -30 -34 -80 -6 -126C-2 -116 4 -116 10 -124C34 -80 30 -30 0 6Z", index % 2 ? o.light : o.wing, line("M0 0V-96", 5, dark(o.wing, 0.3)))}</g>`).join("") +
      kit.shape("M202 112C288 108 340 164 334 236C328 350 268 450 208 560Q200 570 192 560C132 450 76 350 70 236C66 164 118 112 202 112Z", o.fur, line("M74 330H120M290 356H330M130 440H170M236 470H276M284 160H320M86 176H116", 7, dark(o.fur, 0.25))) + neck(kit) + blush + eyes(kit) + smile + heldAt(kit, o.held, 384, 392);
  }
};

const drawCreature = (options) => CREATURES[options.creature](createCreatureKit(options), options);

module.exports = { PARTS, hardHat, drawCreature };
