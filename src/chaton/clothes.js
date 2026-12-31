// Dessin du chaton : costumes, souliers, capes et ce qui se porte autour du cou.
(function (root) {
  "use strict";

  const base = typeof module !== "undefined" && module.exports ? require("./base.js") : root.KittenParts.base;
  const { INK, GOLD, LEATHER, STEEL, LINEN, TROUSERS, dark, light, line, patch, folds, mirror, both, turn, circlePath, starPath } = base;

  const belt = function (y) {
    return patch(`M80 ${y}Q200 ${y + 20} 320 ${y}V${y + 22}Q200 ${y + 44} 80 ${y + 22}Z`, LEATHER) + line(`M80 ${y}Q200 ${y + 20} 320 ${y}M80 ${y + 22}Q200 ${y + 44} 320 ${y + 22}`, 5);
  };
  const buckle = function (y) {
    return `<rect x="182" y="${y + 4}" width="36" height="34" rx="6" fill="${GOLD}" stroke="${INK}" stroke-width="5"/><rect x="192" y="${y + 14}" width="16" height="14" rx="2" fill="${LEATHER}" stroke="${INK}" stroke-width="3"/>`;
  };
  // Manches : near pour le bras du premier plan, far pour celui qui tient l'objet.
  const SHORT_SLEEVE = {
    near: "M152 304C120 310 92 338 78 372C92 392 116 400 134 396C138 380 152 366 166 354Z",
    far: "M246 302C278 306 302 322 318 344C314 364 296 382 276 386L240 362Z"
  };
  const LONG_SLEEVE = {
    near: "M152 304C110 312 78 350 66 392C70 424 108 446 146 448C156 432 158 414 156 398C146 392 142 384 148 376L166 354Z",
    far: "M246 302C286 306 324 334 348 366C346 394 318 418 294 412C272 404 252 386 240 362Z"
  };

  // Plis du buste, pincés par la ceinture, et plis du bas du vêtement.
  const CHEST_FOLDS = {
    lights: [[132, 330, 118, 370, 122, 412, 7]],
    creases: [[176, 424, 178, 398, 166, 376, 3], [248, 426, 254, 396, 242, 366, 4], [266, 420, 272, 394, 266, 372, 3], [230, 428, 234, 410, 228, 394, 2.5]]
  };
  const SKIRT_FOLDS = {
    hollows: "M60 440Q200 462 330 440V454Q200 478 60 454ZM126 450L112 510H138L146 454ZM184 460L178 510H204L200 460ZM234 458L240 510H262L250 456Z",
    lights: [[158, 462, 154, 482, 154, 502, 5], [220, 464, 222, 484, 222, 502, 5]],
    creases: [[126, 452, 114, 476, 112, 500, 4], [146, 456, 140, 480, 138, 506, 3.5], [200, 460, 206, 484, 204, 508, 4], [180, 460, 176, 480, 178, 500, 2.5], [250, 456, 260, 480, 262, 504, 4]]
  };
  const ROBE_FOLDS = {
    hollows: "M60 434Q200 456 330 434V450Q200 474 60 450ZM140 450L108 545H138L158 454ZM246 452L262 545H286L264 450Z",
    lights: [[128, 456, 104, 496, 98, 528, 6], [176, 460, 162, 500, 162, 532, 5], [236, 460, 242, 500, 244, 532, 5]],
    creases: [[140, 450, 116, 494, 108, 536, 4.5], [160, 456, 144, 500, 138, 540, 3.5], [246, 454, 260, 498, 262, 540, 4.5], [264, 452, 282, 492, 286, 532, 3.5]]
  };
  const NEAR_SLEEVE_FOLDS = {
    lights: [[132, 316, 100, 336, 90, 364, 7]],
    creases: [[146, 318, 112, 336, 102, 374, 4], [156, 338, 130, 352, 124, 388, 3.5], [112, 330, 92, 346, 88, 368, 2.5]]
  };
  const FAR_SLEEVE_FOLDS = { creases: [[258, 314, 288, 330, 298, 360, 4], [250, 332, 268, 350, 274, 380, 3]] };
  const NEAR_ELBOW_FOLDS = { creases: [[78, 380, 98, 398, 130, 404, 4], [76, 404, 96, 420, 128, 424, 3.5]] };

  const TUNIC = "M148 302C122 346 110 430 104 492C124 504 148 498 160 506C184 498 216 498 240 506C252 498 276 504 296 492C290 430 278 346 252 302Z";
  const ROBE = "M148 302C120 350 100 450 90 528C124 546 164 544 210 540L218 500L224 540C250 544 276 546 310 528C300 450 280 350 252 302Z";
  const SHIRT = "M150 302C124 344 114 420 120 466C160 482 240 482 280 466C286 420 276 344 250 302Z";
  const HIPS = "M118 440C114 470 116 486 122 494C160 510 240 510 280 494L284 440Z";
  const NAVY = "#465a80";

  // Les deux pans d'un vêtement ouvert : le plus proche est plus large de trois quarts.
  function sides(kit, panel) {
    const far = panel.replace(/-clip-/g, "-far-clip-");
    if (kit.view !== "cote") return panel + mirror(far);
    return `<g transform="matrix(1.2 0 0 1 -23 0)">${panel}</g><g transform="matrix(-.72 0 0 1 368 0)">${far}</g>`;
  }

  // Manches simples, courtes ou longues ; details(côté) ajoute un motif.
  function plainSleeves(kit, c, shapes, details) {
    const extra = details || function () { return ""; };
    return {
      near: kit.shape(shapes.near, c, extra("near") + folds(c, NEAR_SLEEVE_FOLDS)),
      far: kit.shape(shapes.far, c, extra("far") + folds(c, FAR_SLEEVE_FOLDS))
    };
  }

  const STAR_PLACES = [[134, 350, 9], [166, 392, 7], [262, 348, 8], [250, 396, 9], [128, 474, 10], [160, 506, 7], [250, 476, 9], [284, 508, 8], [190, 470, 6]];
  const stars = function (places, color) { return places.map(function (at) { return patch(starPath(at[0], at[1], at[2]), color); }).join(""); };

  // body(kit, couleur), sleeves(kit, couleur) et, pour un pantalon, trousers(couleur).
  const COSTUMES = {
    aucun: { body: function () { return ""; }, sleeves: function () { return { near: "", far: "" }; } },
    tunique: {
      body: function (kit, c) {
        return kit.shape(TUNIC, c,
          folds(c, CHEST_FOLDS) + turn(kit, patch("M172 296L200 366L228 296Z", LINEN) + line("M168 296L200 370L232 296", 6) + line("M188 334L210 344M212 334L190 344", 3.5, LEATHER)) + folds(c, SKIRT_FOLDS) + belt(420)) + turn(kit, buckle(424));
      },
      sleeves: function (kit, c) {
        return {
          near: kit.shape(SHORT_SLEEVE.near, c, folds(c, NEAR_SLEEVE_FOLDS) + line("M82 360Q104 382 140 382", 4, dark(c, 0.6))),
          far: kit.shape(SHORT_SLEEVE.far, c, folds(c, FAR_SLEEVE_FOLDS) + line("M310 336Q302 362 266 376", 4, dark(c, 0.6)))
        };
      }
    },
    robe: {
      // extra : motif du tissu, pour les variantes de la robe.
      body: function (kit, c, extra) {
        extra = extra || "";
        return kit.shape(ROBE, c,
          folds(c, CHEST_FOLDS) + folds(c, ROBE_FOLDS) + extra + turn(kit, patch("M200 440C190 480 184 520 182 550H218C216 520 210 480 200 440Z", dark(c, 0.4)) + line("M200 310V420M200 448C190 480 184 520 182 550M200 448C210 480 216 520 218 550", 4.5)) + line("M64 518Q200 542 336 518", 6, GOLD) + belt(414)) + turn(kit, buckle(418));
      },
      sleeves: function (kit, c) {
        return {
          near: kit.shape(LONG_SLEEVE.near, c, folds(c, NEAR_SLEEVE_FOLDS) + folds(c, NEAR_ELBOW_FOLDS) + line("M134 388Q142 418 130 452", 6, GOLD)),
          far: kit.shape(LONG_SLEEVE.far, c, folds(c, FAR_SLEEVE_FOLDS) + line("M336 352Q328 390 288 408", 6, GOLD))
        };
      }
    },
    armure: {
      body: function (kit, c) {
        return kit.shape("M142 420C122 446 112 474 108 498L146 510L172 496L200 516L228 496L254 510L292 498C288 474 278 446 258 420Z", c, folds(c, SKIRT_FOLDS)) +
          kit.shape("M148 302C120 340 114 400 122 440C160 460 240 460 278 440C286 400 280 340 252 302Z", STEEL,
            patch("M146 330C134 360 132 390 138 420L152 424C146 390 150 356 162 330Z", light(STEEL, 0.7)) + line("M116 408Q210 440 284 408", 4) + turn(kit, line("M200 330V452", 4))) +
          turn(kit, `<path d="M200 352l9 18 20 3-14 14 3 20-18-9-18 9 3-20-14-14 20-3z" fill="${GOLD}" stroke="${INK}" stroke-width="4"/>`);
      },
      sleeves: function (kit) {
        const shine = light(STEEL, 0.7);
        return {
          near: kit.shape("M156 300C116 296 84 324 76 364C98 384 138 380 164 356Z", STEEL, patch("M146 306C116 308 98 326 92 350L104 352C112 334 130 320 150 318Z", shine) + line("M78 350Q118 366 164 342", 4)),
          far: kit.shape("M242 300C280 298 312 320 322 352C304 372 268 378 240 360Z", STEEL, patch("M250 306C278 306 296 320 304 334L294 338C284 326 268 318 250 318Z", shine) + line("M320 340Q282 360 240 346", 4))
        };
      }
    },
    gilet: {
      trousers: function () { return TROUSERS; },
      body: function (kit, c) {
        const panel = kit.shape("M152 304C128 340 116 420 114 470L176 484L192 390L168 304Z", c, folds(c, { hollows: "M150 300L168 304L192 390L182 430L166 390Z", creases: [[150, 320, 134, 356, 138, 400, 3], [130, 432, 146, 446, 168, 446, 3]] }) + line("M122 464L172 474L186 390", 3, light(c, 0.5)) + line("M130 420L160 426", 4)) + `<circle cx="172" cy="400" r="6" fill="${GOLD}" stroke="${INK}" stroke-width="3"/><circle cx="168" cy="426" r="6" fill="${GOLD}" stroke="${INK}" stroke-width="3"/>`;
        if (kit.view === "dos") return kit.shape(HIPS, TROUSERS) + kit.shape("M152 304C128 340 116 420 114 470Q200 492 286 470C284 420 272 340 248 304Z", c, folds(c, CHEST_FOLDS) + line("M200 330V470", 4, dark(c, 0.6)));
        return kit.shape(HIPS, TROUSERS) +
          kit.shape(SHIRT, LINEN, turn(kit, line("M200 330V450", 4) + line("M190 346L210 358M210 346L190 358", 3.5, LEATHER)) + belt(436)) + sides(kit, panel) + turn(kit, buckle(440));
      },
      sleeves: function (kit) {
        return {
          near: kit.shape(SHORT_SLEEVE.near, LINEN, folds(LINEN, NEAR_SLEEVE_FOLDS) + line("M82 358Q104 380 142 380", 4)),
          far: kit.shape(SHORT_SLEEVE.far, LINEN, folds(LINEN, FAR_SLEEVE_FOLDS) + line("M308 332Q300 360 262 374", 4))
        };
      }
    },
    mariniere: {
      trousers: function () { return NAVY; },
      body: function (kit, c) {
        return kit.shape(HIPS, NAVY) + kit.shape(SHIRT, LINEN, line("M90 338Q200 356 310 338M90 364Q200 382 310 364M90 390Q200 408 310 390M90 416Q200 434 310 416M90 442Q200 460 310 442", 11, c)) +
          turn(kit, kit.shape("M160 296L200 356L240 296Z", c));
      },
      sleeves: function (kit, c) {
        return plainSleeves(kit, LINEN, SHORT_SLEEVE, function (side) {
          return side === "near" ? line("M136 300Q132 336 156 366M110 312Q100 350 134 392", 11, c) : line("M264 296Q270 336 250 372M292 306Q300 350 270 390", 11, c);
        });
      }
    },
    salopette: {
      trousers: function (c) { return c; },
      body: function (kit, c) {
        const button = function (x) { return `<circle cx="${x}" cy="362" r="8" fill="${GOLD}" stroke="${INK}" stroke-width="4"/>`; };
        const straps = kit.view === "dos" ? line("M156 304L238 420M244 304L162 420", 20) + line("M156 304L238 420M244 304L162 420", 11, c) : turn(kit, line("M160 300L166 362M240 300L234 362", 20) + line("M160 300L166 362M240 300L234 362", 11, c));
        return kit.shape(SHIRT, LINEN, folds(LINEN, CHEST_FOLDS)) + straps + kit.shape("M116 414Q200 432 284 414L282 494C240 510 160 510 120 494Z", c, folds(c, { creases: [[134, 424, 128, 460, 132, 494, 4], [262, 424, 270, 460, 264, 494, 4]] })) +
          turn(kit, kit.shape("M152 350H248L254 430H146Z", c, "") + kit.shape("M176 384H224V412Q200 426 176 412Z", light(c, 0.15), "", 4) + button(166) + button(234));
      },
      sleeves: function (kit) { return plainSleeves(kit, LINEN, SHORT_SLEEVE); }
    },
    kimono: {
      body: function (kit, c) {
        const petals = [[132, 480], [264, 470], [170, 514], [286, 512], [140, 350], [262, 350]].map(function (at) { return base.flower(at[0], at[1], 9, LINEN, GOLD); }).join("");
        return kit.shape(ROBE, c, folds(c, ROBE_FOLDS) + petals + turn(kit, line("M242 296L176 400M160 296L206 362", 20, LINEN) + line("M252 302L184 410M170 292L212 350M150 300L200 372M232 292L166 398", 4) + line("M210 440C196 480 190 510 188 548", 5))) +
          kit.shape("M112 388Q200 408 288 388L290 436Q200 458 110 436Z", light(c, 0.65), line("M100 412Q200 432 300 412", 6, dark(c, 0.2))) +
          (kit.view === "dos" ? kit.shape("M200 404C176 374 140 376 140 400C138 432 160 440 200 424C240 440 262 432 260 400C260 376 224 374 200 404Z", light(c, 0.65)) : "");
      },
      sleeves: function (kit, c) { return plainSleeves(kit, c, LONG_SLEEVE, function (side) { return side === "near" ? line("M134 388Q142 418 130 452", 14, LINEN) : line("M340 350Q332 392 288 412", 14, LINEN); }); }
    },
    pourpoint: {
      body: function (kit, c) {
        const paw = `<g fill="${GOLD}"><ellipse cx="200" cy="394" rx="18" ry="14"/><circle cx="177" cy="376" r="8"/><circle cx="192" cy="364" r="8"/><circle cx="209" cy="364" r="8"/><circle cx="224" cy="376" r="8"/></g>`;
        return kit.shape(TUNIC, c, folds(c, CHEST_FOLDS) + folds(c, SKIRT_FOLDS) + line("M96 488Q200 508 304 488", 9, GOLD) + (kit.view === "dos" ? paw : turn(kit, paw)) + belt(424)) + turn(kit, buckle(428)) +
          turn(kit, both(kit.shape("M200 312L152 298L144 330Q160 350 190 344Z", LINEN)));
      },
      sleeves: function (kit, c) { return plainSleeves(kit, c, LONG_SLEEVE, function (side) { return side === "near" ? line("M134 388Q142 418 130 452", 18, LINEN) : line("M340 350Q332 392 288 412", 18, LINEN); }); }
    },
    etoilee: {
      body: function (kit, c) { return COSTUMES.robe.body(kit, c, stars(STAR_PLACES, "#ffe9a3")); },
      sleeves: function (kit, c) { return COSTUMES.robe.sleeves(kit, c); }
    }
  };

  const LEGS = "M122 440C108 470 104 498 112 514C132 526 176 526 196 514L200 440Z";
  const LEG_FOLDS = { hollows: "M140 446L132 520H152L160 446Z", creases: [[122, 450, 130, 478, 122, 504, 3], [158, 450, 166, 480, 158, 514, 3.5], [184, 450, 178, 476, 186, 502, 3]] };
  const BOOT = "M124 492C122 510 124 520 118 530C104 542 108 566 138 568H178C196 566 196 544 192 526L192 492C170 500 146 500 124 492Z";

  const SHOES = {
    aucuns: function () { return ""; },
    sandales: function (kit, c) { return line("M112 552Q150 530 194 548M126 528Q156 540 188 526", 13) + line("M112 552Q150 530 194 548M126 528Q156 540 188 526", 6, c); },
    chaussons: function (kit, c) { return kit.shape("M116 530C104 542 106 568 138 568H178C196 566 196 544 192 528C170 538 140 538 116 530Z", c) + kit.shape(circlePath(130, 536, 11), LINEN, "", 4); },
    bottes: function (kit, c) { return kit.shape(BOOT, c, line("M108 548Q150 536 200 548", 4)) + kit.shape("M116 484Q158 498 200 484L198 506Q158 518 118 506Z", light(c, 0.35)); }
  };

  // Pantalon et souliers d'une patte, dans le repère de la patte (fur.js).
  function drawLegwear(kit) {
    const costume = COSTUMES[kit.look.costume];
    const cloth = costume.trousers ? costume.trousers(kit.colors.costume) : null;
    const armoured = kit.look.costume === "armure" && kit.look.shoes === "aucuns";
    return (cloth ? kit.shape(LEGS, cloth, folds(cloth, LEG_FOLDS)) : "") +
      (armoured ? kit.shape(BOOT, STEEL, line("M108 534Q150 520 200 534", 4)) : SHOES[kit.look.shoes](kit, kit.colors.shoes));
  }

  // --- Cape et cou --------------------------------------------------------

  const CAPE_FRONT = "M134 298C110 312 102 334 112 350C146 366 180 356 200 344C220 356 254 366 288 350C298 334 290 312 266 298Z";
  const brooch = function (kit) { return kit.view === "dos" ? "" : `<circle cx="200" cy="344" r="12" fill="${GOLD}" stroke="${INK}" stroke-width="5"/>`; };
  const capeFolds = function (c) {
    return folds(c, {
      hollows: "M150 300H250L300 540H104ZM104 340C76 400 58 470 50 534L78 536C82 470 100 400 122 346ZM296 340C322 400 336 470 336 534L358 530C352 470 334 400 308 340Z",
      lights: [[108, 334, 58, 420, 36, 516, 8], [120, 372, 92, 450, 88, 522, 6], [318, 372, 348, 440, 366, 514, 7]],
      creases: [[118, 334, 70, 420, 50, 530, 4], [130, 360, 90, 440, 78, 532, 4], [94, 372, 54, 440, 34, 516, 2.5], [128, 420, 110, 480, 110, 530, 3.5], [296, 344, 330, 430, 336, 532, 4.5], [310, 350, 346, 430, 358, 526, 3], [286, 400, 306, 470, 306, 528, 3]]
    });
  };
  const COLLAR_FOLDS = {
    hollows: "M120 344Q150 340 196 346L190 360L150 364ZM280 344Q250 340 204 346L210 360L250 364Z",
    lights: [[122, 326, 144, 338, 178, 338, 5], [278, 326, 256, 338, 224, 338, 5]],
    creases: [[118, 322, 146, 346, 190, 343, 4], [138, 306, 158, 330, 190, 337, 3.5], [116, 342, 142, 356, 176, 352, 2.5], [282, 322, 254, 346, 210, 343, 4], [262, 306, 242, 330, 210, 337, 3.5], [284, 342, 258, 356, 224, 352, 2.5]]
  };

  const LONG_CAPE = "M144 300C78 336 34 440 20 526C48 520 62 542 92 530C150 546 250 546 308 530C338 542 352 520 380 526C366 440 322 336 256 300Z";
  const WING = "M158 372C110 268 40 230 -22 262C2 278 2 300 -8 322C18 320 28 338 22 362C48 354 62 372 62 396C92 380 126 390 158 412Z";

  // back : derrière le corps, ou par-dessus quand le chaton est de dos. front : ce qui passe sur la poitrine.
  const CAPES = {
    aucune: { back: function () { return ""; }, front: function () { return ""; } },
    longue: {
      back: function (kit, c) { return kit.shape(LONG_CAPE, c, capeFolds(c)); },
      front: function (kit, c) { return kit.shape(CAPE_FRONT, c, folds(c, COLLAR_FOLDS)) + brooch(kit); }
    },
    feuilles: {
      back: function (kit, c) { return kit.shape("M144 300C84 336 50 410 34 490L62 480L74 520L104 494L128 530L160 500H240L272 530L296 494L326 520L338 480L366 490C350 410 316 336 256 300Z", c, capeFolds(c)); },
      front: function (kit, c) {
        const leaf = "M136 298C104 310 92 336 96 366L122 350L142 372L160 348L184 362L200 338L160 300Z";
        return both(kit.shape(leaf, light(c, 0.18), line("M150 306L100 360M150 306L142 366", 3, dark(c, 0.5)))) + brooch(kit);
      }
    },
    royale: {
      back: function (kit, c) {
        const edge = "M20 526C48 520 62 542 92 530C150 546 250 546 308 530C338 542 352 520 380 526";
        return kit.shape(LONG_CAPE, c, capeFolds(c) + line(edge, 40, LINEN));
      },
      front: function (kit) {
        const spots = [[134, 330], [160, 344], [240, 344], [266, 330]].map(function (at) { return `<ellipse cx="${at[0]}" cy="${at[1]}" rx="4" ry="7" fill="${INK}"/>`; }).join("");
        return kit.shape("M132 296C104 306 100 326 108 340C112 356 130 354 138 362C152 372 164 358 176 366C188 370 194 360 200 356C206 360 212 370 224 366C236 358 248 372 262 362C270 354 288 356 292 340C300 326 296 306 268 296Z", LINEN, spots) + brooch(kit);
      }
    },
    etoilee: {
      back: function (kit, c) { return kit.shape(LONG_CAPE, c, capeFolds(c) + stars([[70, 470, 11], [96, 420, 8], [130, 500, 10], [320, 460, 11], [300, 400, 8], [348, 510, 9], [200, 470, 12], [170, 390, 8], [240, 420, 9]], "#ffe9a3") + line("M20 526C48 520 62 542 92 530C150 546 250 546 308 530C338 542 352 520 380 526", 14, GOLD)); },
      front: function (kit, c) { return CAPES.longue.front(kit, c); }
    },
    ailes: {
      back: function (kit, c) {
        const color = light(c, 0.35);
        const wing = kit.shape(WING, color, line("M150 384C100 320 50 290 -10 276M150 392C100 350 60 336 10 330M152 400C120 380 90 374 54 380", 4, dark(c, 0.3)));
        return kit.view === "cote" ? wing + `<g transform="matrix(-.7 0 0 .9 372 20)">${wing}</g>` : both(wing);
      },
      front: function () { return ""; }
    },
    sac: {
      back: function (kit, c) {
        const flap = function (x) { return kit.shape(`M${x} 330Q${x} 304 ${x + 24} 304H${x + 108}Q${x + 132} 304 ${x + 132} 330V366Q${x + 66} 388 ${x} 366Z`, light(c, 0.18)); };
        const x = kit.view === "dos" ? 134 : 66;
        if (kit.view === "face") return "";
        return kit.shape(`M${x} 324H${x + 132}V430Q${x + 132} 452 ${x + 110} 452H${x + 22}Q${x} 452 ${x} 430Z`, c, line(`M${x + 30} 400H${x + 102}V460M${x + 30} 400V460`, 4)) + flap(x) + `<rect x="${x + 55}" y="362" width="22" height="28" rx="5" fill="${GOLD}" stroke="${INK}" stroke-width="4"/>`;
      },
      front: function (kit, c) { return kit.view === "dos" ? "" : line("M154 304C146 340 144 372 146 404M246 304C254 340 256 372 254 404", 21) + line("M154 304C146 340 144 372 146 404M246 304C254 340 256 372 254 404", 11, dark(c, 0.2)); }
    }
  };

  const BAND = "M142 304Q200 346 258 304L262 322Q200 366 138 322Z";
  const NECKS = {
    rien: function () { return ""; },
    grelot: function (kit, c) { return kit.shape(BAND, c) + (kit.view === "dos" ? "" : kit.shape(circlePath(200, 352, 17), GOLD) + line("M186 354H214M200 356V364", 4)); },
    noeud: function (kit, c) {
      if (kit.view === "dos") return kit.shape(BAND, c);
      return both(kit.shape("M200 340C180 318 152 312 142 320C134 336 136 356 146 368C164 370 188 358 200 346Z", c, line("M196 342L164 340", 4))) + kit.shape(circlePath(200, 342, 13), c);
    },
    foulard: function (kit, c) {
      const dots = [[160, 328], [184, 346], [214, 346], [240, 328], [200, 372]].map(function (at) { return `<circle cx="${at[0]}" cy="${at[1]}" r="6" fill="${light(c, 0.75)}"/>`; }).join("");
      return kit.view === "dos" ? kit.shape(BAND, c) + both(kit.shape("M200 330L168 340L176 372L202 346Z", c)) : kit.shape("M136 304Q200 340 264 304L268 322L206 392Q200 398 194 392L132 322Z", c, dots);
    },
    echarpe: function (kit, c) {
      const end = kit.shape("M146 336C132 370 116 400 96 424L130 446C152 416 172 384 180 346Z", c, line("M104 408L142 430M116 392L152 412", 8, light(c, 0.7)));
      return end + kit.shape("M130 300Q200 350 270 300L280 328Q200 384 120 328Z", c, line("M150 310L142 350M180 326L176 366M220 326L224 366M250 310L258 350", 8, light(c, 0.7)));
    },
    medaille: function (kit, c) {
      return kit.view === "dos" ? "" : line("M150 306L200 376L250 306", 17) + line("M150 306L200 376L250 306", 9, c) + kit.shape(circlePath(200, 388, 24), GOLD, patch(starPath(200, 388, 14), "#fff3c4"));
    }
  };

  const api = { COSTUMES: COSTUMES, CAPES: CAPES, NECKS: NECKS, drawLegwear: drawLegwear };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.KittenParts.clothes = api;
})(typeof window !== "undefined" ? window : globalThis);
