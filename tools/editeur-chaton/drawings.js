// Éditeur de chaton : dessin SVG d'une apparence, calque par calque, du fond vers l'avant.
// Repère : le chaton est de face, centré sur x = 200, la tête vers y = 220 et les pieds vers y = 564.
(function (root) {
  "use strict";

  const catalog = typeof module !== "undefined" && module.exports ? require("./catalog.js") : root.KittenCatalog;
  const INK = "#3f2616";
  const GOLD = "#e6b23c";
  const LEATHER = "#84532b";
  const STEEL = "#b9c0c0";
  const LINEN = "#f3e6c8";
  const CROPS = { all: "-20 -30 440 620", head: "20 -20 360 360", face: "70 140 260 200", body: "-10 40 430 540" };
  let drawingCount = 0;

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
  const mirror = function (content) { return `<g transform="matrix(-1 0 0 1 400 0)">${content}</g>`; };
  const both = function (content) { return content + mirror(content); };
  const circlePath = function (x, y, r) { return `M${x - r} ${y}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0Z`; };

  // Une forme coloriée : aplat, ombre du côté bas droit, détails découpés à la forme, puis contour.
  function createShaper(prefix) {
    let clipCount = 0;
    return function (d, fill, details) {
      const clipId = prefix + "-clip-" + (clipCount += 1);
      return `<clipPath id="${clipId}"><path d="${d}"/></clipPath><path d="${d}" fill="${fill}"/>
        <g clip-path="url(#${clipId})">${details || ""}<path d="${d}" fill="none" stroke="${INK}" stroke-opacity=".17" stroke-width="22" transform="translate(-4 -6)"/></g>
        <path d="${d}" fill="none" stroke="${INK}" stroke-width="6.5"/>`;
    };
  }

  // --- Pelage -------------------------------------------------------------

  const MARKS = {
    uni: function () { return {}; },
    tigre: function (fur) {
      const c = fur.mark;
      return {
        head: patch("M191 112Q200 184 209 112Z", c) + both(patch("M158 112Q178 160 176 172Q160 152 146 116Z", c) + patch("M70 206Q104 206 122 216Q100 222 70 219Z", c) + patch("M72 240Q98 242 110 250Q94 254 74 252Z", c)),
        body: both(patch("M110 370Q142 372 158 382Q138 388 110 386Z", c) + patch("M106 418Q140 420 158 430Q136 436 106 434Z", c)),
        arm: patch("M84 340Q112 348 142 372L140 382Q108 364 80 356Z", c) + patch("M76 368Q104 374 136 396L132 405Q104 390 72 384Z", c),
        leg: patch("M112 494Q150 490 178 500Q150 504 112 507Z", c) + patch("M112 518Q140 514 160 522Q140 527 112 530Z", c),
        tail: line("M290 460L312 520M330 442L366 488M340 402L402 420M338 368L406 366", 13, c)
      };
    },
    taches: function (fur) {
      return {
        head: patch("M196 100C188 150 170 190 116 196C90 200 70 190 60 170L90 100Z", fur.mark) + patch("M268 100C262 130 280 156 330 176L340 100Z", fur.light) + patch("M144 340C146 290 176 262 200 262S254 290 256 340Z", fur.light),
        ear: patch("M60 40H200V200H60Z", fur.mark),
        body: patch("M100 380C150 370 172 420 160 510H90Z", fur.mark) + patch("M200 300C250 330 236 420 200 440S150 340 200 300Z", fur.light),
        leg: patch("M100 530H210V580H100Z", fur.light),
        tail: patch("M320 440L420 440V300H320Z", fur.mark)
      };
    },
    chaussettes: function (fur) {
      return {
        head: patch("M200 104C188 150 190 210 180 236C150 250 134 290 150 340H250C266 290 250 250 220 236C210 210 212 150 200 104Z", fur.light),
        body: patch("M200 300C262 330 250 450 200 470S138 330 200 300Z", fur.light),
        paw: patch("M60 370H160V460H60Z", fur.light),
        leg: patch("M100 514Q150 500 210 514V580H100Z", fur.light),
        tail: patch("M320 350Q370 366 420 350V290H320Z", fur.light)
      };
    },
    siamois: function (fur) {
      const c = dark(fur.mark, 0.25);
      return {
        head: `<g opacity=".85">${patch("M200 172C240 168 296 200 292 244C286 300 240 330 200 330S114 300 108 244C104 200 160 168 200 172Z", c)}</g>`,
        ear: patch("M60 40H200V200H60Z", c),
        paw: patch("M60 370H160V460H60Z", c),
        leg: patch("M100 510Q150 498 210 510V580H100Z", c),
        tail: patch("M250 290H420V530H250Z", c)
      };
    }
  };

  const EARS = {
    pointues: { shape: "M90 200C78 150 78 96 90 58C94 46 104 46 114 53C144 74 170 104 186 136Z", inner: "M106 186C98 146 98 110 104 80C128 98 148 120 162 146Z" },
    rondes: { shape: "M88 200C62 150 66 84 104 72C142 62 178 96 188 136Z", inner: "M104 186C84 146 88 104 112 94C136 90 154 112 164 144Z" },
    pliees: { shape: "M88 200C80 150 96 106 128 98C154 102 176 116 188 136Z", flap: "M128 98C94 104 66 138 72 184C106 180 146 158 162 122C152 108 140 102 128 98Z" }
  };

  function drawEar(kit, side) {
    const ear = EARS[kit.look.ears];
    const marks = kit.marks.ear || "";
    const base = kit.shape(ear.shape, kit.fur.color, marks);
    const front = ear.flap
      ? kit.shape(ear.flap, kit.fur.color, marks)
      : patch(ear.inner, "#eba084") + line("M112 158C108 140 106 128 108 112M124 154C118 140 116 134 116 126M138 150C132 142 130 138 126 134", 3, dark("#eba084", 0.4));
    return side === "right" ? mirror(base + front) : base + front;
  }

  const TAILS = {
    longue: "M250 474C312 484 346 444 342 384C338 342 346 314 372 314C400 316 404 350 400 392C392 474 344 522 250 512Z",
    panache: "M250 476C300 480 322 450 312 408C298 366 316 312 370 280C368 294 374 300 384 302C412 332 414 382 402 426C388 494 330 524 250 512Z",
    courte: "M256 470C292 474 306 452 316 434C330 418 356 428 352 452C344 494 304 516 256 508Z"
  };

  function drawTail(kit) {
    return kit.shape(TAILS[kit.look.tail], kit.fur.color, kit.marks.tail);
  }

  const LEG = "M130 440C124 480 126 506 120 526C106 540 108 564 138 566H176C194 564 194 544 190 524L194 444Z";
  const BODY = "M152 300C126 340 116 420 124 474C144 498 256 498 276 474C284 420 274 340 248 300Z";
  const ARM = "M154 310C116 320 90 356 80 398C78 424 104 440 128 430C142 420 148 396 160 370Z";
  const PAW = "M78 410C76 388 102 378 122 388C140 398 142 424 130 438C116 450 90 448 82 432C79 426 78 418 78 410Z";

  function drawLegs(kit) {
    const trousers = kit.look.costume === "gilet"
      ? kit.shape("M122 440C108 470 104 498 112 514C132 526 176 526 196 514L200 440Z", "#6d7444") : "";
    const boots = kit.look.costume === "armure"
      ? kit.shape("M124 492C122 510 124 520 118 530C104 542 108 566 138 568H178C196 566 196 544 192 526L192 492C170 500 146 500 124 492Z", STEEL, line("M108 534Q150 520 200 534", 4)) : "";
    const toes = boots ? "" : line("M138 548Q134 556 138 564M158 548Q155 556 158 564", 4);
    return both(kit.shape(LEG, kit.fur.color, kit.marks.leg) + toes + trousers + boots);
  }

  function drawBody(kit) {
    const belly = kit.marks.body && kit.look.pattern !== "tigre" ? "" : patch("M200 318C246 340 240 450 200 466S154 340 200 318Z", kit.fur.light);
    return kit.shape(BODY, kit.fur.color, (kit.marks.body || "") + belly);
  }

  // --- Costumes -----------------------------------------------------------

  const belt = function (y) {
    return patch(`M80 ${y}Q200 ${y + 20} 320 ${y}V${y + 22}Q200 ${y + 44} 80 ${y + 22}Z`, LEATHER) + line(`M80 ${y}Q200 ${y + 20} 320 ${y}M80 ${y + 22}Q200 ${y + 44} 320 ${y + 22}`, 5);
  };
  const buckle = function (y) {
    return `<rect x="182" y="${y + 4}" width="36" height="34" rx="6" fill="${GOLD}" stroke="${INK}" stroke-width="5"/><rect x="192" y="${y + 14}" width="16" height="14" rx="2" fill="${LEATHER}" stroke="${INK}" stroke-width="3"/>`;
  };
  const SHORT_SLEEVE = "M158 304C126 310 102 336 90 366C104 382 130 390 150 384L166 350Z";
  const LONG_SLEEVE = "M158 304C116 312 84 350 66 398C82 416 124 424 146 410C150 392 156 376 166 356Z";

  const COSTUMES = {
    aucun: { body: function () { return ""; }, sleeve: function () { return ""; } },
    tunique: {
      body: function (kit, c) {
        return kit.shape("M148 302C122 346 110 430 104 492C124 504 148 498 160 506C184 498 216 498 240 506C252 498 276 504 296 492C290 430 278 346 252 302Z", c,
          patch("M172 296L200 366L228 296Z", LINEN) + line("M168 296L200 370L232 296", 6) + line("M188 334L210 344M212 334L190 344", 3.5, LEATHER) + line("M140 462L132 500M200 462V500M260 462L268 500", 3.5, dark(c, 0.6)) + belt(420)) + buckle(424);
      },
      sleeve: function (kit, c) { return kit.shape(SHORT_SLEEVE, c, line("M88 356Q116 378 152 374", 4, dark(c, 0.6))); }
    },
    robe: {
      body: function (kit, c) {
        return kit.shape("M148 302C120 350 100 450 90 528C124 546 164 544 196 540L200 500L204 540C236 544 276 546 310 528C300 450 280 350 252 302Z", c,
          patch("M200 440C190 480 184 520 182 550H218C216 520 210 480 200 440Z", dark(c, 0.4)) + line("M200 310V420M200 448C190 480 184 520 182 550M200 448C210 480 216 520 218 550", 4.5) + line("M136 460L122 530M264 460L278 530", 3.5, dark(c, 0.6)) + line("M84 518Q140 536 190 530M210 530Q260 536 316 518", 6, GOLD) + belt(414)) + buckle(418);
      },
      sleeve: function (kit, c) { return kit.shape(LONG_SLEEVE, c, line("M62 386Q100 408 152 398", 6, GOLD) + line("M120 344Q112 366 114 384", 3.5, dark(c, 0.6))); }
    },
    armure: {
      body: function (kit, c) {
        return kit.shape("M142 420C122 446 112 474 108 498L146 510L172 496L200 516L228 496L254 510L292 498C288 474 278 446 258 420Z", c, line("M172 430V500M228 430V500", 4)) +
          kit.shape("M148 302C120 340 114 400 122 440C160 460 240 460 278 440C286 400 280 340 252 302Z", STEEL,
            patch("M146 330C134 360 132 390 138 420L152 424C146 390 150 356 162 330Z", light(STEEL, 0.7)) + line("M200 330V452M116 408Q200 440 284 408", 4)) +
          `<path d="M200 352l9 18 20 3-14 14 3 20-18-9-18 9 3-20-14-14 20-3z" fill="${GOLD}" stroke="${INK}" stroke-width="4"/>`;
      },
      sleeve: function (kit) {
        return kit.shape("M160 302C124 298 92 322 86 358C106 374 142 372 162 352Z", STEEL, patch("M150 306C124 306 104 322 98 342L110 344C118 328 134 318 152 318Z", light(STEEL, 0.7)) + line("M88 344Q122 358 162 338", 4));
      }
    },
    gilet: {
      body: function (kit, c) {
        const panel = kit.shape("M152 304C128 340 116 420 114 470L176 484L192 390L168 304Z", c, line("M122 464L172 474L186 390", 3, light(c, 0.5)) + line("M130 420L160 426", 4)) + `<circle cx="172" cy="400" r="6" fill="${GOLD}" stroke="${INK}" stroke-width="3"/><circle cx="168" cy="426" r="6" fill="${GOLD}" stroke="${INK}" stroke-width="3"/>`;
        return kit.shape("M150 302C124 344 114 420 120 466C160 482 240 482 280 466C286 420 276 344 250 302Z", LINEN, line("M200 330V450", 4) + line("M188 346L212 358M212 346L188 358", 3.5, LEATHER) + belt(436)) + both(panel) + buckle(440);
      },
      sleeve: function (kit) { return kit.shape("M158 304C122 310 96 340 84 374C98 394 132 400 152 390L166 350Z", LINEN, line("M82 364Q116 386 154 378", 4)); }
    }
  };

  // --- Cape et cou --------------------------------------------------------

  const CAPE_FRONT = "M134 298C110 312 102 334 112 350C146 366 180 356 200 344C220 356 254 366 288 350C298 334 290 312 266 298Z";
  const brooch = `<circle cx="200" cy="344" r="12" fill="${GOLD}" stroke="${INK}" stroke-width="5"/>`;
  const capeFolds = function (c) { return line("M96 380C74 430 62 480 58 540M304 380C326 430 338 480 342 540", 4, dark(c, 0.6)); };

  const CAPES = {
    aucune: { back: function () { return ""; }, front: function () { return ""; } },
    longue: {
      back: function (kit, c) { return kit.shape("M144 300C78 336 34 440 20 526C48 520 62 542 92 530C150 546 250 546 308 530C338 542 352 520 380 526C366 440 322 336 256 300Z", c, capeFolds(c)); },
      front: function (kit, c) { return kit.shape(CAPE_FRONT, c, line("M128 330Q160 344 190 338M272 330Q240 344 210 338", 3.5, dark(c, 0.6))) + brooch; }
    },
    feuilles: {
      back: function (kit, c) { return kit.shape("M144 300C84 336 50 410 34 490L62 480L74 520L104 494L128 530L160 500H240L272 530L296 494L326 520L338 480L366 490C350 410 316 336 256 300Z", c, capeFolds(c)); },
      front: function (kit, c) {
        const leaf = "M136 298C104 310 92 336 96 366L122 350L142 372L160 348L184 362L200 338L160 300Z";
        return both(kit.shape(leaf, light(c, 0.18), line("M150 306L100 360M150 306L142 366", 3, dark(c, 0.5)))) + brooch;
      }
    },
    royale: {
      back: function (kit, c) {
        const edge = "M20 526C48 520 62 542 92 530C150 546 250 546 308 530C338 542 352 520 380 526";
        return kit.shape("M144 300C78 336 34 440 20 526C48 520 62 542 92 530C150 546 250 546 308 530C338 542 352 520 380 526C366 440 322 336 256 300Z", c, capeFolds(c) + line(edge, 40, LINEN));
      },
      front: function (kit) {
        const spots = [[134, 330], [160, 344], [240, 344], [266, 330]].map(function (at) { return `<ellipse cx="${at[0]}" cy="${at[1]}" rx="4" ry="7" fill="${INK}"/>`; }).join("");
        return kit.shape("M132 296C104 306 100 326 108 340C112 356 130 354 138 362C152 372 164 358 176 366C188 370 194 360 200 356C206 360 212 370 224 366C236 358 248 372 262 362C270 354 288 356 292 340C300 326 296 306 268 296Z", LINEN, spots) + brooch;
      }
    }
  };

  const NECKS = {
    rien: function () { return ""; },
    grelot: function (kit) {
      return kit.shape("M142 304Q200 346 258 304L262 322Q200 366 138 322Z", "#b8432f") + kit.shape(circlePath(200, 352, 17), GOLD) + line("M186 354H214M200 356V364", 4);
    },
    noeud: function (kit) {
      return both(kit.shape("M200 340C180 318 152 312 142 320C134 336 136 356 146 368C164 370 188 358 200 346Z", "#b8432f", line("M196 342L164 340", 4))) + kit.shape(circlePath(200, 342, 13), "#b8432f");
    }
  };

  // --- Objet tenu, dessiné autour de la patte (0, 0) ------------------------

  const HELD = {
    rien: function () { return ""; },
    epee: function (kit) {
      return `<g transform="translate(104 414) rotate(-17)">${kit.shape("M-15 -28V-186L0 -216L15 -186V-28Z", STEEL, patch("M-15 -28V-216H0V-28Z", light(STEEL, 0.7)) + line("M0 -40V-180", 3.5))}
        ${kit.shape("M-38 -40H38Q46 -32 38 -24H-38Q-46 -32 -38 -40Z", GOLD)}${kit.shape("M-8 -24H8V34H-8Z", LEATHER)}${kit.shape(circlePath(0, 42, 11), GOLD)}</g>`;
    },
    baton: function (kit) {
      return `<g transform="translate(98 414) rotate(-10)">${kit.shape("M-8 -214L-10 142Q0 148 10 142L8 -214Z", LEATHER)}${kit.shape(circlePath(0, -246, 31), "#f09a2c", `<circle cx="-9" cy="-257" r="10" fill="#ffe2a0"/>`)}
        ${kit.shape("M-22 -224C-14 -210 14 -210 22 -224L16 -196H-16Z", LEATHER)}</g>`;
    },
    poisson: function (kit) {
      return `<g transform="translate(104 414) rotate(-24)">${kit.shape("M-6 -120H6V44H-6Z", LEATHER)}
        ${kit.shape("M0 -112C-30 -128 -34 -172 0 -206C34 -172 30 -128 0 -112Z", "#69afd3", line("M-24 -168Q0 -152 24 -168M-26 -148Q0 -132 26 -148", 3.5, "#35708f"))}
        ${kit.shape("M0 -116L-24 -90Q0 -100 24 -90Z", "#69afd3")}<circle cx="-9" cy="-180" r="4.500" fill="${INK}"/><circle cx="9" cy="-180" r="4.500" fill="${INK}"/></g>`;
    }
  };

  function drawArms(kit) {
    const costume = COSTUMES[kit.look.costume];
    const arm = kit.shape(ARM, kit.fur.color, kit.marks.arm) + costume.sleeve(kit, kit.colors.costume);
    const paw = kit.shape(PAW, kit.fur.color, kit.marks.paw) + line("M96 432Q93 439 97 445M112 434Q110 441 113 446", 4);
    return arm + HELD[kit.look.held](kit) + paw + mirror(arm + paw);
  }

  // --- Tête ---------------------------------------------------------------

  const HEAD = "M200 116C266 116 320 156 326 224C330 286 272 326 200 326S70 286 74 224C80 156 134 116 200 116Z";

  function drawEye(kit) {
    const color = kit.colors.eye;
    if (kit.look.eyes === "rieurs") return line("M112 236Q140 200 168 236", 8);
    const pupil = kit.look.eyes === "etoiles"
      ? patch("M140 204l7 14 15 2-11 11 3 16-14-8-14 8 3-16-11-11 15-2z", INK)
      : `<ellipse cx="142" cy="225" rx="16" ry="20" fill="#24140c"/>`;
    const lid = kit.look.eyes === "malins" ? patch("M98 186H182V222L98 206Z", kit.lidColor) + line("M100 206L180 222", 7) : "";
    return kit.shape("M110 226C110 206 122 193 140 193S170 206 170 226S158 258 140 258S110 246 110 226Z", light(color, 0.25),
      `<ellipse cx="140" cy="236" rx="26" ry="20" fill="${color}"/>${pupil}<circle cx="149" cy="215" r="7" fill="#fff"/><circle cx="134" cy="238" r="3.500" fill="#fff"/>${lid}`);
  }

  const MOUTHS = {
    sourire: function () { return line("M200 270V276C196 294 170 294 162 280M200 276C204 294 230 294 238 280", 5); },
    joie: function (kit) { return kit.shape("M168 280Q200 288 232 280C230 304 216 314 200 314S170 304 168 280Z", "#8c2f2a", `<ellipse cx="200" cy="312" rx="20" ry="13" fill="#ef8f7f"/>`) + line("M200 268V282", 5); },
    malice: function () { return line("M200 270V278C206 296 234 292 242 272M200 278C194 286 184 288 174 284", 5) + `<path d="M218 288l5 12 7-14z" fill="#fff" stroke="${INK}" stroke-width="3"/>`; }
  };

  function drawFace(kit) {
    const eye = drawEye(kit);
    // Le reflet et la pupille restent du même côté : l'œil droit est déplacé, pas retourné, sauf paupière inclinée.
    const eyes = kit.look.eyes === "malins" ? both(eye) : eye + `<g transform="translate(120 0)">${eye.replace(/-clip-/g, "-right-clip-")}</g>`;
    const whisker = kit.look.fur === "nuit" || kit.look.pattern === "siamois" ? "#2d1a10" : INK;
    const nose = kit.shape("M184 254Q200 247 216 254C214 264 206 271 200 271S186 264 184 254Z", "#e58272");
    return eyes + both(`<ellipse cx="112" cy="274" rx="17" ry="10" fill="#ec6f52" opacity=".28"/>` + line("M92 262Q62 254 34 258M94 276Q64 276 40 288", 3.5, whisker)) + MOUTHS[kit.look.mouth](kit) + nose;
  }

  function drawHead(kit) {
    const muzzle = kit.look.pattern === "siamois" ? "" : `<ellipse cx="200" cy="296" rx="62" ry="38" fill="${kit.fur.light}" opacity=".75"/>`;
    return kit.shape(HEAD, kit.fur.color, (kit.marks.head || "") + muzzle) + drawFace(kit);
  }

  // --- Chapeaux : crown derrière les oreilles, brim devant --------------------

  const BRIM = "M28 200C70 140 134 118 200 118S330 140 372 200C324 178 262 168 200 168S76 178 28 200Z";
  // Au-dessus de cette courbe, cachée par le bord, les oreilles sont visibles ; en dessous, elles sont coupées.
  const ABOVE_BRIM = "M-20 -30H420V200H372C324 160 262 144 200 144S76 160 28 200H-20Z";
  const HATS = {
    aucun: {},
    mage: {
      crown: function (kit, c) {
        return kit.shape("M112 156C128 92 158 30 214 4C250 -12 292 8 310 34C316 46 302 52 288 48C270 44 262 54 268 76C276 104 284 130 290 156Z", c,
          patch("M108 118Q200 84 296 118V146Q200 112 104 146Z", dark(c, 0.4)) + line("M108 118Q200 84 296 118", 4) + line("M206 30Q226 40 250 34M200 54Q222 62 244 54", 3.5, dark(c, 0.6)));
      },
      brim: function (kit, c) { return kit.shape(BRIM, c, line("M60 180Q200 112 340 180", 3.5, dark(c, 0.5))); }
    },
    mousquetaire: {
      crown: function (kit, c) { return kit.shape("M116 154C112 96 128 58 160 56C182 54 188 66 204 64C226 58 254 58 268 80C284 104 286 130 286 154Z", c, patch("M108 112Q200 82 296 112V142Q200 112 104 142Z", GOLD) + line("M108 112Q200 82 296 112", 4)); },
      brim: function (kit, c) {
        return kit.shape(BRIM, c, line("M60 180Q200 112 340 180", 3.5, dark(c, 0.5))) +
          kit.shape("M252 146C262 96 300 50 352 40C346 54 362 56 382 56C370 68 380 78 388 86C370 90 370 100 372 112C340 112 300 126 268 154Z", LINEN, line("M260 148C284 108 320 78 364 62", 3.5));
      }
    },
    casque: {
      overEars: function (kit, c) {
        return kit.shape("M184 92C174 48 198 14 242 12C274 12 290 36 280 60C262 46 236 56 216 94Z", c) +
          kit.shape("M72 216C70 136 126 86 200 86S330 136 328 216C310 184 256 172 226 172L212 214Q200 222 188 214L174 172C144 172 90 184 72 216Z", STEEL,
            patch("M106 168C112 134 138 112 166 104L172 116C148 124 128 142 122 162Z", light(STEEL, 0.75)) + line("M200 84V176", 4) + line("M62 196C96 150 150 146 176 146H224C250 146 304 150 338 196", 5)) +
          both(`<circle cx="106" cy="178" r="5" fill="${GOLD}" stroke="${INK}" stroke-width="3"/><circle cx="150" cy="160" r="5" fill="${GOLD}" stroke="${INK}" stroke-width="3"/>`);
      }
    },
    bandana: {
      overEars: function (kit, c) {
        const dots = [[130, 158], [166, 134], [204, 152], [240, 134], [274, 160]].map(function (at) { return `<circle cx="${at[0]}" cy="${at[1]}" r="7" fill="${light(c, 0.75)}"/>`; }).join("");
        return kit.shape("M318 184C346 172 372 180 382 198C362 198 344 204 322 200Z", c) + kit.shape("M316 190C338 204 348 226 344 248C330 236 316 218 308 200Z", c) +
          kit.shape("M72 208C74 146 126 108 200 108S326 146 328 208C286 176 244 168 200 168S114 176 72 208Z", c, dots) + kit.shape(circlePath(320, 192, 11), c);
      }
    },
    couronne: {
      overEars: function (kit) {
        return kit.shape("M144 140L132 70L168 102L200 54L232 102L268 70L256 140Q200 120 144 140Z", GOLD, line("M138 122Q200 102 262 122", 4)) +
          [[132, 68], [200, 52], [268, 68]].map(function (at) { return kit.shape(circlePath(at[0], at[1], 8), "#b8432f"); }).join("") + kit.shape(circlePath(200, 108, 8), "#69afd3");
      }
    }
  };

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

  // options.crop : cadrage (CROPS) ; options.paper : grain et tremblé, à éviter sur les vignettes ; options.label : texte de remplacement.
  function draw(rawLook, options) {
    const settings = options || {};
    const look = catalog.normalize(rawLook);
    const prefix = "kitten-" + (drawingCount += 1);
    const fur = catalog.choiceOf("fur", look.fur);
    const kit = {
      look: look,
      fur: fur,
      marks: MARKS[look.pattern](fur),
      lidColor: look.pattern === "siamois" ? dark(fur.mark, 0.25) : fur.color,
      shape: createShaper(prefix),
      colors: {
        eye: catalog.choiceOf("eyeColor", look.eyeColor).color,
        costume: catalog.choiceOf("costumeColor", look.costumeColor).color,
        cape: catalog.choiceOf("capeColor", look.capeColor).color,
        hat: catalog.choiceOf("hatColor", look.hatColor).color
      }
    };
    const hat = HATS[look.hat];
    const hatPart = function (part) { return hat[part] ? hat[part](kit, kit.colors.hat) : ""; };
    const ears = drawEar(kit, "left") + drawEar(kit, "right");
    const earsAboveBrim = `<clipPath id="${prefix}-brim"><path d="${ABOVE_BRIM}"/></clipPath><g clip-path="url(#${prefix}-brim)">${ears}</g>`;
    const head = hat.brim ? drawHead(kit) + hatPart("crown") + earsAboveBrim + hatPart("brim") : ears + drawHead(kit) + hatPart("overEars");
    const layers = [
      `<ellipse cx="204" cy="562" rx="138" ry="17" fill="#c99a5b" opacity=".45"/>`,
      CAPES[look.cape].back(kit, kit.colors.cape),
      drawTail(kit), drawLegs(kit), drawBody(kit),
      COSTUMES[look.costume].body(kit, kit.colors.costume),
      drawArms(kit),
      CAPES[look.cape].front(kit, kit.colors.cape),
      NECKS[look.neck](kit),
      head
    ].join("");
    const access = settings.label ? `role="img" aria-label="${settings.label}"` : `aria-hidden="true"`;
    const viewBox = CROPS[settings.crop] || CROPS.all;
    const size = viewBox.split(" ");
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" width="${size[2]}" height="${size[3]}" ${access}>${settings.paper ? paperFilter(prefix + "-paper") : ""}
      <g stroke-linejoin="round" stroke-linecap="round"${settings.paper ? ` filter="url(#${prefix}-paper)"` : ""}>${layers}</g></svg>`;
  }

  const api = { draw: draw };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.KittenDrawing = api;
})(typeof window !== "undefined" ? window : globalThis);
