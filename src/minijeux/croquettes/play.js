// Pluie de Croquettes: runs a game on screen (time, keys, touches, sounds). src/app.js opens the levels and gives the rewards.
(function (root) {
  "use strict";

  // At most 50 ms a frame, so that a slow phone does not make a shape jump.
  const MAX_FRAME = 0.05;
  // A paw kept under the finger repeats its move, like a key of the keyboard.
  const REPEAT_AFTER_MS = 220;
  const REPEAT_EVERY_MS = 55;
  const REPEATED_MOVES = ["left", "right", "down"];
  // A quick swipe down drops the shape.
  const FLICK_MS = 260;
  const FLICK_CELLS = 2.5;
  const TAP_PX = 10;

  const KEYS = {
    ArrowLeft: "left", ArrowRight: "right", ArrowDown: "down", ArrowUp: "rotate", x: "rotate", z: "rotate-back", w: "rotate-back",
    " ": "drop", c: "hold", Shift: "hold", p: "pause", Escape: "pause"
  };

  // options: { app, render, playEffect, kittenLook(), react(animation, duration), onEnd(session) }. react moves the kitten next to the bowl. onEnd is called once the level is won or lost, before the render.
  function create(options) {
    const rules = root.GameCroquettes;
    const board = root.GameCroquettesBoard;
    const view = root.GameViews.croquettes;
    const app = options.app;
    // { levelId, phase ("start", "play", "result" or "lost"), run, running, reward, record }, or null. Not saved.
    let session = null;
    let frame = null;
    let repeat = null;
    let touch = null;
    let kittenFrames = null;

    function stopRepeat() {
      root.clearTimeout(repeat);
      repeat = null;
    }

    function pause() {
      root.cancelAnimationFrame(frame);
      stopRepeat();
      touch = null;
      if (session) session.running = false;
    }

    function close() {
      pause();
      session = null;
    }

    function open(level) {
      close();
      const look = options.kittenLook();
      kittenFrames = look ? root.KittenSprites.runFrames(look, "droite", 8, { mood: "happy" }) : null;
      session = { levelId: level.id, phase: "start", run: rules.createRun(level), running: false, reward: null, record: false };
      options.render();
    }

    // From the start card, or again after a result.
    function start() {
      if (!session || session.phase === "play") return;
      Object.assign(session, { run: rules.createRun(session.run.level), phase: "play", reward: null, record: false });
      toggle();
    }

    function toggle() {
      if (!session || session.phase !== "play") return;
      if (session.running) {
        pause();
        options.render();
        return;
      }
      session.running = true;
      options.render();
      let last = null;
      frame = root.requestAnimationFrame(function step(time) {
        if (!session || !session.running) return;
        const dt = last === null ? 0 : Math.min(MAX_FRAME, (time - last) / 1000);
        last = time;
        apply(rules.stepRun(session.run, dt));
        if (!session || !session.running) return;
        draw();
        frame = root.requestAnimationFrame(step);
      });
    }

    function draw() {
      const canvas = app.querySelector("[data-croq-board]");
      if (!canvas || !session) return;
      const run = session.run;
      board.drawBoard(canvas, run, rules, root.GameFx.reducedMotion(), kittenFrames);
      board.drawShapes(app.querySelector("[data-croq-held]"), run.held ? [run.held] : [], 1, rules, run.holdUsed);
      board.drawShapes(app.querySelector("[data-croq-next]"), run.queue, run.queue.length, rules, false);
      view.patchCounters(app, rules, run);
    }

    // One croquette per line flies from the bowl to the kitten.
    function feedKitten(count) {
      const from = root.GameFx.centerOfElement(app.querySelector("[data-croq-bowl]"));
      const to = root.GameFx.centerOfElement(app.querySelector("[data-hero]"));
      for (let index = 0; index < count; index += 1) root.GameFx.fly(["🐟", "🍪"][index % 2], from, to, { duration: 500, delay: index * 90, lift: 40 });
    }

    function applyLines(event) {
      const count = event.rows.length;
      options.playEffect("couleur-finie");
      if (count > 1) options.playEffect("mini-chaine", 0.2);
      view.showToast(app, view.LINES_NAMES[count] + " +" + event.points);
      options.react(count === 4 ? "cheer" : "eat", 1400);
      feedKitten(count);
      if (count === 4) root.GameFx.shake(app.querySelector("[data-croq-bowl]"));
    }

    function apply(events) {
      events.forEach(function (event) {
        if (event.type === "settle") options.playEffect("mini-pose");
        if (event.type === "lines") applyLines(event);
        if (event.type === "mice") {
          options.playEffect("mini-couic");
          options.react("hurt", 700);
          view.showToast(app, "Les souris poussent !");
        }
      });
      const danger = rules.inDanger(session.run);
      if (danger && !session.warned) options.playEffect("mini-alerte", 0.1);
      if (danger !== Boolean(session.warned)) options.react(danger ? "sad" : "idle");
      session.warned = danger;
      if (session.run.finished || session.run.lost) end();
    }

    function end() {
      pause();
      session.phase = session.run.finished || session.run.level.goal === "endless" ? "result" : "lost";
      options.onEnd(session);
      options.render();
    }

    function act(move) {
      if (!session || session.phase !== "play") return;
      if (move === "pause") {
        toggle();
        return;
      }
      if (!session.running) return;
      const run = session.run;
      if (move === "drop") apply(rules.hardDropRun(run));
      else if (move === "down") rules.softDropRun(run);
      else if (move === "hold") {
        if (rules.holdRun(run)) options.playEffect("mini-carte");
        // The shape taken back may have no room left.
        if (run.lost) end();
      } else if (move === "rotate" || move === "rotate-back") {
        if (rules.rotateRun(run, move === "rotate" ? 1 : -1)) options.playEffect("mini-tourne");
      } else if (rules.moveRun(run, move === "left" ? -1 : 1)) options.playEffect("mini-glisse");
    }

    function handleKeys(event) {
      const move = KEYS[event.key.length === 1 ? event.key.toLowerCase() : event.key];
      if (!move || !session || session.phase !== "play" || event.ctrlKey || event.metaKey || event.altKey) return;
      // Paused, Space presses the focused button as usual.
      if (!session.running && move !== "pause") return;
      event.preventDefault();
      if (event.repeat && REPEATED_MOVES.indexOf(move) === -1) return;
      act(move);
    }

    function pressPaw(button) {
      const move = button.dataset.move;
      act(move);
      if (REPEATED_MOVES.indexOf(move) === -1) return;
      stopRepeat();
      repeat = root.setTimeout(function again() {
        act(move);
        repeat = root.setTimeout(again, REPEAT_EVERY_MS);
      }, REPEAT_AFTER_MS);
    }

    function handlePointerDown(event) {
      if (!session || !session.running || event.button > 0) return;
      const button = event.target.closest('[data-action="croquettes-move"]');
      if (button) {
        pressPaw(button);
        return;
      }
      const bowl = event.target.closest("[data-croq-bowl]");
      if (bowl) {
        touch = {
          id: event.pointerId, cell: bowl.clientWidth / rules.COLS, startX: event.clientX, startY: event.clientY, x: event.clientX, y: event.clientY,
          time: event.timeStamp, piece: session.run.pieces, moved: false
        };
      }
    }

    // The shape follows the finger, column by column, then row by row on the way down.
    function handlePointerMove(event) {
      if (!touch || event.pointerId !== touch.id || !session) return;
      if (Math.hypot(event.clientX - touch.startX, event.clientY - touch.startY) > TAP_PX) touch.moved = true;
      // A finger still down when the next shape arrives must not carry it along.
      if (touch.piece !== session.run.pieces) return;
      while (Math.abs(event.clientX - touch.x) >= touch.cell) {
        const way = event.clientX > touch.x ? 1 : -1;
        touch.x += way * touch.cell;
        act(way > 0 ? "right" : "left");
      }
      // A quick swipe down is decided when the finger leaves.
      if (event.timeStamp - touch.time < FLICK_MS) return;
      while (event.clientY - touch.y >= touch.cell) {
        touch.y += touch.cell;
        act("down");
      }
    }

    function handlePointerUp(event) {
      stopRepeat();
      if (!touch || event.pointerId !== touch.id) return;
      const last = touch;
      touch = null;
      if (event.type === "pointercancel" || !session || last.piece !== session.run.pieces) return;
      const down = event.clientY - last.startY;
      if (!last.moved) act("rotate");
      else if (event.timeStamp - last.time < FLICK_MS && down > last.cell * FLICK_CELLS && down > Math.abs(event.clientX - last.startX)) act("drop");
    }

    root.document.addEventListener("keydown", handleKeys);
    root.document.addEventListener("visibilitychange", function () {
      if (root.document.hidden && session && session.running) toggle();
    });
    app.addEventListener("pointerdown", handlePointerDown);
    root.addEventListener("pointermove", handlePointerMove);
    root.addEventListener("pointerup", handlePointerUp);
    root.addEventListener("pointercancel", handlePointerUp);
    root.addEventListener("resize", draw);

    return {
      current: function () { return session; },
      open: open,
      close: close,
      start: start,
      toggle: toggle,
      draw: draw,
      // A click made with the keyboard; the finger and the mouse already moved the shape on pointerdown.
      click: function (event, move) { if (event.detail === 0) act(move); }
    };
  }

  root.GameCroquettesPlay = { create: create };
})(window);
