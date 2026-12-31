// Dessin du chaton : tête, yeux, bouche et accessoires du visage.
(function (root) {
  "use strict";

  const base = typeof module !== "undefined" && module.exports ? require("./base.js") : root.KittenParts.base;
  const { INK, GOLD, LINEN, dark, light, line, patch, both, starPath } = base;

  const HEAD = "M196 116C264 112 320 148 325 212C326 228 325 240 325 248Q336 260 351 263Q338 275 321 277C308 311 264 327 214 328C170 330 130 318 107 299Q92 309 71 307Q86 295 86 279Q72 281 57 275Q74 265 78 250C74 243 74 238 74 232C72 160 126 118 196 116Z";
  const TOPKNOT = "M184 128Q190 112 180 100Q200 101 209 112Q217 98 234 97Q227 108 232 128Z";
  const PUPIL = "#24140c";
  // inward : sens du nez, vers lequel la pupille est tirée. L'œil du fond est plus étroit.
  // pull : force avec laquelle la pupille est tirée ; de face, le regard reste droit.
  const EYES = {
    cote: [{ x: 170, y: 234, rx: 32, ry: 33, inward: 1, pull: 0.2 }, { x: 275, y: 232, rx: 25, ry: 31, inward: -1, pull: 0.2 }],
    face: [{ x: 142, y: 234, rx: 31, ry: 33, inward: 1, pull: 0.06 }, { x: 258, y: 234, rx: 31, ry: 33, inward: -1, pull: 0.06 }]
  };
  const FRONT_HEAD = "M200 116C266 114 322 156 326 232C326 238 326 243 322 250Q326 265 343 275Q328 281 314 279Q314 295 329 307Q308 309 293 299C270 318 236 328 200 328S130 318 107 299Q92 309 71 307Q86 295 86 279Q72 281 57 275Q74 265 78 250C74 243 74 238 74 232C78 156 134 114 200 116Z";
  const HEART = "M0 9C-14 -1 -11 -12 -4 -11Q0 -10 0 -6Q0 -10 4 -11C11 -12 14 -1 0 9Z";

  // Humeurs passagères d'une animation : elles remplacent les yeux et la bouche choisis.
  const MOODS = {
    happy: { eyes: "rieurs", mouth: "joie" },
    eating: { eyes: "rieurs", mouth: "miam" },
    sad: { eyes: "tristes", mouth: "moue" },
    angry: { eyes: "malins", mouth: "moue" }
  };

  function drawEye(kit, eye, index, style) {
    const { x, y, rx, ry, inward, pull } = eye;
    const left = x - rx;
    const right = x + rx;
    if (style === "rieurs") return line(`M${left} ${y + 8}Q${x} ${y - 34} ${right} ${y + 8}`, 7);
    const color = index && kit.colors.secondEye || kit.colors.eye;
    const outline = `M${left} ${y}C${left} ${y - ry * 0.6} ${x - rx * 0.6} ${y - ry} ${x} ${y - ry}S${right} ${y - ry * 0.6} ${right} ${y}S${x + rx * 0.6} ${y + ry} ${x} ${y + ry}S${left} ${y + ry * 0.6} ${left} ${y}Z`;
    const pupilX = x + inward * rx * pull;
    const starry = style === "etoiles" || style === "coeurs";
    const pupil = `<ellipse cx="${pupilX}" cy="${y}" rx="${rx * (starry ? 0.7 : 0.58)}" ry="${ry * (starry ? 0.82 : 0.74)}" fill="${PUPIL}"/>`;
    const shine = style === "coeurs"
      ? `<path d="${HEART}" transform="translate(${pupilX + 1} ${y - 4}) scale(${(rx / 25).toFixed(2)})" fill="#ff9db0"/>`
      : starry ? patch(starPath(pupilX + 1, y - 5, rx * 0.5), "#fff6d8")
      : `<ellipse cx="${pupilX + 4}" cy="${y - ry * 0.4}" rx="5.500" ry="6.500" fill="#fffbee"/>`;
    const iris = `<ellipse cx="${x}" cy="${y + ry * 0.55}" rx="${rx * 0.9}" ry="${ry * 0.6}" fill="${light(color, 0.4)}" opacity=".7"/>` +
      line(`M${left} ${y - 4}Q${x} ${y - ry * 1.7} ${right} ${y - 4}`, 9, dark(color, 0.4));
    const ball = kit.shape(outline, color, iris + pupil + shine, 4);
    const lash = line(`M${left} ${y - 3}C${left + 2} ${y - ry * 0.7} ${x - rx * 0.5} ${y - ry} ${x} ${y - ry}S${right - 2} ${y - ry * 0.7} ${right} ${y - 3}`, 6.5);
    // Paupière à moitié fermée, cils vers l'extérieur.
    if (style === "doux") {
      const edge = x - inward * rx;
      return ball + patch(`M${left - 4} ${y - 8}V${y - ry - 6}H${right + 4}V${y - 12}Q${x} ${y + 2} ${left - 4} ${y - 12}Z`, kit.lidColor) +
        line(`M${left - 2} ${y - 12}Q${x} ${y + 2} ${right + 2} ${y - 12}M${edge} ${y - 10}l${-inward * 12} 3M${edge + inward * 6} ${y - 6}l${-inward * 11} 9`, 6);
    }
    if (style !== "malins" && style !== "tristes") return ball + lash;
    // Paupière qui couvre le haut de l'œil : elle descend vers le nez, ou vers la joue pour un regard triste.
    const [outerY, innerY] = style === "malins" ? [y - 20, y - 5] : [y - 6, y - 24];
    const outer = x - inward * (rx + 5);
    const inner = x + inward * (rx + 5);
    return ball + patch(`M${outer} ${y - ry - 6}H${inner}V${innerY}L${outer} ${outerY}Z`, kit.lidColor) + line(`M${outer} ${outerY}L${inner} ${innerY}`, 6.5);
  }

  const MOUTHS = {
    sourire: function () { return line("M200 270V276C196 294 170 294 162 280M200 276C204 294 230 294 238 280", 5); },
    joie: function (kit) { return kit.shape("M168 280Q200 288 232 280C230 304 216 314 200 314S170 304 168 280Z", "#8c2f2a", `<ellipse cx="200" cy="312" rx="20" ry="13" fill="#ef8f7f"/>`) + line("M200 268V282", 5); },
    malice: function () { return line("M200 270V278C206 296 234 292 242 272M200 278C194 286 184 288 174 284", 5) + `<path d="M218 288l5 12 7-14z" fill="#fff" stroke="${INK}" stroke-width="3"/>`; },
    langue: function (kit) { return kit.shape("M186 288H216V304Q216 320 201 320T186 304Z", "#ef8f7f", line("M201 292V306", 3, "#c4605a"), 4) + line("M200 270V276C196 294 170 294 162 280M200 276C204 294 230 294 238 280", 5); },
    surprise: function (kit) { return kit.shape("M184 294C184 280 216 280 216 294C216 316 184 316 184 294Z", "#8c2f2a", "", 5) + line("M200 270V282", 5); }
  };

  // Bouches des humeurs, absentes de la garde-robe.
  MOUTHS.moue = function () { return line("M200 270V280M170 304Q200 272 230 304", 6); };
  MOUTHS.miam = function () { return line("M200 270V282M180 290Q190 280 200 290T220 290", 5) + '<g fill="#ec6f52" opacity=".45"><circle cx="146" cy="292" r="17"/><circle cx="254" cy="292" r="17"/></g>'; };

  // Accessoires du visage : under passe sous les yeux, over par-dessus.
  const GLASSES = {
    aucun: {},
    rousseur: { under: function (kit, eyes) { return eyes.map(function (eye) { return [[-10, 44], [4, 50], [16, 43]].map(function (at) { return `<circle cx="${eye.x - eye.inward * 6 + at[0]}" cy="${eye.y + at[1]}" r="3.500" fill="${kit.fur.mark}"/>`; }).join(""); }).join(""); } },
    lunettes: { over: function (kit, eyes) {
      const [near, far] = eyes;
      return eyes.map(function (eye) { return `<ellipse cx="${eye.x}" cy="${eye.y}" rx="${eye.rx + 11}" ry="${eye.ry + 9}" fill="#dff1f7" fill-opacity=".22" stroke="${INK}" stroke-width="10"/><ellipse cx="${eye.x}" cy="${eye.y}" rx="${eye.rx + 11}" ry="${eye.ry + 9}" fill="none" stroke="${GOLD}" stroke-width="4"/>`; }).join("") +
        line(`M${near.x + near.rx + 10} ${near.y - 6}Q${(near.x + far.x) / 2 + 2} ${near.y - 20} ${far.x - far.rx - 10} ${far.y - 6}M${near.x - near.rx - 11} ${near.y - 6}L84 218`, 7);
    } },
    monocle: { over: function (kit, eyes) {
      const eye = eyes[0];
      return line(`M${eye.x - eye.rx} ${eye.y + 20}C${eye.x - 48} 290 ${eye.x - 34} 306 ${eye.x - 20} 318`, 4, GOLD) + `<circle cx="${eye.x}" cy="${eye.y}" r="${eye.ry + 9}" fill="#dff1f7" fill-opacity=".25" stroke="${INK}" stroke-width="11"/><circle cx="${eye.x}" cy="${eye.y}" r="${eye.ry + 9}" fill="none" stroke="${GOLD}" stroke-width="5"/>`;
    } },
    "cache-oeil": { over: function (kit, eyes) {
      const eye = eyes[1];
      return line(`M80 206Q180 170 ${eye.x} ${eye.y - 24}L324 206`, 7) + kit.shape(`M${eye.x - eye.rx - 6} ${eye.y - 28}Q${eye.x} ${eye.y - 42} ${eye.x + eye.rx + 6} ${eye.y - 28}Q${eye.x + eye.rx + 8} ${eye.y + 34} ${eye.x} ${eye.y + 38}Q${eye.x - eye.rx - 8} ${eye.y + 34} ${eye.x - eye.rx - 6} ${eye.y - 28}Z`, "#4b4550", patch(starPath(eye.x, eye.y + 2, 12), LINEN));
    } },
    moustache: { nose: function (kit) { return both(kit.shape("M200 270C176 258 150 268 138 286C128 298 114 296 106 288C110 316 140 324 164 312C184 302 196 290 200 280Z", LINEN, line("M190 278Q160 278 130 304M192 286Q170 296 150 308", 3, dark(LINEN, 0.3)))); } },
    masque: { under: function (kit, eyes) {
      const [near, far] = eyes;
      return kit.shape(`M70 208Q${near.x} 176 ${(near.x + far.x) / 2} 208Q${far.x} 178 330 206L328 236Q${far.x + 20} 280 ${far.x - 10} 274Q${(near.x + far.x) / 2 + 8} 244 ${(near.x + far.x) / 2 - 6} 246Q${near.x + 10} 286 ${near.x - 20} 278Q92 262 72 238Z`, "#4b4550", "", 5);
    } }
  };

  // Le visage de trois quarts ; de face, le nez revient au milieu et la joue gauche est reproduite à droite.
  function drawFace(kit) {
    const frontal = kit.view === "face";
    const eyes = EYES[kit.view];
    const glasses = GLASSES[kit.look.glasses];
    const { eyes: eyeStyle, mouth } = MOODS[kit.mood] || kit.look;
    const nose = kit.shape("M182 254Q200 246 218 254C214 264 206 272 200 272S186 264 182 254Z", "#e58272", "", 5);
    const nearCheek = `<ellipse cx="${frontal ? 112 : 134}" cy="282" rx="18" ry="10" fill="#ec6f52" opacity=".26"/>`;
    const nearWhiskers = line("M106 256Q70 242 32 244M108 270Q72 260 34 264", 3);
    const cheeks = frontal ? both(nearCheek) : nearCheek + `<ellipse cx="302" cy="276" rx="12" ry="9" fill="#ec6f52" opacity=".26"/>`;
    const whiskers = frontal ? both(nearWhiskers) : nearWhiskers + line("M306 246Q334 234 360 235M307 260Q336 250 362 252", 3);
    const drawPart = function (part) { return glasses[part] ? glasses[part](kit, eyes) : ""; };
    return cheeks + drawPart("under") + `<g class="kitten-eyes">${eyes.map(function (eye, index) { return drawEye(kit, eye, index, eyeStyle); }).join("")}</g>` + drawPart("over") + whiskers +
      `<g transform="translate(${frontal ? 200 : 234} 266) scale(.86) translate(-200 -254)">${MOUTHS[mouth](kit) + drawPart("nose") + nose}</g>`;
  }

  function drawHead(kit) {
    const { marks, fur, look, view } = kit;
    const side = view === "cote";
    const centre = function (content) { return side || !content ? content || "" : `<g transform="translate(-22 0)">${content}</g>`; };
    const cheeks = side ? (marks.cheek || "") + (marks.farCheek || "") : both(marks.cheek || "");
    const muzzle = look.pattern === "siamois" ? "" : `<ellipse cx="234" cy="304" rx="58" ry="32" fill="${fur.light}" opacity=".7"/>`;
    const front = view === "dos" ? "" : centre((marks.front || "") + muzzle);
    const topknot = look.hat === "aucun" ? kit.shape(TOPKNOT, fur.color) : "";
    return topknot + kit.shape(side ? HEAD : FRONT_HEAD, fur.color, (marks.crown || "") + centre(marks.brow) + cheeks + front) + (view === "dos" ? "" : drawFace(kit));
  }

  const api = { EYES: EYES.cote, drawEye: drawEye, drawHead: drawHead, MOODS: Object.keys(MOODS) };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.KittenParts.face = api;
})(typeof window !== "undefined" ? window : globalThis);
