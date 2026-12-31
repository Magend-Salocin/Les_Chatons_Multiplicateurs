// Pluie de Croquettes: draws the bowl, its croquettes and the cat that eats the full rows, in a canvas.
(function (root) {
  "use strict";

  // One recipe per shape: its color and the form of its croquettes, so that colors are never the only clue.
  const CROQUETTES = {
    I: { fill: "#57b3d6", edge: "#22708f", form: "fish" },
    J: { fill: "#6d8ff0", edge: "#3450a8", form: "cross" },
    L: { fill: "#f59a3e", edge: "#a85a10", form: "triangle" },
    O: { fill: "#f7cf45", edge: "#a67c0c", form: "ring" },
    S: { fill: "#79c653", edge: "#3b7a20", form: "leaf" },
    T: { fill: "#c07be0", edge: "#74389a", form: "star" },
    Z: { fill: "#f0705f", edge: "#a32c22", form: "heart" },
    X: { fill: "#6b5546", edge: "#362820", form: "burnt" }
  };
  const PORES = [[-0.3, -0.12], [0.24, -0.26], [0.05, 0.22], [-0.2, 0.36], [0.36, 0.16]];
  const sprites = {};

  // Each form is drawn around 0, inside a square from -1 to 1.
  const FORMS = {
    fish: function (pen) {
      pen.moveTo(0.42, 0);
      pen.bezierCurveTo(0.1, -0.95, -0.95, -0.75, -0.95, 0);
      pen.bezierCurveTo(-0.95, 0.75, 0.1, 0.95, 0.42, 0);
      pen.moveTo(0.2, 0);
      pen.lineTo(0.95, -0.68);
      pen.quadraticCurveTo(0.72, 0, 0.95, 0.68);
      pen.closePath();
    },
    cross: function (pen) {
      [[0, -0.52], [0.52, 0], [0, 0.52], [-0.52, 0]].forEach(function (center) {
        pen.moveTo(center[0] + 0.42, center[1]);
        pen.arc(center[0], center[1], 0.42, 0, Math.PI * 2);
      });
      pen.rect(-0.45, -0.45, 0.9, 0.9);
    },
    triangle: function (pen) {
      pen.moveTo(0, -0.92);
      pen.quadraticCurveTo(0.2, -0.9, 0.9, 0.5);
      pen.quadraticCurveTo(1, 0.86, 0.6, 0.86);
      pen.lineTo(-0.6, 0.86);
      pen.quadraticCurveTo(-1, 0.86, -0.9, 0.5);
      pen.quadraticCurveTo(-0.2, -0.9, 0, -0.92);
    },
    ring: function (pen) {
      pen.arc(0, 0, 0.92, 0, Math.PI * 2);
      pen.moveTo(0.26, 0);
      pen.arc(0, 0, 0.26, 0, Math.PI * 2, true);
    },
    leaf: function (pen) {
      pen.moveTo(-0.88, 0.88);
      pen.bezierCurveTo(-1.05, -0.5, -0.2, -0.95, 0.9, -0.9);
      pen.bezierCurveTo(0.98, 0.3, 0.5, 1.02, -0.88, 0.88);
    },
    star: function (pen) {
      for (let i = 0; i < 10; i += 1) {
        const radius = i % 2 ? 0.55 : 1;
        const angle = -Math.PI / 2 + i * Math.PI / 5;
        pen.lineTo(Math.cos(angle) * radius, Math.sin(angle) * radius + 0.06);
      }
      pen.closePath();
    },
    heart: function (pen) {
      pen.moveTo(0, 0.92);
      pen.bezierCurveTo(-1.5, -0.1, -0.8, -1.25, 0, -0.5);
      pen.bezierCurveTo(0.8, -1.25, 1.5, -0.1, 0, 0.92);
    },
    burnt: function (pen) {
      for (let i = 0; i < 9; i += 1) {
        const radius = i % 2 ? 0.8 : 0.96;
        const angle = i * Math.PI * 2 / 9;
        pen.lineTo(Math.cos(angle) * radius, Math.sin(angle) * radius);
      }
      pen.closePath();
    }
  };

  // Drawn once per croquette and per size, then copied.
  function sprite(id, size) {
    const key = id + ":" + size;
    if (sprites[key]) return sprites[key];
    const recipe = CROQUETTES[id];
    const canvas = root.document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const pen = canvas.getContext("2d");
    pen.fillStyle = recipe.edge;
    pen.globalAlpha = 0.3;
    pen.fillRect(size * 0.03, size * 0.03, size * 0.94, size * 0.94);
    pen.globalAlpha = 1;
    pen.translate(size / 2, size / 2);
    pen.scale(size * 0.44, size * 0.44);
    pen.lineJoin = "round";
    pen.beginPath();
    FORMS[recipe.form](pen);
    pen.lineWidth = 0.24;
    pen.strokeStyle = recipe.edge;
    pen.stroke();
    pen.fillStyle = recipe.fill;
    pen.fill();
    pen.clip();
    pen.fillStyle = "rgba(255, 255, 255, .32)";
    pen.beginPath();
    pen.ellipse(-0.25, -0.55, 0.75, 0.36, -0.35, 0, Math.PI * 2);
    pen.fill();
    pen.fillStyle = recipe.edge;
    pen.globalAlpha = 0.6;
    PORES.forEach(function (pore) {
      pen.beginPath();
      pen.arc(pore[0], pore[1], 0.075, 0, Math.PI * 2);
      pen.fill();
    });
    sprites[key] = canvas;
    return canvas;
  }

  // Matches the canvas to its size on screen; answers its pen, cleared, or null while it is hidden.
  function preparePen(canvas) {
    const ratio = Math.min(3, root.devicePixelRatio || 1);
    const width = Math.round(canvas.clientWidth * ratio);
    const height = Math.round(canvas.clientHeight * ratio);
    if (!width || !height) return null;
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    const pen = canvas.getContext("2d");
    pen.clearRect(0, 0, width, height);
    return pen;
  }

  function drawBackground(pen, cell, rules) {
    pen.fillStyle = "rgba(255, 255, 255, .05)";
    for (let x = 0; x < rules.COLS; x += 2) pen.fillRect(x * cell, 0, cell, pen.canvas.height);
    pen.strokeStyle = "rgba(255, 255, 255, .07)";
    pen.lineWidth = 1;
    pen.beginPath();
    for (let y = 1; y < rules.ROWS - rules.HIDDEN_ROWS; y += 1) {
      pen.moveTo(0, Math.round(y * cell) + 0.5);
      pen.lineTo(pen.canvas.width, Math.round(y * cell) + 0.5);
    }
    pen.stroke();
  }

  // The child's kitten, as tall as the rows it eats and a little more.
  function drawOwnCat(pen, cell, rows, rules, x, frames) {
    const top = Math.min.apply(null, rows) - rules.HIDDEN_ROWS;
    const bottom = Math.max.apply(null, rows) - rules.HIDDEN_ROWS + 1;
    const height = (bottom - top + 1.4) * cell;
    const width = height * frames[0].width / frames[0].height;
    pen.drawImage(frames[Math.floor(x * 1.5) % frames.length], x * cell - width / 2, bottom * cell - height * 0.97, width, height);
  }

  // The cat runs along the full rows: what is behind it has been eaten. kittenFrames: see drawBoard.
  function drawEatenRows(pen, cell, run, rules, still, kittenFrames) {
    const own = kittenFrames && kittenFrames.every(function (frame) { return frame.isReady; });
    const done = 1 - Math.max(0, run.clearing.left) / rules.CLEAR_TIME;
    const cat = done * (rules.COLS + 1);
    run.clearing.rows.forEach(function (row) {
      const y = (row - rules.HIDDEN_ROWS) * cell;
      pen.fillStyle = "rgba(255, 246, 200, .35)";
      pen.fillRect(0, y, pen.canvas.width, cell);
      run.grid[row].forEach(function (id, x) {
        if (!still && x < cat - 0.5) return;
        pen.globalAlpha = still ? 1 - done : 1;
        pen.drawImage(sprite(id, Math.ceil(cell)), x * cell, y, cell, cell);
      });
      pen.globalAlpha = 1;
      if (still || own) return;
      pen.fillStyle = "#000";
      pen.font = cell * 1.15 + "px serif";
      pen.textAlign = "center";
      pen.textBaseline = "middle";
      pen.fillText("🐱", (cat - 0.5) * cell, y + cell * 0.55);
    });
    if (own && !still) drawOwnCat(pen, cell, run.clearing.rows, rules, Math.max(0, cat - 0.5), kittenFrames);
  }

  // still: the device asks for fewer animations. kittenFrames: a stride of the child's kitten (KittenSprites.runFrames), or null.
  function drawBoard(canvas, run, rules, still, kittenFrames) {
    const pen = preparePen(canvas);
    if (!pen) return;
    const cell = canvas.width / rules.COLS;
    const size = Math.ceil(cell);
    drawBackground(pen, cell, rules);
    const eaten = run.clearing ? run.clearing.rows : [];
    run.grid.forEach(function (row, y) {
      if (y < rules.HIDDEN_ROWS || eaten.indexOf(y) !== -1) return;
      row.forEach(function (id, x) {
        if (id) pen.drawImage(sprite(id, size), x * cell, (y - rules.HIDDEN_ROWS) * cell, cell, cell);
      });
    });
    if (run.clearing) drawEatenRows(pen, cell, run, rules, still, kittenFrames);
    if (!run.piece) return;
    pen.strokeStyle = CROQUETTES[run.piece.shape].fill;
    pen.lineWidth = Math.max(1.5, cell * 0.08);
    pen.setLineDash([cell * 0.18, cell * 0.12]);
    rules.pieceCells(rules.landingPiece(run)).forEach(function (place) {
      pen.strokeRect((place.x + 0.12) * cell, (place.y - rules.HIDDEN_ROWS + 0.12) * cell, cell * 0.76, cell * 0.76);
    });
    pen.setLineDash([]);
    rules.pieceCells(run.piece).forEach(function (place) {
      pen.drawImage(sprite(run.piece.shape, size), place.x * cell, (place.y - rules.HIDDEN_ROWS) * cell, cell, cell);
    });
  }

  // Shapes one under the other, each centered in its own part of the canvas: the shape put aside, or the next ones.
  function drawShapes(canvas, shapes, slots, rules, faded) {
    const pen = preparePen(canvas);
    if (!pen) return;
    const part = canvas.height / slots;
    const cell = Math.floor(Math.min(canvas.width / 4.3, part / 2.6));
    pen.globalAlpha = faded ? 0.4 : 1;
    shapes.forEach(function (shape, index) {
      const cells = rules.shapeCells(shape, 0);
      const right = Math.max.apply(null, cells.map(function (place) { return place[0]; })) + 1;
      const top = Math.min.apply(null, cells.map(function (place) { return place[1]; }));
      const bottom = Math.max.apply(null, cells.map(function (place) { return place[1]; })) + 1;
      const left = (canvas.width - right * cell) / 2;
      const up = part * index + (part - (bottom - top) * cell) / 2;
      cells.forEach(function (place) { pen.drawImage(sprite(shape, cell), left + place[0] * cell, up + (place[1] - top) * cell); });
    });
    pen.globalAlpha = 1;
  }

  root.GameCroquettesBoard = { CROQUETTES: CROQUETTES, drawBoard: drawBoard, drawShapes: drawShapes };
})(window);
