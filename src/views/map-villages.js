// Illustrated villages: their own buildings, their scenery, and where each place stands.
(function (root) {
  "use strict";

  const views = root.GameViews;
  const t = views.mapTools;
  const { INK, draw, outlined, tiledRoof, door, litWindow, smoke, paw, groundShadow, repeat, restaurant, patrol, decor } = t;

  const WIDTH = 400;
  const HEIGHT = 700;

  // ---------- Signs hung on the houses, drawn around (0, 0) ----------

  const SIGNS = {
    mug: '<path d="M-6-4H4v9q-5 3-10 0zM4-2q5 0 4 4-1 2-4 2" fill="#ffd34d" stroke-width="1.700"/><path d="M-7-4q0-4 4-3 2-3 5 0 4-1 3 3z" fill="#ffffff" stroke-width="1.500"/>',
    parcel: '<path d="M-7-6H7V6H-7z" fill="#e0a05a" stroke-width="1.700"/><path d="M0-6V6M-7-1H7" stroke="#e5533d" stroke-width="2"/>',
    mosaic: '<path d="M-7-7H0V0H-7z" fill="#e5533d" stroke-width="1.300"/><path d="M0-7H7V0H0z" fill="#ffd34d" stroke-width="1.300"/><path d="M-7 0H0V7H-7z" fill="#3f8fd0" stroke-width="1.300"/><path d="M0 0H7V7H0z" fill="#6cb04a" stroke-width="1.300"/>',
    lens: '<path d="M3 3l5 5" stroke-width="3.400"/><circle cx="-2" cy="-2" r="6" fill="#bfe9fb" stroke-width="2"/>',
    heart: '<path d="M0 7Q-13-2-6-7q4-2 6 2 2-4 6-2 7 5-6 14z" fill="#f0708f" stroke-width="1.700"/>',
    books: '<path d="M-8-6h5V7h-5z" fill="#e5533d" stroke-width="1.400"/><path d="M-3-3h5V7h-5z" fill="#ffd34d" stroke-width="1.400"/><path d="M2-7h5V7H2z" fill="#3f8fd0" stroke-width="1.400"/>'
  };

  // ---------- Buildings ----------

  // options: roof, wall, base, beam (colors), sign, shape ("gable", "round", "snow"), round (round windows), before, after (extra drawings).
  function house(id, options) {
    const settings = Object.assign({ roof: "#e2503a", wall: "#fdeccb", base: "#cdbda8", beam: "#a8622c", shape: "gable" }, options);
    const roofs = {
      gable: ["M6 64L26 30q34-8 68 0l20 34q-54 8-108 0z", 28],
      round: ["M4 66Q8 18 60 16t56 50q-56 11-112 0z", 16],
      snow: ["M4 68L60 18l56 50q-10 6-17 1L60 38 21 69q-8 4-17-1z", 18]
    };
    const roof = roofs[settings.shape];
    const pane = settings.round
      ? '<circle cx="39" cy="86" r="11" fill="#c9803c"/><circle cx="39" cy="86" r="7.500" fill="#9fe0f5"/>'
      : litWindow(39, 86, 19);
    const body = settings.shape === "snow" ? "M19 114V66l41-34 41 34v48z" : "M18 60h84v54H18z";
    const snow = settings.shape === "snow" ? '<path d="M3 65L60 13l57 52q-3 5-8 1-4 6-9 0L60 27 24 62q-5 5-9 0-6 7-12 3z" fill="#ffffff"/>' : "";
    return draw(120, 120, groundShadow(60, 114, 54) + (settings.chimney ? smoke(91, 16) : "") + outlined(`
      ${settings.before || ""}${settings.chimney ? '<path d="M85 46V23h13v26z" fill="#cdbda8"/>' : ""}
      <path d="${body}" fill="${settings.wall}"/><path d="M18 102h84v12H18z" fill="${settings.base}"/><path d="M36 102v12M58 102v12M18 108h18" stroke-width="1.300"/>
      <path d="M21 68v34M99 68v34" stroke="${settings.beam}" stroke-width="5"/>
      ${tiledRoof(id, roof[0], { x: 2, y: roof[1], width: 116, height: 54 }, settings.roof)}${snow}
      ${door(78, 114, 22, 34)}${pane}<path d="M27 99h24v5H27z" fill="${settings.beam}"/>
      <circle cx="60" cy="${settings.shape === "snow" ? 58 : 47}" r="13.500" fill="#fff3d2"/><g transform="translate(60 ${settings.shape === "snow" ? 58 : 47})">${SIGNS[settings.sign]}</g>
      ${settings.after || ""}`));
  }

  // Market stall: colors of the awning, and what is on the counter.
  function stall(stripe, sign, goods) {
    return draw(120, 120, groundShadow(60, 114, 54) + outlined(`
      <path d="M18 42v72M102 42v72" stroke="#a8622c" stroke-width="7"/><path d="M12 78h96v36H12z" fill="#c9803c"/><path d="M12 90h96M12 102h96M36 78v36M84 78v36" stroke="#8a4f22" stroke-width="1.500"/><path d="M7 72h106v9H7z" fill="#e0a05a"/>
      ${goods}
      <path d="M16 26h88l12 22q-5 8-12 0-6 8-12 0-6 8-12 0-7 8-13 0-7 8-13 0-7 8-13 0-6 8-12 0-6 8-12 0-7 8-13 0z" fill="#fff6e6"/>
      <path d="M27 26h12l-6 22q-6 8-11 0zM51 26h10v22q-7 8-13 0zM73 26h11l7 22q-7 8-13 0zM95 26h9l12 22q-6 8-12 0z" fill="${stripe}" stroke-width="1.700"/>
      <path d="M40 8h40v18H40z" fill="#e0a05a"/><g transform="translate(60 17)">${sign}</g>`));
  }

  const FISH_SIGN = '<path d="M-9 0q8-8 15-1l5-4v10L6 1q-8 8-15-1z" fill="#4b9be0" stroke-width="1.600"/>';
  const PAW_SIGN = paw(0, 0, 0.95, "#74401a");

  const ANCHOR = draw(100, 110, groundShadow(50, 104, 40) + outlined(`<path d="M16 104q2-16 34-16t34 16q-34 8-68 0z" fill="#d3c5b2"/><path d="M28 92V80h44v12q-22 6-44 0z" fill="#e6dac8"/>
    <path d="M45 26h10v44q12-3 15-14l-7 1 10-14 9 15-6-1Q71 80 50 83 29 80 24 57l-6 1 9-15 10 14-7-1q3 11 15 14z" fill="#6d8fae"/><path d="M34 32h32v8H34z" fill="#8a5a3a"/><circle cx="50" cy="18" r="10" fill="#6d8fae"/><circle cx="50" cy="18" r="4.500" fill="#fff3d2"/><path d="M60 24q16 8 6 22t6 24" fill="none" stroke="#e0b46c" stroke-width="3.400"/>`));

  const CAVE = draw(180, 150, outlined(`<path d="M8 132q-6-40 18-58 4-40 40-42 22-30 50-6 34 0 38 40 24 22 18 66-80 18-164 0z" fill="#a99a92"/><path d="M26 74q14-6 20-2M66 32q-4 14 4 22M116 26q8 12 2 26M154 66q-12 0-18 8" fill="none" stroke="#7a6b66" stroke-width="2.400"/>
    <path d="M36 44q10-14 26-10 8-12 22-6 16-10 30 0 14-2 20 14-24 10-48 4-26 8-50-2z" fill="#6cb04a"/><path d="M48 134q0-62 42-62t44 62q-44 8-86 0z" fill="#3a2a3e"/><path d="M50 128q14-8 26 0t28 0 28 0v7q-42 8-83 0z" fill="#53bdec" stroke-width="1.800"/>
    <path d="M66 80l4 14 5-17M100 75l5 18 6-14" fill="#a99a92"/><path d="M78 124q-1-14 12-14t12 14z" fill="#c9803c"/><path d="M78 117h24" stroke="#ffd34d" stroke-width="3"/>`)
    + '<g class="map-waves" fill="none" stroke="#e6f9ff" stroke-width="3.400" stroke-linecap="round"><path d="M2 140q9-7 18 0t18 0M66 144q9-7 18 0t18 0M130 140q9-7 18 0t18 0"/></g>');

  const WRECK = draw(200, 170, outlined(`<path d="M12 94l26 58q66 16 126-4l26-66q-42 24-88 24T12 94z" fill="#a8622c"/><path d="M20 112q82 26 160-14M28 130q72 18 144-10M36 147q66 12 130-6" fill="none" stroke="#6d3c18" stroke-width="2.200"/><path d="M12 94q46 14 92 12 44 0 86-24l2-10q-40 24-92 24-50 0-90-14z" fill="#c9803c"/>
    <path d="M74 154q-4-34 18-36 22 2 20 34-18 4-38 2z" fill="#3a2320"/><path d="M80 152q0-22 12-24 12 2 12 22z" fill="#ffcf5e" stroke="none"/>
    <circle cx="46" cy="124" r="6.500" fill="#ffdf73"/><circle cx="140" cy="126" r="6.500" fill="#ffdf73"/><circle cx="162" cy="116" r="6" fill="#ffdf73"/>
    <path d="M74 96L62 14M134 92l12-58" stroke="#8a5a3a" stroke-width="7"/><path d="M66 20q36 10 46 42l-15-2 5 18-31-4z" fill="#fff6e6"/><path d="M142 42q-18 14-18 34l26-4z" fill="#e8dcc4"/><path d="M62 14l-26 4 6 6-7 6 28-3z" fill="#e5533d"/><path d="M50 40h26M130 54h26" stroke-width="3.400"/>
    <path d="M190 84q-16-14-8-34 4 14 14 14-2 10-6 20z" fill="#6d9cc4"/><path d="M14 94Q-2 86 6 70q6 12 16 12z" fill="#6d9cc4"/>`)
    + '<path d="M4 158q12-9 24 0t24 0 24 0 24 0 24 0 24 0 24 0 24 0" fill="none" stroke="#fff3d2" stroke-width="6" stroke-linecap="round"/>');

  const CHEST = draw(100, 90, groundShadow(50, 82, 42) + outlined(`<path d="M14 82V46h72v36q-36 6-72 0z" fill="#c9803c"/><path d="M14 46q2-22 18-32h40q14 10 14 32z" fill="#8a4f22"/><path d="M18 46q2-16 16-22h34q12 6 14 22z" fill="#ffd34d"/><path d="M24 44q4-10 12-8 4-8 12-2 8-8 14 0 10-4 14 10z" fill="#ffe99a" stroke-width="1.800"/><circle cx="40" cy="36" r="5" fill="#e46a8f" stroke-width="1.700"/><circle cx="60" cy="38" r="5" fill="#4b9be0" stroke-width="1.700"/>
    <path d="M12 46h76v8H12zM26 54v30M74 54v30" stroke="#6d8fae" stroke-width="5" fill="#e0a05a"/><path d="M42 48h16v16H42z" fill="#ffd34d"/><circle cx="50" cy="55" r="2.400" fill="${INK}"/>`));

  const HULL_CABIN = house("cabin", { roof: "#8a5a3a", wall: "#e0b27a", base: "#c89a62", shape: "round", sign: "mug", round: true, chimney: true, after: '<path d="M60 16V2" stroke-width="3"/><path d="M61 3l20 5-20 6z" fill="#e5533d"/>' });

  const WINDMILL = draw(170, 180, groundShadow(85, 172, 60) + outlined(`<path d="M50 172l12-96h46l12 96q-35 8-70 0z" fill="#fff6e6"/><path d="M56 128q29 8 58 0M59 104q26 7 52 0" fill="none" stroke="#d9b98a" stroke-width="2.400"/>
    ${tiledRoof("mill", "M54 80q4-42 31-46 28 4 31 46-31 10-62 0z", { x: 50, y: 34, width: 70, height: 56 }, "#e2503a")}
    ${door(85, 173, 28, 42)}<circle cx="85" cy="112" r="10" fill="#ffdf73"/><path d="M85 102v20M75 112h20" stroke-width="2"/>
    <g fill="#ffd34d"><path d="M126 172a16 16 0 1 1 26 0z"/></g><circle cx="139" cy="160" r="5" fill="#a8622c"/><path d="M139 140v7M126 146l5 5M152 146l-5 5M121 160h7M150 160h7" stroke-width="4"/>
    <g class="map-sails"><circle cx="85" cy="64" r="60" fill="none" stroke="none"/><path d="M85 64V6h20v44zM85 64h58v20H99zM85 64v58H65V78zM85 64H27V44h44z" fill="#fff3d2"/><path d="M85 20h20M85 34h20M129 64v20M115 64v20M85 108H65M85 94H65M41 64V44M55 64V44" stroke="#c9803c" stroke-width="1.800"/><path d="M85 4v120M25 64h120" stroke="#a8622c" stroke-width="4.400"/><circle cx="85" cy="64" r="7" fill="#a8622c"/></g>`));

  const WELL = draw(100, 110, groundShadow(50, 104, 40) + outlined(`<path d="M20 78h60v24q-30 8-60 0z" fill="#d3c5b2"/><path d="M20 90q30 8 60 0M36 82v10M62 82v10M48 94v10" fill="none" stroke="#8f7d66" stroke-width="1.700"/><ellipse cx="50" cy="78" rx="30" ry="8" fill="#53bdec"/><path d="M24 76V36M76 76V36" stroke="#a8622c" stroke-width="6"/><path d="M50 40v22" stroke-width="2"/><path d="M42 60h16l-2 14H44z" fill="#e0a05a"/>${tiledRoof("well", "M8 42L30 12h40l22 30q-42 8-84 0z", { x: 6, y: 12, width: 90, height: 36 }, "#ee8a3a")}`));

  const SANCTUARY = draw(200, 185, groundShadow(100, 176, 84) + outlined(`
    <path d="M18 106Q-6 84 20 66 14 34 48 34 62 4 100 14q38-12 54 20 34 0 30 34 24 20-2 40-40 26-82 14-44 12-82-16z" fill="#3f8d47"/><path d="M36 60q9 8 18 0M74 34q9 8 18 0M124 36q9 8 18 0M148 72q9 8 18 0M34 90q9 8 18 0M112 60q9 8 18 0" fill="none" stroke="#23622f" stroke-width="2.400"/>
    <path d="M66 176q14-38 4-82h60q-10 44 4 82-34 8-68 0z" fill="#9a6a40"/><path d="M80 102q4 30-2 60M120 102q-4 30 2 60" fill="none" stroke="#6b4223" stroke-width="2.400"/>
    <path d="M66 176q-26 4-44-4 26-4 48-28zM134 176q26 4 44-4-26-4-48-28z" fill="#9a6a40"/>
    <path d="M76 174v-34q24-30 48 0v34z" fill="#c8b8a2"/><path d="M84 174v-30q16-22 32 0v30z" fill="#2f2436"/><path d="M92 174v-26q8-10 16 0v26z" fill="#c9f28a" stroke="none"/><path d="M76 152h8M116 152h8M90 128l4 6M110 128l-4 6" stroke="#8f7d66" stroke-width="1.700"/>
    <path d="M70 176h60v7H70z" fill="#d3c5b2"/><circle cx="100" cy="112" r="8" fill="#c9f28a"/>`)
    + '<g class="map-glow" fill="#fff7a8"><circle cx="40" cy="126" r="3"/><circle cx="162" cy="130" r="3.500"/><circle cx="60" cy="146" r="2.500"/><circle cx="146" cy="152" r="2.500"/></g>');

  const SPRING = draw(110, 90, groundShadow(55, 82, 48) + outlined(`<path d="M8 64q6-18 47-18t47 18q-6 20-47 20T8 64z" fill="#b8ab98"/><ellipse cx="55" cy="62" rx="36" ry="11" fill="#7de0d0"/><path d="M10 62V36q8-9 15 0v24zM85 60V36q8-9 15 0v26z" fill="#c8b8a2"/><path d="M8 36q10-12 20 0M83 36q10-12 20 0" fill="#6cb04a"/><path d="M45 54q-2-30 10-46 12 16 10 46-10 5-20 0z" fill="#c8b8a2"/><path d="M50 30h10M49 40h12" stroke="#4fae8f" stroke-width="2.600"/>`)
    + '<g class="map-glow" fill="#eaffd0"><circle cx="36" cy="52" r="3"/><circle cx="74" cy="46" r="3"/><circle cx="56" cy="66" r="2.500"/></g>');

  const FORTRESS = draw(190, 180, outlined(`<path d="M6 172L46 76l22 26L104 20l34 66 14-14 32 100q-90 12-178 0z" fill="#a99fb4"/><path d="M104 20L80 74l12-6 10 14 12-14 14 10 4-4zM46 76l-14 34 10-4 8 10 10-14z" fill="#ffffff"/>
    <path d="M42 172v-62h14v10h14v-10h14v10h22v-10h14v10h14v-10h14v62q-53 8-106 0z" fill="#d9cbb8"/><path d="M42 138h28M120 138h28M42 154h24M124 154h24M54 120v18M136 120v18" stroke="#8f7d66" stroke-width="1.800"/>
    <path d="M36 110l13-24 13 24zM128 110l13-24 13 24z" fill="#3f8fd0"/><path d="M78 122V84h34v38z" fill="#e6dac8"/>${tiledRoof("keep", "M70 88l25-38 25 38q-25 6-50 0z", { x: 68, y: 50, width: 56, height: 42 }, "#3f8fd0")}
    <path d="M78 175v-26q17-24 34 0v26z" fill="#74401a"/><path d="M95 138v38M80 156h30" stroke="#4a2e1b" stroke-width="1.800"/><circle cx="95" cy="102" r="7" fill="#ffdf73"/><path d="M95 50V34"/><path d="M96 34l18 5-18 6z" fill="#e5533d"/>`));

  const LIFT = draw(120, 125, groundShadow(60, 119, 52) + outlined(`<path d="M20 119V20M100 119V20" stroke="#a8622c" stroke-width="8"/><path d="M20 92l80-34M20 58l80 34" stroke="#c9803c" stroke-width="4"/><path d="M8 14h104v12H8z" fill="#c9803c"/><circle cx="60" cy="20" r="11" fill="#e0a05a"/><path d="M60 9v22M49 20h22" stroke-width="2"/><path d="M52 28v34M68 28v34" stroke-width="2.400"/>
    <g class="map-lift"><path d="M30 86h60v10H30z" fill="#e0a05a"/><path d="M34 86L52 60M86 86L68 60" stroke-width="2.200"/><circle cx="46" cy="77" r="9" fill="#e46a8f"/><circle cx="64" cy="77" r="9" fill="#4b9be0"/><circle cx="79" cy="78" r="8" fill="#ffd34d"/><path d="M39 74q8-2 14 6M57 74q8-2 14 6" fill="none" stroke-width="1.400"/></g><path d="M8 112h104v8H8z" fill="#b8ab98"/>`));

  const BELL = draw(100, 110, groundShadow(50, 104, 40) + outlined(`<path d="M14 104V92h72v12q-36 6-72 0z" fill="#c4b6a6"/><path d="M24 92V32M76 92V32" stroke="#a8622c" stroke-width="7"/><path d="M12 34L50 10l38 24-6 6-32-18-32 18z" fill="#ffffff"/><path d="M34 74q6-6 6-22 2-14 10-14t10 14q0 16 6 22-16 6-32 0z" fill="#ffc83d"/><circle cx="50" cy="79" r="4.500" fill="#a8622c"/>`));

  const LIBRARY = draw(210, 180, groundShadow(105, 172, 96) + outlined(`<path d="M10 172v-12h190v12q-95 8-190 0z" fill="#d3c5b2"/><path d="M20 160v-9h170v9z" fill="#e6dac8"/><path d="M26 151V88h158v63z" fill="#fdeccb"/>
    <path d="M30 151V88h12v63zM56 151V88h12v63zM142 151V88h12v63zM168 151V88h12v63z" fill="#ffffff"/><path d="M75 151V84h60v67z" fill="#f3e0bd"/><path d="M86 152v-34q19-24 38 0v34z" fill="#8a4f22"/><path d="M105 106v46M97 130h1M113 130h1" stroke-width="2.200"/>
    <path d="M44 122V104q3-5 9 0v18zM157 122V104q3-5 9 0v18z" fill="#9fd4ff"/>
    ${tiledRoof("library", "M14 90l24-24h134l24 24q-91 8-182 0z", { x: 12, y: 66, width: 190, height: 30 }, "#8a63c9")}
    <path d="M66 88l39-34 39 34q-39 5-78 0z" fill="#fff3d2"/><path d="M105 82q-10-6-19-1V69q9-5 19 1 10-6 19-1v12q-9-5-19 1zM105 70v12" fill="#ffffff" stroke-width="1.800"/>
    <path d="M82 54q0-34 23-36 23 2 23 36-23 6-46 0z" fill="#6fa8e0"/><path d="M94 54q-2-24 11-36M116 54q2-24-11-36" fill="none" stroke-width="1.700"/><circle cx="105" cy="12" r="6" fill="#ffd34d"/>`));

  const BOOK = draw(110, 95, groundShadow(55, 88, 44) + outlined(`<path d="M24 88V72h62v16q-31 6-62 0z" fill="#d3c5b2"/><path d="M36 72V56h38v16z" fill="#e6dac8"/><path d="M55 54Q30 40 6 50V18q24-10 49 6 25-16 49-6v32q-24-10-49 4z" fill="#8a63c9"/><path d="M55 48Q32 36 12 43V15q22-7 43 7 21-14 43-7v28q-20-7-43 5zM55 22v26" fill="#fff9ea"/><path d="M20 23q14-2 26 5M20 31q14-2 26 5M90 23q-14-2-26 5M90 31q-14-2-26 5" fill="none" stroke="#b79a78" stroke-width="2"/>`)
    + '<g class="map-glow" fill="#ffe27a"><path d="M30 6l2 4 4 1-4 2-2 4-2-4-4-2 4-1zM82 2l2 4 4 1-4 2-2 4-2-4-4-2 4-1z"/></g>');

  const MUSHROOM = '<path d="M108 114V96h8v18z" fill="#fff6e6"/><path d="M99 98q2-16 13-16t13 16q-13 5-26 0z" fill="#e5533d" transform="translate(-6 0)"/>';
  const FLOWER_BOX = '<path d="M28 98q2-6 6-2 3-7 7-1 5-5 8 3z" fill="#6cb04a" stroke-width="1.600"/><g fill="#ff9db5" stroke="none"><circle cx="32" cy="95" r="2"/><circle cx="41" cy="93" r="2"/><circle cx="47" cy="96" r="2"/></g>';

  const BUILDINGS = {
    port: {
      tavern: house("port-tavern", { roof: "#3f78b8", wall: "#fff6e6", sign: "mug", chimney: true, after: FLOWER_BOX }),
      market: stall("#3f8fd0", FISH_SIGN, '<path d="M22 72q2-12 14-8 4-8 14-2 8-2 8 10z" fill="#4b9be0"/><path d="M66 72q0-12 10-12t10 12zM82 72q0-10 9-10t9 10z" fill="#ffb59a"/><path d="M76 60v12M91 62v10" stroke-width="1.500"/>'),
      restaurant: restaurant("port", "#e2503a", "#3f8fd0"), square: ANCHOR, dungeon: CAVE
    },
    "grand-thon": {
      tavern: HULL_CABIN,
      market: stall("#2fa39a", FISH_SIGN, '<path d="M24 72q-2-14 10-14 13 0 11 14z" fill="#fff6e6"/><path d="M43 62q8-2 7 6" fill="none"/><path d="M62 72V60h12v12zM80 72V58h16v14z" fill="#6d8fae"/><circle cx="88" cy="65" r="4" fill="#9fe0f5" stroke-width="1.500"/>'),
      workshop: house("portholes", { roof: "#2fa39a", wall: "#e0b27a", base: "#c89a62", sign: "mosaic", round: true }),
      restaurant: restaurant("grand-thon", "#c9803c", "#2fa39a"), patrol: patrol("grand-thon", "#d9b04e", "#3f8fd0"), square: CHEST, dungeon: WRECK
    },
    collines: {
      tavern: house("mill-tavern", { roof: "#ee8a3a", wall: "#fff6e6", sign: "mug", chimney: true, after: FLOWER_BOX }),
      market: stall("#ee8a3a", '<path d="M-8 2q0-7 8-7t8 7q-8 4-16 0z" fill="#d98b45" stroke-width="1.600"/>', '<path d="M20 72q0-12 14-12t14 12zM40 72q0-10 12-10t12 10z" fill="#d98b45"/><path d="M29 62l3 6M38 61l3 6" stroke-width="1.600"/><path d="M74 72q-3-16 4-24M82 72q0-16 2-26M90 72q2-14-1-24" stroke="#d9a62e" stroke-width="4"/><path d="M72 66h22v6H72z" fill="#a8622c"/>'),
      post: house("relay", { roof: "#4b9a4f", sign: "parcel", after: '<path d="M88 116V98h20v18z" fill="#e0a05a"/><path d="M98 98v18M88 106h20" stroke="#e5533d" stroke-width="2"/><path d="M94 98V86h13v12z" fill="#e0a05a"/>' }),
      restaurant: restaurant("collines", "#e2503a", "#ee8a3a"), square: WELL, dungeon: WINDMILL
    },
    foret: {
      tavern: house("roots", { roof: "#d9452e", wall: "#fff0d6", base: "#9a6a40", shape: "round", sign: "mug", chimney: true, after: `<g fill="#ffffff" stroke="none"><circle cx="28" cy="44" r="5"/><circle cx="92" cy="40" r="5.500"/><circle cx="46" cy="25" r="4"/><circle cx="78" cy="24" r="3.500"/></g>${MUSHROOM}` }),
      market: stall("#5a9c4a", '<path d="M-8 4Q-6-7 8-6 7 7-8 4zM-7 4L3-2" fill="#8bcf62" stroke-width="1.500"/>', '<path d="M20 72q0-11 9-11t9 11z" fill="#e8a13a"/><path d="M44 72V60h12v12z" fill="#ffc83d"/><path d="M43 60h14v-5H43z" fill="#a8622c"/><path d="M64 72q2-14 10-10 6-8 12 0 10-3 10 10z" fill="#9a5bb8"/>'),
      post: house("paths", { roof: "#4b9a4f", wall: "#d9b98a", base: "#9a6a40", shape: "round", sign: "parcel", after: MUSHROOM }),
      restaurant: restaurant("foret", "#a8622c", "#5a9c4a"), patrol: patrol("foret", "#3f8d57", "#ffd34d"), square: SPRING, dungeon: SANCTUARY
    },
    montagnes: {
      tavern: house("peaks", { roof: "#8a5a3a", wall: "#e0b27a", base: "#b8ab98", shape: "snow", sign: "mug" }),
      market: stall("#6a78c8", PAW_SIGN, '<path d="M22 72V60h20v12z" fill="#6d8fae"/><path d="M20 60q12-8 24 0z" fill="#ffffff"/><path d="M52 72l5-12h12l5 12z" fill="#b8ab98"/><path d="M82 72V58M78 58h12" stroke-width="4"/>'),
      quay: LIFT, restaurant: restaurant("montagnes", "#6a78c8", "#e5533d"), patrol: patrol("montagnes", "#3f78b8", "#e5533d"), square: BELL, dungeon: FORTRESS
    },
    bibliotheque: {
      tavern: house("archives", { roof: "#8a63c9", wall: "#fff6e6", sign: "books", chimney: true }),
      market: stall("#8a63c9", PAW_SIGN, '<path d="M20 72V56h7v16zM27 72V59h7v13zM34 72V54h8v18z" fill="#e5533d"/><path d="M54 72q-2-14 6-14t6 14zM74 72q-3-12 7-14 10 2 7 14z" fill="#6cd0b8"/><path d="M57 58v-5h6v5M78 58v-5h6v5" fill="#a8622c"/>'),
      workshop: house("glass", { roof: "#3f8fd0", sign: "mosaic", after: '<path d="M28 98V82q11-15 22 0v16z" fill="#9fe0f5"/><path d="M39 75v23M28 87h22" stroke-width="1.700"/><path d="M29 88h9v9h-9z" fill="#e46a8f" stroke-width="1"/><path d="M40 88h9v9h-9z" fill="#ffd34d" stroke-width="1"/>' }),
      salon: house("riddles", { roof: "#4c5a8c", wall: "#e6d6f2", sign: "lens", chimney: true }),
      house: house("home", { roof: "#e46a8f", sign: "heart", after: FLOWER_BOX }),
      restaurant: restaurant("bibliotheque", "#a8622c", "#8a63c9"), square: BOOK, dungeon: LIBRARY
    }
  };

  // ---------- Places and roads ----------

  // A place: [x, y] of its feet, and its width. The road leaves the square, then turns towards the place.
  function layout(hub, places) {
    const spots = {};
    Object.keys(places).forEach(function (id) {
      const [x, y, width, via] = places[id];
      const gapX = x - hub[0];
      const gapY = y - hub[1];
      const trunk = Math.abs(gapY) > 130 ? [[Math.round(hub[0] + gapX * 0.08), Math.round(hub[1] + gapY * 0.62)], [Math.round(hub[0] + gapX * 0.45), Math.round(hub[1] + gapY * 0.94)]] : [[Math.round(hub[0] + gapX * 0.5), Math.round(hub[1] + gapY * 0.5)]];
      const road = id === "square" ? [hub] : [hub].concat(via || trunk);
      // The kitten waits beside the building, on the side of the square.
      const side = id === "square" || gapX <= 0 ? 1 : -1;
      const stop = id === "square" ? [x + width * 0.5 + 6, y + 10] : [Math.round(x + side * (width * 0.42 + 12)), y + 6];
      spots[id] = { x: x, y: y, width: width, road: road, stop: stop };
    });
    return spots;
  }

  function roads(spots, exit, colors) {
    const lines = Object.keys(spots).filter(function (id) { return id !== "square"; }).map(function (id) {
      return spots[id].road.concat([[spots[id].x, spots[id].y + 2]]);
    }).concat([exit]);
    const path = lines.map(function (points) {
      return "M" + views.mapWalk.smooth(points).map(function (point) { return Math.round(point[0]) + " " + Math.round(point[1]); }).join("L");
    }).join("");
    return `<g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="${path}" stroke="${colors[0]}" stroke-width="28"/><path d="${path}" stroke="${colors[1]}" stroke-width="22"/><path d="${path}" stroke="${colors[2]}" stroke-width="2.500" stroke-dasharray="1 14"/></g>`;
  }

  function plaza(x, y, colors) {
    return `<g transform="translate(${x} ${y})"><ellipse cy="3" rx="78" ry="42" fill="${colors[0]}"/><ellipse rx="74" ry="38" fill="${colors[1]}"/><g fill="none" stroke="${colors[2]}" stroke-width="2"><ellipse rx="58" ry="29"/><ellipse rx="40" ry="19"/><path d="M0 29v9M0-38v9M-58 0h-15M58 0h15M-41 21l-10 7M41 21l10 7M-41-21l-10-7M41-21l10-7"/></g></g>`;
  }

  function sky(top, sun, glow) {
    return `<path d="M0 0h400v220H0z" fill="${top}"/><circle cx="${sun[0]}" cy="${sun[1]}" r="44" fill="${glow}" opacity=".5"/><circle cx="${sun[0]}" cy="${sun[1]}" r="22" fill="${glow}"/>`;
  }

  function clouds(near, far) {
    return `<g class="map-cloud">${repeat(near, decor.CLOUD)}</g><g class="map-cloud map-cloud--slow">${repeat(far, decor.CLOUD)}</g>`;
  }

  // ---------- Scenery ----------

  const GULL = '<path d="M-9-3Q-4-8 0 0 4-8 9-3 4-4 0 3-4-4-9-3z" fill="#ffffff" stroke="#4a2e1b" stroke-width="1.200"/>';
  const BARREL = outlined('<path d="M-9 0q-4-11 0-22H9q4 11 0 22-9 4-18 0z" fill="#c9803c"/><path d="M-11-7q11 4 22 0M-11-15q11 4 22 0" fill="none" stroke="#6d5a4c" stroke-width="2.400"/>', 2);
  const CRATE = outlined('<path d="M-11 0v-20h22V0z" fill="#e0a05a"/><path d="M-11-6h22M-11-14h22M-7 0v-20M7 0v-20" stroke="#a8622c" stroke-width="1.700"/>', 2);
  const BOAT = outlined('<path d="M-26-10h52q-3 13-11 13h-30q-8 0-11-13z" fill="#e5533d"/><path d="M0-10v-34" stroke-width="2.800"/><path d="M3-42q18 14 16 28H3zM-3-38q-12 10-14 24h14z" fill="#fff6e6"/>', 2.2);
  const PALM = outlined('<path d="M-4 0q8-28 0-52l7-1q9 26 2 53z" fill="#b97a45"/><path d="M-1-12l8-2M2-26l7-1M1-40l7-1" stroke="#7d4b25" stroke-width="1.700"/><path d="M0-52q-22-10-30 8 18-6 30-8zM0-53q-12-22-30-10 18 2 30 10zM1-53q20-20 33-2-18-3-33 2zM1-52q24-4 28 16-14-13-28-16z" fill="#4fa64a"/><circle cx="-2" cy="-49" r="3.400" fill="#8a5230"/><circle cx="4" cy="-48" r="3.400" fill="#8a5230"/>', 2);
  const SHELL = outlined('<path d="M-8 0q0-12 8-12t8 12q-8 4-16 0z" fill="#ffc9b8"/><path d="M0-11V0M-4-9l-1 9M4-9l1 9" stroke="#c9705a" stroke-width="1.200"/>', 1.6);
  const STARFISH = outlined('<path d="M0-10l3 6 7 0-5 5 2 7-7-4-7 4 2-7-5-5 7 0z" fill="#f28a52"/>', 1.6);
  const CRAB = outlined('<path d="M-9-3q-6-1-6-7M9-3q6-1 6-7M-7 2l-5 3M7 2l5 3" fill="none"/><ellipse rx="9" ry="6.500" fill="#e5533d"/><circle cx="-3" cy="-7" r="2" fill="#ffffff" stroke-width="1"/><circle cx="3" cy="-7" r="2" fill="#ffffff" stroke-width="1"/>', 1.8);
  const HAY = outlined('<ellipse cx="0" cy="-10" rx="15" ry="11" fill="#e8c14e"/><ellipse cx="6" cy="-10" rx="8" ry="10" fill="#f6dc83"/><path d="M6-15q5 5 0 9-4-4 0-6" fill="none" stroke="#b98a2a" stroke-width="1.500"/>', 2);
  const WHEAT = '<g stroke="#c99a2e" stroke-width="2.200" stroke-linecap="round"><path d="M-12 0v-13M-4 0v-16M4 0v-14M12 0v-16"/></g><g fill="#f0c94a"><ellipse cx="-12" cy="-16" rx="2.600" ry="5"/><ellipse cx="-4" cy="-19" rx="2.600" ry="5"/><ellipse cx="4" cy="-17" rx="2.600" ry="5"/><ellipse cx="12" cy="-19" rx="2.600" ry="5"/></g>';
  const SUNFLOWER = '<path d="M0 0v-18M0-6q7-6 8 0" stroke="#4c8a36" stroke-width="2.400" fill="none"/><circle cy="-22" r="8" fill="#ffd34d" stroke="#c98a1e" stroke-width="1.400"/><circle cy="-22" r="3.600" fill="#8a4f22"/>';
  const TOADSTOOL = outlined('<path d="M-3 0v-9h6v9z" fill="#fff6e6"/><path d="M-11-8q1-13 11-13t11 13q-11 4-22 0z" fill="#e5533d"/>', 1.8) + '<g fill="#ffffff"><circle cx="-4" cy="-13" r="2"/><circle cx="4" cy="-15" r="1.800"/><circle cx="6" cy="-10" r="1.500"/></g>';
  const FERN = '<path d="M0 0q-3-14-13-16 3 11 13 16 0-18 3-24 5 12-3 24 5-13 14-13-3 9-14 13z" fill="#4f9a3f" stroke="#2f6b2c" stroke-width="1.200"/>';
  const ROCK = outlined('<path d="M-14 0q-1-14 8-16 8-5 13 3 8 3 8 13-14 4-29 0z" fill="#b0a69c"/><path d="M-4-12l5 5" stroke="#7d7268" stroke-width="1.600"/>', 2);
  const SNOW_PINE = decor.PINE + '<path d="M0-50l-6 12 4-2 3 3 3-3 4 2zM-9-22l-4 8 5-2 4 3 4-3 4 3 4-3 5 2-4-8q-9 4-18 0z" fill="#ffffff"/>';
  const HEDGE = outlined('<path d="M-28 0v-12q4-7 10-3 5-7 12-1 6-6 12 0 7-6 12 1 7-3 10 3V0z" fill="#5a9c4a"/>', 2);
  const TOPIARY = outlined('<path d="M-7 0l-2-10H9L7 0z" fill="#d98b45"/><path d="M0-10v-6" stroke-width="3"/><circle cy="-23" r="10" fill="#5fa94c"/><circle cy="-38" r="6.500" fill="#5fa94c"/>', 2);
  const PAGE = '<path d="M-7-5q7-4 14 0v11q-7-4-14 0z" fill="#ffffff" stroke="#8a6a4a" stroke-width="1.200"/><path d="M-4-2q4-2 8 0M-4 1q4-2 8 0" fill="none" stroke="#c2a582" stroke-width="1"/>';
  const FIREFLIES = '<g class="map-glow" fill="#fff7a8"><circle r="3"/><circle cx="14" cy="-12" r="2"/><circle cx="-10" cy="-16" r="2.400"/></g>';
  const SEA_LINES = '<g class="map-waves" fill="none" stroke="#d3f5ff" stroke-width="2.600" stroke-linecap="round"><path d="M14 140q8-6 16 0t16 0M344 150q8-6 16 0t16 0M168 128q8-6 16 0t16 0M36 178q8-6 16 0t16 0M330 200q8-6 16 0t16 0M180 206q8-6 16 0t16 0"/></g>';

  const DRAWINGS = {
    port: function (spots) {
      const paving = ["#a8743f", "#e8bd84", "#c08a50"];
      return sky("#ffb787", [96, 78], "#ffe98c") + clouds([[24, 38, 0.8], [250, 34, 1]], [[150, 60, 0.6]])
        + `<g class="map-cloud">${repeat([[70, 40, 1], [186, 32, 0.8], [360, 70, 0.9]], GULL)}</g>
        <path d="M0 104h400v170H0z" fill="#35a9c9"/><path d="M60 108h72l-14 8h-44zM74 122h44l-8 6H82z" fill="#ffe98c" opacity=".7"/>${SEA_LINES}
        <g transform="translate(36 160)">${outlined('<path d="M-30 6q-2-18 14-20h26q16 4 18 20-28 8-58 0z" fill="#b8ab98"/><path d="M-14-12l5-46H6l5 46q-12 5-25 0z" fill="#fff6e6"/><path d="M-11-34l1-12H7l2 12q-10 4-20 0z" fill="#e5533d"/><path d="M-14-58H11v-5h-25z" fill="#8a5a3a"/><path d="M-9-63v-11H6v11z" fill="#ffdf73"/><path d="M-13-74q11-14 23 0z" fill="#e5533d"/>', 2.2)}</g>
        ${repeat([[134, 158, 0.8], [374, 168, 0.6]], BOAT)}
        <path d="M0 262q60-16 130 0 70-22 140-4 70-14 130 4v440H0z" fill="#f3d9a2"/><path d="M0 284q60-16 130 0 70-20 140-2 70-14 130 4v416H0z" fill="#a9cf74"/>
        ${roads(spots, [[200, 392], [214, 540], [204, 720]], paving)}${plaza(205, 362, paving)}
        ${repeat([[14, 420, 0.95], [388, 298, 0.8], [390, 446, 0.95], [22, 556, 0.9], [382, 640, 1.05], [330, 690, 1]], decor.TREE)}
        ${repeat([[148, 312, 0.95], [168, 318, 0.8], [262, 450, 0.9], [146, 560, 0.9]], BARREL)}${repeat([[258, 312, 0.9], [150, 470, 0.95], [40, 664, 1]], CRATE)}
        ${repeat([[270, 590, 0.9], [30, 610, 0.9], [168, 646, 0.8], [370, 566, 0.8]], decor.BUSH)}${repeat([[144, 426, 1], [270, 420, 1], [256, 640, 1], [350, 610, 1], [60, 690, 1], [150, 690, 0.9]], decor.FLOWERS)}
        ${repeat([[24, 480], [380, 400], [246, 520], [300, 610], [90, 580], [180, 600]], decor.TUFT)}${repeat([[136, 398, 0.9], [270, 398, 0.9]], decor.LAMP)}${repeat([[286, 674, 0.95], [60, 580, 0.9]], decor.FENCE)}
        ${repeat([[108, 276, 1], [174, 268, 1], [290, 270, 1]], outlined('<path d="M-4 0v-16h8V0z" fill="#a8622c"/>', 2))}`;
    },
    "grand-thon": function (spots) {
      const sand = ["#cf9f5a", "#fff0c4", "#d9b06c"];
      return sky("#7fd4f7", [344, 44], "#fff0a0") + clouds([[24, 40, 1], [250, 74, 0.7]], [[210, 34, 0.7]])
        + `<path d="M0 110h400v140H0z" fill="#2fb3cf"/>${SEA_LINES}<g transform="translate(330 128)">${outlined('<path d="M-40 6q16-26 38-20 24-6 38 20-38 8-76 0z" fill="#8bcf62"/>', 2)}</g>${repeat([[322, 116, 0.55], [340, 114, 0.45]], PALM)}
        <path d="M0 196q80-24 180-8 120-20 220 8v510H0z" fill="#dff6f2"/><path d="M0 206q80-24 180-8 120-20 220 8v500H0z" fill="#f8dfa4"/>
        <g fill="#fbeac0" opacity=".8"><ellipse cx="80" cy="390" rx="90" ry="24"/><ellipse cx="330" cy="500" rx="84" ry="24"/><ellipse cx="190" cy="650" rx="100" ry="24"/></g><g fill="none" stroke="#e8c27c" stroke-width="2.200" stroke-linecap="round"><path d="M20 250q12-6 24 0M360 340q12-6 24 0M130 470q12-6 24 0M250 570q12-6 24 0M30 560q12-6 24 0M210 690q12-6 24 0"/></g>
        ${roads(spots, [[205, 430], [196, 560], [214, 720]], sand)}${plaza(205, 402, sand)}
        ${repeat([[18, 268, 1.15], [386, 420, 1.2], [18, 560, 1.15], [380, 690, 1.25], [262, 262, 0.9], [36, 690, 1]], PALM)}
        ${repeat([[250, 350], [146, 334, 0.9], [262, 540], [40, 396, 0.9], [350, 640, 1.1]], SHELL)}${repeat([[270, 480, 0.9], [160, 592, 1], [24, 610, 0.9], [372, 474, 0.8]], STARFISH)}
        <g class="map-duck">${repeat([[226, 612, 1]], CRAB)}</g>${repeat([[138, 566, 0.95], [262, 330, 0.9]], BARREL)}${repeat([[160, 572, 0.85], [44, 640, 0.9]], CRATE)}${repeat([[372, 252, 1], [240, 672, 0.9]], ROCK)}
        <g fill="#8fc36a">${repeat([[132, 280], [258, 446], [20, 460], [384, 560], [170, 690]], '<path d="M-6 0q0-6-4-9 5 1 6 5 0-7 4-11 0 6 1 10 2-6 7-7-4 5-3 12z"/>')}</g>`;
    },
    collines: function (spots) {
      const earth = ["#b98a4c", "#f0d199", "#d2a764"];
      return sky("#9adcf7", [60, 46], "#ffe98c") + clouds([[120, 40, 1], [16, 92, 0.6]], [[330, 40, 0.8]])
        + `<path d="M0 134q60-60 150-24 70-50 150-10 50-20 100 10v120H0z" fill="#b9dd7c"/><path d="M0 166q90-46 190-12 110-36 210 6v90H0z" fill="#9fd06a"/>
        <g transform="translate(120 122) scale(.5)">${outlined('<path d="M-13 0l4-40H9l4 40q-13 4-26 0z" fill="#fff6e6"/><path d="M-11-38q2-16 11-18 9 2 11 18z" fill="#e2503a"/><g class="map-sails"><path d="M0-42l-4-34h8zM0-42l34-4v8zM0-42l4 34h-8zM0-42l-34 4v-8z" fill="#f3d9a2"/></g>', 2.6)}</g>
        <path d="M0 186q100-30 210-8 100-20 190 6v520H0z" fill="#a8d468"/><g fill="#e9cf5c" opacity=".85"><path d="M0 296q60-20 122 4l-10 62q-60-14-112 0zM276 366q60-16 124 0v54q-66-14-128 2z"/><path d="M262 560q70-18 138 2v44q-70-14-142 0z"/></g><g fill="none" stroke="#c9a63a" stroke-width="2" opacity=".7"><path d="M4 316q56-16 110 2M4 336q56-16 108 2M280 384q60-14 118 0M278 402q60-14 120 0M266 580q66-14 132 0"/></g>
        ${roads(spots, [[200, 424], [188, 570], [200, 720]], earth)}${plaza(200, 396, earth)}
        ${repeat([[22, 306], [54, 300], [96, 318], [372, 384], [388, 408], [372, 584], [390, 576], [268, 582], [22, 350]], WHEAT)}
        ${repeat([[150, 306, 1], [246, 300, 1], [146, 450, 1], [20, 470, 1], [30, 640, 1.05], [46, 646, 0.9], [252, 520, 1], [376, 668, 1.05]], SUNFLOWER)}
        ${repeat([[140, 346, 0.95], [262, 352, 0.9], [146, 620, 1], [372, 520, 0.95]], HAY)}${repeat([[14, 252, 0.9], [384, 252, 0.8], [12, 590, 0.9], [388, 640, 0.95], [150, 252, 0.7]], decor.TREE)}
        ${repeat([[256, 640, 0.9], [150, 690, 0.9], [160, 514, 0.8]], decor.BUSH)}${repeat([[262, 456, 1], [230, 610, 1], [70, 690, 1], [350, 690, 1]], decor.FLOWERS)}${repeat([[180, 290], [226, 520], [144, 560], [330, 630], [246, 692]], decor.TUFT)}
        ${repeat([[360, 350, 0.9], [36, 446, 0.9], [100, 672, 0.95]], decor.FENCE)}`;
    },
    foret: function (spots) {
      const moss = ["#7a6238", "#cdb277", "#a88b52"];
      return `<path d="M0 0h400v260H0z" fill="#8fd8b0"/><g fill="#6fbf8f"><circle cx="20" cy="70" r="60"/><circle cx="110" cy="40" r="66"/><circle cx="300" cy="40" r="70"/><circle cx="390" cy="80" r="60"/></g><path d="M0 90h400v160H0z" fill="#4f9f6b"/>
        <g fill="#4a7a50"><path d="M20 60h16v160H20zM60 40h13v180H60zM332 40h15v180h-15zM372 60h16v160h-16zM98 80h10v120H98zM296 80h10v120h-10z"/></g><g fill="#fbffd0" opacity=".25"><path d="M120-10h40L90 260H20zM300-10h34l40 270h-62z"/></g>
        <path d="M0 190q100-28 200-10 110-18 200 10v520H0z" fill="#6fb550"/><g fill="#83c65f" opacity=".8"><ellipse cx="80" cy="360" rx="80" ry="22"/><ellipse cx="330" cy="370" rx="74" ry="20"/><ellipse cx="190" cy="560" rx="100" ry="24"/></g>
        <path d="M-10 520q70-24 130 4t130 16 160-22v26q-90 26-160 22t-140-16-120-4z" fill="#4fbccb"/><g class="map-waves" fill="none" stroke="#d3f7f5" stroke-width="2.400" stroke-linecap="round"><path d="M20 528q7-5 14 0t14 0M276 554q7-5 14 0t14 0M346 538q7-5 14 0"/></g>
        ${roads(spots, [[200, 432], [206, 600], [196, 720]], moss)}<g>${outlined('<path d="M172 516h58v52h-58z" fill="#b97a45"/><path d="M172 529h58M172 542h58M172 555h58" stroke="#74401a" stroke-width="1.800"/><path d="M170 512v60M232 512v60" stroke="#8a5a3a" stroke-width="6"/>', 2.2)}</g>${plaza(200, 402, moss)}
        ${repeat([[14, 250, 1.3], [388, 250, 1.3], [12, 392, 1.2], [392, 380, 1.15], [20, 510, 1], [386, 512, 1.05], [16, 660, 1.35], [388, 676, 1.3], [142, 254, 0.75], [258, 256, 0.75]], decor.PINE)}
        ${repeat([[146, 336, 1.1], [254, 330, 0.95], [264, 478, 1.05], [132, 470, 0.9], [250, 620, 1.2], [160, 660, 0.95], [366, 600, 1]], TOADSTOOL)}${repeat([[40, 330, 1], [362, 322, 1], [146, 500, 1], [258, 508, 0.9], [36, 600, 1], [230, 668, 1.1], [352, 678, 1]], FERN)}
        ${repeat([[262, 290, 0.8], [150, 590, 0.85], [48, 684, 1]], ROCK)}${repeat([[150, 296], [262, 372], [120, 492], [300, 494], [240, 590], [30, 420], [370, 440], [180, 640]], FIREFLIES)}`;
    },
    montagnes: function (spots) {
      const stone = ["#85766a", "#d8ccbc", "#a89a8a"];
      return sky("#8fc4f2", [330, 44], "#fff3b8") + clouds([[210, 60, 0.9], [20, 40, 0.8]], [[290, 96, 0.8]])
        + `<g stroke-linejoin="round"><path d="M0 190L60 70l50 70 80-110 70 100 50-50 90 110v60H0z" fill="#b9c6e0"/><path d="M190 30l-26 36 14-4 10 12 12-12 14 6zM310 80l-16 16 12-1 8 8 10-8 8 2z" fill="#ffffff"/><path d="M200 210l60-90 40 50 40-46 80 90z" fill="#94a6cc"/></g>
        <path d="M0 184q100-24 200-6 100-18 200 8v520H0z" fill="#c9bfb2"/><path d="M0 184q100-24 200-6 100-18 200 8v26q-100-26-200-8-100-18-200 6z" fill="#f4f8ff"/>
        <path d="M0 356q90-20 180 4 110-24 220-2v26q-110-18-220 4-90-24-180-6z" fill="#94867a"/><path d="M0 350q90-20 180 4 110-24 220-2v14q-110-20-220 2-90-22-180-2z" fill="#f4f8ff"/>
        <path d="M0 510q100-22 200 0t200-6v28q-100 28-200 6T0 538z" fill="#94867a"/><path d="M0 504q100-22 200 0t200-6v14q-100 28-200 6T0 518z" fill="#f4f8ff"/><g stroke="#7a6d62" stroke-width="2"><path d="M30 372v10M90 370v10M300 372v10M360 370v10M40 526v10M110 522v10M290 530v10M352 528v10"/></g>
        <g fill="#ffffff" opacity=".75"><ellipse cx="350" cy="320" rx="50" ry="14"/><ellipse cx="40" cy="450" rx="50" ry="14"/><ellipse cx="230" cy="630" rx="70" ry="16"/></g>
        ${roads(spots, [[200, 454], [214, 590], [204, 720]], stone)}${plaza(200, 426, stone)}
        ${repeat([[232, 238, 0.95], [252, 250, 0.8], [386, 286, 1.1], [14, 300, 1.05], [388, 446, 1.05], [12, 462, 1], [386, 640, 1.2], [20, 620, 1.1], [40, 690, 1.15], [340, 690, 1]], SNOW_PINE)}
        ${repeat([[160, 268, 1], [264, 320, 0.9], [150, 540, 1.1], [246, 520, 0.9], [262, 660, 1.2], [170, 668, 0.8]], ROCK)}${repeat([[148, 372, 0.9], [252, 372, 0.9], [150, 468, 0.95], [252, 468, 0.95]], decor.LAMP)}
        ${repeat([[24, 398, 0.9], [366, 480, 0.9], [290, 620, 0.9]], decor.FENCE)}${repeat([[266, 580, 1], [70, 560, 1], [240, 690, 1], [372, 402, 0.9]], decor.FLOWERS)}${repeat([[36, 560], [340, 470], [160, 610], [300, 660]], decor.TUFT)}`;
    },
    bibliotheque: function (spots) {
      const marble = ["#a58fc0", "#f4ebfa", "#cdb9e0"];
      return sky("#b9a8ee", [54, 52], "#fff3c4") + clouds([[90, 50, 0.7], [310, 40, 0.9]], [[20, 96, 0.7], [330, 92, 0.6]])
        + `<g fill="#fff9d8">${repeat([[30, 24], [150, 22], [264, 26], [372, 24], [100, 92], [300, 88]], '<path d="M0-5l1.500 3.500L5 0 1.500 1.500 0 5-1.500 1.500-5 0l3.500-1.500z"/>')}</g>
        <path d="M0 150q90-40 200-14 110-26 200 14v90H0z" fill="#93c784"/><path d="M0 180q100-24 200-6 100-18 200 6v530H0z" fill="#9bd07c"/><g fill="#aede8e" opacity=".8"><ellipse cx="70" cy="350" rx="80" ry="20"/><ellipse cx="330" cy="480" rx="80" ry="20"/><ellipse cx="80" cy="620" rx="80" ry="20"/></g>
        ${roads(spots, [[200, 424], [206, 560], [200, 720]], marble)}${plaza(200, 396, marble)}
        ${repeat([[150, 230, 1], [252, 230, 1], [148, 330, 0.95], [254, 330, 0.95], [150, 474, 1], [252, 474, 1], [150, 610, 1.05], [254, 610, 1.05]], TOPIARY)}
        ${repeat([[32, 318, 0.8], [368, 318, 0.8], [34, 454, 0.8], [368, 454, 0.8], [40, 596, 0.9], [362, 596, 0.9], [60, 690, 1], [130, 690, 1], [280, 690, 1], [350, 690, 1]], HEDGE)}
        ${repeat([[10, 246, 0.9], [390, 246, 0.9], [8, 388, 0.85], [394, 388, 0.85], [8, 540, 0.9], [394, 540, 0.9]], decor.TREE)}${repeat([[140, 368, 0.95], [260, 368, 0.95], [140, 442, 0.95], [260, 442, 0.95]], decor.LAMP)}
        ${repeat([[120, 316, 1], [282, 316, 1], [168, 520, 1], [234, 520, 1], [120, 640, 1], [288, 640, 1], [60, 650, 1], [344, 650, 1]], decor.FLOWERS)}<g class="map-cloud">${repeat([[150, 292, 1], [262, 280, 0.9], [168, 560, 0.9], [300, 118, 0.9], [96, 122, 0.8]], PAGE)}</g>`;
    }
  };

  const LAYOUTS = {
    chatons: layout([200, 412], {
      dungeon: [200, 172, 172, [[146, 382], [152, 330], [196, 268]]], classroom: [72, 258, 108, [[146, 382], [130, 320]]], workshop: [328, 258, 108, [[254, 382], [270, 320]]],
      tavern: [72, 402, 114], square: [200, 398, 100], restaurant: [328, 402, 112], market: [74, 540, 108], silo: [326, 540, 108], patrol: [98, 668, 88], travel: [308, 668, 50]
    }),
    port: layout([205, 382], {
      dungeon: [274, 212, 150, [[262, 352], [262, 290]]], quay: [78, 296, 118, [[142, 344]]], square: [205, 366, 72], tavern: [328, 386, 116], market: [78, 466, 110], restaurant: [318, 540, 114], travel: [108, 652, 50]
    }),
    "grand-thon": layout([205, 424], {
      dungeon: [136, 206, 196, [[150, 384], [168, 300]]], workshop: [328, 304, 108, [[262, 380]]], tavern: [76, 372, 112], square: [205, 406, 78], market: [326, 446, 108], restaurant: [82, 516, 112], patrol: [312, 600, 88], travel: [118, 658, 50]
    }),
    collines: layout([200, 416], {
      dungeon: [274, 194, 152, [[256, 380], [230, 300]]], tavern: [82, 274, 112, [[144, 380], [142, 330]]], post: [330, 352, 106], square: [200, 402, 72], silo: [74, 430, 108], market: [322, 492, 108], restaurant: [86, 574, 112], travel: [296, 650, 50]
    }),
    foret: layout([200, 422], {
      dungeon: [200, 198, 176, [[262, 380], [250, 316]]], tavern: [72, 320, 108, [[138, 372]]], post: [330, 320, 106, [[262, 380]]], square: [200, 408, 92], restaurant: [76, 462, 112], market: [324, 462, 108], patrol: [98, 636, 88], travel: [304, 650, 50]
    }),
    montagnes: layout([200, 446], {
      dungeon: [116, 206, 172, [[146, 404], [172, 300]]], patrol: [322, 264, 88, [[254, 404], [240, 320]]], tavern: [80, 356, 114, [[142, 406]]], quay: [316, 412, 104], square: [184, 430, 70], market: [78, 502, 108], restaurant: [314, 566, 114], travel: [116, 656, 50]
    }),
    bibliotheque: layout([200, 418], {
      dungeon: [200, 184, 188, [[146, 384], [160, 320], [192, 260]]], workshop: [68, 298, 106, [[146, 384], [140, 340]]], salon: [332, 298, 106, [[254, 384], [260, 340]]], square: [200, 402, 88], tavern: [70, 442, 108], house: [330, 442, 106], market: [72, 572, 108], restaurant: [328, 572, 112], travel: [200, 656, 50, [[206, 540]]]
    })
  };

  const VILLAGES = {};
  Object.keys(LAYOUTS).forEach(function (id) {
    const spots = LAYOUTS[id];
    VILLAGES[id] = { width: WIDTH, height: HEIGHT, spots: spots, scenery: id === "chatons" ? t.kittenVillage : draw(WIDTH, HEIGHT, DRAWINGS[id](spots), "map-scenery") };
  });

  views.mapVillages = {
    village: function (villageId) { return VILLAGES[villageId] || null; },
    // A building drawn for this village, or the one shared by every village.
    building: function (villageId, kind) { return (BUILDINGS[villageId] || {})[kind] || views.mapDrawings.building(kind); },
    // Road of the kitten between two places of a village.
    route: function (villageId, from, to) {
      const spots = VILLAGES[villageId].spots;
      return views.mapWalk.joinRoads(spots[from].road.concat([spots[from].stop]), spots[to].road.concat([spots[to].stop]));
    }
  };
})(window);
