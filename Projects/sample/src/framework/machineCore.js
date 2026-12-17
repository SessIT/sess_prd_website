// The hero's 3D machines without React: models, geometry, shaders, camera,
// and the early intro that starts the first machine turning as soon as the
// page's photo is painted, before React and the full viewer (Machine3D.jsx)
// have loaded. Machine3D takes over from the intro at the same angle.
import { batteryTestChamber, thermalCyclicChamber, ovenClassic } from "./machineModels";
import { HERO_FX, simulate } from "./heroSim";

// Each machine starts (and stops) at the same angle as its slide photo.
// yaw: camera angle round the machine (negative = from the front-left);
// pitch: camera height angle; target: the point it turns around. The
// thermal drawing is isometric (no perspective), so its camera sits far
// back with a narrow lens (fov) to flatten the view the same way.
// shift: moves the picture on screen (lens shift, x/y in -1..1 units) without
// moving the point it turns around, so the first 3D frame lines up with the
// photo it replaces (measured from the photos' machine outlines).
export const MODELS = {
  battery: { build: batteryTestChamber, yaw: -0.78, pitch: 0.3, distance: 5.8, target: [0, 1.12, 0], shift: [-0.04, 0.164], shadow: [0, 0, 1.36, 0.8] },
  thermal: { build: thermalCyclicChamber, yaw: -0.85, pitch: 0.56, distance: 11.26, fov: 0.27, target: [0.03, 0.78, 0], shift: [-0.099, -0.047], shadow: [0, 0, 1.42, 1.45] },
  oven: { build: ovenClassic, yaw: 0.45, pitch: 0.06, distance: 4.0, target: [0, 0.7, -0.07], shift: [0, 0.05], shadow: [0, -0.07, 0.78, 0.85] }, // laid out from the slide photo
};

// ---- Work done ahead of time ----
// Building a machine's geometry and its steady-size table takes tens of ms;
// done in one go as the 3D started, it froze the page (and the typed title)
// for a moment. prepare3d does it in small steps when the browser is idle,
// before the canvas is made; the mount effect then only sets up WebGL.
const PREP = {};
const idle = (fn) => ("requestIdleCallback" in window ? window.requestIdleCallback(fn, { timeout: 800 }) : setTimeout(fn, 1));
const nextIdle = () => new Promise((res) => idle(res));

function geometry(model) {
  const { build } = MODELS[model];
  // The machine, then its parts, in one buffer; ranges[name] = [first vertex, count].
  const built = build();
  const parts = built.parts || {};
  const ranges = { main: [0, built.length / 10] };
  let all = built.slice();
  for (const name of ["door", "inside", "xray", "person"]) {
    if (!parts[name]) continue;
    ranges[name] = [all.length / 10, parts[name].length / 10];
    all = all.concat(parts[name]);
  }
  return { data: new Float32Array(all), ranges, built, parts };
}

// Steady size: turning a machine that's close to the camera made it look
// smaller (its near corner turns away) and lift off its floor line, so
// straight after the photo it seemed to shrink, then turn. For each angle
// we know how tall the outside of the machine is on screen; the picture
// is scaled so its top and floor line stay where the photo has them.
const FIT_STEPS = 96;
function fitTable(model, { data, ranges }) {
  const { distance, target, pitch: PITCH } = MODELS[model];
  const fov = MODELS[model].fov || 0.52;
  const pts = [];
  const add = (from, count) => {
    const every = Math.max(1, Math.floor(count / 1500));
    for (let v = from; v < from + count; v += every) {
      const i = v * 10;
      if (data[i + 9] > 8.5) continue; // the floor shadow
      pts.push(data[i], data[i + 1], data[i + 2]);
    }
  };
  add(...ranges.main);
  if (ranges.door) add(...ranges.door);
  // Worked out per angle as first needed (the first frames only need a few),
  // so no one step takes long.
  const table = new Float32Array(FIT_STEPS * 2).fill(NaN);
  const entry = (k) => {
    if (!Number.isNaN(table[k * 2])) return;
    const ang = (k / FIT_STEPS) * TAU;
    const eye = [
      target[0] + Math.sin(ang) * Math.cos(PITCH) * distance,
      target[1] + Math.sin(PITCH) * distance,
      target[2] + Math.cos(ang) * Math.cos(PITCH) * distance,
    ];
    const m = viewProjection(eye, target, fov, 1);
    let lo = Infinity, hi = -Infinity;
    for (let j = 0; j < pts.length; j += 3) {
      const x = pts[j], y = pts[j + 1], z = pts[j + 2];
      const w = m[3] * x + m[7] * y + m[11] * z + m[15];
      if (w <= 0) continue;
      const ny = (m[1] * x + m[5] * y + m[9] * z + m[13]) / w;
      if (ny < lo) lo = ny;
      if (ny > hi) hi = ny;
    }
    table[k * 2] = lo; table[k * 2 + 1] = hi;
  };
  const fitY = (ang) => {
    const f = ((((ang % TAU) + TAU) % TAU) / TAU) * FIT_STEPS;
    const k0 = Math.floor(f) % FIT_STEPS, k1 = (k0 + 1) % FIT_STEPS, u = f - Math.floor(f);
    entry(k0); entry(k1);
    return [table[k0 * 2] * (1 - u) + table[k1 * 2] * u, table[k0 * 2 + 1] * (1 - u) + table[k1 * 2 + 1] * u];
  };
  fitY.fill = () => { for (let k = 0; k < FIT_STEPS; k++) entry(k); };
  return fitY;
}

