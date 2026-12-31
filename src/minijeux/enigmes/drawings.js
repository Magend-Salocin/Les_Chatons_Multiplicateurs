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

  // The salon, drawn twice: each object receives what it shows on this side. Coordinates are those of its zone.
  const FURNITURE = {
    window: function (view) {
      const sky = view === "lune" ? ["#3f4f86", '<path d="M13 5a6 6 0 1 0 4 10 7 7 0 0 1-4-10z" fill="#ffe9a8"/>'] : ["#a9dcf5", '<circle cx="11" cy="11" r="5" fill="#ffd34d"/>'];
      return `<rect x="1" y="1" width="20" height="20" rx="2" fill="${sky[0]}"/>${sky[1]}<path class="room-wood" d="M1 1h20v20H1zM11 1v20M1 11h20"/>`;
    },
    clock: function (view) {
      return `<circle class="room-line" cx="8" cy="8" r="7" fill="#fffdf6"/><path class="room-line" d="M8 8V3M8 8h${view === "trois heures" ? 4 : -4}"/>`;
    },
    frame: function () {
      return '<rect class="room-wood" x="1" y="1" width="18" height="14" fill="#cfe9f5"/><path d="M4 8c3-5 8-4 9 0-1 4-6 5-9 0zM12 8l4-3v6z" fill="#e8923a"/>';
    },
    lantern: function (view) {
      return `<path class="room-line" d="M9 0v5"/><path class="room-line" d="M4 8 9 4l5 4v11H4z" fill="${view === "allumée" ? "#ffd34d" : "#8a8094"}"/><path class="room-line" d="M3 19h12"/>`;
    },
    shelf: function (view) {
      const colours = ["#e0574c", "#4a8fd6", "#5fae4f", "#f3c53c", "#8b5cc7"].slice(0, view === "cinq livres" ? 5 : 4);
      return colours.map(function (colour, index) { return `<rect class="room-thin" x="${2 + index * 4}" y="${index % 2 ? 3 : 1}" width="4" height="${index % 2 ? 12 : 14}" fill="${colour}"/>`; }).join("") + '<path class="room-wood" d="M0 16h24"/>';
    },
    cat: function (view) {
      const flip = view === "queue à droite" ? "" : ' transform="translate(28 0) scale(-1 1)"';
      return `<path d="M20 28c7 0 6-9 3-12"${flip} fill="none" stroke="#e8923a" stroke-width="3" stroke-linecap="round"/><path d="M7 8 7 0l6 4zM21 8l0-8-6 4z" fill="#e8923a"/><circle cx="14" cy="9" r="7.5" fill="#e8923a"/><path d="M6 30c0-9 3-14 8-14s8 5 8 14z" fill="#e8923a"/><path class="room-line" d="M11 8v1.5M17 8v1.5M12.5 12q1.5 1.5 1.5 0q0 1.5 1.5 0"/>`;
    },
    plant: function (view) {
      const flower = view === "avec une fleur" ? '<circle cx="10" cy="4" r="3.5" fill="#e46a8f"/><circle cx="10" cy="4" r="1.3" fill="#ffd34d"/>' : "";
      return `<path d="M10 16V5" stroke="#3f8a3a" stroke-width="1.5"/><path d="M10 16C3 15 2 9 3 7c5 1 7 5 7 9zM10 16c7-1 8-7 7-9-5 1-7 5-7 9z" fill="#5fae4f"/>${flower}<path class="room-line" d="M4 16h12l-2 8H6z" fill="#c9743c"/>`;
    },
    yarn: function (view) {
      return `<path d="${view === "fil à droite" ? "M10 14q4 2 6-1" : "M9 4q1-4 5-3"}" fill="none" stroke="#b8453a" stroke-width="1.3" stroke-linecap="round"/><circle cx="8" cy="9" r="6" fill="#e0574c"/><path d="M4 6q4 1 7 7M3 9q4 0 5 6M8 3q3 2 5 7" fill="none" stroke="#8f2c25" stroke-width=".8"/>`;
    },
    rug: function () {
      return '<ellipse class="room-line" cx="18" cy="7" rx="17" ry="6" fill="#8b5cc7"/><path d="M8 3v8M18 1.500v11M28 3v8" stroke="#ffe9a8" stroke-width="1.5"/>';
    },
    bowl: function () {
      return '<path d="M3 8q4.5-5 9 0z" fill="#a5673a"/><path class="room-line" d="M1 8h13l-2 6H3z" fill="#4a8fd6"/>';
    },
    mouse: function () {
      return '<path d="M12 13q3 0 2-4" fill="none" stroke="#8a8094" stroke-width="1"/><circle cx="4" cy="4" r="2.5" fill="#a79db2"/><circle cx="10" cy="4" r="2.5" fill="#a79db2"/><ellipse cx="7" cy="9" rx="5" ry="5" fill="#a79db2"/><path class="room-line" d="M5.5 7.500v.5M8.5 7.500v.5"/><circle cx="7" cy="10" r=".8" fill="#e46a8f"/>';
    }
  };

  function room(drawing) {
    return svg(100, 72, "riddle-drawing riddle-room-drawing", '<rect width="100" height="52" fill="#f6e3bf"/><rect y="52" width="100" height="20" fill="#d9a873"/><path class="room-wood" d="M0 52h100"/>'
      + drawing.objects.map(function (object) { return `<g transform="translate(${object.at[0]} ${object.at[1]})">${FURNITURE[object.id](object.views[drawing.side])}</g>`; }).join(""));
  }

  const DRAWINGS = { threads: threads, streets: streets, cat: cat, glass: glass, stamp: stamp, room: room };

  views.riddleDrawing = function (drawing) {
    return DRAWINGS[drawing.kind](drawing);
  };
})(window);
