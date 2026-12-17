// The intro's drawing, off the main thread (see startIntro in machineCore.js).
// While the page loads, React and the carousel keep the main thread busy for
// 50-150 ms at a time; drawn there, the first machine's turn stuttered in its
// first seconds. Here, on an OffscreenCanvas, it keeps turning through them.
//
// Messages in:  { canvas, model, w, h, scroll }  then  { w, h }  /  { scroll }
// Messages out: { started }  (performance.timeOrigin-based ms, when the turn began)
//               { drawn: true }  (after the first frame)
import { MODELS, TAU, TURN_SECONDS, IDENTITY, ease, makeProgram, prepared, camera, setFrame } from "./machineCore";
import { HERO_FX } from "./heroSim";

let gl = null, canvas = null, model = null, prog = null, r = null;
let w = 0, h = 0, scroll = 0, start = 0, drawn = false;

function frame(now) {
  if (!r && prog.ready()) {
    try { r = prog.setup(); } catch (err) { console.error("3D intro could not start:", err); return; }
  }
  if (r && w && h) {
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    gl.viewport(0, 0, w, h);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    if (!start) { start = now; postMessage({ started: performance.timeOrigin + now }); }
    const config = MODELS[model];
    const t = Math.min(TURN_SECONDS, (now - start) / 1000);
    const ang = config.yaw + TAU * ease(t / TURN_SECONDS) + (HERO_FX.scroll ? scroll * 1.1 : 0);
    setFrame(gl, r.u, model, camera(model, r.fitY, ang, config.pitch, w / h), ang, t);
    gl.uniformMatrix4fv(r.u.model, false, IDENTITY);
    gl.uniform1f(r.u.xray, 0);
    r.range("main");
    r.range("door");
    if (!drawn) { drawn = true; postMessage({ drawn: true }); }
  }
  requestAnimationFrame(frame);
}

onmessage = ({ data }) => {
  if (data.w != null) { w = data.w; h = data.h; }
  if (data.scroll != null) scroll = data.scroll;
  if (!data.canvas) return;
  canvas = data.canvas;
  model = data.model;
  gl = canvas.getContext("webgl", { antialias: true, alpha: true, premultipliedAlpha: true });
  if (!gl) return;
  prog = makeProgram(gl, model);
  prepared(model);
  requestAnimationFrame(frame);
};
