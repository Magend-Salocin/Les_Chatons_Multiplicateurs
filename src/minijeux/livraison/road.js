// Livraison de croquettes: the road drawn on a canvas, the courier and the effects (dust, sparks, shake, floating words).
// The rules only know lanes and positions; everything here is picture. Effects are dropped when motion is reduced.
(function (root) {
  "use strict";

  const LANE_START = 0.29;
  const LANE_STEP = 0.21;
  const ROAD_LEFT = 0.185;
  const SCENERY_GAP = 118;
  const SCENERY_COLUMN = 110;
  // The road is drawn for a phone, then enlarged or reduced. On a wide screen it stays in the middle of the meadow.
  const DRAWN_WIDTH = 400;
  const ROAD_RATIO = 0.95;
  const INK = "#4a2e1b";

  // Ground, road and what stands along it. Each round belongs to one of these places.
  const THEMES = {
    village: { ground: "#a5d684", dark: "#8fc56f", road: "#e2c08d", edge: "#b98d57", line: "#fff3d6", scenery: ["house", "tree", "hay", "house", "bush"] },
    orchard: { ground: "#9fd37c", dark: "#86c065", road: "#dcb983", edge: "#b0844f", line: "#fff3d6", scenery: ["apple", "bush", "apple", "hay", "apple"] },
    hills: { ground: "#b5d79a", dark: "#9cc47f", road: "#cfc3ae", edge: "#9d9079", line: "#ffffff", scenery: ["rock", "pine", "mill", "bush", "pine"] },
    forest: { ground: "#6fae6b", dark: "#5b9a5a", road: "#b99b6e", edge: "#8a6d45", line: "#efe0b8", scenery: ["pine", "mushroom", "tree", "pine", "bush"] }
  };
  const LEVEL_THEMES = { verger: "orchard", ferme: "orchard", pont: "hills", colline: "hills", "grand-moulin": "hills", "sentier-fougeres": "forest", "pont-racines": "forest" };
  const HOUSE_COLORS = [["#f7d9a8", "#d8513f"], ["#cfe6f2", "#4f7fb8"], ["#f6cfc4", "#a5573b"]];

  function reducedMotion() {
    return !root.GameFx || root.GameFx.reducedMotion();
  }

  function laneX(W, lane) {
    return W * (LANE_START + lane * LANE_STEP);
  }

  // Sharp on every screen: the canvas has as many pixels as the device shows.
  function fitCanvas(canvas) {
    const ratio = Math.min(root.devicePixelRatio || 1, 2);
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (canvas.width !== Math.round(width * ratio) || canvas.height !== Math.round(height * ratio)) {
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
    }
    const g = canvas.getContext("2d");
    g.setTransform(ratio, 0, 0, ratio, 0, 0);
    return { g: g, W: width, H: height };
  }

  // Shapes: filled, then outlined like the rest of the game's pictures.
  function paint(g, fill, width) {
    g.fillStyle = fill;
    g.fill();
    if (width === 0) return;
    g.strokeStyle = INK;
    g.lineWidth = width || 2;
    g.lineJoin = "round";
    g.stroke();
  }
  function circle(g, x, y, radius, fill, width) {
    g.beginPath();
    g.arc(x, y, radius, 0, Math.PI * 2);
    paint(g, fill, width);
  }
  function oval(g, x, y, rx, ry, fill, width) {
    g.beginPath();
    g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    paint(g, fill, width);
  }
  function box(g, x, y, w, h, radius, fill, width) {
    g.beginPath();
    g.roundRect(x, y, w, h, radius);
    paint(g, fill, width);
  }
  function polygon(g, points, fill, width) {
    g.beginPath();
    points.forEach(function (point, index) { g[index ? "lineTo" : "moveTo"](point[0], point[1]); });
    g.closePath();
    paint(g, fill, width);
  }
  function shadow(g, y, rx) {
    oval(g, 0, y, rx, rx * 0.3, "rgba(60,40,20,.22)", 0);
  }

  const SCENERY = {
    house: function (g, variant) {
      const colors = HOUSE_COLORS[variant % HOUSE_COLORS.length];
      shadow(g, 25, 28);
      box(g, -21, -12, 42, 36, 4, colors[0]);
      polygon(g, [[-28, -10], [0, -36], [28, -10]], colors[1]);
      box(g, -6, 6, 12, 18, [6, 6, 0, 0], "#8a5a33");
      box(g, 9, -4, 9, 9, 2, "#fff3b8");
      box(g, -18, -4, 9, 9, 2, "#fff3b8");
    },
    tree: function (g) {
      shadow(g, 24, 20);
      box(g, -4, 4, 8, 20, 2, "#9a6a3c");
      circle(g, 0, -10, 20, "#69b257");
      circle(g, -6, -16, 7, "#8bcb72", 0);
    },
    apple: function (g) {
      SCENERY.tree(g);
      [[-9, -4], [8, -14], [6, 2], [-3, -20]].forEach(function (spot) { circle(g, spot[0], spot[1], 3.4, "#e4473a", 1.2); });
    },
    pine: function (g) {
      shadow(g, 24, 18);
      box(g, -3, 12, 6, 12, 1, "#8a5a33");
      polygon(g, [[-19, 14], [0, -14], [19, 14]], "#3f8a55");
      polygon(g, [[-14, -4], [0, -32], [14, -4]], "#53a368");
    },
    bush: function (g) {
      shadow(g, 14, 22);
      oval(g, 0, 4, 21, 13, "#5fae52");
      [[-9, 1], [2, -4], [10, 4]].forEach(function (spot) { circle(g, spot[0], spot[1], 2.6, "#ff9ec0", 0); });
    },
    hay: function (g) {
      shadow(g, 17, 22);
      box(g, -20, -12, 40, 28, 13, "#f0c958");
      oval(g, 0, 2, 9, 11, "#dcae3c", 1.5);
    },
    rock: function (g) {
      shadow(g, 14, 22);
      polygon(g, [[-20, 14], [-13, -9], [3, -15], [18, -2], [20, 14]], "#b7b2ae");
    },
    mushroom: function (g) {
      shadow(g, 18, 15);
      box(g, -6, 0, 12, 18, 4, "#fff3dc");
      g.beginPath();
      g.arc(0, 2, 17, Math.PI, 0);
      g.closePath();
      paint(g, "#e4573f");
      [[-8, -5], [4, -9], [9, -3]].forEach(function (spot) { circle(g, spot[0], spot[1], 2.6, "#fff", 0); });
    },
    mill: function (g, variant, time) {
      shadow(g, 27, 22);
      polygon(g, [[-15, 26], [-10, -14], [10, -14], [15, 26]], "#fff0d4");
      polygon(g, [[-13, -13], [0, -28], [13, -13]], "#d8513f");
      g.save();
      g.translate(0, -12);
      g.rotate(time * 0.9);
      for (let i = 0; i < 4; i += 1) {
        g.rotate(Math.PI / 2);
        box(g, -3.500, -28, 7, 26, 2, "#ffffff", 1.5);
      }
      g.restore();
    }
  };

  // margin: meadow visible on each side of the W pixels of the road and its edges.
  function drawGround(g, W, H, margin, distance, theme, time) {
    g.fillStyle = theme.ground;
    g.fillRect(-margin, 0, W + margin * 2, H);
    // Darker bands of grass give the speed of the road.
    g.fillStyle = theme.dark;
    for (let y = distance % 80 - 80; y < H; y += 80) g.fillRect(-margin, y, W + margin * 2, 40);
    const left = W * ROAD_LEFT;
    const width = W * (1 - ROAD_LEFT * 2);
    g.fillStyle = theme.edge;
    g.fillRect(left - 6, 0, width + 12, H);
    g.fillStyle = theme.road;
    g.fillRect(left, 0, width, H);
    // Pebbles, always at the same place of the road.
    g.fillStyle = theme.edge;
    const first = Math.floor(distance / 46);
    for (let i = first - Math.ceil(H / 46) - 1; i <= first + 1; i += 1) {
      const y = distance - i * 46;
      const x = left + width * (Math.abs(i * 37) % 97) / 97;
      g.beginPath();
      g.ellipse(x, y, 3, 2, 0, 0, Math.PI * 2);
      g.fill();
    }
    g.strokeStyle = theme.line;
    g.lineWidth = 4;
    g.lineCap = "round";
    g.setLineDash([18, 22]);
    g.lineDashOffset = -distance;
    g.beginPath();
    [0.5, 1.5].forEach(function (lane) {
      g.moveTo(laneX(W, lane), -40);
      g.lineTo(laneX(W, lane), H);
    });
    g.stroke();
    g.setLineDash([]);
    // Scenery: one item per slot in each column, chosen from its number, so nothing overlaps or changes on the way.
    const columns = [];
    for (let out = 0; out * SCENERY_COLUMN < margin + SCENERY_COLUMN / 2; out += 1) {
      columns.push({ x: W * 0.085 - out * SCENERY_COLUMN, side: out * 2 }, { x: W * 0.915 + out * SCENERY_COLUMN, side: out * 2 + 1 });
    }
    columns.forEach(function (column) {
      const side = column.side;
      const offset = (side + (side >> 1)) % 2 * SCENERY_GAP * 0.5;
      const slot = Math.floor((distance + offset) / SCENERY_GAP);
      for (let i = slot + 1; i >= slot - Math.ceil(H / SCENERY_GAP) - 1; i -= 1) {
        const number = Math.abs(i * 7 + side * 3);
        g.save();
        g.translate(column.x, distance + offset - i * SCENERY_GAP);
        SCENERY[theme.scenery[number % theme.scenery.length]](g, number, time);
        g.restore();
      }
    });
  }

  const THINGS = {
    parcel: function (g, object, time) {
      const bounce = Math.sin(time * 5 + object.lane) * 1.5;
      shadow(g, 23, 27);
      g.translate(0, bounce);
      box(g, -27, -20, 54, 42, 6, "#e3a35c", 2.5);
      g.fillStyle = "#d8513f";
      g.fillRect(-4, -19, 8, 7);
      oval(g, -7, -23, 7, 4.500, "#e9564a", 1.5);
      oval(g, 7, -23, 7, 4.500, "#e9564a", 1.5);
      box(g, -22, -12, 44, 28, 6, "#fff8e6", 1.5);
      g.fillStyle = INK;
      g.font = "900 21px ui-rounded, 'Trebuchet MS', system-ui, sans-serif";
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillText(String(object.value), 0, 3);
    },
    croquette: function (g, object, time) {
      shadow(g, 16, 13);
      g.translate(0, Math.sin(time * 6 + object.lane * 2) * 2.5);
      polygon(g, [[8, 0], [19, -9], [19, 9]], "#eda63a");
      oval(g, 0, 0, 14, 10, "#ffcf58");
      circle(g, -6, -2, 1.8, INK, 0);
      oval(g, 0, -5, 6, 2, "rgba(255,255,255,.7)", 0);
    },
    mouse: function (g, object, time) {
      const step = Math.sin(time * 14) * 2;
      shadow(g, 15, 16);
      g.strokeStyle = "#e2938c";
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(0, -12);
      g.quadraticCurveTo(step * 5, -22, step * 3, -29);
      g.stroke();
      circle(g, -11, -5, 7, "#a7abc0");
      circle(g, 11, -5, 7, "#a7abc0");
      circle(g, -11, -5, 3.500, "#ffd1cb", 0);
      circle(g, 11, -5, 3.500, "#ffd1cb", 0);
      oval(g, 0, 3 + step * 0.3, 14, 13, "#a7abc0");
      circle(g, -5, 2, 2.200, INK, 0);
      circle(g, 5, 2, 2.200, INK, 0);
      circle(g, 0, 8, 2.200, "#e2736e", 0);
    },
    puddle: function (g, object, time) {
      oval(g, 0, 0, 25, 12, "#5fb3dc");
      oval(g, -7, -3, 8, 2.500, "rgba(255,255,255,.75)", 0);
      g.strokeStyle = "rgba(255,255,255,.6)";
      g.lineWidth = 1.5;
      g.beginPath();
      g.ellipse(4, 2, 5 + (time * 6) % 9, 2 + (time * 2.4) % 3.600, 0, 0, Math.PI * 2);
      g.stroke();
    }
  };

  // The kitten dressed by the child, seen from behind. frames: one stride (KittenSprites.runFrames).
  function drawOwnCat(g, x, y, time, lean, turbo, frames) {
    const strides = time * (turbo ? 26 : 17) / (Math.PI * 2);
    const height = 104;
    g.save();
    g.translate(x, y + 33);
    shadow(g, -3, 26);
    g.rotate(lean);
    g.drawImage(frames[Math.floor(strides * frames.length) % frames.length], -height * 0.387, -height * 0.96, height * 0.806, height);
    g.restore();
  }

  // The courier, seen from behind: legs that run, a tail, a bag with a parcel, a cap and a scarf in the wind.
  function drawCat(g, x, y, time, lean, turbo) {
    const stride = Math.sin(time * (turbo ? 26 : 17));
    const fur = "#ef9a45";
    g.save();
    g.translate(x, y);
    shadow(g, 30, 24);
    g.rotate(lean);
    g.translate(0, -Math.abs(stride) * 3);
    g.strokeStyle = INK;
    g.lineCap = "round";
    g.lineWidth = 10;
    g.beginPath();
    g.moveTo(9, 18);
    g.quadraticCurveTo(30, 18, 27 + stride * 4, -2);
    g.stroke();
    g.strokeStyle = fur;
    g.lineWidth = 6;
    g.stroke();
    oval(g, -9, 25 + stride * 5, 6, 8, "#fff1dc");
    oval(g, 9, 25 - stride * 5, 6, 8, "#fff1dc");
    oval(g, 0, 9, 17, 19, fur);
    box(g, -14, -1, 28, 22, 6, "#5b9a54");
    box(g, -8, -8, 16, 12, 3, "#e3a35c", 1.5);
    box(g, -4, 9, 8, 6, 2, "#ffd34d", 1.5);
    polygon(g, [[-16, -20], [-17, -40], [-3, -29]], fur);
    polygon(g, [[16, -20], [17, -40], [3, -29]], fur);
    circle(g, 0, -17, 18, fur);
    g.beginPath();
    g.arc(0, -19, 17, Math.PI * 0.98, Math.PI * 0.02);
    g.closePath();
    paint(g, "#5b9a54");
    polygon(g, [[-12, -5], [12, -5], [15, 1], [-15, 1]], "#ffce3d");
    polygon(g, [[10, -3], [27 + stride * 3, 3 + stride * 3], [22, 10 + stride * 3]], "#ffce3d");
    g.restore();
  }

  // Effects of each run: particles, words and shake. They live beside the run, not in it.
  const effects = new WeakMap();
  function effectsOf(run) {
    if (!effects.has(run)) effects.set(run, { particles: [], words: [], shake: 0, time: null, dust: 0 });
    return effects.get(run);
  }

  function addParticles(fx, x, y, colors, count, speed) {
    for (let i = 0; i < count; i += 1) {
      const angle = Math.random() * Math.PI * 2;
      const force = speed * (0.4 + Math.random() * 0.6);
      fx.particles.push({ x: x, y: y, vx: Math.cos(angle) * force, vy: Math.sin(angle) * force - speed * 0.3, life: 0.7, age: 0, size: 3 + Math.random() * 4, color: colors[i % colors.length] });
    }
  }

  // What the kitten just touched. x is given in lanes and turned into pixels when drawn.
  function addEvent(run, event, rules) {
    if (reducedMotion()) return;
    const fx = effectsOf(run);
    const at = { x: run.x, y: rules.PLAYER_Y - 0.06 };
    if (event.type === "delivered") {
      addParticles(fx, at.x, at.y, ["#ffd34d", "#6cc05a", "#fff", "#e9564a"], 26, 1);
      fx.words.push({ x: at.x, y: at.y, age: 0, text: event.combo > 1 ? "Série × " + event.combo + " !" : "Livré !", color: "#2e6b16" });
    } else if (event.type === "croquette") {
      addParticles(fx, at.x, at.y, ["#ffcf58", "#fff"], 9, 0.6);
      fx.words.push({ x: at.x, y: at.y, age: 0, text: "+1", color: "#a86a00" });
    } else if (event.type === "wrong" || event.type === "bump") {
      addParticles(fx, at.x, at.y, event.obstacle === "puddle" ? ["#5fb3dc", "#bfe6f7"] : ["#b98d57", "#8a6d58"], 16, 0.8);
      fx.words.push({ x: at.x, y: at.y, age: 0, text: "−" + rules.PENALTY + " s", color: "#c0392b" });
      fx.shake = 0.35;
    } else if (event.type === "dodge") {
      addParticles(fx, at.x, at.y, ["#ffdc70", "#fff"], 12, 0.9);
    }
  }

  function stepEffects(fx, run, rules) {
    const dt = fx.time === null ? 0 : Math.max(0, Math.min(0.05, run.distanceTime - fx.time));
    fx.time = run.distanceTime;
    fx.shake = Math.max(0, fx.shake - dt);
    fx.dust += dt;
    if (fx.dust > (run.turbo > 0 ? 0.03 : 0.09)) {
      fx.dust = 0;
      fx.particles.push({ x: run.x + (Math.random() - 0.5) * 0.2, y: rules.PLAYER_Y + 0.06, vx: 0, vy: 0.5, life: 0.45, age: 0, size: 4 + Math.random() * 4, color: run.turbo > 0 ? "#ffdc70" : "rgba(255,248,230,.75)" });
    }
    [fx.particles, fx.words].forEach(function (list) { list.forEach(function (item) { item.age += dt; }); });
    fx.particles = fx.particles.filter(function (item) { return item.age < item.life; });
    fx.words = fx.words.filter(function (item) { return item.age < 0.9; });
  }

  function drawEffects(g, W, H, fx) {
    fx.particles.forEach(function (item) {
      g.globalAlpha = 1 - item.age / item.life;
      circle(g, laneX(W, item.x) + item.vx * item.age * 130, item.y * H + item.vy * item.age * 130 + item.age * item.age * 120, item.size, item.color, 0);
    });
    g.globalAlpha = 1;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.font = "900 22px ui-rounded, 'Trebuchet MS', system-ui, sans-serif";
    g.lineJoin = "round";
    fx.words.forEach(function (word) {
      const x = Math.max(60, Math.min(W - 60, laneX(W, word.x)));
      const y = word.y * H - 40 - word.age * 50;
      g.globalAlpha = Math.min(1, (0.9 - word.age) * 4);
      g.strokeStyle = "#fff";
      g.lineWidth = 6;
      g.strokeText(word.text, x, y);
      g.fillStyle = word.color;
      g.fillText(word.text, x, y);
    });
    g.globalAlpha = 1;
  }

  function drawSpeedLines(g, W, H, time) {
    g.strokeStyle = "rgba(255,255,255,.65)";
    g.lineWidth = 3;
    g.lineCap = "round";
    g.beginPath();
    for (let i = 0; i < 9; i += 1) {
      const x = W * (0.2 + (i * 0.073) % 0.6);
      const y = ((i * 97 + time * 900) % (H + 120)) - 60;
      g.moveTo(x, y);
      g.lineTo(x, y + 46);
    }
    g.stroke();
  }

  // kittenFrames: pictures of the child's own kitten, or null for the usual courier.
  function drawRoad(canvas, run, rules, kittenFrames) {
    const size = fitCanvas(canvas);
    const g = size.g;
    const roadWidth = Math.min(size.W, size.H * ROAD_RATIO);
    const scale = Math.max(0.6, Math.min(1.8, roadWidth / DRAWN_WIDTH));
    const W = roadWidth / scale;
    const H = size.H / scale;
    const margin = (size.W / scale - W) / 2;
    const still = reducedMotion();
    const fx = effectsOf(run);
    const time = run.distanceTime;
    stepEffects(fx, run, rules);
    g.save();
    g.scale(scale, scale);
    g.translate(margin, 0);
    if (fx.shake > 0 && !still) g.translate(Math.sin(time * 70) * 14 * fx.shake, 0);
    drawGround(g, W, H, margin, run.distance * H, THEMES[LEVEL_THEMES[run.level.id] || "village"], still ? 0 : time);
    run.objects.forEach(function (object) {
      g.save();
      g.translate(laneX(W, object.lane), object.y * H);
      THINGS[object.type](g, object, still ? 0 : time);
      g.restore();
    });
    if (run.turbo > 0 && !still) drawSpeedLines(g, W, H, time);
    if (run.turbo > 0) circle(g, laneX(W, run.x), rules.PLAYER_Y * H - 2, 42, "rgba(255,220,112,.45)", 0);
    const own = kittenFrames && kittenFrames.every(function (frame) { return frame.isReady; });
    (own ? drawOwnCat : drawCat)(g, laneX(W, run.x), rules.PLAYER_Y * H, still ? 0 : time, still ? 0 : (run.lane - run.x) * 0.45, run.turbo > 0, kittenFrames);
    if (!still) drawEffects(g, W, H, fx);
    g.restore();
  }

  root.GameDeliveryRoad = { drawRoad: drawRoad, addEvent: addEvent };
})(window);
