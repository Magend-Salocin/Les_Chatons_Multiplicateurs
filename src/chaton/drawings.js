// Dessin du chaton : assemble les pièces d'une apparence en une image SVG, vue de trois quarts, de face ou de dos.
// Chaque partie mobile a sa classe (kitten-leg, kitten-arm, kitten-head…) : les animations et les mini-jeux la font bouger.
(function (root) {
  "use strict";

  const inNode = typeof module !== "undefined" && module.exports;
  const catalog = inNode ? require("./catalog.js") : root.KittenCatalog;
  const part = function (name) { return inNode ? require("./" + name + ".js") : root.KittenParts[name]; };
  const { INK, STEEL, mirror, createShaper, dark } = part("base");
  const fur = part("fur");
  const face = part("face");
  const clothes = part("clothes");
  const gear = part("gear");

  const VIEWS = ["droite", "face", "gauche", "dos"];
  const ANIMATIONS = ["idle", "walk", "attack", "hurt", "cheer", "eat", "cook", "angry", "sad"];
  // Visage pris pendant une animation, sauf si options.mood en choisit un autre.
  const ANIMATION_MOODS = { hurt: "sad", cheer: "happy", eat: "eating", angry: "angry", sad: "sad" };
  // wide : même hauteur que all, avec la place de donner un coup.
  // bust : pour un personnage assis derrière une table.
  const CROPS = { bust: "-20 -40 440 460", wide: "-95 -30 610 620", all: "-40 -30 500 620", head: "30 -20 360 360", face: "80 150 270 210", body: "-40 40 500 540" };
  let drawingCount = 0;

  // Les animations voyagent dans l'image : elles marchent aussi dans une balise <img>.
  const MOTION = `
    .kitten--idle .kitten-upper{animation:kitten-breathe 3.2s ease-in-out infinite;transform-origin:200px 490px}
    .kitten--idle .kitten-tail,.kitten--cheer .kitten-tail{animation:kitten-sway 2.4s ease-in-out infinite}
    .kitten--idle .kitten-eyes{animation:kitten-blink 4.6s linear infinite;transform-origin:200px 236px}
    .kitten--walk .kitten-leg--near{animation:kitten-step .5s ease-in-out infinite}
    .kitten--walk .kitten-leg--far{animation:kitten-step .5s -.25s ease-in-out infinite}
    .kitten--walk .kitten-upper{animation:kitten-bob .25s ease-in-out infinite alternate}
    .kitten--walk .kitten-tail{animation:kitten-sway .5s ease-in-out infinite}
    .kitten--walk .kitten-cape{animation:kitten-flutter .5s ease-in-out infinite alternate;transform-origin:200px 300px}
    .kitten--walk .kitten-arm{animation:kitten-swing .5s ease-in-out infinite alternate;transform-origin:200px 320px}
    .kitten--attack .kitten-upper{animation:kitten-lunge .5s ease-out both;transform-origin:200px 490px}
    .kitten--attack .kitten-arm--held{animation:kitten-strike .5s ease-out both;transform-origin:250px 330px}
    .kitten--hurt .kitten-upper{animation:kitten-recoil .5s ease-out both;transform-origin:200px 520px}
    .kitten--cheer .kitten-figure{animation:kitten-jump .5s ease-in-out infinite alternate}
    .kitten--cheer .kitten-arm--held{animation:kitten-raise .5s ease-in-out infinite alternate;transform-origin:250px 330px}
    .kitten--eat .kitten-head{animation:kitten-munch .36s ease-in-out infinite alternate;transform-origin:200px 320px}
    .kitten--cook .kitten-arm--held{animation:kitten-stir .45s ease-in-out infinite alternate;transform-origin:250px 330px}
    .kitten--cook .kitten-upper{animation:kitten-bob .45s ease-in-out infinite alternate}
    .kitten--angry .kitten-head{animation:kitten-shake .32s ease-in-out infinite alternate;transform-origin:200px 320px}
    .kitten--angry .kitten-tail{animation:kitten-sway .6s ease-in-out infinite}
    .kitten--sad .kitten-head{animation:kitten-droop 2.6s ease-in-out infinite alternate;transform-origin:200px 320px}
    @keyframes kitten-munch{to{transform:translateY(6px) scale(1.03,.96)}}
    @keyframes kitten-stir{from{transform:rotate(-7deg)}to{transform:rotate(9deg)}}
    @keyframes kitten-shake{from{transform:rotate(-3deg)}to{transform:rotate(3deg)}}
    @keyframes kitten-droop{from{transform:translateY(5px)}to{transform:translateY(10px) rotate(4deg)}}
    @keyframes kitten-breathe{50%{transform:scale(1.014,.984)}}
    @keyframes kitten-sway{0%,100%{transform:rotate(-4deg)}50%{transform:rotate(6deg)}}
    @keyframes kitten-blink{0%,94%,100%{transform:scaleY(1)}97%{transform:scaleY(.08)}}
    @keyframes kitten-step{0%,100%{transform:translate(var(--stride,-18px),0)}25%{transform:translate(0,var(--lift,-14px))}50%{transform:translate(calc(-1*var(--stride,-18px)),0)}}
    @keyframes kitten-bob{to{transform:translateY(-7px)}}
    @keyframes kitten-flutter{to{transform:skewX(5deg)}}
    @keyframes kitten-swing{from{transform:rotate(-4deg)}to{transform:rotate(5deg)}}
    @keyframes kitten-lunge{40%{transform:rotate(3deg) translateX(8px)}100%{transform:none}}
    @keyframes kitten-strike{25%{transform:rotate(-30deg)}55%{transform:rotate(20deg)}100%{transform:none}}
    @keyframes kitten-recoil{35%{transform:rotate(-13deg) translateX(-14px)}100%{transform:none}}
    @keyframes kitten-jump{to{transform:translateY(-20px)}}
    @keyframes kitten-raise{to{transform:rotate(-24deg)}}
    @media (prefers-reduced-motion:reduce){.kitten *{animation:none!important}}`;

  // Le grain rappelle le papier des images du jeu ; le léger tremblé évite un trait trop mécanique.
  function paperFilter(id) {
    return `<filter id="${id}" x="-5%" y="-5%" width="110%" height="110%" color-interpolation-filters="sRGB">
      <feTurbulence type="fractalNoise" baseFrequency=".012" numOctaves="1" seed="4" result="wave"/>
      <feDisplacementMap in="SourceGraphic" in2="wave" scale="5" xChannelSelector="R" yChannelSelector="G" result="drawn"/>
      <feTurbulence type="fractalNoise" baseFrequency=".55" numOctaves="2" seed="8"/>
      <feColorMatrix values="0 0 0 0 .25  0 0 0 0 .14  0 0 0 0 .06  .9 0 0 0 -.38" result="grain"/>
      <feComposite in="grain" in2="drawn" operator="in" result="speckle"/>
      <feMerge><feMergeNode in="drawn"/><feMergeNode in="speckle"/></feMerge>
    </filter>`;
  }

  // tints : couleurs imposées par un mini-jeu ({ held, shield, hat, shoes }).
  function createKit(look, view, prefix, settings) {
    const color = function (fieldId) { return catalog.choiceOf(fieldId, look[fieldId]).color; };
    const tints = settings.tints || {};
    const parts = settings.parts || {};
    const furColors = parts.fur || catalog.choiceOf("fur", look.fur);
    const pointed = look.pattern === "siamois" ? dark(furColors.mark, 0.25) : furColors.color;
    return {
      look: look, view: view, parts: parts, fur: furColors, tints: tints, mood: settings.mood,
      held: gear.HELD[settings.prop] ? settings.prop : look.held,
      pose: settings.pose || {},
      marks: parts.marks || fur.MARKS[look.pattern](furColors),
      earColor: pointed, lidColor: look.glasses === "masque" ? "#4b4550" : pointed,
      shape: createShaper(prefix),
      colors: {
        eye: color("eyeColor"), secondEye: catalog.choiceOf("eyeColor", look.eyeColor).second,
        costume: color("costumeColor"), shoes: tints.shoes || color("shoesColor"), cape: color("capeColor"), neck: color("neckColor"),
        hat: color("hatColor"), held: tints.held || color("heldColor") || STEEL, shield: color("shieldColor")
      }
    };
  }

  function drawHeld(kit, angle) {
    const held = kit.parts.held || gear.HELD[kit.held];
    return `<g transform="translate(334 394) rotate(${angle === undefined ? held.angle : angle})">${held.draw(kit, kit.colors.held)}</g>`;
  }

  function drawHeadAndHat(kit, prefix) {
    const hat = gear.HATS[kit.look.hat];
    const hatPart = function (name) { return hat[name] ? hat[name](kit, kit.colors.hat) : ""; };
    const drawEar = kit.parts.ear || fur.drawEar;
    const ears = drawEar(kit, "far") + drawEar(kit, "near");
    if (!hat.brim) return ears + face.drawHead(kit) + hatPart("overEars");
    return face.drawHead(kit) + hatPart("crown") + `<clipPath id="${prefix}-brim"><path d="${gear.ABOVE_BRIM}"/></clipPath><g clip-path="url(#${prefix}-brim)">${ears}</g>` + hatPart("brim");
  }

  const group = function (name, content, attributes) { return `<g class="${name}"${attributes ? " " + attributes : ""}>${content}</g>`; };

  // Du fond vers l'avant. De dos, les bras passent derrière le corps ; la cape et la queue, devant.
  function drawLayers(kit, prefix, settings) {
    const { look, view, colors } = kit;
    const costume = clothes.COSTUMES[look.costume];
    const cape = clothes.CAPES[look.cape];
    const sleeves = costume.sleeves(kit, colors.costume);
    const extra = function (name) { return kit.parts[name] ? kit.parts[name](kit) : ""; };
    const sway = (kit.pose.step || 0) * 6;
    const bob = Math.abs(kit.pose.step || 0) * -7;
    const shield = function (x, y) { return look.shield === "aucun" ? "" : `<g transform="translate(${x} ${y})">${gear.SHIELDS[look.shield](kit, colors.shield)}</g>`; };

    const heldArm = group("kitten-arm kitten-arm--held", fur.drawFarArm(kit, sleeves.far, drawHeld(kit, settings.heldAngle)));
    const freeArm = group("kitten-arm kitten-arm--free", view === "cote"
      ? fur.drawNearArm(kit, sleeves.near) + shield(158, 418)
      : mirror(fur.drawFarArm(kit, sleeves.far, "")).replace(/-clip-/g, "-free-clip-") + shield(68, 396));
    const tail = group("kitten-tail", (kit.parts.tail || fur.drawTail)(kit), `transform="rotate(${sway} ${view === "dos" ? 220 : 150} 490)" style="transform-origin:${view === "dos" ? 220 : 150}px 490px"`);
    const capeBack = group("kitten-cape", view === "cote" && look.cape !== "sac" ? `<g transform="matrix(1 0 -.12 1 42 0)">${cape.back(kit, colors.cape)}</g>` : cape.back(kit, colors.cape));
    const legs = fur.drawLegs(kit, clothes.drawLegwear(kit));
    const body = fur.drawBody(kit) + costume.body(kit, colors.costume);
    const collar = `<g transform="translate(${view === "cote" ? 8 : 0} 0)">${cape.front(kit, colors.cape) + clothes.NECKS[look.neck](kit, colors.neck)}</g>`;
    const head = group("kitten-head", `<g transform="rotate(${view === "cote" ? -6 : 0} 200 320)">${extra("behindHead") + drawHeadAndHat(kit, prefix) + extra("onHead")}</g>`);

    const upper = function (content) { return group("kitten-upper", `<g transform="rotate(${view === "cote" ? 3 : 0} 200 490)">${content}</g>`, `transform="translate(0 ${bob})"`); };
    if (view === "dos") return legs + upper(mirror(heldArm + freeArm) + body + capeBack + collar) + tail + upper(head).replace(/-brim/g, "-back-brim");
    if (view === "face") return capeBack + tail + legs + upper(heldArm + freeArm + body + collar + head);
    return extra("behindBody") + capeBack + tail + legs + upper(heldArm + body + freeArm + collar + head);
  }

  // options.view : VIEWS. crop : CROPS. label : texte de remplacement.
  // paper : grain et tremblé des images du jeu, pour une image fixe. animation : ANIMATIONS, sans le grain.
  // pose.step (-1 à 1) : étape d'une course. heldAngle : inclinaison de l'objet. shadow: false : sans ombre au sol.
  // mood : happy, eating, sad ou angry. prop : objet prêté par un mini-jeu, tenu à la place du sien (PROPS dans gear.js).
  // parts : pièces d'un autre animal, de trois quarts seulement (tools/cartes/animaux.js) : fur, marks, ear, tail, held, behindBody, behindHead, onHead.
  // fragment : seulement le contenu, à placer dans une autre image SVG.
  function draw(rawLook, options) {
    const settings = options || {};
    const look = catalog.normalize(rawLook);
    const direction = VIEWS.indexOf(settings.view) === -1 ? "droite" : settings.view;
    const view = direction === "droite" || direction === "gauche" ? "cote" : direction;
    const prefix = "kitten-" + (drawingCount += 1);
    const animation = ANIMATIONS.indexOf(settings.animation) === -1 ? "" : settings.animation;
    const paper = settings.paper && !animation;
    const kit = createKit(look, view, prefix, Object.assign({}, settings, { mood: settings.mood || ANIMATION_MOODS[animation] }));
    const shadow = settings.shadow === false ? "" : '<ellipse cx="204" cy="562" rx="138" ry="17" fill="#c99a5b" opacity=".45"/>';
    const figure = group("kitten-figure", drawLayers(kit, prefix, settings));
    const stride = view === "cote" ? "" : ' style="--stride:0px;--lift:-24px"';
    const content = `<g class="kitten${animation ? " kitten--" + animation : ""}"${stride} stroke-linejoin="round" stroke-linecap="round"${paper ? ` filter="url(#${prefix}-paper)"` : ""}>${shadow}${direction === "gauche" ? `<g transform="matrix(-1 0 0 1 420 0)">${figure}</g>` : figure}</g>`;
    if (settings.fragment) return content;
    const access = settings.label ? `role="img" aria-label="${settings.label}"` : 'aria-hidden="true"';
    const viewBox = CROPS[settings.crop] || (animation === "attack" ? CROPS.wide : CROPS.all);
    const size = viewBox.split(" ");
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" width="${size[2]}" height="${size[3]}" ${access}>${animation ? `<style>${MOTION}</style>` : ""}${paper ? paperFilter(prefix + "-paper") : ""}${content}</svg>`;
  }

  const api = { VIEWS: VIEWS, ANIMATIONS: ANIMATIONS, MOODS: face.MOODS, draw: draw };
  if (inNode) module.exports = api;
  else root.KittenDrawing = api;
})(typeof window !== "undefined" ? window : globalThis);
