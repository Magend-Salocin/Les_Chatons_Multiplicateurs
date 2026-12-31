// Riddles of the Salon des Énigmes played by moving things: frogs, lamps, tower, jugs, crates, cushions and sticks, then the scales
// and the differences between two pictures.
// Pure rules, used by rules.js and by the tests.
(function (root) {
  "use strict";

  // Farthest touch from the middle of a stick; a stick is about one unit long.
  const MAX_TOUCH = 0.8;
  const DIRECTIONS = { up: [0, -1], right: [1, 0], down: [0, 1], left: [-1, 0] };

  function sameCell(first, second) {
    return first[0] === second[0] && first[1] === second[1];
  }

  function moved(cell, direction) {
    return [cell[0] + DIRECTIONS[direction][0], cell[1] + DIRECTIONS[direction][1]];
  }

  // Each machine: start(level) gives the first state, play(level, state, move, picked) the next one or null when the move
  // is not allowed, and done(level, state) says when the riddle is solved. A state is never changed in place.
  const MACHINES = {
    // state: "g" (goes right), "b" (goes left) or null on each lily pad. move: pad of the frog that goes forward.
    frogs: {
      start: function (level) { return level.pads.slice(); },
      play: function (level, state, move) {
        const from = Number(move);
        if (!state[from]) return null;
        const way = state[from] === "g" ? 1 : -1;
        const jump = state[from + way] && state[from + way] !== state[from];
        const to = from + (jump ? 2 : 1) * way;
        if (state[to] !== null) return null;
        const next = state.slice();
        next[to] = state[from];
        next[from] = null;
        return next;
      },
      done: function (level, state) { return state.join() === level.pads.slice().reverse().join(); }
    },

    // state: true for each lamp that is on. move: lamp touched, which also changes the ones beside it.
    lamps: {
      start: function (level) { return Array.from({ length: level.lamps }, function () { return false; }); },
      play: function (level, state, move) {
        const touched = Number(move);
        if (state[touched] === undefined) return null;
        return state.map(function (on, lamp) { return Math.abs(lamp - touched) <= 1 ? !on : on; });
      },
      done: function (level, state) { return state.every(Boolean); }
    },

    // state: cushions of each pile, from the bottom; the biggest number is the biggest cushion. move: "from-to".
    tower: {
      start: function (level) {
        return [Array.from({ length: level.cushions }, function (unused, index) { return level.cushions - index; }), [], []];
      },
      play: function (level, state, move) {
        const piles = move.split("-").map(Number);
        const from = state[piles[0]];
        const to = state[piles[1]];
        if (!from || !to || from === to || !from.length || to.length && to[to.length - 1] < from[from.length - 1]) return null;
        return state.map(function (pile) {
          if (pile === from) return pile.slice(0, -1);
          return pile === to ? pile.concat(from[from.length - 1]) : pile;
        });
      },
      done: function (level, state) { return state[2].length === level.cushions; }
    },

    // state: bowls of milk in each of the two jugs. move: "fill-0", "empty-0" or "pour-0" (into the other jug).
    jugs: {
      start: function (level) { return level.jugs.map(function () { return 0; }); },
      play: function (level, state, move) {
        const jug = Number(move.split("-")[1]);
        const other = 1 - jug;
        const next = state.slice();
        if (move.indexOf("fill") === 0) next[jug] = level.jugs[jug];
        else if (move.indexOf("empty") === 0) next[jug] = 0;
        else {
          const poured = Math.min(state[jug], level.jugs[other] - state[other]);
          next[jug] -= poured;
          next[other] += poured;
        }
        return next.join() === state.join() ? null : next;
      },
      done: function (level, state) { return state.indexOf(level.target) !== -1; }
    },

    // state: [column, row] of each piece. A piece only slides along its length. picked: piece to move, move: direction.
    // The first piece is the basket: it gets out on the right side of its row.
    crates: {
      start: function (level) { return level.pieces.map(function (piece) { return piece.at; }); },
      play: function (level, state, move, picked) {
        const piece = level.pieces[picked];
        if (!piece || !DIRECTIONS[move] || (DIRECTIONS[move][0] !== 0) !== piece.wide > 1) return null;
        const next = state.map(function (cell, index) { return index === picked ? moved(cell, move) : cell; });
        const cells = pieceCells(piece, next[picked]);
        const taken = level.pieces.flatMap(function (other, index) { return index === picked ? [] : pieceCells(other, state[index]); });
        const free = cells.every(function (cell) {
          return cell[0] >= 0 && cell[1] >= 0 && cell[0] < level.size && cell[1] < level.size && !taken.some(function (other) { return sameCell(other, cell); });
        });
        return free ? next : null;
      },
      done: function (level, state) { return state[0][0] + level.pieces[0].wide === level.size; }
    },

    // state: { cat, cushions }. move: direction; the kitten pushes one cushion at a time and never pulls.
    // map: "#" wall, "S" kitten, "o" cushion, "x" mark, "*" cushion already on a mark.
    push: {
      start: function (level) { return { cat: cellsWith(level, "S")[0], cushions: cellsWith(level, "o*") }; },
      play: function (level, state, move) {
        if (!DIRECTIONS[move]) return null;
        const cat = moved(state.cat, move);
        const pushed = state.cushions.findIndex(function (cushion) { return sameCell(cushion, cat); });
        if (isWall(level, cat)) return null;
        if (pushed === -1) return { cat: cat, cushions: state.cushions };
        const beyond = moved(cat, move);
        if (isWall(level, beyond) || state.cushions.some(function (cushion) { return sameCell(cushion, beyond); })) return null;
        return { cat: cat, cushions: state.cushions.map(function (cushion, index) { return index === pushed ? beyond : cushion; }) };
      },
      done: function (level, state) {
        return cellsWith(level, "x*").every(function (mark) { return state.cushions.some(function (cushion) { return sameCell(cushion, mark); }); });
      }
    },

    // state: slots that hold a stick, in order. move: slot touched, or "from-to" when sticks are moved.
    sticks: {
      start: function (level) { return level.start.slice(); },
      play: function (level, state, move) {
        const slots = move.split("-").map(Number);
        const from = slots[0];
        if (!slots.every(function (slot) { return level.slots[slot]; })) return null;
        const filled = state.indexOf(from) !== -1;
        const without = state.filter(function (slot) { return slot !== from; });
        if (level.play === "add") return filled ? without : state.length < level.most ? inOrder(state.concat(from)) : null;
        if (!filled) return null;
        if (level.play === "move" && (slots.length < 2 || state.indexOf(slots[1]) !== -1)) return null;
        const next = level.play === "move" ? inOrder(without.concat(slots[1])) : without;
        return sticksMoved(level, next) <= level.most ? next : null;
      },
      done: function (level, state) {
        if (level.goals) return level.goals.some(function (goal) { return goal.join() === state.join(); });
        const complete = completeShapes(level, state);
        return complete.length === level.wanted && state.every(function (slot) { return complete.some(function (shape) { return shape.indexOf(slot) !== -1; }); });
      }
    }
  };

  function inOrder(slots) {
    return slots.sort(function (first, second) { return first - second; });
  }

  // Sticks of the start that are no longer in their place.
  function sticksMoved(level, state) {
    return level.start.filter(function (slot) { return state.indexOf(slot) === -1; }).length;
  }

  // Slot meant by a touch: lines can cross or overlap, so the nearest middle wins. Without a stick in the paw, free slots do not count.
  function nearestSlot(level, run, point) {
    const onlySticks = level.play === "remove" || level.play === "move" && run.picked === null;
    const distance = function (slot) {
      const line = level.slots[slot];
      return Math.hypot((line[0] + line[2]) / 2 - point[0], (line[1] + line[3]) / 2 - point[1]);
    };
    const candidates = onlySticks ? run.state : level.slots.map(function (unused, slot) { return slot; });
    const nearest = candidates.reduce(function (best, slot) { return best === null || distance(slot) < distance(best) ? slot : best; }, null);
    return nearest !== null && distance(nearest) < MAX_TOUCH ? nearest : null;
  }

  function touchStick(level, run, slot) {
    return level.play === "move" ? pick(level, run, slot) : play(level, run, String(slot));
  }

  function completeShapes(level, state) {
    return level.shapes.filter(function (shape) { return shape.every(function (slot) { return state.indexOf(slot) !== -1; }); });
  }

  function pieceCells(piece, at) {
    return Array.from({ length: piece.wide * piece.high }, function (unused, index) {
      return [at[0] + index % piece.wide, at[1] + Math.floor(index / piece.wide)];
    });
  }

  function cellsWith(level, signs) {
    return level.map.flatMap(function (line, row) {
      return line.split("").map(function (sign, column) { return signs.indexOf(sign) === -1 ? null : [column, row]; }).filter(Boolean);
    });
  }

  function isWall(level, cell) {
    const sign = (level.map[cell[1]] || "")[cell[0]];
    return !sign || sign === "#";
  }

  function hasMachine(level) {
    return Boolean(MACHINES[level.kind]);
  }

  // run.past: the states before each move, to step back. run.picked: pile or crate touched first.
  function startMachine(level) {
    return { state: MACHINES[level.kind].start(level), past: [], picked: level.kind === "crates" ? 0 : null };
  }

  function canPlay(level, run, move) {
    return !run.solved && MACHINES[level.kind].play(level, run.state, move, run.picked) !== null;
  }

  function play(level, run, move) {
    if (!canPlay(level, run, move)) return false;
    run.past.push(run.state);
    run.state = MACHINES[level.kind].play(level, run.state, move, run.picked);
    run.moves += 1;
    run.solved = MACHINES[level.kind].done(level, run.state);
    return true;
  }

  // Crates: chooses the one the arrows will move. Tower: chooses a pile, then the pile that receives its top cushion.
  function pick(level, run, index) {
    if (run.solved) return false;
    if (level.kind === "crates") {
      if (!level.pieces[index]) return false;
      run.picked = index;
      return true;
    }
    if (run.picked === index) {
      run.picked = null;
      return true;
    }
    if (level.kind === "sticks" && run.picked === null && run.state.indexOf(index) === -1) return false;
    if (run.picked !== null && play(level, run, run.picked + "-" + index)) {
      run.picked = null;
      return true;
    }
    if (level.kind === "sticks" ? run.state.indexOf(index) === -1 : !run.state[index] || !run.state[index].length) return false;
    run.picked = index;
    return true;
  }

  // --- Scales: one ball is not like the others, and the game keeps every ball that could still be the odd one ---

  // The scales always give the answer that leaves the most balls possible: luck never helps, only the method does.
  function startScales(level) {
    return {
      pans: Array.from({ length: level.balls }, function () { return null; }),
      possible: Array.from({ length: level.balls }, function (unused, ball) { return ball; }),
      weighings: [], answering: false
    };
  }

  // Each touch: table, left pan, right pan, then the table again.
  function moveBall(level, run, ball) {
    if (run.solved || run.answering || run.pans[ball] === undefined) return false;
    const places = [null, "left", "right"];
    run.pans[ball] = places[(places.indexOf(run.pans[ball]) + 1) % places.length];
    return true;
  }

  function ballsIn(run, pan) {
    return run.pans.map(function (place, ball) { return place === pan ? ball : -1; }).filter(function (ball) { return ball !== -1; });
  }

  function canWeigh(level, run) {
    const left = ballsIn(run, "left").length;
    return !run.solved && !run.answering && left > 0 && left === ballsIn(run, "right").length;
  }

  function weigh(level, run, random) {
    if (!canWeigh(level, run)) return false;
    const groups = ["left", "right", null].map(function (place) {
      return { odd: place, balls: run.possible.filter(function (ball) { return run.pans[ball] === place; }) };
    });
    const most = Math.max.apply(null, groups.map(function (group) { return group.balls.length; }));
    const largest = groups.filter(function (group) { return group.balls.length === most; });
    const chosen = largest[Math.floor((random || Math.random)() * largest.length)];
    const other = { left: "right", right: "left" }[chosen.odd];
    run.possible = chosen.balls;
    run.weighings.push({ left: ballsIn(run, "left"), right: ballsIn(run, "right"), down: chosen.odd === null ? null : level.odd === "heavy" ? chosen.odd : other });
    run.pans = run.pans.map(function () { return null; });
    run.moves += 1;
    run.answering = run.weighings.length === level.weighings;
    return true;
  }

  function startAnswer(run) {
    if (run.solved || run.answering) return false;
    run.answering = true;
    return true;
  }

  // An answer is right only when no other ball is possible. After a mistake, the weighings start again.
  function answerBall(level, run, ball) {
    if (run.solved || !run.answering || run.pans[ball] === undefined) return false;
    if (run.possible.length === 1 && run.possible[0] === ball) {
      run.solved = true;
      return true;
    }
    run.mistakes += 1;
    Object.assign(run, startScales(level));
    return true;
  }

  // --- Differences: views gives what each of the two pictures shows for an object ---

  function isDifferent(object) {
    return object.views[0] !== object.views[1];
  }

  // An object that is the same on both sides counts as a mistake, once.
  function touchObject(level, run, id) {
    const object = level.objects.find(function (entry) { return entry.id === id; });
    if (run.solved || !object || run.found.indexOf(id) !== -1 || run.tried.indexOf(id) !== -1) return false;
    run.moves += 1;
    if (!isDifferent(object)) {
      run.tried.push(id);
      run.mistakes += 1;
      return true;
    }
    run.found.push(id);
    run.solved = run.found.length === level.objects.filter(isDifferent).length;
    return true;
  }

  const api = {
    sticksMoved: sticksMoved, nearestSlot: nearestSlot, touchStick: touchStick, completeShapes: completeShapes, isDifferent: isDifferent, touchObject: touchObject,
    hasMachine: hasMachine, startMachine: startMachine, canPlay: canPlay, play: play, pick: pick, cellsWith: cellsWith,
    startScales: startScales, moveBall: moveBall, ballsIn: ballsIn, canWeigh: canWeigh, weigh: weigh, startAnswer: startAnswer, answerBall: answerBall
  };
  root.GameRiddleMoves = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
