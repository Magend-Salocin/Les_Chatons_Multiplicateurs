// SVG drawings of the maps: tools, shared buildings, the Village des Chatons and the kingdom. The other villages are in map-villages.js.
(function (root) {
  "use strict";

  const views = root.GameViews = root.GameViews || {};
  const INK = "#4a2e1b";

  // ---------- Helpers ----------

  function mix(color, target, share) {
    return "#" + [1, 3, 5].map(function (at) {
      const from = parseInt(color.slice(at, at + 2), 16);
      const to = parseInt(target.slice(at, at + 2), 16);
      return Math.round(from + (to - from) * share).toString(16).padStart(2, "0");
    }).join("");
  }

  // A complete image: every flat fill becomes a gradient, light at the top left and dark at the bottom right.
  function draw(width, height, content, className) {
    const colors = new Set();
    const drawn = content.replace(/fill="#([0-9a-f]{6})"/g, function (match, color) {
      if ("#" + color === INK) return match;
      colors.add(color);
      return `fill="url(#map-${color})"`;
    });
    const gradients = Array.from(colors).map(function (color) {
      const base = "#" + color;
      return `<linearGradient id="map-${color}" x2=".75" y2="1"><stop offset="0" stop-color="${mix(base, "#fffbe8", 0.34)}"/><stop offset=".5" stop-color="${base}"/><stop offset="1" stop-color="${mix(base, "#3a1f3d", 0.24)}"/></linearGradient>`;
    }).join("");
    return `<svg class="${className || "map-drawing"}" viewBox="0 0 ${width} ${height}" aria-hidden="true"><defs>${gradients}</defs>${drawn}</svg>`;
  }

  function outlined(content, width) {
    return `<g stroke="${INK}" stroke-width="${width || 2.6}" stroke-linejoin="round" stroke-linecap="round">${content}</g>`;
  }

  // A roof covered with rows of round tiles; box is the area the rows must fill.
  function tiledRoof(id, shape, box, color) {
    const dark = mix(color, "#3a1420", 0.38);
    const rows = [];
    for (let row = 0; row * 9 < box.height; row += 1) {
      rows.push(`M${box.x - (row % 2) * 5} ${box.y + row * 9}` + "q5 7 10 0".repeat(Math.ceil(box.width / 10) + 1));
    }
    return `<clipPath id="roof-${id}"><path d="${shape}"/></clipPath><path d="${shape}" fill="${color}"/>
      <path d="${rows.join("")}" clip-path="url(#roof-${id})" fill="none" stroke="${dark}" stroke-width="1.7"/><path d="${shape}" fill="none"/>`;
  }

  function door(x, y, width, height) {
    const half = width / 2;
    return `<path d="M${x - half} ${y}v${-(height - half)}a${half} ${half} 0 0 1 ${width} 0V${y}z" fill="#a8622c"/>
      <path d="M${x - half / 3} ${y}v${-height + 3}M${x + half / 3} ${y}v${-height + 3}" stroke="#74401a" stroke-width="1.3"/><circle cx="${x + half - 4}" cy="${y - height / 2 + 2}" r="1.6" fill="#ffd34d" stroke-width="1"/>`;
  }

  function litWindow(x, y, size) {
    return `<rect x="${x - size / 2}" y="${y - size / 2}" width="${size}" height="${size}" rx="${size / 4}" fill="#ffdf73"/><path d="M${x} ${y - size / 2}v${size}M${x - size / 2} ${y}h${size}" stroke-width="1.8"/>`;
  }

  function smoke(x, y) {
    return `<g class="map-smoke" fill="#ffffff" opacity=".85"><circle cx="${x}" cy="${y}" r="4"/><circle cx="${x + 5}" cy="${y - 9}" r="5.500"/><circle cx="${x + 1}" cy="${y - 19}" r="4"/></g>`;
  }

  function paw(x, y, scale, color) {
    return `<g transform="translate(${x} ${y}) scale(${scale})" fill="${color}" stroke="none"><ellipse cy="3" rx="5" ry="4"/><circle cx="-6" cy="-2" r="2.200"/><circle cx="-2.200" cy="-5" r="2.300"/><circle cx="2.200" cy="-5" r="2.300"/><circle cx="6" cy="-2" r="2.200"/></g>`;
  }

  function groundShadow(x, y, radius) {
    return `<ellipse cx="${x}" cy="${y}" rx="${radius}" ry="${radius / 7}" fill="${INK}" opacity=".2" stroke="none"/>`;
  }

  function repeat(points, drawing) {
    return points.map(function (point) { return `<g transform="translate(${point[0]} ${point[1]}) scale(${point[2] || 1})">${drawing}</g>`; }).join("");
  }

  // ---------- Buildings (feet of the building at the bottom of the image) ----------

  function restaurant(id, roof, stripe) {
    return draw(120, 120, groundShadow(60, 114, 54) + smoke(91, 20) + outlined(`
    <path d="M85 44V25h13v24z" fill="#cdbda8"/><path d="M82 25h19v-6H82z" fill="#b8a48c"/>
    <path d="M17 60h86v54H17z" fill="#fdeccb"/><path d="M17 102h86v12H17z" fill="#cdbda8"/><path d="M35 102v12M56 102v12M84 102v12M17 108h18M56 108h28" stroke-width="1.4"/>
    <path d="M20 62v40M100 62v40" stroke="#a8622c" stroke-width="6"/>
    ${tiledRoof("restaurant-" + id, "M6 63L25 28q35-8 70 0l19 35q-54 7-108 0z", { x: 4, y: 28, width: 114, height: 40 }, roof)}
    ${door(80, 114, 21, 36)}${litWindow(41, 88, 20)}
    <path d="M27 101h28v5H27z" fill="#a8622c"/><path d="M29 101q2-7 6-2 3-8 7-1 4-7 7 1 4-3 4 2z" fill="#6cb04a"/>
    <path d="M24 66h72l6 12q-4 6-9 0-4 6-9 0-4 6-9 0-4 6-9 0-4 6-9 0-4 6-9 0-4 6-9 0-4 6-9 0-5 6-9 0z" fill="#fff6e6"/>
    <path d="M33 66h9l-1 12q-4 6-9 0-1-1-1-1zM51 66h9v12q-5 6-10 0zM69 66h9l2 12q-5 6-10 0zM87 66h9l6 12q-5 6-10 0z" fill="${stripe}" stroke-width="1.6"/>
    <circle cx="57" cy="38" r="19" fill="#e8b26a"/><circle cx="57" cy="38" r="14.500" fill="#fff3d2" stroke-width="1.6"/>
    <path d="M47 37h20q1 11-10 11t-10-11z" fill="#e5533d" stroke-width="2"/><path d="M45 37h24" stroke-width="3"/><path d="M53 32q-3-3 0-6M61 32q-3-3 0-6" fill="none" stroke-width="1.8"/>
    <path d="M10 114v-9M22 114v-9" stroke-width="2.4"/><ellipse cx="16" cy="104" rx="13" ry="4" fill="#d98b45"/><ellipse cx="16" cy="102" rx="6" ry="2" fill="#ffffff" stroke-width="1.4"/>`));
  }

  const SILO = draw(120, 120, groundShadow(60, 114, 55) + outlined(`
    <path d="M12 52q21 8 42 0v60q-21 6-42 0z" fill="#e0a05a"/><path d="M22 56v58M33 57v59M44 56v58" stroke="#9a5b28" stroke-width="1.6"/><path d="M12 68q21 8 42 0M12 92q21 8 42 0" fill="none" stroke="#7c6a5c" stroke-width="3.4"/>
    ${tiledRoof("silo", "M4 54Q22 40 33 14 44 40 62 54q-29 10-58 0z", { x: 2, y: 20, width: 62, height: 40 }, "#e2503a")}
    <circle cx="33" cy="12" r="4.500" fill="#ffd34d"/>
    <path d="M25 116V97q8-9 16 0v19z" fill="#74401a"/><path d="M20 117q1-9 8-10 5-7 11 0 8 1 8 10z" fill="#c9803c"/><path d="M27 111l3-2M35 108l3 2M33 114l3-1M41 113l2-1" stroke="#7a4317" stroke-width="2"/>
    <path d="M56 66h50v48H56z" fill="#fdeccb"/><path d="M56 104h50v10H56z" fill="#cdbda8"/><path d="M59 68v36M103 68v36M59 82h44" stroke="#a8622c" stroke-width="4.500"/>
    ${tiledRoof("barn", "M48 69L62 38q19-6 38 0l15 31q-33 6-67 0z", { x: 46, y: 38, width: 72, height: 36 }, "#ee8a3a")}
    ${door(82, 114, 24, 30)}
    <ellipse cx="81" cy="57" rx="17" ry="11" fill="#fff3d2"/><path d="M71 57q8-9 17-1l6-5v11l-6-4q-9 7-17-1z" fill="#4b9be0" stroke-width="1.8"/><circle cx="76" cy="56" r="1.200" fill="${INK}" stroke="none"/>
    <path d="M98 116q-4-14 3-18l-2-5h11l-2 5q8 5 4 18z" fill="#ecd09a"/>${paw(105, 108, 0.7, "#a8622c")}`));

  function patrol(id, roof, flag) {
    return draw(120, 130, groundShadow(60, 123, 50) + outlined(`
    <path d="M62 24V5" stroke-width="3"/><g class="map-flag"><path d="M63 5q11-4 25 2l-7 6 7 6q-14-5-25-1z" fill="${flag}"/></g>
    <path d="M36 70h50l5 53H31z" fill="#d3c5b2"/><path d="M34 88h54M33 105h56M50 71v17M70 71v17M42 88v17M79 88v17M48 105v18M75 105v18" stroke="#8f7d66" stroke-width="1.7"/>
    ${door(61, 123, 24, 34)}
    <path d="M34 46h54v22H34z" fill="#fbe0b4"/><path d="M36 46v22M52 46v22M70 46v22M86 46v22" stroke="#a8622c" stroke-width="4"/>
    <path d="M26 66h70v9H26z" fill="#c9803c"/><path d="M32 75l6 9M90 75l-6 9" stroke-width="4"/>
    ${tiledRoof("patrol-" + id, "M20 49Q48 40 62 16q14 24 42 33-42 11-84 0z", { x: 18, y: 18, width: 88, height: 40 }, roof)}
    <path d="M4 123V97l5-8 5 8v26zM17 123V97l5-8 5 8v26zM93 123V97l5-8 5 8v26zM106 123V97l5-8 5 8v26z" fill="#d98b45"/><path d="M3 108h25M92 108h26" stroke="#a8622c" stroke-width="4"/>
    <path d="M100 63q9 0 13-4 4 4 5 4 1 15-9 20-10-5-9-20z" fill="#3f8fd0" transform="translate(-48 -1)"/>${paw(61, 71, 0.75, "#fff3d2")}`));
  }

  const FOUNTAIN = draw(120, 100, groundShadow(60, 90, 56) + outlined(`
    <path d="M8 62q0 28 52 28t52-28z" fill="#d3c5b2"/><path d="M25 79l3-9M46 88l1-10M74 88l-1-10M95 79l-3-9" stroke="#8f7d66" stroke-width="1.8"/>
    <ellipse cx="60" cy="62" rx="52" ry="15" fill="#e6dac8"/><ellipse cx="60" cy="62" rx="43" ry="10.500" fill="#53bdec"/>
    <path d="M52 64l2-25h12l2 25q-8 4-16 0z" fill="#d3c5b2"/><path d="M36 37q24 14 48 0-4 13-24 13T36 37z" fill="#e6dac8"/><ellipse cx="60" cy="36" rx="24" ry="6" fill="#7fd0f3"/>
    <path d="M44 24q12-19 32-9l10-8q2 9-1 13 4 5 1 13l-11-7q-16 9-31-2z" fill="#3f8fd0"/><path d="M58 11q6-8 13-5l-1 7M62 29q3 6 9 4l0-5" fill="#3f8fd0"/><path d="M70 14q4 6 0 13" fill="none" stroke-width="1.700"/><circle cx="54" cy="19" r="2.200" fill="${INK}" stroke="none"/>`)
    + `<g class="map-water" fill="none" stroke="#e2f8ff" stroke-width="3.400" stroke-linecap="round"><path d="M38 40q-10 4-12 20M82 40q10 4 12 20M46 43q-5 5-6 21M74 43q5 5 6 21"/></g><path d="M20 62h10M88 65h12M52 69h14" stroke="#ffffff" stroke-width="2" stroke-linecap="round" opacity=".8"/>${paw(60, 79, 0.9, "#8f7d66")}`);

  // The cat tree: a trunk wrapped in rope, leafy platforms and a cat-eared cabin.
  const CAT_TREE = draw(180, 180, groundShadow(90, 170, 66) + outlined(`
    <path d="M20 96q-20-20 4-36 0-26 27-24Q64 8 92 14q30-10 41 18 27 0 24 26 22 16 2 38-36 26-70 20-38 6-69-20z" fill="#5fa94c"/>
    <path d="M34 62q8 7 16 0M56 38q8 7 16 0M116 38q8 7 16 0M134 66q8 7 16 0M34 88q8 7 16 0M130 92q8 7 16 0" fill="none" stroke="#38783a" stroke-width="2.200"/>
    <path d="M71 170q9-34 5-94h28q-4 60 5 94z" fill="#e2b577"/><path d="M76 84l28 8M77 94l27 8M77 104l27 8M76 114l28 8M75 124l29 8M74 134l31 8" stroke="#a8743a" stroke-width="2.200"/>
    <path d="M71 170q-14 2-20 0 11-5 22-14zM109 170q14 2 20 0-11-5-22-14z" fill="#c08a4a"/>
    <path d="M79 170v-15a11 11 0 0 1 22 0v15z" fill="#5b321a"/><path d="M84 170v-14a6 7 0 0 1 12 0v14z" fill="#ffcf5e" stroke="none"/>
    <path d="M30 114q28-9 52 0v8q-26 9-52 0z" fill="#c9803c"/><path d="M27 112q29-13 58 0-29 10-58 0z" fill="#8bcf62"/>
    <path d="M98 92q30-9 58 0v8q-30 9-58 0z" fill="#c9803c"/><path d="M95 90q32-13 64 0-32 10-64 0z" fill="#8bcf62"/>
    <path d="M143 98v28" stroke-width="2"/><circle cx="143" cy="134" r="9.500" fill="#e46a8f"/><path d="M135 131q8-3 16 5M137 140q3-10 12-13" fill="none" stroke="#a83a60" stroke-width="1.700"/>
    <path d="M36 118v20M47 120v18M36 128h11" stroke="#a8622c" stroke-width="3"/>
    <path d="M64 74V44L62 22l17 11h22l17-11-2 22v30q-26 8-52 0z" fill="#f0b05c"/><path d="M68 32l8 5M112 32l-8 5" stroke="#e46a8f" stroke-width="4"/>
    <path d="M79 76V60a11 11 0 0 1 22 0v16q-11 3-22 0z" fill="#5b321a"/><circle cx="74" cy="50" r="4.500" fill="#ffdf73"/><circle cx="106" cy="50" r="4.500" fill="#ffdf73"/>
    <path d="M56 75q34-10 68 0v8q-34 9-68 0z" fill="#c9803c"/><path d="M53 73q37-13 74 0-37 11-74 0z" fill="#8bcf62"/>`));

  const BUILDINGS = { restaurant: restaurant("chatons", "#3f8fd0", "#e5533d"), silo: SILO, patrol: patrol("chatons", "#4b9a4f", "#e5533d"), square: FOUNTAIN, dungeon: CAT_TREE };

  // ---------- Scenery ----------

  const TREE = outlined(`<ellipse cy="1" rx="17" ry="4" fill="${INK}" opacity=".2" stroke="none"/><path d="M-5 0q3-12 1-24h8q-1 12 2 24z" fill="#a8622c"/><path d="M-19-22q-12-13 3-23 2-17 17-14 16-3 18 14 14 10 2 23-20 11-40 0z" fill="#5fa94c"/><path d="M-10-36q4 4 8 0M4-44q4 4 8 0M2-26q4 4 8 0" fill="none" stroke="#38783a" stroke-width="1.700"/>`, 2);
  const PINE = outlined(`<ellipse cy="1" rx="14" ry="3" fill="${INK}" opacity=".2" stroke="none"/><path d="M-3 0v-8h6v8z" fill="#a8622c"/><path d="M-16-7l9-14h-5l8-13h-4L0-50l8 16H4l8 13H7l9 14q-16 5-32 0z" fill="#3f8d57"/>`, 2);
  const BUSH = outlined(`<path d="M-16 0q-6-11 5-13 5-10 13-3 12-3 13 7 6 5 1 9z" fill="#6cb04a"/>`, 2) + '<g fill="#ffb3c8"><circle cx="-7" cy="-6" r="2"/><circle cx="4" cy="-10" r="2"/><circle cx="9" cy="-4" r="2"/></g>';
  const TUFT = '<path d="M-6 0q0-6-4-9 5 1 6 5 0-7 4-11 0 6 1 10 2-6 7-7-4 5-3 12z" fill="#69ad48"/>';
  const FLOWERS = '<g stroke="#4c8a36" stroke-width="1.600"><path d="M-7 0v-7M0 2v-9M7 0v-6"/></g><circle cx="-7" cy="-8" r="3" fill="#ffffff"/><circle cy="-9" r="3" fill="#ff9db5"/><circle cx="7" cy="-7" r="3" fill="#ffe066"/><g fill="#f0a52a"><circle cx="-7" cy="-8" r="1.100"/><circle cy="-9" r="1.100"/><circle cx="7" cy="-7" r="1.100"/></g>';
  const LAMP = outlined('<path d="M0 0v-30" stroke-width="3.400"/><path d="M-6-30h12l-2-12h-8z" fill="#ffdf73"/><path d="M-8-42h16l-8-6z" fill="#8a5a3a"/>', 2);
  const FENCE = outlined('<path d="M-20-9h40M-20-4h40" stroke="#a8622c" stroke-width="3"/><path d="M-19 0v-13l3-3 3 3v13zM-3 0v-13l3-3 3 3v13zM13 0v-13l3-3 3 3v13z" fill="#e0a05a"/>', 1.8);
  const CLOUD = '<path d="M0 0q1-12 14-11 7-13 20-5 14-2 15 9 9 1 8 7z" fill="#ffffff" opacity=".94"/>';

  const ROADS = "M200 160V370M200 370C160 323 130 278 84 260M200 370C245 323 275 278 318 260M200 408C150 431 110 422 84 408M200 408C250 431 290 422 318 408M200 429C170 488 130 535 84 549M200 429C235 488 275 535 318 549M200 429C210 523 190 606 200 724M200 629C160 659 130 665 100 662M200 629C245 659 270 665 306 662";

  const KITTEN_VILLAGE = draw(400, 700, `
    <path d="M0 0h400v170H0z" fill="#8fd6f5"/><circle cx="338" cy="40" r="46" fill="#fff6c9" opacity=".55"/><circle cx="338" cy="40" r="24" fill="#ffe27a"/>
    <g class="map-cloud">${repeat([[28, 44, 1.1], [262, 30, 0.7]], CLOUD)}</g><g class="map-cloud map-cloud--slow">${repeat([[92, 74, 0.6], [318, 84, 0.75]], CLOUD)}</g>
    <path d="M0 128q50-50 112-20 40-42 100-14 60-36 110 8 40-18 78 6v80H0z" fill="#a9d99a"/><path d="M0 146q70-34 140-10 70-30 140 0 60-24 120 4v60H0z" fill="#8bcb74"/>
    ${repeat([[18, 146, 0.6], [44, 138, 0.7], [70, 144, 0.55], [330, 138, 0.6], [356, 146, 0.75], [384, 140, 0.6]], PINE)}
    <path d="M0 160q100-24 200-4 100-20 200 4v540H0z" fill="#93cf68"/>
    <g fill="#a5db78" opacity=".7"><ellipse cx="60" cy="323" rx="70" ry="22"/><ellipse cx="340" cy="464" rx="80" ry="24"/><ellipse cx="90" cy="606" rx="80" ry="22"/><ellipse cx="330" cy="205" rx="60" ry="16"/></g>
    <g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="${ROADS}" stroke="#c99a5e" stroke-width="29"/><path d="${ROADS}" stroke="#f3d9a2" stroke-width="23"/><path d="${ROADS}" stroke="#e2bd7c" stroke-width="2.500" stroke-dasharray="1 15"/></g>
    <g transform="translate(0 32)"><ellipse cx="200" cy="358" rx="86" ry="50" fill="#c99a5e"/><ellipse cx="200" cy="355" rx="82" ry="46" fill="#f3d9a2"/>
    <g fill="none" stroke="#d9b477" stroke-width="2"><ellipse cx="200" cy="355" rx="66" ry="36"/><ellipse cx="200" cy="355" rx="48" ry="25"/><path d="M200 391v10M200 309v10M134 355h-15M266 355h15M153 380l-11 9M247 380l11 9M153 330l-11-9M247 330l11-9M176 389l-4 9M224 389l4 9M176 321l-4-9M224 321l4-9"/></g></g>
    <g transform="translate(0 60)">${outlined(`<path d="M218 520q-4-22 24-22 20-8 32 6 20 8 6 24-18 14-38 8-24 2-24-16z" fill="#58bde9"/>`, 2.4)}
    <g stroke="#d9f5ff" stroke-width="2" stroke-linecap="round"><path d="M230 516h12M248 526h16M262 512h9"/></g>
    ${outlined('<g class="map-duck"><path d="M240 520q-1-8 8-8 0-8 7-8 6 0 6 6 4 0 5 3-3 2-6 2 1 8-9 8-9 1-11-3z" fill="#ffd34d"/><circle cx="256" cy="508" r="1" fill="#4a2e1b"/></g>', 1.8)}</g>
    ${repeat([[14, 236, 0.95], [388, 243, 0.95], [150, 248, 0.7], [252, 243, 0.72], [10, 384, 0.9], [392, 382, 0.95], [16, 523, 0.95], [388, 528, 1], [26, 679, 1.05], [382, 684, 1.05]], TREE)}
    ${repeat([[142, 215, 0.8], [262, 212, 0.8], [146, 323, 0.75], [258, 321, 0.75], [152, 514, 0.95], [262, 514, 0.8], [30, 582, 0.9], [366, 587, 0.9], [150, 691, 0.9], [330, 410, 1.3], [306, 408, 1.1]], BUSH)}
    ${repeat([[40, 288, 1], [120, 302, 0.9], [288, 300, 1], [366, 304, 0.9], [28, 443, 1], [370, 446, 1], [120, 589, 1], [204, 552, 0.9], [298, 589, 1], [60, 691, 1], [244, 691, 1]], FLOWERS)}
    ${repeat([[170, 267], [232, 285], [52, 323], [346, 328], [36, 476], [140, 469], [262, 464], [360, 488], [170, 559], [340, 625], [70, 615]], TUFT)}
    ${repeat([[134, 366, 0.9], [266, 366, 0.9], [150, 455, 0.95], [250, 455, 0.95]], LAMP)}
    ${repeat([[30, 342, 0.9], [368, 344, 0.9]], FENCE)}
    <g transform="translate(0 28)"><path d="M134 296q33 20 66 6 33 14 66-6" fill="none" stroke="${INK}" stroke-width="1.700"/>
    <g fill="#e5533d"><path d="M146 301l10 4-7 8zM206 303l10 1-5 9z"/></g><g fill="#ffd34d"><path d="M166 307l10 0-5 9zM226 306l10-2-3 10z"/></g><g fill="#3f8fd0"><path d="M186 305l10-2-3 10zM246 302l9-4-1 10z"/></g>
    ${outlined('<circle cx="158" cy="376" r="8" fill="#9a6bd0"/><path d="M152 373q7-2 12 5M153 381q3-9 9-12" fill="none" stroke="#5f3a94" stroke-width="1.500"/>', 2)}
    <path d="M164 381q12 6 18 0t14 4" fill="none" stroke="#9a6bd0" stroke-width="2" stroke-linecap="round"/>
    </g><g class="map-butterfly"><path d="M0 0q-7-8-9-1t9 3q7-10 9-3T0 2z" fill="#ff9db5" stroke="${INK}" stroke-width="1"/></g>`, "map-scenery");

  // ---------- Kingdom ----------

  const HOUSE = `<path d="M-13 0v-15h26V0z" fill="#fdeccb"/><path d="M-19-13L-9-29H9l10 16q-19 4-38 0z" fill="#e2503a"/><path d="M-4 0v-9q4-5 8 0v9z" fill="#a8622c"/>`;
  const PEAK = outlined('<path d="M-34 0L-6-50 4-40 12-46 38 0q-36 7-72 0z" fill="#a99fb4"/><path d="M-6-50l-11 20 7-3 5 8 6-8 6 6 4-6 5 5 4-1-8-17-8 6z" fill="#ffffff"/>', 2);
  const HILL = '<path d="M-44 0q10-30 44-30T44 0q-44 8-88 0z" fill="#a9d970"/>';

  // One landmark per village, feet at the bottom of a 100 × 90 image.
  const LANDMARKS = {
    chatons: draw(100, 90, groundShadow(50, 84, 44) + outlined(`<path d="M44 60q3-20 1-32h12q-1 12 3 32z" fill="#e2b577"/><path d="M28 34Q18 20 34 14 40-2 54 5q18-4 20 12 12 10 0 20-24 10-46-3z" fill="#5fa94c"/><path d="M41 32V18l-1-9 7 5h8l7-5-1 9v14q-10 4-20 0z" fill="#f0b05c"/><path d="M46 33v-7a5 5 0 0 1 10 0v7z" fill="#5b321a"/>
      ${repeat([[24, 80, 1], [77, 80, 1], [50, 85, 1.05]], HOUSE)}`, 2.2)),
    port: draw(100, 90, groundShadow(50, 84, 44) + outlined(`<path d="M8 84q-2-18 18-20h30q16 4 14 20-30 6-62 0z" fill="#c8b8a2"/><path d="M27 66l5-42h16l5 42q-13 5-26 0z" fill="#fff6e6"/><path d="M30 44l1.500-11h17L50 44q-10 3-20 0zM28 60l1-9q11 3 22 0l1 9q-12 4-24 0z" fill="#e5533d"/><path d="M27 24h26v-4H27z" fill="#a8622c"/><path d="M32 20V9h16v11z" fill="#ffdf73"/><path d="M28 9q12-14 24 0z" fill="#e5533d"/>
      <path d="M66 74h30q-2 12-9 12H74q-7-1-8-12z" fill="#3f8fd0"/><path d="M81 74V44" stroke-width="2.600"/><path d="M83 46q14 10 12 24H83zM79 50q-9 8-10 20h10z" fill="#fff6e6"/>`, 2.2)),
    "grand-thon": draw(100, 90, outlined(`<path d="M10 56l12 26q32 8 60-2l12-34q-20 12-42 12T10 56z" fill="#a8622c"/><path d="M15 66q38 12 76-8M19 75q34 9 68-6" fill="none" stroke="#6d3c18" stroke-width="1.800"/><path d="M44 74l5-9 8 1 5 8-7 4z" fill="#3a2320"/><circle cx="28" cy="68" r="3.500" fill="#ffdf73"/><circle cx="75" cy="66" r="3.500" fill="#ffdf73"/>
      <path d="M38 58L31 12M66 57l5-36" stroke-width="4.600"/><path d="M34 16q18 6 24 22l-8-1 2 9-16-2z" fill="#fff6e6"/><path d="M69 26q-8 6-9 16l12-1z" fill="#e8dcc4"/><path d="M94 47q-8-9-2-17 1 7 6 8" fill="#6d9cc4"/>`, 2.2)
      + '<path d="M2 84q8-6 16 0t16 0 16 0 16 0 16 0 16 0" fill="none" stroke="#e6f9ff" stroke-width="3.500" stroke-linecap="round"/>'),
    collines: draw(100, 90, groundShadow(50, 84, 44) + outlined(`<path d="M4 84q8-22 46-22t46 22q-46 7-92 0z" fill="#a9d970"/><path d="M14 80q3-7 6 0 3-7 6 0M76 80q3-7 6 0 3-7 6 0" fill="none" stroke="#d9a62e" stroke-width="2.600"/><path d="M37 74l5-38h16l5 38q-13 5-26 0z" fill="#fff6e6"/><path d="M38 38q4-17 12-18 8 1 12 18-12 5-24 0z" fill="#e2503a"/><path d="M45 76V64q5-6 10 0v12z" fill="#a8622c"/>
      <g class="map-sails"><path d="M50 38l-4-34h12L50 38l34-4v12L50 38l4 34H42L50 38l-34 4V30z" fill="#f3d9a2"/><circle cx="50" cy="38" r="4" fill="#a8622c"/></g>`, 2.2)),
    foret: draw(100, 90, groundShadow(50, 84, 40) + outlined(`${repeat([[14, 78, 0.8], [87, 78, 0.8]], '<path d="M-3 0v-8h6v8z" fill="#a8622c"/><path d="M-16-7l9-14h-5l8-13h-4L0-50l8 16H4l8 13H7l9 14q-16 5-32 0z" fill="#3f8d57"/>')}
      <path d="M32 84q12-20 8-42h22q-4 22 8 42-19 5-38 0z" fill="#a8743a"/><path d="M20 46Q4 32 22 22 24 4 44 8q20-10 32 8 20 4 14 22-4 14-24 12-24 8-46-4z" fill="#4b9a4f"/><path d="M30 30q5 5 10 0M52 22q5 5 10 0M64 38q5 5 10 0M42 44q5 5 10 0" fill="none" stroke="#2c6b35" stroke-width="2"/><path d="M43 82V68q8-11 16 0v14z" fill="#5b321a"/><path d="M47 82V70q4-5 8 0v12z" fill="#ffcf5e" stroke="none"/>`, 2.2)),
    montagnes: draw(100, 90, groundShadow(50, 84, 44) + `<g transform="translate(26 80)">${PEAK}</g><g transform="translate(70 78) scale(.9)">${PEAK}</g>` + outlined('<path d="M28 84V52h8v6h8v-6h10v6h8v-6h8v32q-21 5-42 0z" fill="#d3c5b2"/><path d="M28 70h14M58 70h12M35 60v10M64 60v10" stroke="#8f7d66" stroke-width="1.500"/><path d="M42 85V73q7-9 14 0v12z" fill="#74401a"/><path d="M49 52V32"/><path d="M50 32q8-3 17 2l-5 4 5 4q-9-4-17-1z" fill="#3f8fd0"/>', 2.2)),
    bibliotheque: draw(100, 90, groundShadow(50, 84, 46) + outlined(`<path d="M6 84v-8h88v8q-44 4-88 0z" fill="#d3c5b2"/><path d="M12 76v-6h76v6z" fill="#e6dac8"/><path d="M18 70V42h64v28z" fill="#fdeccb"/><path d="M20 70V42h8v28zM36 70V42h8v28zM56 70V42h8v28zM72 70V42h8v28z" fill="#ffffff"/><path d="M45 70V54q5-7 10 0v16z" fill="#a8622c"/><path d="M10 42L50 14l40 28z" fill="#8a63c9"/><path d="M50 20q-10-5-18 0v14q8-5 18 0 10-5 18 0V20q-8-5-18 0zM50 20v14" fill="#fff6e6" transform="translate(12 10) scale(.76)"/><circle cx="50" cy="9" r="6" fill="#ffd34d"/>`, 2.2))
  };

  const LAND = "M118-10C96 40 128 70 108 118 90 160 120 190 96 226 74 250 92 296 112 322 134 350 116 392 142 420 160 450 150 480 168 510H410V-10z";
  const TRIPS = "M176 306C140 314 110 300 72 286M72 286C50 330 56 370 74 412M74 412C140 452 210 440 288 398M288 398C262 330 230 270 204 196M204 196C250 226 280 246 326 254M326 254C342 200 330 150 298 104";

  const KINGDOM = draw(400, 500, `
    <path d="M0 0h400v500H0z" fill="#5fc0ea"/>
    <g class="map-waves" fill="none" stroke="#c9effc" stroke-width="2.600" stroke-linecap="round"><path d="M14 40q6-6 12 0t12 0M58 84q6-6 12 0t12 0M10 140q6-6 12 0t12 0M44 196q6-6 12 0t12 0M8 236q6-6 12 0t12 0M10 340q6-6 12 0t12 0M96 372q6-6 12 0t12 0M20 472q6-6 12 0t12 0M104 470q6-6 12 0t12 0M56 16q6-6 12 0t12 0"/></g>
    <g fill="none" stroke-linejoin="round"><path d="${LAND}" stroke="#a6e2f6" stroke-width="26"/><path d="${LAND}" fill="#a3d873" stroke="#f3d9a2" stroke-width="13"/></g>
    <path d="M138 100q50-40 120 0 40 40 0 90-60 44-120 6-30-46 0-96z" fill="#6fb557" opacity=".75"/>
    <path d="M262 150q70-40 150-10v160q-80 20-130-16-46-60-20-134z" fill="#cdbfae" opacity=".9"/><path d="M230-10h180v140q-90 30-150-10-50-60-30-130z" fill="#ead9b6" opacity=".9"/>
    <path d="M400 330q-60 10-70 50-10 40 20 60 10 40 60 40z" fill="#d6dd6b" opacity=".6"/>
    ${repeat([[250, 436, 1], [352, 424, 1.1], [372, 352, 0.8], [216, 474, 0.9]], HILL)}
    ${repeat([[372, 214, 0.9], [284, 222, 0.62], [384, 278, 0.85], [370, 160, 0.55]], PEAK)}
    ${repeat([[148, 124, 0.62], [172, 108, 0.62], [226, 106, 0.6], [250, 130, 0.62], [146, 164, 0.66], [140, 196, 0.6], [252, 176, 0.62], [166, 216, 0.6]], PINE)}
    ${repeat([[134, 252, 0.6], [228, 330, 0.62], [150, 362, 0.62], [186, 392, 0.6], [330, 470, 0.7], [380, 482, 0.7], [214, 66, 0.6], [160, 46, 0.65], [186, 30, 0.6], [372, 60, 0.65], [360, 112, 0.55]], TREE)}
    <g fill="none" stroke-linecap="round"><path d="${TRIPS}" stroke="${INK}" stroke-width="8" opacity=".22"/><path d="${TRIPS}" stroke="#fff6dc" stroke-width="5.500" stroke-dasharray="3 10"/></g>
    <g class="map-cloud">${repeat([[20, 104, 0.55], [150, 470, 0.5]], CLOUD)}</g>
    <g transform="translate(46 58)">${outlined('<circle r="24" fill="#fff3d2"/><path d="M0-19L5 0 0 19-5 0z" fill="#e5533d"/><path d="M-19 0L0-5 19 0 0 5z" fill="#ffd34d"/><circle r="3" fill="#a8622c"/>', 2)}</g>`, "map-scenery");

  // Feet of each landmark on the 400 × 500 kingdom, and its width.
  const KINGDOM_SPOTS = {
    chatons: { x: 178, y: 312, width: 88 }, port: { x: 62, y: 296, width: 84 }, "grand-thon": { x: 68, y: 424, width: 88 },
    collines: { x: 296, y: 408, width: 88 }, foret: { x: 200, y: 190, width: 88 }, montagnes: { x: 328, y: 264, width: 90 },
    bibliotheque: { x: 298, y: 104, width: 90 }
  };

  // Road of the kingdom, from the first village to the last: the points that lead to each village.
  const KINGDOM_ROAD = [
    ["chatons", [[178, 316]]], ["port", [[126, 304], [72, 292]]], ["grand-thon", [[54, 350], [74, 422]]], ["collines", [[180, 444], [288, 408]]],
    ["foret", [[256, 300], [204, 198]]], ["montagnes", [[262, 236], [326, 264]]], ["bibliotheque", [[332, 180], [298, 108]]]
  ];

  function kingdomRoute(from, to) {
    const indexOf = function (id) { return KINGDOM_ROAD.findIndex(function (step) { return step[0] === id; }); };
    const first = Math.min(indexOf(from), indexOf(to));
    const last = Math.max(indexOf(from), indexOf(to));
    const points = KINGDOM_ROAD.slice(first, last + 1).reduce(function (road, step, index) { return road.concat(index ? step[1] : step[1].slice(-1)); }, []);
    return indexOf(from) > indexOf(to) ? points.reverse() : points;
  }

  views.mapTools = {
    INK: INK, draw: draw, outlined: outlined, tiledRoof: tiledRoof, door: door, litWindow: litWindow, smoke: smoke, paw: paw, groundShadow: groundShadow, repeat: repeat,
    restaurant: restaurant, patrol: patrol, kittenVillage: KITTEN_VILLAGE,
    decor: { TREE: TREE, PINE: PINE, BUSH: BUSH, TUFT: TUFT, FLOWERS: FLOWERS, LAMP: LAMP, FENCE: FENCE, CLOUD: CLOUD }
  };
  views.mapDrawings = {
    building: function (kind) { return BUILDINGS[kind] || ""; },
    landmark: function (villageId) { return LANDMARKS[villageId] || ""; },
    clouds: draw(100, 60, repeat([[2, 48, 1], [40, 54, 1], [22, 34, 1]], CLOUD)),
    KINGDOM: { width: 400, height: 500, scenery: KINGDOM, spots: KINGDOM_SPOTS, route: kingdomRoute }
  };
})(window);