// Ready-made pieces for a model, made now if prepare3d hasn't run.
export function prepared(model) {
  const p = PREP[model] || (PREP[model] = {});
  if (!p.geo) p.geo = geometry(model);
  if (!p.fitY) p.fitY = fitTable(model, p.geo);
  return { ...p.geo, fitY: p.fitY };
}

// Geometry in one idle moment, the whole size table in the next (unless
// `quick`: then the table fills in as angles are first drawn).
export async function prepare3d(model, quick = false) {
  if (!MODELS[model]) return;
  const p = PREP[model] || (PREP[model] = {});
  if (!p.geo) { await nextIdle(); p.geo = geometry(model); }
  if (!p.fitY) p.fitY = fitTable(model, p.geo);
  if (!p.filled && !quick) { await nextIdle(); p.fitY.fill(); p.filled = true; }
}

export const TAU = Math.PI * 2;
// Share of a turn spent speeding up, and slowing down. The start is short so
// the machine is visibly moving at once (a long ramp looked like a stall).
const EASE_IN = 0.03, EASE_OUT = 0.12;

// Trapezoid speed profile: ramp up, steady, ramp down; x and result in 0..1.
export function ease(x) {
  const v = 1 / (1 - EASE_IN / 2 - EASE_OUT / 2);
  if (x < EASE_IN) return (v * x * x) / (2 * EASE_IN);
  if (x > 1 - EASE_OUT) return 1 - (v * (1 - x) * (1 - x)) / (2 * EASE_OUT);
  return v * (x - EASE_IN / 2);
}


export const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const norm = (a) => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];


export const smooth = (x) => x * x * (3 - 2 * x);
export const IDENTITY = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);

// Column-major perspective * lookAt.
export function viewProjection(eye, target, fovY, aspect, shift = [0, 0]) {
  const f = norm(sub(target, eye));
  const r = norm(cross(f, [0, 1, 0]));
  const u = cross(r, f);
  const t = 1 / Math.tan(fovY / 2);
  const near = 0.1, far = 50;
  const a = (far + near) / (near - far), b = (2 * far * near) / (near - far);
  const view = [
    r[0], u[0], -f[0], 0,
    r[1], u[1], -f[1], 0,
    r[2], u[2], -f[2], 0,
    -dot(r, eye), -dot(u, eye), dot(f, eye), 1,
  ];
  const proj = [t / aspect, 0, 0, 0, 0, t, 0, 0, -shift[0], -shift[1], a, -1, 0, 0, b, 0];
  const out = new Array(16).fill(0);
  for (let c = 0; c < 4; c++)
    for (let row = 0; row < 4; row++)
      for (let k = 0; k < 4; k++) out[c * 4 + row] += proj[k * 4 + row] * view[c * 4 + k];
  return new Float32Array(out);
}

export const TURN_SECONDS = 16;    // one full turn (eases in and out at the ends); 10 felt too fast to visitors

