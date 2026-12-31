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

  function eyes(x, y, angry) {
    const brows = angry ? `<path d="M${x - 5} ${y - 9}l8 4M${x + 15} ${y - 9}l-6 4" fill="none" stroke-width="2.500"/>` : "";
    return `<g><ellipse cx="${x}" cy="${y}" rx="3.200" ry="4.500" fill="${INK}" stroke="none"/><ellipse cx="${x + 11}" cy="${y}" rx="3" ry="4.500" fill="${INK}" stroke="none"/>
      <circle cx="${x + 1}" cy="${y - 1.5}" r="1.300" fill="#fff" stroke="none"/><circle cx="${x + 12}" cy="${y - 1.5}" r="1.300" fill="#fff" stroke="none"/>${brows}</g>`;
  }

  function legs(color) {
    return `<g class="leg"><path d="M-11-13v9q0 4 5 4h6v-13z" fill="${color}"/></g><g class="leg"><path d="M3-13v9q0 4 5 4h6v-13z" fill="${color}"/></g>`;
  }

  function character(content) {
    return `<g class="body" stroke="${INK}" stroke-width="2.800" stroke-linejoin="round" stroke-linecap="round">${content}</g>`;
  }

  function heroSvg(gear) {
    const helmet = gear.casque ? `<path d="M-18-57q2-20 21-20t21 20q-21-7-42 0z" fill="${TIERS[gear.casque]}"/><path d="M3-77q-2-13-15-12 4 5 5 13z" fill="#d9411e"/>` : "";
    const shield = gear.bouclier ? `<path d="M-6-35h20v11q0 11-10 15-10-4-10-15z" fill="${TIERS[gear.bouclier]}"/><path d="M4-31v16M-2-25h12" fill="none"/>` : "";
    return character(`<path class="tail" d="M-14-20q-20 0-17-20" fill="none" stroke-width="10"/><path class="tail" d="M-14-20q-20 0-17-20" fill="none" stroke="#f3a14a" stroke-width="5"/>
      ${legs(gear.bottes ? TIERS[gear.bottes] : "#f3a14a")}
      <path d="M-15-12q-3-26 15-26t17 26q-16 6-32 0z" fill="#3d86c6"/><path d="M-15-17q16 6 32 0" fill="none" stroke="#ffd34d"/>
      <path d="M-15-62l-3-19 15 9zM21-62l4-19-15 9z" fill="#f3a14a"/><path d="M-12-66l-2-9 8 5zM18-66l3-9-8 5z" fill="#ffc9b0" stroke="none"/>
      <ellipse cx="3" cy="-53" rx="22" ry="19" fill="#f3a14a"/><path d="M-1-72v7M5-72v6M-19-54h6M-18-47l6-1" fill="none" stroke="#c26a1e"/>
      <ellipse cx="11" cy="-44" rx="10" ry="7" fill="#fff4dc" stroke="none"/>${eyes(5, -54)}
      <path d="M9-48h4l-2 2.500z" fill="#d9607a" stroke-width="1.500"/><path d="M7-43q2 3 4 0 2 3 4 0" fill="none" stroke-width="2"/>
      ${helmet}
      <g class="lance"><path d="M-22-20L46-26" fill="none" stroke-width="7.500"/><path d="M-22-20L46-26" fill="none" stroke="#a86a35" stroke-width="3"/><path d="M42-33l22 5.500-21 9.500z" fill="${TIERS[gear.lance]}"/><circle cx="16" cy="-23" r="5.500" fill="#f3a14a"/></g>
      ${shield}`);
  }

  // Coiffe de la bande, selon la route : chapeau de paille, bandana de plage, feuille, casque de chantier.
  const HATS = {
    chatons: `<path d="M-13-61q1-19 16-19t17 19z" fill="#f3d06b"/><path d="M-13-64q16 5 33 0" fill="none" stroke="#d9411e" stroke-width="4"/><path d="M-26-60q30 9 60 0" fill="none" stroke-width="8"/><path d="M-26-60q30 9 60 0" fill="none" stroke="#f3d06b" stroke-width="3.500"/>`,
    epave: `<path d="M-19-58q3-18 22-18t21 17q-21-6-43 1z" fill="#d9411e"/><path d="M-18-59l-13-4 3 12z" fill="#d9411e"/><circle cx="-2" cy="-67" r="2" fill="#fff" stroke="none"/><circle cx="10" cy="-69" r="2" fill="#fff" stroke="none"/>`,
    foret: `<path d="M-19-60q10-22 40-16-2 18-40 16z" fill="#6cb04a"/><path d="M-14-61q14-2 28-11" fill="none" stroke-width="2"/>`,
    montagnes: `<path d="M-18-59q1-19 21-19t21 19z" fill="#ffc533"/><path d="M-21-59h50" fill="none" stroke-width="5"/><circle cx="13" cy="-68" r="5" fill="#fff8d0"/>`
  };

  const CLUB = `<g class="lance"><path d="M6-22L30-40" fill="none" stroke-width="8"/><path d="M6-22L30-40" fill="none" stroke="#b97a45" stroke-width="3.500"/><ellipse cx="33" cy="-43" rx="10" ry="8" fill="#b97a45" transform="rotate(-38 33 -43)"/></g>`;
  const SPOON = `<g class="lance"><path d="M6-21L28-33" fill="none" stroke-width="6.500"/><path d="M6-21L28-33" fill="none" stroke="#dfe6ea" stroke-width="2.500"/><ellipse cx="33" cy="-36" rx="7" ry="5" fill="#dfe6ea" transform="rotate(-28 33 -36)"/></g>`;

  function rodent(fur, belly, earSize, weapon) {
    return function (hat) {
      return character(`<path d="M-14-10q-22 4-24-14" fill="none" stroke="#e79a9a" stroke-width="3.500"/>${legs(fur)}
        <path d="M-15-11q-3-25 15-25t16 25q-15 6-31 0z" fill="${fur}"/><ellipse cx="4" cy="-20" rx="9" ry="10" fill="${belly}" stroke="none"/>
        <circle cx="-11" cy="-66" r="${earSize}" fill="${fur}"/><circle cx="-11" cy="-66" r="${earSize - 5}" fill="#f2b8b8" stroke="none"/>
        <path d="M-18-50q0-19 19-19 15 0 29 21-8 11-28 11-20 0-20-13z" fill="${fur}"/>${hat}${eyes(3, -53, true)}
        <circle cx="29" cy="-47" r="4" fill="#d9607a"/><path d="M15-42l-1 5h5v-5M8-44l-8 1M8-41l-7 4" fill="#fff" stroke-width="1.800"/>${weapon}`);
    };
  }

  const FOES = {
    souris: { scale: 0.78, draw: rodent("#b9b2c4", "#eee8f3", 11, SPOON) },
    rat: { scale: 1, draw: rodent("#9a7f6b", "#dcc7b2", 9, CLUB) },
    herisson: {
      scale: 0.95,
      draw: function (hat) {
        return character(`<path d="M6-70L-6-76-10-65-24-68-21-56-35-52-26-43-37-33-25-29-30-17-15-14 8-12z" fill="#7a5237"/>${legs("#d9b08a")}
          <path d="M-9-12q-4-26 9-26t16 26q-12 6-25 0z" fill="#e8c9a3"/><path d="M-12-50q0-18 16-18 14 0 27 21-8 10-24 10-19 0-19-13z" fill="#e8c9a3"/>${hat}${eyes(3, -52, true)}
          <circle cx="30" cy="-46" r="4.500" fill="${INK}"/><path d="M13-42q4 3 8 0" fill="none" stroke-width="2"/>${CLUB}`);
      }
    },
    blaireau: {
      scale: 1.2,
      draw: function (hat) {
        return character(`<path d="M-16-18q-14 2-16-8" fill="none" stroke-width="10"/><path d="M-16-18q-14 2-16-8" fill="none" stroke="#6f7680" stroke-width="5"/>${legs("#4d535b")}
          <path d="M-19-11q-4-30 18-30t20 30q-19 7-38 0z" fill="#6f7680"/><ellipse cx="4" cy="-22" rx="11" ry="11" fill="#d8dde1" stroke="none"/>
          <circle cx="-13" cy="-66" r="7" fill="#4d535b"/><path d="M-19-51q0-19 20-19 17 0 30 22-9 11-29 11-21 0-21-14z" fill="#fbf7ee"/>
          <path d="M-12-64q18-2 36 14l-10 5q-14-12-30-10z" fill="#4d535b" stroke="none"/>${hat}${eyes(4, -52, true)}
          <circle cx="30" cy="-47" r="4.500" fill="${INK}"/><path d="M12-41q5 3 10 0" fill="none" stroke-width="2"/>${CLUB}`);
      }
    },
    boss: {
      scale: 1.75,
      draw: function (hat) {
        return character(`<path d="M-18-20q-10-2-8-10 6 0 3 6" fill="none"/>${legs("#6b4632")}
          <path d="M-22-10q-6-33 21-33t23 33q-22 8-44 0z" fill="#96634a"/><path d="M-21-22q21 8 42 0v8q-21 8-42 0z" fill="#5f7f3a"/><circle cx="4" cy="-14" r="4.500" fill="#ffd34d"/>
          <path d="M-14-62l-8-14 17 5zM14-66l6-13 5 15z" fill="#96634a"/><ellipse cx="2" cy="-52" rx="23" ry="19" fill="#96634a"/>${hat}${eyes(2, -54, true)}
          <ellipse cx="19" cy="-44" rx="11" ry="8" fill="#e3a58c"/><ellipse cx="16" cy="-44" rx="1.800" ry="3" fill="${INK}" stroke="none"/><ellipse cx="23" cy="-44" rx="1.800" ry="3" fill="${INK}" stroke="none"/>
          <path d="M6-39q-3-10 1-13 1 8 5 11zM26-37q6-7 4-13-4 4-8 9z" fill="#fffbe8" stroke-width="2"/>${CLUB}`);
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

  // Décor : une bande lointaine et une bande proche, chacune répétée deux fois et décalée à des vitesses différentes.
  const ROADS = {
    chatons: {
      sky: ["#9fdcf5", "#fdf3d6"], ground: "#e6c892", edge: "#c49a5c",
      far: `<path d="M0 150q60-50 130-20 60-46 130-10 50-26 100 30v50H0z" fill="#a5d383"/><path d="M0 172q90-34 180-8 100-28 180 8v28H0z" fill="#86c065"/><g fill="#fff"><path d="M50 58q2-14 17-12 8-14 22-4 16-2 16 16z"/><path d="M236 40q2-12 14-10 8-12 20-2 14 0 14 12z"/></g>`,
      near: `<g stroke="${INK}" stroke-width="3" stroke-linejoin="round"><path d="M24 190v-52h76v52z" fill="#fff0d0"/><path d="M12 140l8-38 16 14h52l16-14 8 38z" fill="#d9603a"/><path d="M52 190v-24q10-14 20 0v24z" fill="#9b5e28"/><circle cx="62" cy="128" r="7" fill="#9fdcf7"/>
        <path d="M226 190v-42h64v42z" fill="#fbe3c0"/><path d="M216 150l7-32 14 11h42l14-11 7 32z" fill="#4d8fc4"/><path d="M236 160h16v14h-16z" fill="#9fdcf7"/><path d="M264 190v-22h16v22z" fill="#9b5e28"/>
        <path d="M132 190v-22l6-6 6 6v22zM156 190v-22l6-6 6 6v22zM180 190v-22l6-6 6 6v22z" fill="#e8b26a"/><path d="M126 176h72" stroke-width="6"/><circle cx="326" cy="178" r="13" fill="#e46a8f"/><path d="M315 173q12-3 22 7M318 186q3-14 15-18" fill="none" stroke-width="2"/></g>`
    },
    epave: {
      sky: ["#8fd3f0", "#e4f6fb"], ground: "#f1d79a", edge: "#d9b566",
      far: `<path d="M0 138h360v60H0z" fill="#4aa3c7"/><path d="M20 152h40M120 160h50M230 150h36M300 163h40" stroke="#bfe6f2" stroke-width="3"/>
        <g fill="#8a5a3a" stroke="${INK}" stroke-width="3" stroke-linejoin="round"><path d="M180 146l12-44 110 14 18 34q-70 14-140-4z"/><path d="M226 108l8-66 8 67M276 114l5-46 7 48" fill="#b98455"/><path d="M238 50l34 22-33 14z" fill="#fff4dc"/></g><g fill="#f4e3b2" stroke="${INK}" stroke-width="2.500"><circle cx="216" cy="130" r="6"/><circle cx="246" cy="134" r="6"/><circle cx="276" cy="138" r="6"/></g>`,
      near: `<g stroke="${INK}" stroke-width="3" stroke-linejoin="round"><path d="M30 190q-4-26 14-30 6-12 18-3 16 4 13 33z" fill="#b3a99c"/><path d="M196 190q8-50-8-76l9-2q18 30 11 78z" fill="#b97a45"/><path d="M192 113q-34-14-42 10 24-8 42-10zM194 112q-20-30-42-14 26 2 42 14zM195 112q28-26 46-4-26-4-46 4zM195 113q32-6 38 20-18-18-38-20z" fill="#4fa64a"/></g>`
    },
    foret: {
      sky: ["#a7dcae", "#eaf7d8"], ground: "#8fbd5a", edge: "#5f8f38",
      far: `<g fill="#6fae73"><circle cx="20" cy="110" r="46"/><circle cx="96" cy="92" r="54"/><circle cx="180" cy="112" r="48"/><circle cx="262" cy="90" r="56"/><circle cx="340" cy="110" r="46"/><path d="M0 110h360v90H0z"/></g><path d="M52 90v110M140 96v104M222 96v104M308 92v108" stroke="#57905f" stroke-width="12"/>`,
      near: `<g stroke="${INK}" stroke-width="3" stroke-linejoin="round"><path d="M62 190q10-40 0-84h32q-8 44 4 84z" fill="#8f623d"/><path d="M36 110q-24-24 4-42 6-34 40-30 36-6 42 28 28 18 4 44-44 16-90 0z" fill="#3f8d47"/><path d="M72 140q8-8 12 2-2 12-6 14-8-6-6-16z" fill="#4a2e1b"/>
        <path d="M232 190v-16h12v16z" fill="#fff4dc"/><path d="M218 176q2-24 20-24t20 24z" fill="#d9411e"/><path d="M276 190v-9h8v9z" fill="#fff4dc"/><path d="M267 182q2-15 13-15t13 15z" fill="#e8a13a"/></g><g fill="#fff"><circle cx="230" cy="168" r="3"/><circle cx="241" cy="160" r="3.500"/><circle cx="249" cy="170" r="3"/></g>`
    },
    montagnes: {
      sky: ["#a9c9ee", "#f3f1f6"], ground: "#cdbfae", edge: "#9d8c7a",
      far: `<g stroke-linejoin="round"><path d="M0 200V130L60 58l70 92 62-104 84 110 50-60 34 34v70z" fill="#8f9fbd"/><path d="M60 58l-20 24 12-2 8 9 9-8 11 3zM192 46l-20 33 13-3 8 10 10-9 14 4zM326 96l-14 17 10-1 6 6 12-3z" fill="#fff"/></g>`,
      near: `<g stroke="${INK}" stroke-width="3" stroke-linejoin="round"><path d="M18 190v-54h16v14h16v-14h16v14h16v-14h16v54z" fill="#b9aea3"/><path d="M50 190v-16q8-12 16 0v16z" fill="#5d4a3d"/><path d="M222 190l12-40 16-34 18 32 16 42z" fill="#5f9a6a"/><path d="M310 190q0-20 16-20t18 20z" fill="#a79a8d"/></g>`
    }
  };

  function sceneSvg(routeId) {
    const road = ROADS[routeId];
    const twice = function (content) { return content + `<g transform="translate(${WIDTH} 0)">${content}</g>`; };
    const stones = [18, 96, 150, 238, 312].map(function (x, index) { return `<ellipse cx="${x}" cy="${204 + index % 3 * 8}" rx="${7 + index % 2 * 4}" ry="3"/>`; }).join("");
    return `<svg viewBox="0 0 ${WIDTH} ${HEIGHT}" role="img" aria-label="Le chaton lancier avance sur la route">
      <defs><linearGradient id="sky" x2="0" y2="1"><stop offset="0" stop-color="${road.sky[0]}"/><stop offset="1" stop-color="${road.sky[1]}"/></linearGradient></defs>
      <rect width="${WIDTH}" height="${HEIGHT}" fill="url(#sky)"/>
      <g id="far">${twice(road.far)}</g><g id="near">${twice(road.near)}</g>
      <rect y="${GROUND}" width="${WIDTH}" height="${HEIGHT - GROUND}" fill="${road.ground}" stroke="${INK}" stroke-width="3"/>
      <g id="stones" fill="${road.edge}">${twice(stones)}</g>
      <g id="halt" stroke="${INK}" stroke-width="3" stroke-linejoin="round"><path d="M-34 0L-6-52 24 0z" fill="#fff4dc"/><path d="M-14 0l8-34 9 34z" fill="#d99a5b"/><path d="M36 0q-8-16 5-28 1 9 7 11 6 9-1 17z" fill="#f2692e"/><path d="M30 0h26" stroke-width="6"/></g>
      <g id="foes"></g><g id="hero"></g></svg>`;
  }

  // Petites images des boutons d'équipement.
  function gearIcon(id, level) {
    const color = TIERS[level];
    const shapes = {
      lance: `<path d="M6 34L26 14" stroke-width="6"/><path d="M6 34L26 14" stroke="#a86a35" stroke-width="2.500"/><path d="M22 10L37 3l-7 15z" fill="${color}"/>`,
      casque: `<path d="M5 29q0-21 15-21t15 21q-15-6-30 0z" fill="${color}"/><path d="M20 8q-1-7-9-6 3 3 4 7z" fill="#d9411e"/>`,
      bouclier: `<path d="M7 7h26v13q0 11-13 16Q7 31 7 20z" fill="${color}"/><path d="M20 11v18M12 18h16" fill="none"/>`,
      bottes: `<path d="M10 5h12v17l11 5q3 7-2 7H10z" fill="${color}"/><path d="M10 11h12" fill="none"/>`
    };
    return `<svg viewBox="0 0 40 40" aria-hidden="true"><g stroke="${INK}" stroke-width="2.500" stroke-linejoin="round" stroke-linecap="round" fill="none">${shapes[id]}</g></svg>`;
  }

  root.GamePatrolDrawings = { WIDTH: WIDTH, GROUND: GROUND, heroSvg: heroSvg, foeSvg: foeSvg, foeHeight: foeHeight, sceneSvg: sceneSvg, gearIcon: gearIcon };
})(window);
