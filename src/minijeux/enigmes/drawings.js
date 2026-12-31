// Drawings of the riddles that are looked at: threads, street map, cat and its shadows, stained glass, stamps.
// They are drawn from the data of rules.js, so that the tests can prove the answers.
(function (root) {
  "use strict";

  const views = root.GameViews = root.GameViews || {};
  const LANE = 60;
  const TWIST = 34;
  const STREET = 40;
  const GLASS = { r: ["#e0574c", "M5 2 8 8H2z"], b: ["#4a8fd6", "M2 2h6v6H2z"], y: ["#f3c53c", "M5 1.8 8.2 5 5 8.2 1.8 5z"], g: ["#5fae4f", "M5 2a3 3 0 1 0 .01 0z"] };

  function svg(width, height, className, content) {
    return `<svg class="${className}" viewBox="0 0 ${width} ${height}" aria-hidden="true">${content}</svg>`;
  }

  // A light border around each thread shows which one passes over the other.
  function threadPart(from, to, top) {
    const x = LANE / 2 + from * LANE;
    const end = LANE / 2 + to * LANE;
    const path = `M${x} ${top}C${x} ${top + TWIST / 2} ${end} ${top + TWIST / 2} ${end} ${top + TWIST}`;
    return `<path class="thread-border" d="${path}"/><path class="thread" d="${path}"/>`;
  }

  // twists: at each level, the two threads of lanes n and n + 1 change places.
  function threads(scene) {
    const lanes = scene.ends.map(function (unused, lane) { return lane; });
    const bottom = 26 + scene.twists.length * TWIST;
    const parts = scene.twists.map(function (left, level) {
      const top = 26 + level * TWIST;
      const straight = lanes.filter(function (lane) { return lane !== left && lane !== left + 1; }).map(function (lane) { return threadPart(lane, lane, top); });
      const pair = [threadPart(left, left + 1, top), threadPart(left + 1, left, top)];
      return straight.concat(level % 2 ? pair.reverse() : pair).join("");
    }).join("");
    const label = function (text, lane, y) { return `<text x="${LANE / 2 + lane * LANE}" y="${y}">${text}</text>`; };
    return svg(lanes.length * LANE, bottom + 34, "riddle-drawing riddle-threads",
      parts + scene.starts.map(function (text, lane) { return label(text, lane, 19); }).join("") + scene.ends.map(function (text, lane) { return label(text, lane, bottom + 26); }).join(""));
  }

  function streets(scene) {
    const width = scene.columns * STREET;
    const height = scene.rows * STREET;
    const middle = function (index) { return STREET / 2 + index * STREET; };
    const lines = Array.from({ length: scene.rows }, function (unused, row) { return `M0 ${middle(row)}H${width}`; })
      .concat(Array.from({ length: scene.columns }, function (unused, column) { return `M${middle(column)} 0V${height}`; })).join("");
    const houses = scene.houses.map(function (house) {
      return `<circle cx="${middle(house.at[0])}" cy="${middle(house.at[1])}" r="13"/><text x="${middle(house.at[0])}" y="${middle(house.at[1]) + 6}">${house.name}</text>`;
    }).join("");
    return svg(width, height + 26, "riddle-drawing riddle-streets", `<rect width="${width}" height="${height}" rx="8"/><path class="street" d="${lines}M${middle(scene.start)} ${height}v10"/>${houses}
      <path class="street-arrow" d="M${middle(scene.start)} ${height + 6}v-16m-6 6 6-6 6 6"/><text x="${middle(scene.start) + 24}" y="${height + 20}">🐾</text>`);
  }

  function cat(drawing) {
    const ears = drawing.ears === "pointy" ? "M30 34 28 8 48 24zM70 34 72 8 52 24z" : "M29 34a11 11 0 1 1 17-13zM71 34a11 11 0 1 0-17-13z";
    const flip = drawing.tail === "left" ? ' transform="translate(100 0) scale(-1 1)"' : "";
    const face = drawing.shadow ? "" : '<path class="cat-face" d="M40 36v5M60 36v5M46 47q4 4 4 0q0 4 4 0"/>';
    const hat = drawing.hat ? `<path class="cat-hat" d="M36 19 50 -6 64 19z"/>` : "";
    return `<svg class="riddle-drawing riddle-cat-drawing ${drawing.shadow ? "is-shadow" : ""}" viewBox="0 -8 100 112" aria-hidden="true">
      <path class="cat-tail" d="M66 92C96 92 94 66 84 56"${flip}/><path d="${ears}"/><circle cx="50" cy="38" r="23"/><path d="M28 98C24 70 36 56 50 56S76 70 72 98z"/>${hat}${face}</svg>`;
  }

  // Each colour also has its own shape, for those who do not tell the colours apart.
  function glass(drawing) {
    const panes = drawing.rows.flatMap(function (row, y) {
      return row.split("").map(function (code, x) {
        const pane = GLASS[code];
        return pane ? `<g transform="translate(${x * 10} ${y * 10})"><rect width="10" height="10" fill="${pane[0]}"/><path d="${pane[1]}"/></g>`
          : `<rect class="glass-hole" x="${x * 10}" y="${y * 10}" width="10" height="10"/>`;
      });
    }).join("");
    return svg(drawing.rows[0].length * 10, drawing.rows.length * 10, "riddle-drawing riddle-glass", panes);
  }

  function stamp(drawing) {
    const dots = drawing.rows.flatMap(function (row, y) {
      return row.split("").map(function (code, x) { return code === "#" ? `<rect x="${x * 10 + 8}" y="${y * 10 + 8}" width="10.3" height="10.3"/>` : ""; });
    }).join("");
    return svg(drawing.rows[0].length * 10 + 16, drawing.rows.length * 10 + 16, "riddle-drawing riddle-stamp" + (drawing.print ? " is-print" : ""), dots);
  }

  const DRAWINGS = { threads: threads, streets: streets, cat: cat, glass: glass, stamp: stamp };

  views.riddleDrawing = function (drawing) {
    return DRAWINGS[drawing.kind](drawing);
  };
})(window);