// Material 0 (battery, thermal): flat shading worked out per vertex, as
// before. Materials 1-9 (the oven) are lit per pixel to look like the real
// machine: brushed stainless steel with highlights and studio reflections,
// gloss black trim, a lit HMI screen, and a soft shadow on the floor.
export const VERT = `
attribute vec3 position, normal;
attribute vec4 color;
uniform mat4 viewProj, model; // model: places a part (the swinging door)
uniform float yaw;
varying vec3 paint, vColor, vN, vP, vL1, vL2;
varying float vMat;
vec3 turn(vec3 v){ float c=cos(yaw), s=sin(yaw); return normalize(vec3(c*v.x+s*v.z, v.y, -s*v.x+c*v.z)); }
void main(){
  vec4 wp = model * vec4(position, 1.0);
  gl_Position = viewProj * wp;
  vec3 n = normalize(mat3(model) * normal);
  // Lights follow the camera, so whichever side faces the viewer is lit.
  float light = .48 + .44*max(dot(n, turn(vec3(-.45,.75,.70))), 0.)
                    + .14*max(dot(n, turn(vec3(.80,.30,.35))), 0.)
                    + .08*max(n.y, 0.);
  paint = color.rgb * light;
  vColor = color.rgb; vN = n; vP = wp.xyz; vMat = color.a;
  vL1 = turn(vec3(-.45, .75, .70)); vL2 = turn(vec3(.80, .30, .35));
}`;
export const FRAG = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec3 eye;
uniform vec4 shadow; // floor shadow ellipse: centre x, z and radii x, z
uniform vec4 glow;   // window glow from the simulated test: rgb, amount
uniform float xray;  // 0..1 while the machine is held: see-through shell (internals drawn solid first)
varying vec3 paint, vColor, vN, vP, vL1, vL2;
varying float vMat;
float hash(float x){ return fract(sin(x*12.9898)*43758.5453); }
vec4 seeThrough(vec3 col){
  if (xray < .01) return vec4(col, 1.);
  vec3 n = normalize(vN), v = normalize(eye - vP);
  float edge = pow(1. - abs(dot(n, v)), 2.);
  vec3 c = mix(col, vec3(0., .74, .78) * (.55 + 1.1 * edge), xray * .9);
  float a = mix(1., .1 + .55 * edge, xray);
  return vec4(c * a, a);
}
void main(){
  if (vMat < .5) { gl_FragColor = seeThrough(paint); return; }
  if (vMat > 8.5) { // floor shadow: dark in the middle, fading out
    float d = length((vP.xz - shadow.xy) / shadow.zw);
    float a = .34 * (1. - smoothstep(.3, 1., d));
    gl_FragColor = vec4(0., 0., 0., a); return;
  }
  bool steel = vMat < 1.5, gloss = vMat > 1.5 && vMat < 2.5, screen = vMat > 2.5 && vMat < 3.5, matte = vMat > 3.5 && vMat < 4.5;
  bool lit = vMat > 5.5 && vMat < 6.5; // window lit from inside
  vec3 n = normalize(vN), v = normalize(eye - vP);
  vec3 L1 = normalize(vL1), L2 = normalize(vL2); // key and fill lights, turned with the camera
  vec3 base = vColor;
  // Brushed grain: fine vertical streaks across the steel.
  // SS304 matte finish: only a faint grain, no strong brushed streaks.
  if (steel) base *= .985 + .02 * hash(floor((vP.x + vP.z) * 700.));
  float hemi = .5 + .5 * n.y;                       // sky above, floor below
  float diff = .46 * max(dot(n, L1), 0.) + .16 * max(dot(n, L2), 0.);
  vec3 col = base * (.30 + .24 * hemi + diff);
  // Room light: faces get a little darker toward the floor, and darker
  // still right at it (contact shadow), as in a studio photo.
  col *= (.9 + .12 * smoothstep(.1, 1.35, vP.y)) * mix(.74, 1., smoothstep(0., .3, vP.y));
  float shin = steel ? 9. : gloss || lit ? 110. : screen ? 140. : matte ? 6. : 40.;
  float ks = steel ? .13 : gloss || lit ? .5 : screen ? .35 : matte ? .03 : .18;
  float s = pow(max(dot(n, normalize(L1 + v)), 0.), shin) * ks
          + pow(max(dot(n, normalize(L2 + v)), 0.), shin) * ks * .45;
  // Studio reflection: a bright soft box overhead and a lighter horizon.
  vec3 r = reflect(-v, n);
  float env = smoothstep(.15, .75, r.y) * .26 + smoothstep(-.25, .05, r.y) * .07;
  float fres = pow(1. - max(dot(n, v), 0.), 4.);
  vec3 tint = steel ? mix(vec3(1.), base, .6) : vec3(1.);
  col += tint * (s + env * ks * 1.5 + fres * .10 * ks);
  if (screen) col = base * 1.05 + vec3(s * .5 + env * .12);  // lit display, glass sheen
  if (lit) col = mix(col, glow.rgb, glow.a * .75) + glow.rgb * glow.a * .25;
  gl_FragColor = seeThrough(col);
}`;


// ---- Drawing, shared by the intro and Machine3D ----

// Compiles the shaders. With KHR_parallel_shader_compile the browser does it
// in the background: ready() says when, and the page isn't held up meanwhile.
// setup() then uploads the machine and returns what drawing needs; it throws
// if WebGL can't use the shaders.
export function makeProgram(gl, model) {
  const ext = gl.getExtension("KHR_parallel_shader_compile");
  const shader = (kind, src) => { const s = gl.createShader(kind); gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const vs = shader(gl.VERTEX_SHADER, VERT), fs = shader(gl.FRAGMENT_SHADER, FRAG);
  const program = gl.createProgram();
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  return {
    ready: () => !ext || gl.getProgramParameter(program, ext.COMPLETION_STATUS_KHR),
    setup() {
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        throw new Error(gl.getShaderInfoLog(vs) || gl.getShaderInfoLog(fs) || gl.getProgramInfoLog(program));
      }
      gl.useProgram(program);
      gl.enable(gl.DEPTH_TEST);
      gl.enable(gl.BLEND); // the floor shadow is see-through (premultiplied alpha)
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.clearColor(0, 0, 0, 0);
      // Geometry and the steady-size table: worked out ahead of time
      // (prepare3d) when the page had a free moment, or now if not.
      const geo = prepared(model);
      const buffer = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(gl.ARRAY_BUFFER, geo.data, gl.STATIC_DRAW);
      [["position", 3], ["normal", 3], ["color", 4]].forEach(([name, size], i) => {
        const loc = gl.getAttribLocation(program, name);
        gl.enableVertexAttribArray(loc);
        gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 40, i * 12);
      });
      const u = {};
      for (const name of ["viewProj", "model", "glow", "xray", "yaw", "eye", "shadow"]) u[name] = gl.getUniformLocation(program, name);
      const range = (name) => geo.ranges[name] && gl.drawArrays(gl.TRIANGLES, geo.ranges[name][0], geo.ranges[name][1]);
      const dispose = () => { gl.deleteBuffer(buffer); gl.deleteProgram(program); };
      return { ...geo, u, range, dispose };
    },
  };
}

// The camera for view angle `ang`. sizeK (0..1) steps back for the size
// compare. Steady size: turning a machine that's close to the camera made it
// look smaller (its near corner turns away) and lift off its floor line, so
// the picture is scaled so its top and floor line stay where the photo has
// them; eased out while the size compare steps back.
export function camera(model, fitY, ang, pitch, aspect, sizeK = 0) {
  const config = MODELS[model];
  const { target } = config;
  const dist = config.distance * (1 + 0.42 * smooth(sizeK));
  const eye = [
    target[0] + Math.sin(ang) * Math.cos(pitch) * dist,
    target[1] + Math.sin(pitch) * dist,
    target[2] + Math.cos(ang) * Math.cos(pitch) * dist,
  ];
  const m = viewProjection(eye, target, config.fov || 0.52, aspect, config.shift);
  const keep = 1 - smooth(sizeK);
  if (keep > 0.001) {
    const [lo0, hi0] = fitY(config.yaw);
    const [lo, hi] = fitY(ang);
    const sc = 1 + ((hi0 - lo0) / Math.max(1e-4, hi - lo) - 1) * keep;
    const sy = config.shift?.[1] || 0, sx = config.shift?.[0] || 0;
    const dy = (lo0 + sy - sc * (lo + sy)) * keep;
    for (let c = 0; c < 4; c++) {
      const wv = m[c * 4 + 3];
      m[c * 4] = sc * m[c * 4] + (1 - sc) * sx * wv; // x scaled round the machine's axis
      m[c * 4 + 1] = sc * m[c * 4 + 1] + dy * wv;
    }
  }
  return { eye, m };
}

// Sets the per-frame uniforms: camera, light angle, floor shadow, and the
// window glow from the pretend test run (simT seconds in).
export function setFrame(gl, u, model, cam, ang, simT) {
  gl.uniformMatrix4fv(u.viewProj, false, cam.m);
  gl.uniform1f(u.yaw, ang);
  gl.uniform3fv(u.eye, cam.eye);
  gl.uniform4fv(u.shadow, MODELS[model].shadow || [0, 0, 1, 1]);
  const sim = HERO_FX.heat ? simulate(model, simT) : null;
  // Glow fades in over the first second, so the first frame still matches the photo.
  gl.uniform4fv(u.glow, sim ? [...sim.glow, sim.glowAmt * smooth(Math.min(1, simT / 1.2))] : [0, 0, 0, 0]);
}

// How far the hero has scrolled away (0..1); the machine turns a little with it.
export const scrollTurn = () => Math.min(1, Math.max(0, window.scrollY / Math.max(1, window.innerHeight * 0.8)));

// Canvas size in device pixels (the same rule in the intro and Machine3D, so
// the hand-over frame matches).
export function fitCanvas(gl, canvas) {
  const ratio = Math.min(2, window.devicePixelRatio || 1);
  const w = Math.round(canvas.clientWidth * ratio), h = Math.round(canvas.clientHeight * ratio);
  if (!w || !h) return false;
  if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
  gl.viewport(0, 0, w, h);
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  return true;
}

// ---- The intro ----
// Until now the photo stood still until React, the carousel and the full
// viewer had all loaded and started (a second or more). The intro is a
// small separate script (heroIntro.js) that runs as soon as the page's
// photo is painted: it draws the first machine on its own canvas, over the
// photo, starting from the photo's angle, and turns it. It follows the
// photo's box as React and the carousel replace the page around it. When
// Machine3D mounts for that machine it calls takeIntro() and carries on the
// same turn from the same moment, then the intro's canvas is removed.
const intro = { model: null, start: 0, started: 0, worker: false, stop: null };

// Seconds into the intro's turn (and stops the intro), or null if there's none for this model.
export function takeIntro(model) {
  if (intro.model !== model || !intro.stop) return null;
  const t = intro.started ? (performance.timeOrigin + performance.now() - intro.started) / 1000
    : intro.start ? (performance.now() - intro.start) / 1000 : null;
  intro.stop();
  return t;
}

// True while the intro is turning this machine in its worker: Machine3D then
// lets it carry on until the page's loading work is over (see Machine3D).
export const introInWorker = (model) => intro.model === model && !!intro.stop && !!intro.worker;

// Seconds into the intro's turn, without stopping it (null until its first frame).
export function introElapsed(model) {
  if (intro.model !== model || !intro.stop || !intro.started) return null;
  return (performance.timeOrigin + performance.now() - intro.started) / 1000;
}

export function startIntro(model) {
  const config = MODELS[model];
  if (!config || intro.model) return;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced) return;
  intro.model = model;
  // The box the photo is in: the static copy's, then React's, then the
  // carousel's (the active slide's if there are several).
  const findWrap = () => {
    const all = document.querySelectorAll(`.sess-3d-wrap[data-m3d="${model}"]`);
    if (all.length < 2) return all[0] || null;
    return [...all].find((w) => w.closest(".swiper-slide-active")) || all[all.length - 1];
  };
  const canvas = document.createElement("canvas");
  canvas.className = "sess-3d-canvas sess-3d-intro";
  canvas.setAttribute("aria-hidden", "true");
  // Where the browser can, the machine is drawn in a worker (heroIntroWorker.js)
  // on an OffscreenCanvas, so the page's loading work (React, the carousel)
  // can't make the turn stutter. Otherwise it's drawn here.
  const offscreen = "transferControlToOffscreen" in canvas && typeof Worker !== "undefined";
  let worker = null, sent = { w: 0, h: 0, scroll: -1 }, workerDrawn = false;
  const gl = offscreen ? null : canvas.getContext("webgl", { antialias: true, alpha: true, premultipliedAlpha: true });
  if (!offscreen && !gl) return;
  let raf = 0, prog = null, r = null, wrap = null, stopped = false;
  const stop = () => {
    stopped = true;
    cancelAnimationFrame(raf);
    intro.stop = null;
    if (wrap && !wrap.querySelector(".sess-3d-canvas:not(.sess-3d-intro)")) wrap.classList.remove("is-3d");
    canvas.remove();
    if (worker) worker.terminate();
    else gl.getExtension("WEBGL_lose_context")?.loseContext();
  };
  intro.stop = stop;
  // If nothing takes over (Machine3D failed to load), the intro ends its turn
  // at the photo's angle and stays there, like the photo.

  const frame = (now) => {
    raf = 0;
    if (stopped) return;
    const w = findWrap();
    if (w && w !== wrap) {
      // React / the carousel replaced the photo: move over to the new one.
      if (wrap && !wrap.querySelector(".sess-3d-canvas:not(.sess-3d-intro)")) wrap.classList.remove("is-3d");
      wrap = w;
      wrap.appendChild(canvas);
    }
    if (worker) {
      // The worker draws; tell it the canvas size and scroll when they change.
      if (wrap) {
        const ratio = Math.min(2, window.devicePixelRatio || 1);
        const w = Math.round(canvas.clientWidth * ratio), h = Math.round(canvas.clientHeight * ratio);
        const scroll = HERO_FX.scroll ? scrollTurn() : 0;
        if (w && h && (w !== sent.w || h !== sent.h)) { sent.w = w; sent.h = h; worker.postMessage({ w, h }); }
        if (Math.abs(scroll - sent.scroll) > 0.001) { sent.scroll = scroll; worker.postMessage({ scroll }); }
        if (workerDrawn) wrap.classList.add("is-3d");
      }
      raf = requestAnimationFrame(frame);
      return;
    }
    if (!r && prog && prog.ready()) {
      try { r = prog.setup(); } catch (err) { console.error("3D intro could not start:", err); stop(); return; }
    }
    if (r && wrap && fitCanvas(gl, canvas)) {
      if (!intro.start) intro.start = now;
      const t = Math.min(TURN_SECONDS, (now - intro.start) / 1000);
      const ang = config.yaw + TAU * ease(t / TURN_SECONDS) + (HERO_FX.scroll ? scrollTurn() * 1.1 : 0);
      setFrame(gl, r.u, model, camera(model, r.fitY, ang, config.pitch, canvas.width / canvas.height), ang, t);
      gl.uniformMatrix4fv(r.u.model, false, IDENTITY);
      gl.uniform1f(r.u.xray, 0);
      r.range("main");
      r.range("door");
      wrap.classList.add("is-3d");
    }
    raf = requestAnimationFrame(frame);
  };

  // Start once the photo is on screen (it's the page's LCP: nothing here may
  // hold it up). The machine's geometry is built meanwhile, in an idle moment.
  // The shaders compile in the background (where the browser can) while
  // the geometry is built, then the first frame is drawn.
  const go = () => {
    if (stopped) return;
    if (offscreen) {
      try {
        worker = new Worker(new URL("./heroIntroWorker.js", import.meta.url), { type: "module" });
        worker.onmessage = ({ data }) => {
          if (data.started) intro.started = data.started;
          if (data.drawn) workerDrawn = true;
        };
        intro.worker = true;
        const off = canvas.transferControlToOffscreen();
        worker.postMessage({ canvas: off, model }, [off]);
      } catch (err) { console.error("3D intro could not start:", err); stop(); return; }
      raf = requestAnimationFrame(frame);
      return;
    }
    prog = makeProgram(gl, model);
    setTimeout(() => {
      if (stopped) return;
      prepared(model);
      raf = requestAnimationFrame(frame);
    }, 0);
  };
  let went = false;
  const painted = () => { if (!went) { went = true; requestAnimationFrame(() => requestAnimationFrame(go)); } };
  const waitPhoto = (tries = 0) => {
    if (stopped) return;
    const img = findWrap()?.querySelector("img");
    // Already loaded and the page has painted: it's on screen, start now.
    if (img && img.complete && performance.getEntriesByName("first-contentful-paint").length) { went = true; go(); }
    else if (img && img.complete) painted();
    else if (img) {
      img.addEventListener("load", painted, { once: true });
      img.addEventListener("error", painted, { once: true });
      setTimeout(painted, 2500); // the photo is slow: don't wait for it forever
    } else if (tries < 600) requestAnimationFrame(() => waitPhoto(tries + 1)); // React hasn't drawn the hero yet
    else stop();
  };
  waitPhoto();
}
