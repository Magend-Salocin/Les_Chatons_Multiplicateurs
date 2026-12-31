// Dessin du chaton : pelage, oreilles, queue, corps et pattes.
(function (root) {
  "use strict";

  const base = typeof module !== "undefined" && module.exports ? require("./base.js") : root.KittenParts.base;
  const { dark, light, line, patch, brush, mirror, both, turn, starPath } = base;

  const MARKS = {
    uni: function () { return {}; },
    tigre: function (fur) {
      const c = fur.mark;
      return {
        brow: brush([
          [222, 110, 227, 152, 223, 194, 8], [206, 110, 205, 150, 211, 184, 6], [239, 110, 244, 148, 238, 182, 6],
          [188, 112, 184, 146, 196, 178, 8], [257, 112, 264, 142, 254, 174, 7], [168, 118, 164, 144, 176, 168, 5], [274, 118, 281, 140, 273, 162, 5],
          [214, 116, 216, 138, 217, 164, 2.5], [231, 116, 234, 138, 231, 160, 2.5], [178, 126, 176, 144, 184, 160, 2.5]
        ], c),
        cheek: brush([
          [60, 210, 98, 204, 130, 222, 8], [62, 224, 90, 222, 112, 232, 4], [62, 244, 96, 242, 122, 256, 7], [66, 258, 90, 258, 108, 266, 3]
        ], c),
        farCheek: brush([[336, 210, 318, 208, 305, 218, 6], [336, 234, 320, 230, 311, 237, 5]], c),
        body: both(brush([[108, 364, 144, 362, 168, 384, 8], [108, 380, 134, 380, 150, 390, 3], [104, 410, 142, 410, 164, 430, 8], [104, 428, 132, 430, 148, 438, 3]], c)),
        arm: brush([[92, 326, 124, 330, 146, 352, 7], [70, 344, 106, 344, 134, 370, 8], [68, 358, 94, 360, 114, 374, 3], [64, 374, 100, 374, 128, 394, 8], [68, 400, 102, 402, 128, 418, 7], [80, 416, 104, 418, 122, 428, 3]], c),
        leg: brush([[106, 474, 146, 468, 186, 482, 7], [106, 496, 148, 488, 188, 502, 8], [108, 510, 134, 506, 158, 512, 3], [106, 522, 138, 516, 168, 527, 6]], c),
        tail: brush([
          [282, 462, 306, 484, 314, 526, 11], [318, 446, 344, 462, 362, 498, 11], [334, 414, 368, 420, 408, 446, 11], [334, 380, 370, 380, 412, 398, 10], [332, 348, 370, 342, 412, 358, 9], [346, 318, 372, 316, 398, 326, 7],
          [302, 456, 324, 474, 334, 508, 3.5], [340, 400, 366, 402, 392, 414, 3.5]
        ], c)
      };
    },
    taches: function (fur) {
      return {
        crown: patch("M196 100C188 150 170 190 116 196C90 200 70 190 60 170L90 100Z", fur.mark) + patch("M268 100C262 130 280 156 330 176L340 100Z", fur.light),
        front: patch("M172 340C174 298 206 274 234 274S290 298 290 340Z", fur.light),
        ear: patch("M60 40H200V200H60Z", fur.mark),
        body: patch("M100 380C150 370 172 420 160 510H90Z", fur.mark) + patch("M200 300C250 330 236 420 200 440S150 340 200 300Z", fur.light),
        leg: patch("M100 530H210V580H100Z", fur.light),
        tail: patch("M320 440L420 440V300H320Z", fur.mark)
      };
    },
    chaussettes: function (fur) {
      return {
        front: patch("M214 104C214 150 226 210 216 240C180 254 160 296 172 340H290C300 296 282 256 248 240C242 210 240 150 230 104Z", fur.light),
        body: patch("M200 300C262 330 250 450 200 470S138 330 200 300Z", fur.light),
        paw: patch("M20 340H210V460H20Z", fur.light),
        leg: patch("M100 514Q150 500 210 514V580H100Z", fur.light),
        tail: patch("M320 350Q370 366 420 350V290H320Z", fur.light)
      };
    },
    siamois: function (fur) {
      const c = dark(fur.mark, 0.25);
      return {
        front: `<g opacity=".85">${patch("M224 180C270 176 312 206 310 246C306 304 270 330 226 330S140 306 134 250C130 206 180 178 224 180Z", c)}</g>`,
        ear: patch("M60 40H200V200H60Z", c),
        paw: patch("M20 340H210V460H20Z", c),
        leg: patch("M100 510Q150 498 210 510V580H100Z", c),
        tail: patch("M250 290H420V530H250Z", c)
      };
    },
    leopard: function (fur) {
      // Rosettes : un anneau ouvert autour d'un cœur plus sombre que le pelage.
      const spots = function (places) {
        return places.map(function ([x, y, r]) {
          return `<circle cx="${x}" cy="${y}" r="${r}" fill="${dark(fur.color, 0.18)}" stroke="${fur.mark}" stroke-width="${r * 0.7}" stroke-dasharray="${r * 1.9} ${r * 0.9}"/>`;
        }).join("");
      };
      return {
        brow: spots([[196, 134, 7], [224, 148, 8], [252, 132, 7], [214, 174, 5], [240, 176, 5], [168, 146, 7], [282, 152, 6]]),
        cheek: spots([[96, 200, 7], [92, 232, 6], [114, 178, 6], [110, 262, 6]]),
        farCheek: spots([[314, 200, 5], [318, 228, 4]]),
        body: both(spots([[130, 350, 8], [134, 392, 9], [138, 436, 9], [160, 470, 8]])),
        arm: spots([[128, 330, 7], [104, 350, 7], [94, 382, 7], [120, 408, 6]]),
        leg: spots([[138, 474, 8], [168, 488, 7], [142, 512, 7]]),
        tail: spots([[290, 492, 9], [332, 474, 9], [364, 440, 9], [374, 398, 9], [370, 356, 8]])
      };
    },
    etoile: function (fur) {
      const star = function (x, y, r) { return patch(starPath(x, y, r), fur.light); };
      return { front: star(222, 162, 26), chest: true, arm: star(108, 368, 14), leg: star(152, 500, 15), tail: star(366, 360, 17) };
    }
  };

  const EARS = {
    pointues: { shape: "M90 200C78 150 78 96 90 58C94 46 104 46 114 53C144 74 170 104 186 136Z", inner: "M106 186C98 146 98 110 104 80C128 98 148 120 162 146Z" },
    rondes: { shape: "M88 200C62 150 66 84 104 72C142 62 178 96 188 136Z", inner: "M104 186C84 146 88 104 112 94C136 90 154 112 164 144Z" },
    pliees: { shape: "M88 200C80 150 96 106 128 98C154 102 176 116 188 136Z", flap: "M128 98C94 104 66 138 72 184C106 180 146 158 162 122C152 108 140 102 128 98Z" }
  };

  // Mèches de la base de l'oreille, qui débordent sur le rose.
  const EAR_TUFTS = [[108, 206, 104, 164, 110, 122, 8], [122, 200, 124, 158, 122, 118, 9], [138, 188, 140, 152, 132, 120, 9], [154, 172, 152, 146, 140, 126, 8], [168, 160, 162, 146, 150, 138, 6]];
  const EAR_HAIRS = [[114, 178, 112, 156, 114, 134, 1.8], [130, 172, 132, 152, 127, 132, 1.8], [146, 160, 146, 146, 137, 132, 1.8]];

  function drawEar(kit, side) {
    // L'oreille du fond est plus étroite que celle du premier plan, sauf de face et de dos.
    const place = function (content) {
      if (side === "near") return content;
      return kit.view === "cote" ? `<g transform="matrix(-.86 0 0 1 392 2)">${content}</g>` : mirror(content);
    };
    const ear = EARS[kit.look.ears];
    const marks = kit.marks.ear || "";
    const base = kit.shape(ear.shape, kit.fur.color, marks);
    if (kit.view === "dos" && !ear.flap) return place(base);
    const front = ear.flap
      ? kit.shape(ear.flap, kit.fur.color, marks)
      : patch(ear.inner, "#eba084") + brush(EAR_TUFTS, kit.earColor) + brush(EAR_HAIRS, dark(kit.earColor, 0.55));
    return place(base + front);
  }

  const TAILS = {
    longue: "M250 474C312 484 346 444 342 384C338 342 346 314 372 314C400 316 404 350 400 392C392 474 344 522 250 512Q222 494 250 474Z",
    panache: "M250 476C300 480 322 450 312 408C298 366 316 312 370 280C368 294 374 300 384 302C412 332 414 382 402 426C388 494 330 524 250 512Q222 494 250 476Z",
    courte: "M256 470C292 474 306 452 316 434C330 418 356 428 352 452C344 494 304 516 256 508Q228 490 256 470Z"
  };

  function drawTail(kit) {
    const tail = kit.shape(TAILS[kit.look.tail], kit.fur.color, kit.marks.tail);
    return kit.view === "dos" ? `<g transform="translate(-34 -8)">${tail}</g>` : mirror(tail);
  }

  const LEG = "M130 440C124 480 126 506 120 526C106 540 108 564 138 566H176C194 564 194 544 190 524L194 444Z";
  const BODY = "M152 300C126 340 116 420 124 474C144 498 256 498 276 474C284 420 274 340 248 300Z";
  const FAR_ARM = "M246 306C284 312 316 338 344 374C348 398 322 412 304 406C282 400 258 384 242 360Z";
  const NEAR_ARM = "M148 310C112 322 82 356 76 390C76 414 104 434 144 440L160 400C142 394 128 386 132 376C142 366 152 358 162 350Z";
  const FAR_PAW = "M302 390C300 368 326 358 346 368C364 378 366 404 354 418C340 430 314 428 306 412C303 406 302 398 302 390Z";
  const NEAR_PAW = "M134 408C138 386 168 378 186 392C200 404 198 434 180 443C160 452 136 442 133 424Z";

  // Une patte habillée. trousers et shoes viennent du costume et des souliers.
  // step (-1 à 1) : avancée du pas, pour les images d'une course.
  function drawLegs(kit, clothing) {
    const leg = kit.shape(LEG, kit.fur.color, kit.marks.leg) + line("M138 548Q134 556 138 564M158 548Q155 556 158 564", 4) + clothing;
    const step = kit.pose.step || 0;
    const move = function (amount) {
      const lift = Math.max(0, amount);
      return kit.view === "cote" ? `translate(${amount * 20} ${-lift * 14})` : `translate(0 ${-lift * 24})`;
    };
    const place = function (name, amount, transform, content) {
      return `<g class="kitten-leg kitten-leg--${name}" transform="${move(amount)}"><g transform="${transform}">${content}</g></g>`;
    };
    if (kit.view !== "cote") return place("near", step, "", leg) + place("far", -step, "matrix(-1 0 0 1 400 0)", leg);
    // La patte du premier plan avance, celle du fond reste en retrait.
    return place("far", -step, "translate(10 -12) matrix(-1 0 0 1 400 0)", leg) + place("near", step, "translate(-79 2) matrix(-1 0 0 1 400 0)", leg);
  }

  const CHEST_HAIRS = [[188, 344, 192, 356, 190, 370, 2], [200, 350, 203, 364, 200, 380, 2], [212, 344, 212, 356, 208, 370, 2]];

  function drawBody(kit) {
    const ownBelly = ["taches", "chaussettes", "siamois"].indexOf(kit.look.pattern) !== -1;
    const belly = ownBelly ? "" : patch("M200 318C246 340 240 450 200 466S154 340 200 318Z", kit.fur.light);
    const star = kit.marks.chest ? patch(starPath(200, 392, 24), kit.fur.color) : "";
    return kit.shape(BODY, kit.fur.color, (kit.marks.body || "") + turn(kit, belly + star + brush(CHEST_HAIRS, dark(kit.fur.light, 0.3))));
  }

  // Bras qui tient l'objet : held est dessiné entre le bras et la patte.
  function drawFarArm(kit, sleeve, held) {
    return kit.shape(FAR_ARM, kit.fur.color, mirror(kit.marks.arm || "")) + sleeve + held +
      kit.shape(FAR_PAW, kit.fur.color, kit.marks.paw && mirror(kit.marks.paw)) + line("M308 380Q318 378 324 382M306 396Q316 394 322 398", 4);
  }

  function drawNearArm(kit, sleeve) {
    return kit.shape(NEAR_ARM, kit.fur.color, kit.marks.arm) + sleeve +
      kit.shape(NEAR_PAW, kit.fur.color, kit.marks.paw) + line("M192 408Q182 406 176 410M192 425Q182 422 176 426", 4);
  }

  const api = { MARKS: MARKS, drawEar: drawEar, drawTail: drawTail, drawLegs: drawLegs, drawBody: drawBody, drawFarArm: drawFarArm, drawNearArm: drawNearArm };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.KittenParts.fur = api;
})(typeof window !== "undefined" ? window : globalThis);
