// The kitten walking on the illustrated maps: which way it goes, then each frame of the walk.
(function (root) {
  "use strict";

  const views = root.GameViews = root.GameViews || {};
  const SPEED = 210; // map units per second
  const MIN_TIME = 650;
  const MAX_TIME = 2100;
  const STEP_TIME = 170; // time between two paw sounds

  // Points of a soft curve going through the given points (Catmull-Rom).
  function smooth(points) {
    const curve = [points[0]];
    for (let index = 0; index < points.length - 1; index += 1) {
      const a = points[index - 1] || points[index];
      const b = points[index];
      const c = points[index + 1];
      const d = points[index + 2] || c;
      for (let step = 1; step <= 8; step += 1) {
        const t = step / 8;
        curve.push([0, 1].map(function (axis) {
          return 0.5 * (2 * b[axis] + (c[axis] - a[axis]) * t + (2 * a[axis] - 5 * b[axis] + 4 * c[axis] - d[axis]) * t * t + (3 * b[axis] - a[axis] - 3 * c[axis] + d[axis]) * t * t * t);
        }));
      }
    }
    return curve;
  }

  // Every road starts from the square: go back to the last point the two roads share, then follow the second one.
  function joinRoads(from, to) {
    let shared = 0;
    while (shared < from.length && shared < to.length && String(from[shared]) === String(to[shared])) shared += 1;
    const turn = Math.max(shared - 1, 0);
    return from.slice(turn).reverse().concat(to.slice(turn + 1));
  }

  // options: points of the road, width and height of the map, onTurn("droite" | "gauche"), onStep, onEnd.
  function walk(kitten, options) {
    const road = smooth(options.points);
    const lengths = [0];
    road.slice(1).forEach(function (point, index) {
      lengths.push(lengths[index] + Math.hypot(point[0] - road[index][0], point[1] - road[index][1]));
    });
    const total = lengths[lengths.length - 1];
    const time = Math.min(MAX_TIME, Math.max(MIN_TIME, total / SPEED * 1000));
    const start = root.performance.now();
    let segment = 0;
    let steps = 0;
    let side = "";
    function frame(now) {
      // The page was drawn again during the walk: the kitten is already drawn at the end of its road.
      if (!kitten.isConnected) {
        options.onEnd(false);
        return;
      }
      const elapsed = Math.max(0, now - start);
      const progress = Math.min(1, elapsed / time);
      const distance = progress * total;
      while (segment < road.length - 2 && lengths[segment + 1] < distance) segment += 1;
      const from = road[segment];
      const to = road[segment + 1];
      const share = (distance - lengths[segment]) / (lengths[segment + 1] - lengths[segment] || 1);
      kitten.style.left = (from[0] + (to[0] - from[0]) * share) / options.width * 100 + "%";
      kitten.style.top = (from[1] + (to[1] - from[1]) * share) / options.height * 100 + "%";
      const nextSide = Math.abs(to[0] - from[0]) < 0.5 && side ? side : to[0] < from[0] ? "gauche" : "droite";
      if (nextSide !== side) {
        side = nextSide;
        options.onTurn(side);
      }
      if (progress === 1) {
        options.onEnd(true);
        return;
      }
      // Asked before the paw sound: a sound that fails does not stop the walk.
      root.requestAnimationFrame(frame);
      if (elapsed >= steps * STEP_TIME) {
        steps += 1;
        options.onStep();
      }
    }
    root.requestAnimationFrame(frame);
  }

  views.mapWalk = { smooth: smooth, joinRoads: joinRoads, walk: walk };
})(window);
