// Auto-rotating 3D machine for the home hero (plain WebGL, no library).
// The machine is built from simple boxes and cylinders (see machineModels.js)
// on a transparent canvas, so the hero background shows through unchanged.
// The slide's photo stays underneath as the LCP image and as the fallback
// when WebGL is unavailable; it is hidden only once the first 3D frame is drawn.
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { HERO_FX, setView, resetView, useView } from "./heroFx";
import {
  MODELS, TAU, TURN_SECONDS, IDENTITY, ease, smooth, sub, dot,
  makeProgram, camera, setFrame, fitCanvas, scrollTurn, takeIntro, introInWorker, introElapsed,
} from "./machineCore";

// HeroSlider gets the geometry ready ahead of time through this module.
// eslint-disable-next-line react-refresh/only-export-components
export { prepare3d } from "./machineCore";
import { MachineControls, CursorLabel } from "./HeroMenus";

const RESUME_AFTER = 2500;  // ms after a drag before auto-rotate resumes
const DOOR_ANGLE = 1.75;    // radians the door opens (about 100°)
const DOOR_OPEN = 0.7;      // seconds for the door to swing open or shut

// Turn about the vertical axis through (hx, hz) by angle a (column-major).
function hingeMatrix(hx, hz, a) {
  const c = Math.cos(a), s = Math.sin(a);
  return new Float32Array([c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, hx - c * hx - s * hz, 0, hz + s * hx - c * hz, 1]);
}

