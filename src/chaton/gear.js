// Dessin du chaton : chapeaux, objets tenus et boucliers.
(function (root) {
  "use strict";

  const base = typeof module !== "undefined" && module.exports ? require("./base.js") : root.KittenParts.base;
  const { INK, GOLD, LEATHER, STEEL, LINEN, dark, light, line, patch, folds, mirror, circlePath } = base;

  // crown passe derrière les oreilles, brim devant ; overEars coiffe la tête et laisse dépasser les oreilles.
  const BRIM = "M28 200C70 140 134 118 200 118S330 140 372 200C324 178 262 168 200 168S76 178 28 200Z";
  // Au-dessus de cette courbe, cachée par le bord, les oreilles sont visibles ; en dessous, elles sont coupées.
  const ABOVE_BRIM = "M-20 -30H420V200H372C324 160 262 144 200 144S76 160 28 200H-20Z";
  const STRAW = "#e9c56c";
  const HATS = {
    aucun: {},
    mage: {
      crown: function (kit, c) {
        return mirror(kit.shape("M112 156C128 92 158 30 214 4C250 -12 292 8 310 34C316 46 302 52 288 48C270 44 262 54 268 76C276 104 284 130 290 156Z", c,
          patch("M108 118Q200 84 296 118V146Q200 112 104 146Z", dark(c, 0.4)) + line("M108 118Q200 84 296 118", 4) + folds(c, { hollows: "M262 2L320 40L280 52Q262 40 250 4Z", lights: [[136, 104, 160, 50, 204, 22, 7]], creases: [[190, 36, 226, 54, 262, 38, 4], [170, 66, 214, 84, 256, 64, 4], [262, 14, 254, 30, 262, 48, 3], [150, 98, 172, 98, 192, 88, 2.5]] })));
      },
      brim: function (kit, c) { return kit.shape(BRIM, c, line("M60 180Q200 112 340 180", 3.5, dark(c, 0.5))); }
    },
    mousquetaire: {
      crown: function (kit, c) { return mirror(kit.shape("M116 154C112 96 128 58 160 56C182 54 188 66 204 64C226 58 254 58 268 80C284 104 286 130 286 154Z", c, patch("M108 112Q200 82 296 112V142Q200 112 104 142Z", GOLD) + line("M108 112Q200 82 296 112", 4))); },
      brim: function (kit, c) {
        return kit.shape(BRIM, c, line("M60 180Q200 112 340 180", 3.5, dark(c, 0.5))) +
          mirror(kit.shape("M252 146C262 96 300 50 352 40C346 54 362 56 382 56C370 68 380 78 388 86C370 90 370 100 372 112C340 112 300 126 268 154Z", LINEN, line("M260 148C284 108 320 78 364 62", 3.5)));
      }
    },
    casque: {
      overEars: function (kit, c) {
        const steel = kit.tints.hat || STEEL;
        const rivets = [[100, 191], [142, 179], [262, 176], [304, 186]].map(function (at) { return `<circle cx="${at[0]}" cy="${at[1]}" r="4.500" fill="${GOLD}" stroke="${INK}" stroke-width="3"/>`; }).join("");
        return mirror(kit.shape("M184 92C174 48 198 14 242 12C274 12 290 36 280 60C262 46 236 56 216 94Z", c)) +
          kit.shape("M74 200C68 130 126 86 200 86S332 130 326 196C280 170 120 172 74 200Z", steel, patch("M104 160C112 132 134 112 162 104L168 116C146 124 126 140 118 158Z", light(steel, 0.75))) +
          kit.shape("M66 190C120 160 280 156 334 184L332 210C280 184 120 188 68 216Z", steel) + rivets +
          (kit.view === "cote" ? kit.shape("M190 84C214 98 228 136 230 190Q220 198 208 190C206 144 198 108 178 88Z", light(steel, 0.25)) : kit.shape("M188 84H212L214 186Q200 194 186 186Z", light(steel, 0.25)));
      }
    },
    bandana: {
      overEars: function (kit, c) {
        const dots = [[130, 158], [166, 134], [204, 152], [240, 134], [274, 160]].map(function (at) { return `<circle cx="${at[0]}" cy="${at[1]}" r="7" fill="${light(c, 0.75)}"/>`; }).join("");
        return mirror(kit.shape("M318 184C346 172 372 180 382 198C362 198 344 204 322 200Z", c) + kit.shape("M316 190C338 204 348 226 344 248C330 236 316 218 308 200Z", c) +
          kit.shape("M72 208C74 146 126 108 200 108S326 146 328 208C286 176 244 168 200 168S114 176 72 208Z", c, dots) + kit.shape(circlePath(320, 192, 11), c));
      }
    },
    couronne: {
      overEars: function (kit) {
        return kit.shape("M144 140L132 70L168 102L200 54L232 102L268 70L256 140Q200 120 144 140Z", GOLD, line("M138 122Q200 102 262 122", 4)) +
          [[132, 68], [200, 52], [268, 68]].map(function (at) { return kit.shape(circlePath(at[0], at[1], 8), "#b8432f"); }).join("") + kit.shape(circlePath(200, 108, 8), "#69afd3");
      }
    },
    capuche: {
      overEars: function (kit, c) {
        const outer = "M52 240C44 132 110 76 202 74S364 130 356 240C354 292 326 324 286 338H118C78 324 54 292 52 240Z";
        if (kit.view === "dos") return kit.shape(outer, c, folds(c, { creases: [[204, 78, 210, 180, 204, 334, 4], [110, 130, 84, 220, 110, 320, 4], [298, 130, 324, 220, 298, 320, 4]] }));
        const opening = kit.view === "cote"
          ? "M92 238C92 174 142 138 216 138S328 176 326 238C324 288 290 320 218 320S92 292 92 238Z"
          : "M84 238C84 174 130 138 200 138S316 174 316 238C314 290 274 320 200 320S86 290 84 238Z";
        return kit.shape(outer + opening, c, folds(c, { creases: [[96, 128, 66, 200, 82, 280, 5], [150, 96, 96, 120, 78, 190, 4], [226, 84, 310, 96, 338, 180, 4]] }) + line(opening, 16, dark(c, 0.45)));
      }
    },
    paille: {
      crown: function (kit, c) {
        return kit.shape("M116 156C114 100 140 66 200 64S286 100 284 156Z", STRAW, line("M140 90Q200 72 260 90M126 112Q200 90 274 112", 3, dark(STRAW, 0.3)) + patch("M100 122Q200 94 300 122V150Q200 118 100 150Z", c) + line("M108 122Q200 94 292 122", 4));
      },
      brim: function (kit) { return kit.shape(BRIM, STRAW, line("M60 180Q200 112 340 180M46 190Q200 130 354 190", 3, dark(STRAW, 0.3)) + line("M90 150L78 176M140 132L134 160M200 124V160M260 132L266 160M310 150L322 176", 2.5, dark(STRAW, 0.3))); }
    },
    bonnet: {
      overEars: function (kit, c) {
        const ribs = line("M100 176L96 210M130 164L128 198M160 158V192M200 156V188M240 158V192M270 164L272 198M300 176L304 210", 4, dark(c, 0.35));
        return kit.shape(circlePath(200, 78, 27), LINEN, line("M184 66L194 80M206 62L204 80M218 80L206 88M186 92L198 86", 3, dark(LINEN, 0.3))) +
          kit.shape("M76 196C74 134 126 96 200 96S326 134 324 196Z", c, line("M150 104C130 130 124 150 122 176M200 98V170M250 104C270 130 276 150 278 176", 4, dark(c, 0.35))) + kit.shape("M66 184C120 150 280 150 334 184L336 214C280 184 120 184 64 214Z", light(c, 0.4), ribs);
      }
    },
    toque: {
      overEars: function (kit, c) {
        return kit.shape("M126 132C80 118 86 48 138 52C146 8 214 2 234 34C280 18 324 62 290 106C288 122 284 128 276 134Z", "#fbf6ea", line("M160 60Q152 90 162 126M206 40Q198 80 204 120M252 60Q256 90 246 124", 4, "#cfc5b0")) +
          kit.shape("M118 122Q200 98 282 122L288 166Q200 136 112 166Z", "#fbf6ea", line("M108 158Q200 128 292 158", 8, c));
      }
    },
    fleurs: {
      overEars: function (kit, c) {
        const places = [[92, 178, 13], [132, 148, 15], [178, 130, 16], [226, 130, 16], [272, 148, 15], [310, 178, 13]];
        const leaves = places.map(function (at) { return kit.shape(`M${at[0] - 26} ${at[1] + 6}Q${at[0] - 12} ${at[1] - 16} ${at[0] + 4} ${at[1]}Q${at[0] - 12} ${at[1] + 14} ${at[0] - 26} ${at[1] + 6}Z`, "#6f9b4e", "", 4); }).join("");
        return line("M78 192Q200 86 324 192", 13) + line("M78 192Q200 86 324 192", 7, "#5c8240") + leaves + places.map(function (at, index) { return base.flower(at[0], at[1], at[2], index % 2 ? LINEN : c, GOLD); }).join("");
      }
    },
    pirate: {
      overEars: function (kit, c) {
        const paw = `<g fill="${LINEN}"><ellipse cx="200" cy="126" rx="14" ry="11"/><circle cx="182" cy="112" r="6"/><circle cx="194" cy="104" r="6"/><circle cx="207" cy="104" r="6"/><circle cx="219" cy="112" r="6"/></g>`;
        return kit.shape("M132 128C136 70 164 50 200 50S264 70 268 128Z", dark(c, 0.2)) +
          kit.shape("M36 194C44 128 96 92 142 108C170 78 230 78 258 108C304 92 356 128 364 194C312 156 256 150 200 150S88 156 36 194Z", c, line("M36 194C44 128 96 92 142 108C170 78 230 78 258 108C304 92 356 128 364 194", 17, GOLD) + (kit.view === "dos" ? "" : paw));
      }
    }
  };

  // --- Objet tenu, dessiné autour de la patte (0, 0) ------------------------

  const WOOD = "#a06b3a";

  // Lame dressée depuis la garde ; length : hauteur de la pointe.
  function blade(kit, metal, length, width) {
    return kit.shape(`M${-width} -28V${30 - length}L0 ${-length}L${width} ${30 - length}V-28Z`, metal, patch(`M${-width} -28V${-length}H0V-28Z`, light(metal, 0.7)) + line(`M0 -40V${36 - length}`, 3.5)) +
      kit.shape("M-38 -40H38Q46 -32 38 -24H-38Q-46 -32 -38 -40Z", GOLD) + kit.shape("M-8 -24H8V34H-8Z", LEATHER) + kit.shape(circlePath(0, 42, 11), GOLD);
  }

  const pole = function (kit, top, bottom) { return kit.shape(`M-7 ${top}H7V${bottom}H-7Z`, WOOD, line(`M-2 ${top}V${bottom}`, 2.5, light(WOOD, 0.5))); };

  // angle : inclinaison vers l'avant.
  const HELD = {
    rien: { angle: 0, draw: function () { return ""; } },
    epee: { angle: 19, draw: function (kit, metal) { return blade(kit, metal, 216, 15); } },
    dague: { angle: 26, draw: function (kit, metal) { return blade(kit, metal, 132, 12); } },
    baton: { angle: 9, draw: function (kit) {
      return kit.shape("M-8 -214L-10 142Q0 148 10 142L8 -214Z", LEATHER) + kit.shape(circlePath(0, -246, 31), "#f09a2c", '<circle cx="-9" cy="-257" r="10" fill="#ffe2a0"/>') + kit.shape("M-22 -224C-14 -210 14 -210 22 -224L16 -196H-16Z", LEATHER);
    } },
    poisson: { angle: 16, draw: function (kit) {
      return kit.shape("M-6 -120H6V44H-6Z", LEATHER) + kit.shape("M0 -112C-30 -128 -34 -172 0 -206C34 -172 30 -128 0 -112Z", "#69afd3", line("M-24 -168Q0 -152 24 -168M-26 -148Q0 -132 26 -148", 3.5, "#35708f")) +
        kit.shape("M0 -116L-24 -90Q0 -100 24 -90Z", "#69afd3") + `<circle cx="-9" cy="-180" r="4.500" fill="${INK}"/><circle cx="9" cy="-180" r="4.500" fill="${INK}"/>`;
    } },
    arc: { angle: 6, draw: function (kit, metal) {
      const limb = "M-46 -138C16 -84 16 84 -46 138";
      return line("M-46 -138V138", 3) + line(limb, 17) + line(limb, 9, WOOD) + kit.shape("M-60 -150L-40 -154L-32 -126L-50 -124Z", metal, "", 4) + kit.shape("M-60 150L-40 154L-32 126L-50 124Z", metal, "", 4);
    } },
    hache: { angle: 14, draw: function (kit, metal) {
      return pole(kit, -170, 84) + kit.shape("M6 -160C36 -176 66 -160 78 -116C82 -98 76 -80 66 -66C54 -92 32 -100 6 -98Z", metal, line("M66 -150Q86 -110 62 -76", 9, light(metal, 0.7))) + kit.shape("M-6 -152L-34 -130L-6 -108Z", metal) + kit.shape("M-12 -166H12V-92H-12Z", LEATHER);
    } },
    lance: { angle: 16, draw: function (kit, metal) {
      return pole(kit, -170, 130) + kit.shape("M0 -238L24 -184Q0 -160 -24 -184Z", metal, patch("M0 -238L-24 -184L0 -170Z", light(metal, 0.7))) + kit.shape("M-13 -172H13V-154H-13Z", "#b8432f", "", 5);
    } },
    trident: { angle: 12, draw: function (kit, metal) {
      return pole(kit, -150, 130) + kit.shape("M-46 -228L-34 -184Q-32 -164 -10 -164V-206L0 -242L10 -206V-164Q32 -164 34 -184L46 -228L58 -180Q54 -138 10 -138H-10Q-54 -138 -58 -180Z", metal, line("M-50 -190Q-46 -150 -8 -150", 5, light(metal, 0.7)));
    } },
    fiole: { angle: 8, draw: function (kit) {
      return kit.shape("M-12 -48H12V16C48 28 54 90 22 104H-22C-54 90 -48 28 -12 16Z", "#d9e6df", patch("M-60 56Q-20 44 0 56T60 54V110H-60Z", "#ec7a3c") + '<circle cx="-12" cy="74" r="6" fill="#ffc48a"/><circle cx="14" cy="86" r="4" fill="#ffc48a"/>' + line("M-28 50Q-34 66 -28 82", 5, "#ffffff")) + kit.shape("M-14 -62H14V-44H-14Z", "#c99a63", "", 5);
    } },
    fleur: { angle: 14, draw: function (kit) { return line("M0 40Q8 -30 0 -92", 11) + line("M0 40Q8 -30 0 -92", 5, "#5c8240") + kit.shape("M4 -34Q30 -64 44 -46Q30 -26 4 -34Z", "#6f9b4e", "", 4) + base.flower(0, -112, 24, "#e77f9a", GOLD); } },
    sucette: { angle: 14, draw: function (kit) { return kit.shape("M-5 -90H5V44H-5Z", LINEN, "", 5) + kit.shape(circlePath(0, -124, 40), "#ef7d9a", line("M0 -124C12 -136 22 -118 8 -108C-14 -96 -32 -122 -14 -142C10 -164 44 -138 32 -104", 8, "#fff0f4")); } }
  };

  // Objets prêtés par un mini-jeu, absents de la garde-robe.
  const PROPS = {
    cuillere: { angle: 20, draw: function (kit) { return kit.shape("M-6 -100H6V52H-6Z", "#b9824f", "", 5) + kit.shape("M-25 -128C-25 -164 25 -164 25 -128C25 -98 -25 -98 -25 -128Z", "#c99a63", '<ellipse cx="0" cy="-130" rx="14" ry="17" fill="#8f5f36"/>'); } }
  };
  Object.assign(HELD, PROPS);

  // --- Boucliers, dessinés autour de la patte (0, 0) --------------------------

  const SHIELDS = {
    aucun: function () { return ""; },
    rond: function (kit, c) { return kit.shape(circlePath(0, 0, 58), kit.tints.shield || STEEL, "") + kit.shape(circlePath(0, 0, 43), c, line("M-50 -14H50M-50 14H50", 3.5, dark(c, 0.5))) + kit.shape(circlePath(0, 0, 14), kit.tints.shield || STEEL); },
    ecu: function (kit, c) { return kit.shape("M-52 -58Q0 -42 52 -58V-4Q50 44 0 70Q-50 44 -52 -4Z", kit.tints.shield || STEEL) + kit.shape("M-37 -40Q0 -28 37 -40V-4Q35 32 0 52Q-35 32 -37 -4Z", c, line("M0 -40V60", 9, GOLD) + line("M-44 -2H44", 9, GOLD), 4); },
    pelote: function (kit, c) { return kit.shape(circlePath(0, 0, 54), c, line("M-54 -20Q0 -52 54 -14M-56 4Q0 -26 58 12M-50 28Q-4 0 50 36M-20 -56Q-44 0 -8 58M10 -56Q-14 0 24 56", 4, dark(c, 0.4))) + line("M40 36Q70 60 44 84", 9) + line("M40 36Q70 60 44 84", 4, c); }
  };

  const api = { HATS: HATS, ABOVE_BRIM: ABOVE_BRIM, HELD: HELD, SHIELDS: SHIELDS };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.KittenParts.gear = api;
})(typeof window !== "undefined" ? window : globalThis);
