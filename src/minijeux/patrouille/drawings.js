// La Patrouille du Chaton : dessins SVG du chaton, des chapardeurs et des routes.
// Un personnage est dessiné les pieds en (0, 0), tourné vers la droite ; les chapardeurs sont ensuite retournés.
(function (root) {
  "use strict";

  const INK = "#4a2e1b";
  const WIDTH = 360;
  const HEIGHT = 230;
  const GROUND = 188;
  // Couleur d'un équipement selon son niveau : bois, cuir, fer, bronze, or, cristal.
  const TIERS = ["#d9b98a", "#b97a45", "#b4bfc7", "#e0924a", "#ffd34d", "#8fdcf5"];

  // ---------- Volume : chaque couleur unie devient un dégradé, clair en haut à gauche et sombre en bas à droite ----------

  const volumes = new Set();

  function mix(color, target, share) {
    return "#" + [1, 3, 5].map(function (at) {
      const from = parseInt(color.slice(at, at + 2), 16);
      const to = parseInt(target.slice(at, at + 2), 16);
      return Math.round(from + (to - from) * share).toString(16).padStart(2, "0");
    }).join("");
  }

  function withVolume(svg) {
    return svg.replace(/fill="#([0-9a-f]{6})"/g, function (match, color) {
      if ("#" + color === INK) return match;
      volumes.add(color);
      return `fill="url(#volume-${color})"`;
    });
  }

  // À placer dans la scène une fois tous les personnages dessinés.
  function volumeDefs() {
    return Array.from(volumes).map(function (color) {
      const base = "#" + color;
      return `<radialGradient id="volume-${color}" cx=".32" cy=".18" r=".95"><stop offset="0" stop-color="${mix(base, "#fffbe8", 0.42)}"/><stop offset=".45" stop-color="${base}"/><stop offset="1" stop-color="${mix(base, "#3a1f3d", 0.34)}"/></radialGradient>`;
    }).join("");
  }

  // ---------- Personnages ----------

  // iris : couleur de l'œil. Les chapardeurs froncent les sourcils.
  function eyes(x, y, iris, angry) {
    const eye = function (cx, rx) {
      return `<ellipse cx="${cx}" cy="${y}" rx="${rx}" ry="5.500" fill="#fff" stroke-width="2"/><ellipse cx="${cx + 0.8}" cy="${y + 0.6}" rx="${rx - 1}" ry="4.200" fill="${iris}" stroke="none"/>
        <ellipse cx="${cx + 1}" cy="${y + 0.8}" rx="${rx - 2.2}" ry="3" fill="${INK}" stroke="none"/><circle cx="${cx - 0.4}" cy="${y - 1.8}" r="1.400" fill="#fff" stroke="none"/>`;
    };
    const brows = angry ? `<path d="M${x - 6} ${y - 9}l9 4M${x + 17} ${y - 9}l-7 4" fill="none" stroke-width="3"/>` : "";
    return `<g class="blink">${eye(x, 4.4)}${eye(x + 12, 4)}</g>${brows}`;
  }

  function legs(color) {
    return `<g class="leg"><path d="M-11-14v9q0 5 5 5h7q2-4-2-6v-8z" fill="${color}"/></g><g class="leg"><path d="M3-14v9q0 5 5 5h7q2-4-2-6v-8z" fill="${color}"/></g>`;
  }

  function character(content) {
    return `<ellipse cy="1" rx="25" ry="5" fill="#2d1a2e" opacity=".28"/><g class="body" stroke="${INK}" stroke-width="2.600" stroke-linejoin="round" stroke-linecap="round">${withVolume(content)}</g>`;
  }

  function blush(x, y) {
    return `<ellipse cx="${x}" cy="${y}" rx="4" ry="2.400" fill="#ff8f8a" stroke="none" opacity=".65"/>`;
  }

  // Taille du chaton de l'enfant (src/chaton) ramenée à celle des personnages de la route.
  const KITTEN_SCALE = 0.155;

  // Le chaton de l'enfant porte l'équipement de la patrouille ; son chapeau reste visible, le casque ne coiffe qu'une tête nue.
  function ownHeroSvg(gear, look) {
    const outfit = Object.assign({}, look, { held: "lance" });
    if (gear.bouclier) outfit.shield = "ecu";
    if (gear.casque && look.hat === "aucun") outfit.hat = "casque";
    if (gear.bottes) outfit.shoes = "bottes";
    const tints = { held: TIERS[gear.lance], shield: gear.bouclier ? TIERS[gear.bouclier] : null, hat: gear.casque ? TIERS[gear.casque] : null, shoes: gear.bottes ? TIERS[gear.bottes] : null };
    return `<g><ellipse cy="1" rx="25" ry="5" fill="#2d1a2e" opacity=".28"/><g transform="scale(${KITTEN_SCALE}) translate(-200 -566)">${root.KittenDrawing.draw(outfit, { fragment: true, shadow: false, tints: tints, heldAngle: 74 })}</g></g>`;
  }

  function heroSvg(gear, look) {
    if (look) return ownHeroSvg(gear, look);
    const helmet = gear.casque ? `<path d="M3-76q-1-17-21-15 8 5 9 17z" fill="#d9411e"/><path d="M-19-57q1-22 22-22t23 22q-22-8-45 0z" fill="${TIERS[gear.casque]}"/><path d="M-19-57q22-8 45 0" fill="none" stroke-width="4.500"/><path d="M-11-66q3-7 10-8" fill="none" stroke="#fff" stroke-width="2.500" opacity=".8"/><circle cx="4" cy="-68" r="3" fill="#d9411e" stroke-width="2"/>` : "";
    const shield = gear.bouclier ? `<path d="M-9-37q12 5 24 0v13q0 12-12 17-12-5-12-17z" fill="${TIERS[gear.bouclier]}"/><path d="M-5-32q8 3 16 0v8q0 8-8 12-8-4-8-12z" fill="#3d86c6" stroke-width="1.500"/><circle cx="3" cy="-21" r="3.200" fill="#ffd34d" stroke="none"/><path d="M-1-26v.1M3-28v.1M7-26v.1" stroke="#ffd34d" stroke-width="3.200"/>` : "";
    const cuffs = gear.bottes ? `<path d="M-12-13H1M2-13h13" stroke="#fff4dc" stroke-width="3.500"/>` : "";
    return character(`<g class="tail"><path d="M-14-16q-20 0-16-22" fill="none" stroke-width="11"/><path d="M-14-16q-20 0-16-22" fill="none" stroke="#f3a14a" stroke-width="6"/><path d="M-30-37v-1" stroke="#fff4dc" stroke-width="6"/></g>
      <g class="cape"><path d="M-3-37q-14 4-30 25 9-1 13 3 6-3 12 1 8-10 11-24z" fill="#d9411e"/><path d="M-8-31q-8 6-13 17" fill="none" stroke="#8f2413" stroke-width="1.800"/></g>
      ${legs(gear.bottes ? TIERS[gear.bottes] : "#f3a14a")}${cuffs}
      <path d="M-15-11q-4-27 15-27t18 27q-16 6-33 0z" fill="#3d86c6"/><path d="M-15-17q16 6 32 0" fill="none" stroke-width="7"/><path d="M-15-17q16 6 32 0" fill="none" stroke="#b97a45" stroke-width="3.500"/><rect x="0" y="-18.500" width="8" height="7" rx="2" fill="#ffd34d" stroke-width="2"/>
      <path d="M-17-60l-3-23 18 11zM22-60l5-23-18 11z" fill="#f3a14a"/><path d="M-13-65l-2-11 9 6zM19-65l3-11-9 6z" fill="#ff9d94" stroke="none"/>
      <path d="M-20-52q0-20 23-20t23 20q2 6-4 12-7 7-19 7t-19-7q-6-6-4-12z" fill="#f3a14a"/>
      <path d="M-3-71v8M3-72v9M9-71v8M-20-54l8 1M-20-47l7-1" fill="none" stroke="#b9591a" stroke-width="3"/>
      <path d="M1-42q1-7 10-7t11 6q-1 8-10 8T1-42z" fill="#fff4dc" stroke="none"/>${blush(-6, -43)}${blush(24, -44)}
      ${eyes(4, -53, "#4fa64a")}<path d="M10-47h5l-2.500 3z" fill="#e0566f" stroke-width="1.500"/><path d="M8-41q2.500 3 4.500 0 2 3 4.500 0" fill="none" stroke-width="2"/>
      <path d="M-4-44l-11-1M-4-41l-10 3M24-43l9-2M24-40l9 2" fill="none" stroke-width="1.300"/>${helmet}
      <g class="lance"><path d="M-24-19L46-26" fill="none" stroke-width="8"/><path d="M-24-19L46-26" fill="none" stroke="#a86a35" stroke-width="3.800"/><path d="M-20-20.500L40-26.500" fill="none" stroke="#dba468" stroke-width="1.300"/><path d="M36-31v10" stroke="#d9411e" stroke-width="5"/><path d="M41-34l27 5.500-26 10.500q4-8-1-16z" fill="${TIERS[gear.lance]}"/><path d="M46-30l15 2" fill="none" stroke="#fff" stroke-width="2" opacity=".85"/><circle cx="18" cy="-22" r="6" fill="#f3a14a"/></g>
      ${shield}`);
  }

  // Coiffe de la bande, selon la route : chapeau de paille, bandana de plage, feuille, casque de chantier.
  const HATS = {
    chatons: `<path d="M-13-61q1-20 16-20t17 20z" fill="#f3d06b"/><path d="M-13-64q16 5 33 0" fill="none" stroke="#d9411e" stroke-width="4.500"/><path d="M-26-60q30-7 60 0-4 5-30 5t-30-5z" fill="#f3d06b"/><path d="M-6-76l5 9M5-78l1 10M14-74l-3 7" fill="none" stroke="#b98a2c" stroke-width="1.400"/>`,
    epave: `<path d="M-18-59l-15-5 3 8-5 6 17-3z" fill="#b5301a"/><path d="M-19-58q3-19 22-19t21 18q-21-6-43 1z" fill="#d9411e"/><circle cx="-6" cy="-66" r="2.200" fill="#fff" stroke="none"/><circle cx="4" cy="-70" r="2.200" fill="#fff" stroke="none"/><circle cx="14" cy="-66" r="2.200" fill="#fff" stroke="none"/>`,
    foret: `<path d="M-20-59q8-24 44-18-2 20-44 18z" fill="#6cb04a"/><path d="M-15-60q16-2 32-13M-4-63l2-8M6-66l5-7" fill="none" stroke="#3b7429" stroke-width="2"/><circle cx="-9" cy="-61" r="3.500" fill="#d9411e" stroke-width="2"/><circle cx="-3" cy="-59" r="3.500" fill="#d9411e" stroke-width="2"/>`,
    montagnes: `<path d="M-18-59q1-21 21-21t21 21z" fill="#ffc533"/><path d="M-1-79q4 8 4 20" fill="none" stroke="#c98a12" stroke-width="3"/><path d="M-22-59h52" fill="none" stroke-width="7"/><path d="M-22-59h52" fill="none" stroke="#e8a51e" stroke-width="2.500"/><circle cx="14" cy="-68" r="9" fill="#fff8d0" stroke="none" opacity=".45"/><circle cx="14" cy="-68" r="5" fill="#fff8d0"/>`
  };

  const CLUB = `<g class="lance"><path d="M5-20L28-38" fill="none" stroke-width="8.500"/><path d="M5-20L28-38" fill="none" stroke="#b97a45" stroke-width="4"/><path d="M20-38q3-14 17-15 11 4 7 15-6 11-17 8z" fill="#a4683a"/><path d="M28-45l4 3M37-47l1 5M34-36l4 1" stroke="#ffe08a" stroke-width="3"/><circle cx="9" cy="-23" r="5" fill="#e8c9a3"/></g>`;
  const SPOON = `<g class="lance"><path d="M4-19L28-33" fill="none" stroke-width="7"/><path d="M4-19L28-33" fill="none" stroke="#dfe6ea" stroke-width="3"/><ellipse cx="34" cy="-37" rx="9" ry="6.500" fill="#c9d3d9" transform="rotate(-28 34 -37)"/><path d="M30-38q3-3 7-3" fill="none" stroke="#fff" stroke-width="2"/><circle cx="10" cy="-23" r="4.500" fill="#e8c9a3"/></g>`;

  // Gilet et sac de butin des chapardeurs.
  function vest(color) {
    return `<path d="M-14-13q-3-21 9-23l3 25q-6 1-12-2zM17-13q2-20-6-23l-1 25q4 0 7-2z" fill="${color}"/>`;
  }
  const LOOT = `<path d="M-13-32q-19-2-20 14 1 11 13 9 11-3 9-20z" fill="#d9b98a"/><path d="M-13-33l-5-5M-24-24l6 5M-18-25l-5 7" fill="none" stroke-width="2"/>`;

  function rodent(fur, belly, cloth, earSize, weapon) {
    return function (hat) {
      return character(`<g class="tail"><path d="M-14-9q-24 4-25-16 0-8 7-8" fill="none" stroke-width="5.500"/><path d="M-14-9q-24 4-25-16 0-8 7-8" fill="none" stroke="#f0a5a0" stroke-width="2.600"/></g>${LOOT}${legs(fur)}
        <path d="M-15-11q-3-26 15-26t17 26q-16 6-32 0z" fill="${fur}"/><ellipse cx="4" cy="-20" rx="9" ry="10" fill="${belly}" stroke="none"/>${vest(cloth)}
        <circle cx="-12" cy="-66" r="${earSize}" fill="${fur}"/><circle cx="-12" cy="-65" r="${earSize - 4.5}" fill="#ffb3ad" stroke="none"/>
        <path d="M-19-50q0-21 21-21 15 0 29 23-7 12-28 12-22 0-22-14z" fill="${fur}"/><path d="M10-45q12-3 20-1-6 9-19 9-6-4-1-8z" fill="${belly}" stroke="none"/>${hat}${eyes(1, -53, "#e8a13a", true)}${blush(-9, -44)}
        <circle cx="31" cy="-47" r="4.500" fill="#e0566f"/><circle cx="30" cy="-48.500" r="1.300" fill="#fff" stroke="none"/><path d="M14-40q5 3 10-1" fill="none" stroke-width="2"/><path d="M17-39l1 5h4l1-6z" fill="#fff" stroke-width="1.600"/>
        <path d="M9-44l-12-1M9-41l-11 4M9-47l-9-4" fill="none" stroke-width="1.200"/>${weapon}`);
    };
  }

  const FOES = {
    souris: { scale: 0.78, draw: rodent("#b9b2c4", "#f3eef8", "#6d5a9c", 12, SPOON) },
    rat: { scale: 1, draw: rodent("#9a7f6b", "#e4d2bf", "#3f7f6d", 9.5, CLUB) },
    herisson: {
      scale: 0.95,
      draw: function (hat) {
        return character(`<path d="M8-74L-2-80-7-70-19-76-18-64-33-64-26-54-40-49-29-42-40-33-28-29-35-18-20-15 8-10z" fill="#7a5237"/><path d="M-5-68l-6-3M-15-60l-7-2M-20-48l-8 0M-21-36l-8 2M-17-24l-7 3" fill="none" stroke="#c99a6c" stroke-width="2.200"/>${legs("#d9b08a")}
          <path d="M-9-11q-4-27 9-27t17 27q-13 6-26 0z" fill="#e8c9a3"/>${vest("#b5483a")}<path d="M-13-50q0-19 17-19 14 0 28 22-7 12-25 12-20 0-20-15z" fill="#e8c9a3"/>${hat}${eyes(2, -53, "#8a5a2c", true)}${blush(-5, -43)}
          <circle cx="32" cy="-46" r="5" fill="#5a3a2a"/><circle cx="30.500" cy="-48" r="1.500" fill="#fff" stroke="none"/><path d="M14-40q5 3 10-1" fill="none" stroke-width="2"/>${CLUB}`);
      }
    },
    blaireau: {
      scale: 1.2,
      draw: function (hat) {
        return character(`<g class="tail"><path d="M-16-16q-15 2-17-9" fill="none" stroke-width="12"/><path d="M-16-16q-15 2-17-9" fill="none" stroke="#6f7680" stroke-width="7"/></g>${legs("#4d535b")}
          <path d="M-20-10q-4-32 19-32t21 32q-20 7-40 0z" fill="#6f7680"/><ellipse cx="4" cy="-22" rx="11" ry="12" fill="#e4e8ea" stroke="none"/>${vest("#8a5a2c")}<path d="M-18-16q20 6 38 0" fill="none" stroke-width="6"/><circle cx="3" cy="-14" r="4" fill="#ffd34d" stroke-width="2"/>
          <circle cx="-14" cy="-66" r="8" fill="#4d535b"/><circle cx="-14" cy="-65" r="4" fill="#ffb3ad" stroke="none"/><path d="M-20-51q0-20 21-20 17 0 31 23-9 12-30 12-22 0-22-15z" fill="#fbf7ee"/>
          <path d="M-14-64q19-3 38 15l-9 5q-14-13-33-10z" fill="#4d535b" stroke="none"/>${hat}${eyes(2, -53, "#e8a13a", true)}
          <circle cx="32" cy="-47" r="5" fill="#5a3a2a"/><circle cx="30.500" cy="-49" r="1.500" fill="#fff" stroke="none"/><path d="M12-40q6 3 12-1" fill="none" stroke-width="2"/><path d="M14-39l2 5 3-4z" fill="#fff" stroke-width="1.500"/>${CLUB}`);
      }
    },
    boss: {
      scale: 1.75,
      draw: function (hat) {
        return character(`<path d="M-20-20q-10-2-8-10 6 0 3 6" fill="none"/>${legs("#6b4632")}
          <path d="M-23-10q-7-34 22-34t24 34q-23 8-46 0z" fill="#96634a"/><path d="M-9-13q-3-22 11-24 14 2 13 24-12 4-24 0z" fill="#c98f72" stroke="none"/>
          <path d="M-22-22l45-18 1 7-46 19z" fill="#8a5a2c"/><path d="M-10-25v.1M2-30v.1M13-34v.1" stroke="#ffd34d" stroke-width="3.500"/>
          <path d="M-22-17q22 8 45 0v7q-23 9-45 0z" fill="#5f7f3a"/><circle cx="3" cy="-11" r="5.500" fill="#ffd34d"/><path d="M1-13l4 4M5-13l-4 4" stroke-width="1.500"/>
          <path d="M-25-28q-2-13 11-15 8 3 7 13-9 5-18 2z" fill="#b4bfc7"/><path d="M-20-40l-5-8 9 4z" fill="#fffbe8" stroke-width="2"/>
          <path d="M-14-62l-9-15 18 6zM14-66l7-14 5 16z" fill="#96634a"/><path d="M-14-66l-4-6 8 3z" fill="#ffb3ad" stroke="none"/><path d="M-22-51q0-21 24-21t24 21-24 20-24-20z" fill="#96634a"/>${hat}${eyes(1, -54, "#d9411e", true)}
          <path d="M-13-49l6 6M-8-50l-4 7" fill="none" stroke="#f0c9b0" stroke-width="1.800"/>
          <ellipse cx="20" cy="-44" rx="12" ry="8.500" fill="#eab09a"/><ellipse cx="16.500" cy="-44" rx="1.900" ry="3.200" fill="${INK}" stroke="none"/><ellipse cx="24" cy="-44" rx="1.900" ry="3.200" fill="${INK}" stroke="none"/>
          <path d="M5-38q-4-11 1-15 1 9 6 13zM27-36q7-8 5-15-5 5-9 11z" fill="#fffbe8" stroke-width="2"/><path d="M8-34q8 4 16 0" fill="none" stroke-width="2"/>${CLUB}`);
      }
    }
  };

  function foeSvg(type, routeId) {
    const foe = FOES[type];
    return `<g transform="scale(${-foe.scale} ${foe.scale})">${foe.draw(HATS[routeId])}</g>`;
  }

  function foeHeight(type) {
    return 88 * FOES[type].scale;
  }

  // ---------- Décor ----------

  function tuft(x, y, color, size) {
    return `<path transform="translate(${x} ${y}) scale(${size})" d="M-12 0q-1-10-7-15 9 3 11 11 0-14 5-20 1 9 2 19 4-11 12-14-5 8-5 19z" fill="${color}"/>`;
  }

  function flower(x, y, color) {
    return `<path d="M${x} ${y}v-10" stroke="#4c8a36" stroke-width="2"/><circle cx="${x}" cy="${y - 12}" r="4" fill="${color}"/><circle cx="${x}" cy="${y - 12}" r="1.500" fill="#ffd34d"/>`;
  }

  // Chaque bande est répétée deux fois et décalée à sa vitesse : far au loin, near derrière la route, front devant les personnages.
  const ROADS = {
    chatons: {
      sky: ["#6ec5f2", "#fff1cf"], ground: ["#efd5a0", "#c99a5e"], edge: "#b98a4c", grass: "#7dbb55",
      far: `<path d="M0 150q60-50 130-20 60-46 130-10 50-26 100 30v50H0z" fill="#b5dc96"/><g fill="#8fc777"><circle cx="70" cy="126" r="9"/><circle cx="82" cy="124" r="11"/><circle cx="214" cy="116" r="10"/><circle cx="300" cy="118" r="8"/></g><path d="M0 172q90-34 180-8 100-28 180 8v28H0z" fill="#8ac768"/>`,
      near: `<g stroke="${INK}" stroke-width="2.800" stroke-linejoin="round"><path d="M24 190v-52h76v52z" fill="#fff0d0"/><path d="M24 148h76M40 138v52M86 138v52" stroke="#b97a45" stroke-width="4"/><path d="M12 141l8-41 16 15h52l16-15 8 41z" fill="#d9603a"/><path d="M22 128q7 6 13 0 7 6 13 0 7 6 14 0 7 6 13 0 7 6 13 0 7 6 13 0" fill="none" stroke="#9c3b1e" stroke-width="2"/><path d="M52 190v-24q10-14 20 0v24z" fill="#9b5e28"/><circle cx="68" cy="178" r="1.500" fill="#ffd34d"/><circle cx="62" cy="120" r="7.500" fill="#ffe89a"/><path d="M62 113v15M54 120h16" stroke-width="2"/>
        <path d="M226 190v-42h64v42z" fill="#fbe3c0"/><path d="M216 151l7-35 14 12h42l14-12 7 35z" fill="#4d8fc4"/><path d="M226 141q7 6 13 0 7 6 13 0 7 6 13 0 7 6 13 0 6 5 11 0" fill="none" stroke="#2c6392" stroke-width="2"/><path d="M235 159h18v15h-18z" fill="#ffe89a"/><path d="M244 159v15M235 166h18" stroke-width="2"/><path d="M232 176h24v5h-24z" fill="#b97a45"/><path d="M264 190v-22q8-8 16 0v22z" fill="#9b5e28"/><path d="M238 116v-14h10v16z" fill="#c98b6a"/>
        <path d="M132 190v-22l6-6 6 6v22zM156 190v-22l6-6 6 6v22zM180 190v-22l6-6 6 6v22z" fill="#e8b26a"/><path d="M126 176h72" stroke-width="7"/><path d="M127 176h70" stroke="#e8b26a" stroke-width="3"/><circle cx="326" cy="177" r="14" fill="#e46a8f"/><path d="M314 172q13-4 25 8M317 186q3-15 17-20M322 190q12-2 17-12" fill="none" stroke="#a83a60" stroke-width="2"/></g><g fill="#fff" opacity=".7"><circle cx="246" cy="92" r="5"/><circle cx="252" cy="82" r="7"/><circle cx="260" cy="70" r="8"/></g>`,
      front: tuft(40, 236, "#6cb04a", 1.3) + flower(120, 232, "#fff4f4") + tuft(210, 238, "#7dbb55", 1.1) + flower(290, 233, "#ff9db5")
    },
    epave: {
      sky: ["#4fb5ea", "#ffeccb"], ground: ["#fae3ae", "#d9ab68"], edge: "#cfa257", grass: "#f7dfa5",
      far: `<path d="M0 138h360v60H0z" fill="#3b9cc7"/><path d="M0 139h360" stroke="#d8f3fb" stroke-width="3"/><path d="M20 152h40M120 160h50M60 170h34M230 172h36M310 163h34M4 180h24" stroke="#bfe9f5" stroke-width="3" stroke-linecap="round"/>
        <g stroke="${INK}" stroke-width="2.600" stroke-linejoin="round"><path d="M180 146l12-44 110 14 18 34q-70 14-140-4z" fill="#8a5a3a"/><path d="M190 114l116 14M186 128l126 14" stroke="#5f3a22" stroke-width="2"/><path d="M212 152l10-18 14 5 6 16z" fill="#3a2320"/><path d="M226 108l8-66 8 67M276 114l5-46 7 48" fill="#b98455"/><path d="M239 46l36 24-10 1 4 9-30 4z" fill="#fff4dc"/><path d="M234 60l-18 46M281 80l-20 32" stroke-width="1.600"/><circle cx="252" cy="130" r="6" fill="#ffe89a"/><circle cx="280" cy="136" r="6" fill="#ffe89a"/></g>
        <path d="M172 152q14-6 28 0t28 0 28 0 28 0 28 0 22 0v8H172z" fill="#d8f3fb" opacity=".8"/>`,
      near: `<g stroke="${INK}" stroke-width="2.800" stroke-linejoin="round"><path d="M28 190q-4-28 16-32 6-13 19-3 17 4 14 35z" fill="#a89d92"/><path d="M40 172l8-6M58 166l7 4" stroke="#7d7268" stroke-width="2"/><path d="M194 190q10-50-7-78l10-2q19 30 12 80z" fill="#b97a45"/><path d="M193 126l8-2M199 142l8-1M200 158l9 0M199 174l10 1" stroke="#7d4b25" stroke-width="2.200"/>
        <path d="M192 113q-36-16-46 12 26-10 46-12zM194 112q-20-34-46-15 28 1 46 15zM195 112q30-30 50-4-28-4-50 4zM195 113q36-6 42 24-20-20-42-24z" fill="#4fa64a"/><circle cx="190" cy="117" r="5" fill="#8a5230"/><circle cx="199" cy="118" r="5" fill="#8a5230"/>
        <path d="M290 190v-22h34v22z" fill="#b97a45"/><path d="M290 178h34M298 168v22M316 168v22" stroke="#7d4b25" stroke-width="2"/><path d="M106 190l5-11-10-6 12-2 4-12 5 12 12 1-9 7 4 11-12-6z" fill="#f28a52"/></g>`,
      front: `<path d="M50 230q2-15 14-15t15 15z" fill="#ffd2c2" stroke="${INK}" stroke-width="2"/><path d="M64 216v13M57 219l3 10M71 219l-3 10" stroke="#c9705a" stroke-width="1.600"/>` + tuft(200, 238, "#a5b85a", 1.1) + tuft(312, 238, "#a5b85a", 0.9)
    },
    foret: {
      sky: ["#7fcfa4", "#f6fbd2"], ground: ["#a3cc62", "#5f8f3c"], edge: "#4f7d33", grass: "#7fb84a",
      far: `<g fill="#8bc48a"><circle cx="20" cy="104" r="46"/><circle cx="96" cy="86" r="54"/><circle cx="180" cy="106" r="48"/><circle cx="262" cy="84" r="56"/><circle cx="340" cy="104" r="46"/></g><path d="M0 110h360v90H0z" fill="#6fae73"/><path d="M52 90v110M140 96v104M222 96v104M308 92v108" stroke="#4f8558" stroke-width="13"/>
        <g fill="#fffbd0" opacity=".28"><path d="M100 0h34L70 200H10zM250 0h26l-40 200h-46z"/></g>`,
      near: `<g stroke="${INK}" stroke-width="2.800" stroke-linejoin="round"><path d="M54 190q18-40 8-84h32q-8 44 14 84z" fill="#8f623d"/><path d="M70 120q-2 30-6 60M86 126q0 24 6 54" fill="none" stroke="#5f3c20" stroke-width="2"/><path d="M34 112q-26-24 4-44 6-36 42-32 38-6 44 30 30 18 4 46-46 18-94 0z" fill="#3f8d47"/><path d="M50 96q10 8 20 0M80 78q10 8 20 0M96 100q9 7 18 0M58 66q8 6 16 0" fill="none" stroke="#23622f" stroke-width="2.200"/><path d="M71 142q9-9 13 2-2 13-6 15-8-6-7-17z" fill="#3a2320"/>
        <path d="M230 190v-18h16v18z" fill="#fff4dc"/><path d="M214 176q2-28 24-28t24 28q-24 6-48 0z" fill="#d9411e"/><path d="M276 190v-9h9v9z" fill="#fff4dc"/><path d="M266 183q2-16 14-16t15 16q-14 4-29 0z" fill="#e8a13a"/><path d="M160 190q-2-22 16-24 12-10 22 4 14 4 10 20z" fill="#5a9c4a"/><path d="M322 190q0-14 13-14t15 14z" fill="#9a9a8c"/></g><g fill="#fff"><circle cx="228" cy="166" r="3.500"/><circle cx="240" cy="156" r="4"/><circle cx="251" cy="168" r="3.500"/><circle cx="279" cy="174" r="2"/></g>
        <g fill="#fff7a8"><circle cx="136" cy="130" r="2.500"/><circle cx="206" cy="104" r="2"/><circle cx="318" cy="136" r="2.500"/><circle cx="16" cy="150" r="2"/></g>`,
      front: tuft(30, 238, "#4f9a3f", 1.5) + tuft(140, 238, "#6cb04a", 1.1) + flower(180, 233, "#c9a5f0") + tuft(270, 239, "#4f9a3f", 1.4)
    },
    montagnes: {
      sky: ["#6fa8e6", "#ffe6dc"], ground: ["#ddd0bf", "#a08d7c"], edge: "#8f7d6c", grass: "#9db86c",
      far: `<g stroke-linejoin="round"><path d="M0 200v-60l40-44 50 60 50-76 60 70 60-58 50 56 50-8v60z" fill="#b9c6e0"/><path d="M0 200V140L60 62l70 92 62-104 84 110 50-60 34 40v60z" fill="#8296bd"/><path d="M60 62l20 27-6 60-24-30 4-30zM192 50l22 30-4 50-22-24 6-30z" fill="#6c80a8" opacity=".6"/><path d="M60 62l-20 26 12-2 8 9 9-8 11 1zM192 50l-20 34 13-3 8 10 10-9 13 2zM326 100l-14 17 10-1 6 6 11-5z" fill="#ffffff"/></g>`,
      near: `<g stroke="${INK}" stroke-width="2.800" stroke-linejoin="round"><path d="M18 190v-54h16v14h16v-14h16v14h16v-14h16v54z" fill="#b9aea3"/><path d="M18 164h30M70 164h28M32 150v14M84 150v14M26 176h20M72 177h26" stroke="#8a7d71" stroke-width="2"/><path d="M50 190v-18q8-13 16 0v18z" fill="#4a3530"/><path d="M58 136v-26" stroke-width="3"/><path d="M59 110l22 6-22 8z" fill="#d9411e"/>
        <path d="M244 190v-12h12v12z" fill="#8f623d"/><path d="M218 180l16-24h-9l14-22h-8l19-28 19 28h-8l14 22h-9l16 24z" fill="#4f8d5f"/><path d="M250 106l8 12-8 4-8-4z" fill="#ffffff" stroke="none"/><path d="M308 190q-2-24 18-24t20 24z" fill="#a79a8d"/><path d="M150 190l6-16 14-4 12 8 4 12z" fill="#bdb0a3"/><path d="M118 190v-26M190 190v-26" stroke-width="5"/><path d="M118 168q36 14 72 0" fill="none" stroke="#b97a45" stroke-width="3"/></g>`,
      front: `<path d="M60 232l6-13 14-3 10 7 3 9z" fill="#a99c8f" stroke="${INK}" stroke-width="2"/>` + tuft(190, 238, "#8bab5c", 1.1) + flower(250, 233, "#8fb5f5") + tuft(330, 238, "#8bab5c", 1)
    }
  };

  const CLOUDS = `<g fill="#ffffff" opacity=".88"><path d="M40 52q2-15 18-13 8-15 23-5 17-2 17 18z"/><path d="M226 34q2-13 15-11 8-13 21-3 15 0 15 14z"/><path d="M322 66q1-9 10-8 5-8 14-2 10-1 10 10z"/></g>`;

  function sceneSvg(routeId) {
    const road = ROADS[routeId];
    const layer = function (id, content) {
      const drawn = withVolume(content);
      return `<g id="${id}">${drawn}<g transform="translate(${WIDTH} 0)">${drawn}</g></g>`;
    };
    const gradient = function (id, colors) { return `<linearGradient id="${id}" x2="0" y2="1"><stop offset="0" stop-color="${colors[0]}"/><stop offset="1" stop-color="${colors[1]}"/></linearGradient>`; };
    const stones = [18, 96, 150, 238, 312].map(function (x, index) { return `<ellipse cx="${x}" cy="${204 + index % 3 * 8}" rx="${7 + index % 2 * 4}" ry="3" fill="${road.edge}" opacity=".7"/>`; }).join("");
    const border = Array.from({ length: 12 }, function (unused, index) { return `<path d="M${index * 30} ${GROUND + 5}q3-10 8-4 3-9 8-1 5-8 14 5z" fill="${road.grass}"/>`; }).join("");
    return `<svg viewBox="0 0 ${WIDTH} ${HEIGHT}" role="img" aria-label="Le chaton lancier court sur la route">
      <defs>${gradient("sky", road.sky)}${gradient("ground", road.ground)}<radialGradient id="sun"><stop offset="0" stop-color="#fffbe0"/><stop offset=".3" stop-color="#fff3b8" stop-opacity=".9"/><stop offset="1" stop-color="#fff3b8" stop-opacity="0"/></radialGradient></defs>
      <defs id="volumes"></defs>
      <rect width="${WIDTH}" height="${HEIGHT}" fill="url(#sky)"/><circle cx="300" cy="44" r="62" fill="url(#sun)"/>
      ${layer("clouds", CLOUDS)}${layer("far", road.far)}${layer("near", road.near)}
      <rect y="${GROUND}" width="${WIDTH}" height="${HEIGHT - GROUND}" fill="url(#ground)"/><path d="M0 ${GROUND}h${WIDTH}" stroke="${INK}" stroke-width="2.600"/>
      ${layer("stones", border + stones)}
      <g id="halt" stroke="${INK}" stroke-width="2.800" stroke-linejoin="round">${withVolume(`<path d="M-36 0L-6-54 26 0z" fill="#fff4dc"/><path d="M-26-18l9-16 26 0 9 16z" fill="#e46a8f" stroke="none" opacity=".8"/><path d="M-36 0L-6-54 26 0z" fill="none"/><path d="M-15 0l9-36 10 36z" fill="#8a5230"/><g class="flame"><path d="M38 0q-10-18 5-31 1 10 8 13 7 9-1 18z" fill="#f2692e"/><path d="M41 0q-4-9 4-16 1 6 4 8 3 5 0 8z" fill="#ffd34d" stroke="none"/></g><path d="M30 0h28M34-4l20 7" stroke-width="6"/>`)}</g>
      <g id="foes"></g><g id="hero"></g>
      <g id="speed" style="display:none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".85"><path d="M4 128h38M-6 146h34M10 164h26M0 180h40M58 108h26"/></g>
      ${layer("front", road.front)}</svg>`;
  }

  // Petites images des boutons d'équipement.
  function gearIcon(id, level) {
    const color = TIERS[level];
    const shapes = {
      lance: `<path d="M5 35L26 14" stroke-width="6.500"/><path d="M5 35L26 14" stroke="#a86a35" stroke-width="3"/><path d="M20 12l8 8" stroke="#d9411e" stroke-width="4"/><path d="M22 9L38 2l-7 16z" fill="${color}"/>`,
      casque: `<path d="M20 9Q18 1 7 3q5 3 6 9z" fill="#d9411e"/><path d="M4 31Q4 9 20 9t16 22q-16-6-32 0z" fill="${color}"/><path d="M4 31q16-6 32 0" stroke-width="4"/><path d="M10 21q2-6 7-7" stroke="#fff" stroke-width="2"/>`,
      bouclier: `<path d="M6 6q14 5 28 0v14q0 12-14 17Q6 32 6 20z" fill="${color}"/><path d="M11 12q9 3 18 0v8q0 8-9 12-9-4-9-12z" fill="#3d86c6" stroke-width="1.500"/><circle cx="20" cy="23" r="3.500" fill="#ffd34d" stroke="none"/><path d="M15 18v.1M20 16v.1M25 18v.1" stroke="#ffd34d" stroke-width="3.500"/>`,
      bottes: `<path d="M9 5h14v17l11 5q3 7-2 8H9z" fill="${color}"/><path d="M8 8h16" stroke-width="7"/><path d="M8 8h16" stroke="#fff4dc" stroke-width="3"/><path d="M10 34h23" stroke-width="3.500"/>`
    };
    return `<svg viewBox="0 0 40 40" aria-hidden="true"><g stroke="${INK}" stroke-width="2.500" stroke-linejoin="round" stroke-linecap="round" fill="none">${shapes[id]}</g></svg>`;
  }

  root.GamePatrolDrawings = { WIDTH: WIDTH, GROUND: GROUND, heroSvg: heroSvg, KITTEN_SCALE: KITTEN_SCALE, foeSvg: foeSvg, foeHeight: foeHeight, sceneSvg: sceneSvg, volumeDefs: volumeDefs, gearIcon: gearIcon };
})(window);