// Turns once from the photo's angle back to the same angle, then stops and
// calls onTurnDone (the hero uses that to move to the next slide). A new turn
// starts each time `playing` becomes true. `memory` (a plain object) keeps the
// angle and any turn in progress when the viewer is remounted, e.g. when the
// static hero is swapped for the Swiper carousel. `paused` holds a turn
// where it is (the hero's pause button); onProgress(0..1) reports how far
// the turn has got, for the hero's progress bar.
// The "Drag to rotate" hint shows once per page visit, on the first machine.
let hintShown = false;
const REDUCED = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export default function Machine3D({
  model, label, playing = true, paused = false, onTurnStart, onTurnDone, onProgress, memory, onTogglePause,
}) {
  const canvasRef = useRef(null);
  const api = useRef(null);
  const callbacks = useRef({});
  callbacks.current = { onTurnStart, onTurnDone, onProgress, playing, paused };
  const [hint, setHint] = useState(false);
  // View (inside / size / door), shared with the ring menu (heroFx.js / HeroMenus.jsx).
  const view = useView(model);
  const fx = useRef(view);
  fx.current = view;
  const [cursor, setCursor] = useState(null);   // { x, y, kind } for the label by the mouse over the door
  const ui = useRef({});
  ui.current = { setCursor };

  // Layout effect: on a remount the first frame is drawn before paint, so the
  // photo underneath never flashes.
  useLayoutEffect(() => {
    const canvas = canvasRef.current;
    const config = MODELS[model];
    if (!config) return undefined;
    const { yaw: START_YAW, pitch: PITCH } = config;
    const gl = canvas && canvas.getContext("webgl", { antialias: true, alpha: true, premultipliedAlpha: true });
    if (!gl) return undefined;
    let r;
    try {
      r = makeProgram(gl, model).setup();
    } catch (err) {
      console.error("3D machine could not start:", err);
      return undefined;
    }
    const { built, parts, fitY, u, range } = r;

    const mem = memory || {};
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let yaw = mem.yaw ?? START_YAW, pitch = PITCH;
    let turn = null; // { from, delta, t, dur } while turning
    let visible = true, dragging = false, dragged = false;
    let raf = 0, last = 0, resumeTimer = 0, drawn = false;
    // Effects: door swing (0..1), see-through and size-compare (eased 0..1),
    // the simulated test's clock, and how far the hero has scrolled away.
    // face: 0..1, how far the view has swung round to face the open door.
    let door = 0, face = 0, sizeK = 0, simT = 0, scrollK = 0;
    // X-ray: press and hold the machine (mouse or finger) to see inside.
    // xrayOn while held; xrayK eases 0..1.
    let xrayOn = false, xrayK = 0, holdTimer = 0, holding = false;
    const xrayTarget = () => (xrayOn ? 1 : fx.current.xray || 0);
    const hasDoor = HERO_FX.door && !!built.hinge && !!parts.door;
    // doorWant: where the door settles (open/shut); doorDrag: the visitor is
    // pulling it by hand ({ start, dir, px }).
    let doorWant = false, doorDrag = null;
    // The door's outer face (4 corners), its outward normal, and the view
    // angle that looks straight at it ("front view").
    let doorFace = null, doorNormal = null, frontYaw = START_YAW;
    if (hasDoor) {
      const v = parts.door, lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
      for (let i = 0; i < v.length; i += 10) for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], v[i + k]); hi[k] = Math.max(hi[k], v[i + k]); }
      const thin = hi[0] - lo[0] < hi[2] - lo[2] ? 0 : 2, wide = 2 - thin; // the door's thickness axis
      const out = (lo[thin] + hi[thin]) / 2 >= 0 ? 1 : -1;               // which way the door faces
      const t = out > 0 ? hi[thin] : lo[thin];
      const pt = (w, y) => { const q = [0, y, 0]; q[thin] = t; q[wide] = w; return q; };
      doorFace = [pt(lo[wide], lo[1]), pt(hi[wide], lo[1]), pt(hi[wide], hi[1]), pt(lo[wide], hi[1])];
      doorNormal = [0, 0, 0]; doorNormal[thin] = out;
      // Straight on, turned a touch toward the latch side so the swung-open
      // door doesn't hide the inside.
      const base = Math.atan2(doorNormal[0], doorNormal[2]);
      const hingeW = built.hinge[wide === 0 ? 0 : 1];
      const freeSide = Math.abs(lo[wide] - hingeW) > Math.abs(hi[wide] - hingeW) ? -1 : 1; // latch edge direction
      const side = [0, 0, 0]; side[wide] = freeSide;
      frontYaw = base + 0.22 * Math.sign(Math.cos(base) * side[0] - Math.sin(base) * side[2] || 1);
    }
    // The ring asked for the door (doorReq: last request seen); a hand on the
    // door tells it back (syncDoor).
    let doorReq = false;
    const syncDoor = () => { doorReq = doorWant; setView(model, { door: doorWant }); };
    // Shortest turn from the current angle to the front view.
    const toDoor = () => { const d = (((frontYaw - yaw) % TAU) + TAU) % TAU; return d > Math.PI ? d - TAU : d; };
    // Last frame's matrices, for finding the door under the pointer.
    let lastVP = null, lastDoorM = IDENTITY, lastEye = [0, 0, 0];
    let introHold = false; // the intro is still drawing this machine (see below)
    const draw = () => {
      if (introHold || !fitCanvas(gl, canvas)) return;
      const ang = yaw + smooth(face) * toDoor() + scrollK * 1.1;
      const cam = camera(model, fitY, ang, pitch, canvas.width / canvas.height, sizeK);
      lastVP = cam.m; lastEye = cam.eye;
      setFrame(gl, u, model, cam, ang, simT);
      const doorM = built.hinge && door > 0 ? hingeMatrix(built.hinge[0], built.hinge[1], built.opens * (built.angle || DOOR_ANGLE) * smooth(door)) : IDENTITY;
      gl.uniformMatrix4fv(u.model, false, IDENTITY);
      gl.uniform1f(u.xray, 0);
      // Internals first (solid), so the see-through shell shows them.
      if (xrayK > 0.01) range("xray");
      if (sizeK > 0.01) range("person");
      if (door > 0.01) range("inside");
      if (xrayK > 0.01) { gl.depthMask(false); gl.uniform1f(u.xray, smooth(xrayK)); }
      range("main");
      lastDoorM = doorM;
      gl.uniformMatrix4fv(u.model, false, doorM);
      range("door");
      gl.depthMask(true);
      if (!drawn) {
        drawn = true;
        canvas.parentElement?.classList.add("is-3d");
        if (!hintShown && !reduced) { hintShown = true; setHint(true); }
      }
    };

    const kick = () => { if (!raf && visible) { last = 0; raf = requestAnimationFrame(frame); } };
    canvas.sessDraw = draw; // the scroll flight (heroFlight.js) copies a fresh frame

    const finish = () => {
      callbacks.current.onProgress?.(1);
      turn = mem.turn = null;
      yaw = mem.yaw = START_YAW;
      callbacks.current.onTurnDone?.();
    };

    // Turn forward to the start angle; at least `minTurn` radians of travel
    // (a full turn for a fresh start, whatever is left after a drag).
    const startTurn = (minTurn) => {
      let delta = (((START_YAW - yaw) % TAU) + TAU) % TAU;
      if (delta < minTurn) delta += TAU;
      if (delta < 0.01) { finish(); return; }
      turn = mem.turn = { from: yaw, delta, t: 0, dur: Math.max(1.5, (delta / TAU) * TURN_SECONDS) };
      callbacks.current.onTurnStart?.();
      kick();
    };

    // The turn waits while the door is open (or still swinging back round).
    // In the inside view it keeps turning: the Auto-rotate switch decides that.
    const running = () => turn && !(dragging && dragged) && !callbacks.current.paused && !doorWant && !doorDrag && face < 0.001
      && !fx.current.size;
    // Effects keep the active slide drawing (the glow and readout move on
    // their own clock); otherwise only a turn or a drag does.
    const easing = () => Math.abs(xrayK - xrayTarget()) > 0.001 || Math.abs(sizeK - (fx.current.size ? 1 : 0)) > 0.001
      || (!doorDrag && Math.abs(door - (doorWant ? 1 : 0)) > 0.001) || Math.abs(face - (doorWant || doorDrag ? 1 : 0)) > 0.001;
    const animating = () => running() || easing()
      || (HERO_FX.heat && callbacks.current.playing && !reduced);

    function frame(now) {
      raf = 0;
      const rawDt = last ? (now - last) / 1000 : 0;
      const dt = Math.min(0.05, rawDt);
      last = now;
      if (callbacks.current.playing) simT += dt;
      const toward = (k, on) => (on ? Math.min(1, k + dt / 0.45) : Math.max(0, k - dt / 0.45));
      const xt = xrayTarget();
      xrayK = xrayK < xt ? Math.min(xt, xrayK + dt / 0.3) : Math.max(xt, xrayK - dt / 0.3);
      if (fx.current.door !== doorReq) { doorReq = fx.current.door; doorWant = hasDoor && doorReq; doorDrag = null; }
      sizeK = toward(sizeK, fx.current.size);
      // While the door is being pulled or is open, the view swings round to
      // the front; the door itself follows the hand, or settles open/shut.
      if (doorDrag || doorWant) face = Math.min(1, face + dt / 0.6);
      if (!doorDrag) {
        if (doorWant) door = Math.min(1, door + dt / DOOR_OPEN);
        else {
          door = Math.max(0, door - dt / DOOR_OPEN);
          if (door < 0.4) face = Math.max(0, face - dt / 0.6);
        }
      }
      // The worker is still drawing the opening turn (see the hand-over
      // below): follow its clock for the progress bar, and take over as soon
      // as anything but a plain turn is wanted, or the turn ends.
      if (introHold) {
        const t = introElapsed(model);
        const plain = introInWorker(model) && running() && xrayTarget() < 0.001 && !fx.current.size;
        if (plain && (t == null || t < turn.dur - 0.1)) {
          if (t != null) {
            turn.t = t; simT = t;
            yaw = mem.yaw = turn.from + turn.delta * ease(t / turn.dur);
            callbacks.current.onProgress?.(t / turn.dur);
          }
          if (visible) raf = requestAnimationFrame(frame);
          return;
        }
        takeOver();
      }
      if (running()) {
        // The turn runs on real time: while the page is still busy loading,
        // frames are few and far apart, and the 50 ms step cap above made
        // the machine crawl (it looked stopped for the first seconds).
        turn.t += Math.min(0.25, rawDt);
        const x = Math.min(1, turn.t / turn.dur);
        yaw = mem.yaw = turn.from + turn.delta * ease(x);
        if (x >= 1) finish();
        else callbacks.current.onProgress?.(x);
      }
      draw();
      if (animating() && visible) raf = requestAnimationFrame(frame);
    }

    // After a hand turn, carry on from the new angle back to the start angle.
    const resumeAfterDrag = () => {
      dragged = false;
      turn = mem.turn = null;
      startTurn(0);
    };

    api.current = {
      play(on) {
        // While the worker draws the turn, "keep turning" changes nothing.
        if (introHold) { if (on) return; takeOver(); }
        clearTimeout(resumeTimer);
        if (!on) { turn = mem.turn = null; dragged = false; doorWant = false; doorDrag = null; doorReq = false; return; }
        door = 0; face = 0; simT = 0; doorWant = false; doorDrag = null; doorReq = false;
        if (reduced || dragging || turn) return;
        if (mem.turn) { turn = mem.turn; callbacks.current.onTurnStart?.(); kick(); }
        else startTurn(Math.PI);
      },
      kick,
      pause(on) {
        if (introHold) { if (!on) return; takeOver(); }
        if (on) return; // frame() stops advancing on its own
        // Auto-rotate back on with the door open: shut it, and the turn
        // carries on once it's shut (no need to close it by hand first).
        if (doorWant || doorDrag || door > 0) { doorWant = false; doorDrag = null; syncDoor(); }
        if (dragged && !dragging && callbacks.current.playing) resumeAfterDrag();
        else kick();
      },
    };

    // Drag to turn it by hand; the turn carries on to the start angle shortly after.
    // Grab the door instead and the drag opens (or shuts) it.
    const project = (p, M) => {
      const q = M ? [
        M[0] * p[0] + M[4] * p[1] + M[8] * p[2] + M[12],
        M[1] * p[0] + M[5] * p[1] + M[9] * p[2] + M[13],
        M[2] * p[0] + M[6] * p[1] + M[10] * p[2] + M[14],
      ] : p;
      const V = lastVP, w = V[3] * q[0] + V[7] * q[1] + V[11] * q[2] + V[15];
      const r = canvas.getBoundingClientRect();
      return [
        r.left + ((V[0] * q[0] + V[4] * q[1] + V[8] * q[2] + V[12]) / w + 1) * 0.5 * r.width,
        r.top + (1 - (V[1] * q[0] + V[5] * q[1] + V[9] * q[2] + V[13]) / w) * 0.5 * r.height,
        q,
      ];
    };
    // Is (x, y) on the door's front face as drawn right now?
    const overDoor = (x, y) => {
      if (!hasDoor || !lastVP || reduced) return null;
      const pts = doorFace.map((p) => project(p, lastDoorM));
      // Only the side facing the camera (or a door already ajar).
      const c = pts.reduce((a, p) => [a[0] + p[2][0] / 4, a[1] + p[2][1] / 4, a[2] + p[2][2] / 4], [0, 0, 0]);
      const M = lastDoorM, n = [M[0] * doorNormal[0] + M[8] * doorNormal[2], 0, M[2] * doorNormal[0] + M[10] * doorNormal[2]];
      if (door < 0.05 && dot(n, sub(lastEye, c)) <= 0) return null;
      let sign = 0;
      for (let i = 0; i < 4; i++) {
        const [ax, ay] = pts[i], [bx, by] = pts[(i + 1) % 4];
        const cr = (bx - ax) * (y - ay) - (by - ay) * (x - ax);
        if (Math.abs(cr) < 1e-6) continue;
        if (sign && Math.sign(cr) !== sign) return null;
        sign = Math.sign(cr);
      }
      return pts;
    };
    const setXray = (on) => { xrayOn = on && HERO_FX.xray && !reduced; kick(); };
    const wrapXY = (e) => { const r = (canvas.parentElement || canvas).getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    // No browser menu on the machine: a long press on a phone (hold to see
    // inside) would otherwise open it.
    const onContext = (e) => e.preventDefault();
    let drag = null, tapped = false;
    const onDown = (e) => {
      if (e.button !== 0) return;
      if (introHold) takeOver(); // a hand on the machine: this canvas draws from here on
      // Hold still on the machine for a moment: it turns see-through until let go.
      clearTimeout(holdTimer);
      holding = false;
      holdTimer = setTimeout(() => { if (!dragged && !doorDrag && drag) { holding = true; setXray(true); } }, 380);
      ui.current.setCursor?.(null);
      tapped = false;
      drag = [e.clientX, e.clientY];
      dragging = true;
      canvas.setPointerCapture(e.pointerId);
      clearTimeout(resumeTimer);
      setHint(false);
      const pts = overDoor(e.clientX, e.clientY);
      if (pts) {
        // Pulling the latch edge toward the hinge side, on screen, opens it.
        const hinge = project([built.hinge[0], (doorFace[0][1] + doorFace[2][1]) / 2, built.hinge[1]], null);
        // (measured on the shut door, so pushing it back the other way shuts it)
        const shut = doorFace.map((p) => project(p, null));
        const far = shut.reduce((a, p) => (Math.abs(p[0] - hinge[0]) > Math.abs(a[0] - hinge[0]) ? p : a), shut[0]);
        const px = Math.max(60, Math.abs(far[0] - hinge[0]) * 1.3);
        doorDrag = { start: door, x: e.clientX, dir: Math.sign(hinge[0] - far[0]) || 1, px };
        canvas.style.cursor = "grabbing";
        kick();
      }
    };
    const onMove = (e) => {
      if (!drag) {
        // Hover: a hand over the door says "you can pull this".
        if (e.pointerType === "mouse") {
          const onDoor = !!overDoor(e.clientX, e.clientY);
          canvas.style.cursor = onDoor ? "pointer" : "";
          // On the door, a label by the mouse: "Pull to open the door".
          const [x, y] = wrapXY(e);
          ui.current.setCursor?.(onDoor ? { x, y, kind: "door" } : null);
        }
        return;
      }
      if (holding) return; // held for X-ray: the machine stays still
      if (Math.abs(e.clientX - drag[0]) + Math.abs(e.clientY - drag[1]) < (e.pointerType === "mouse" ? 1 : 6)) return;
      clearTimeout(holdTimer);
      dragged = true;
      if (doorDrag) {
        door = Math.min(1, Math.max(0, doorDrag.start + ((e.clientX - doorDrag.x) * doorDrag.dir) / doorDrag.px));
        drag = [e.clientX, e.clientY];
        kick();
        return;
      }
      // Turning by hand only while Auto-rotate is off; while it's on, a drag
      // on the machine does nothing (the turn carries on).
      if (!callbacks.current.paused) { dragged = false; return; }
      // Turning by hand with the door open: shut it, and keep the view where it is.
      if (doorWant || face > 0) { yaw = mem.yaw = yaw + smooth(face) * toDoor(); face = 0; doorWant = false; syncDoor(); }
      yaw = mem.yaw = yaw - (e.clientX - drag[0]) * 0.01;
      pitch = Math.min(0.9, Math.max(-0.1, pitch + (e.clientY - drag[1]) * 0.006));
      drag = [e.clientX, e.clientY];
      kick();
    };
    const onUp = () => {
      drag = null;
      dragging = false;
      canvas.style.cursor = "";
      clearTimeout(holdTimer);
      if (holding) { holding = false; dragged = false; tapped = false; setXray(false); return; }
      if (doorDrag) {
        // Let go: it settles open or shut, whichever it is nearer; a plain
        // tap on the door opens or shuts it too. A touch that turned into a
        // page scroll (no pointerup) changes nothing.
        const was = doorDrag.start > 0.5;
        doorWant = dragged ? door > (was ? 0.7 : 0.25) : (tapped ? !was : was);
        doorDrag = null; dragged = false; tapped = false;
        syncDoor();
        kick();
        return;
      }
      if (reduced) return;
      if (!dragged) {
        tapped = false;
        kick();
        return;
      }
      resumeTimer = setTimeout(() => {
        if (!callbacks.current.playing || callbacks.current.paused) return;
        resumeAfterDrag();
      }, RESUME_AFTER);
    };
    // While held for X-ray, a finger sliding a little doesn't scroll the page.
    const onTouchMove = (e) => { if (holding && e.cancelable) e.preventDefault(); };
    canvas.addEventListener("touchmove", onTouchMove, { passive: false });
    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointermove", onMove);
    const onPointerUp = () => { if (drag && !dragged) tapped = true; };
    const onLeave = (e) => { if (e.pointerType === "mouse") ui.current.setCursor?.(null); };
    canvas.addEventListener("pointerleave", onLeave);
    canvas.addEventListener("contextmenu", onContext);
    canvas.addEventListener("pointerup", onPointerUp);
    canvas.addEventListener("lostpointercapture", onUp);

    // Stop drawing while the hero is off screen or the tab is hidden.
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting && !document.hidden;
      if (visible) kick();
    });
    io.observe(canvas);
    const onVis = () => { visible = !document.hidden; if (visible) kick(); };
    document.addEventListener("visibilitychange", onVis);
    const onResize = () => kick();
    window.addEventListener("resize", onResize);
    // Scroll: as the hero scrolls away the machine turns a little. (The
    // shrink and drift are CSS, from --hero-scroll that HeroSlider sets.)
    const onScroll = () => {
      if (!HERO_FX.scroll || reduced) return;
      const k = scrollTurn();
      if (Math.abs(k - scrollK) < 0.002) return;
      scrollK = k;
      kick();
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    // The intro (machineCore.js) may already be turning this machine: carry
    // on its turn from the same moment, then drop its canvas, in this same
    // frame (this runs before paint), so the swap can't be seen.
    const takeOver = () => {
      introHold = false;
      const handoff = takeIntro(model);
      if (handoff != null && turn && callbacks.current.playing) {
        turn.t = Math.min(turn.dur, handoff);
        simT = handoff;
        yaw = mem.yaw = turn.from + turn.delta * ease(turn.t / turn.dur);
      }
      draw();
    };
    if (callbacks.current.playing) api.current.play(true);
    // If the intro draws in a worker, nothing on this thread can make it
    // stutter. During the first machine's opening turn this thread is busy
    // in bursts of 50-200 ms: React, the carousel, the other machines being
    // built, and the analytics scripts that load a few seconds in. So the
    // worker draws that whole turn; this canvas takes over (in one frame, at
    // the same angle) when the turn ends, or at once if the visitor touches
    // the machine or its buttons or the slide changes.
    if (introInWorker(model)) introHold = true;
    else takeOver();

    return () => {
      api.current = null;
      cancelAnimationFrame(raf);
      if (introHold) takeIntro(model); // unmounted before the hand-over: the intro ends too
      clearTimeout(resumeTimer);
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("scroll", onScroll);
      clearTimeout(holdTimer);
      canvas.removeEventListener("touchmove", onTouchMove);
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onPointerUp);
      canvas.removeEventListener("pointerleave", onLeave);
      canvas.removeEventListener("contextmenu", onContext);
      canvas.removeEventListener("lostpointercapture", onUp);
      canvas.parentElement?.classList.remove("is-3d");
      r.dispose();
    };
  }, [model, memory]);

  // Start a turn when this slide becomes active; freeze when it leaves.
  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    api.current?.play(playing);
  }, [playing]);
  useEffect(() => { api.current?.pause(paused); }, [paused]);
  useEffect(() => { api.current?.kick(); }, [view]);
  // Leaving the slide puts the view back to normal.
  useEffect(() => { if (!playing) { resetView(model); setCursor(null); } }, [playing, model]);

  // swiper-no-swiping: a drag on the machine turns it instead of changing slide.
  return (
    <>
      <canvas
        ref={canvasRef}
        className={`sess-3d-canvas swiper-no-swiping${paused ? " is-manual" : ""}`}
        role="img"
        aria-label={`${label} — rotating 3D view. With Auto-rotate off, drag to turn it${HERO_FX.door ? "; pull the door to open it" : ""}.`}
      />
      {cursor && <CursorLabel model={model} at={cursor} />}
      <MachineControls model={model} rotating={!paused} onToggleRotate={onTogglePause} canRotate={!!onTogglePause && !REDUCED} />
      {hint && (
        <span className="sess-3d-hint" aria-hidden="true" onAnimationEnd={() => setHint(false)}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 12a9 9 0 1 0 3-6.7" /><path d="M3 3v6h6" />
          </svg>
          {[paused ? "Drag to rotate" : "Auto-rotate off to turn by hand", HERO_FX.door && "pull the door"].filter(Boolean).join(" · ")}
        </span>
      )}
    </>
  );
}
