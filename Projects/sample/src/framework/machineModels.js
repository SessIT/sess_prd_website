// Simple 3D models for the home hero (used by Machine3D.jsx).
// Units are roughly metres; +z is the machine's front, y is up.
// Each builder returns a flat array: x,y,z, nx,ny,nz, r,g,b, material per vertex.

// Colour plus material: hex may carry a material number above the 24 colour
// bits (see mat() below); 0 = plain flat shading (battery, thermal).
const rgb = (hex) => [(hex >> 16 & 255) / 255, (hex >> 8 & 255) / 255, (hex & 255) / 255, Math.floor(hex / 0x1000000)];
// Materials for the realistic look (Machine3D.jsx shades each differently).
export const STEEL_MAT = 1, GLOSS = 2, SCREEN = 3, MATTE = 4, PAINT = 5, GLOW = 6, SHADOW = 9;
// GLOW: window glass lit from inside by the simulated test (Machine3D `glow`).
const mat = (hex, m) => hex + m * 0x1000000;

function builder() {
  const out = [];
  const tri = (a, b, c, n, col) => { for (const p of [a, b, c]) out.push(...p, ...n, ...col); };
  const quad = (a, b, c, d, n, col) => { tri(a, b, c, n, col); tri(a, c, d, n, col); };

  // Axis-aligned box from min/max corners.
  const box = ([x0, y0, z0], [x1, y1, z1], hex) => {
    const c = rgb(hex);
    quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], [0, 0, 1], c);   // front
    quad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], [0, 0, -1], c);  // back
    quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], [-1, 0, 0], c);  // left
    quad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [1, 0, 0], c);   // right
    quad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], [0, 1, 0], c);   // top
    quad([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], [0, -1, 0], c);  // bottom
  };

  // Cylinder centred at (x,y,z) along an axis, with capped ends.
  const cylinder = ([x, y, z], r, len, hex, axis = "y", seg = 28) => {
    const c = rgb(hex);
    const at = (ang, h) => {
      const u = r * Math.cos(ang), v = r * Math.sin(ang);
      return axis === "x" ? [x + h, y + u, z + v] : axis === "z" ? [x + u, y + v, z + h] : [x + u, y + h, z + v];
    };
    const radial = (ang) => {
      const u = Math.cos(ang), v = Math.sin(ang);
      return axis === "x" ? [0, u, v] : axis === "z" ? [u, v, 0] : [u, 0, v];
    };
    const axisN = axis === "x" ? [1, 0, 0] : axis === "z" ? [0, 0, 1] : [0, 1, 0];
    const h = len / 2;
    const centre = (s) => (axis === "x" ? [x + s, y, z] : axis === "z" ? [x, y, z + s] : [x, y + s, z]);
    for (let i = 0; i < seg; i++) {
      const a = (i / seg) * Math.PI * 2, b = ((i + 1) / seg) * Math.PI * 2;
      const na = radial(a), nb = radial(b);
      for (const [p, n] of [[at(a, -h), na], [at(b, -h), nb], [at(b, h), nb], [at(a, -h), na], [at(b, h), nb], [at(a, h), na]])
        out.push(...p, ...n, ...c);
      tri(centre(h), at(a, h), at(b, h), axisN, c);
      tri(centre(-h), at(b, -h), at(a, -h), axisN.map((v) => -v), c);
    }
  };

  // Box turned about the vertical axis: hinge point (x,z), length along the
  // direction `ang` (radians from +x toward +z), thickness t, height y0..y1.
  const turnedBox = ([x, z], len, t, y0, y1, ang, hex) => {
    const c = rgb(hex);
    const d = [Math.cos(ang), Math.sin(ang)], n = [-d[1], d[0]];
    const p = (a, b, y) => [x + d[0] * a + n[0] * b, y, z + d[1] * a + n[1] * b];
    const h = t / 2;
    const face = (q, nn) => quad(q[0], q[1], q[2], q[3], nn, c);
    face([p(0, h, y0), p(len, h, y0), p(len, h, y1), p(0, h, y1)], [n[0], 0, n[1]]);
    face([p(len, -h, y0), p(0, -h, y0), p(0, -h, y1), p(len, -h, y1)], [-n[0], 0, -n[1]]);
    face([p(len, h, y0), p(len, -h, y0), p(len, -h, y1), p(len, h, y1)], [d[0], 0, d[1]]);
    face([p(0, -h, y0), p(0, h, y0), p(0, h, y1), p(0, -h, y1)], [-d[0], 0, -d[1]]);
    face([p(0, h, y1), p(len, h, y1), p(len, -h, y1), p(0, -h, y1)], [0, 1, 0]);
    face([p(0, -h, y0), p(len, -h, y0), p(len, h, y0), p(0, h, y0)], [0, -1, 0]);
  };

  // Prism along x: a convex outline of [z, y] points (in order round the
  // edge) pushed out from x0 to x1. Used for chamfered and sloped shapes.
  const prismX = (pts, x0, x1, hex) => {
    const c = rgb(hex);
    const P = (x, [z, y]) => [x, y, z];
    // Wind each cap so it faces outward whichever way the outline runs.
    let area = 0;
    pts.forEach(([z, y], i) => { const [z2, y2] = pts[(i + 1) % pts.length]; area += z * y2 - z2 * y; });
    const ccw = area > 0; // counter-clockwise in (z, y) means the -x cap is front-facing as listed
    for (let i = 1; i < pts.length - 1; i++) {
      if (ccw) {
        tri(P(x0, pts[0]), P(x0, pts[i]), P(x0, pts[i + 1]), [-1, 0, 0], c);
        tri(P(x1, pts[0]), P(x1, pts[i + 1]), P(x1, pts[i]), [1, 0, 0], c);
      } else {
        tri(P(x0, pts[0]), P(x0, pts[i + 1]), P(x0, pts[i]), [-1, 0, 0], c);
        tri(P(x1, pts[0]), P(x1, pts[i]), P(x1, pts[i + 1]), [1, 0, 0], c);
      }
    }
    pts.forEach((a, i) => {
      const b = pts[(i + 1) % pts.length];
      let nz = b[1] - a[1], ny = -(b[0] - a[0]);
      if (!ccw) { nz = -nz; ny = -ny; }
      const l = Math.hypot(nz, ny) || 1;
      quad(P(x0, a), P(x0, b), P(x1, b), P(x1, a), [0, ny / l, nz / l], c);
    });
  };

  // Rough sphere (for the size-compare person's head).
  const sphere = ([x, y, z], r, hex, seg = 14) => {
    const c = rgb(hex);
    const P = (i, j) => { const a = (i / seg) * Math.PI * 2, b = (j / seg) * Math.PI - Math.PI / 2; return [Math.cos(b) * Math.cos(a), Math.sin(b), Math.cos(b) * Math.sin(a)]; };
    for (let i = 0; i < seg; i++) for (let j = 0; j < seg; j++) {
      const q = [P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1)];
      for (const k of [0, 1, 2, 0, 2, 3]) out.push(x + q[k][0] * r, y + q[k][1] * r, z + q[k][2] * r, ...q[k], ...c);
    }
  };

  // Moves what fn() draws out of the machine into a named part, which
  // Machine3D draws on its own (a door that swings, internals for the
  // see-through view, the size-compare person).
  const parts = {};
  const part = (name, fn) => {
    const start = out.length;
    fn();
    const v = out.splice(start);
    (parts[name] ||= []).push(...v);
  };
  // A 1.75 m person (simple figure), standing at (x, z) facing +z.
  const person = (x, z) => part("person", () => {
    const C = mat(0x8796a6, 5), D = mat(0x5d6b7a, 5);
    for (const dx of [-0.09, 0.09]) cylinder([x + dx, 0.43, z], 0.065, 0.86, D, "y", 16);
    box([x - 0.19, 0.86, z - 0.11], [x + 0.19, 1.45, z + 0.11], C);
    for (const dx of [-0.25, 0.25]) cylinder([x + dx, 1.13, z], 0.05, 0.62, C, "y", 14);
    cylinder([x, 1.5, z], 0.05, 0.1, C, "y", 12);
    sphere([x, 1.64, z], 0.11, C);
  });

  return { out, box, cylinder, turnedBox, prismX, sphere, part, parts, person };
}

// What a builder returns: the machine's triangles, with its named parts and
// how the door swings (hinge x, z; +1/-1 = which way it opens) attached.
const model = (out, parts, extra) => Object.assign(out, { parts, ...extra });

// Battery Test Chamber, laid out from the slide 1 photo (seen from the
// front-left). Front (+z) has three equal bays: plain chamber side, red
// control panel, and a tall cabinet with an open bay holding two red gas
// cylinders. The cream chamber door with its viewing window is on the left
// side (-x). Blower and two exhaust stacks on top, red castors underneath.
export function batteryTestChamber() {
  const { out, box, cylinder, turnedBox, part, parts, person } = builder();
  const BODY = 0x3d5266, BASE = 0x384c5f, SEAM = 0x26333f, CREAM = 0xe6e0cf, DARK = 0x1b232b;
  const STEEL = 0xaab0b8, RED = 0xb3262b, BLACK = 0x14181d, BAY = 0x18212a;
  const L = -0.975, R = 0.975, F = 0.55, B = -0.55;  // left, right, front, back
  const Y0 = 0.16, TOP = 1.81, SPLIT = 0.75;          // body bottom, top, upper/lower seam
  // Soft floor shadow (size set by `shadow` in Machine3D.jsx); drawn first.
  box([-1.5, 0, -0.95], [1.5, 0.002, 0.95], mat(0, SHADOW));
  const S1 = -0.325, S2 = 0.325;                       // bay boundaries along the front
  const BAY0 = 0.25, BAY1 = 1.05, BX0 = 0.37, BX1 = 0.93, BAYZ = F - 0.3;

  // Cabinet: chamber + control sections, then the tall right cabinet built
  // around an open bay.
  box([L, Y0, B], [S2, TOP, F], BODY);
  box([S2, BAY1, B], [R, TOP + 0.03, F], BODY);
  box([S2, Y0, B], [R, BAY1, BAYZ], BODY);
  box([S2, Y0, BAYZ], [BX0, BAY1, F], BODY);
  box([BX1, Y0, BAYZ], [R, BAY1, F], BODY);
  box([BX0, Y0, BAYZ], [BX1, BAY0, F], BODY);
  // Bay interior (dark).
  box([BX0, BAY0, BAYZ], [BX1, BAY1, BAYZ + 0.004], BAY);
  box([BX0, BAY0, BAYZ], [BX0 + 0.004, BAY1, F], BAY);
  box([BX1 - 0.004, BAY0, BAYZ], [BX1, BAY1, F], BAY);
  box([BX0, BAY1 - 0.004, BAYZ], [BX1, BAY1, F], BAY);
  box([BX0, BAY0, BAYZ], [BX1, BAY0 + 0.004, F], 0x222d38);

  // Lower base is a shade darker, with seams on the front and left side.
  box([L - 0.004, Y0, B - 0.004], [S2, SPLIT, F + 0.004], BASE);
  const seamF = (x0, y0, x1, y1) => box([x0, y0, F], [x1, y1, F + 0.008], SEAM);
  const seamL = (z0, y0, z1, y1) => box([L - 0.008, y0, z0], [L, y1, z1], SEAM);
  seamF(L, SPLIT - 0.008, S2, SPLIT + 0.008);
  seamF(S1 - 0.008, Y0, S1 + 0.008, TOP);
  seamF(S2 - 0.008, Y0, S2 + 0.008, TOP + 0.03);
  seamL(B, SPLIT - 0.008, F, SPLIT + 0.008);
  // Inset panel outline on the left base.
  seamL(-0.47, 0.67, 0.42, 0.68); seamL(-0.47, 0.25, 0.42, 0.26);
  seamL(-0.47, 0.25, -0.46, 0.68); seamL(0.41, 0.25, 0.42, 0.68);
  // Step where the tall cabinet meets the chamber top.
  box([S2 - 0.004, TOP, B], [S2 + 0.004, TOP + 0.03, F], SEAM);

  // Left side: chamber door (slate) with cream panel, dark window, red port,
  // black handle; hinges on the front-left corner.
  part("door", () => {
    box([L - 0.02, SPLIT + 0.06, -0.47], [L, TOP - 0.05, F - 0.02], BODY);
    box([L - 0.04, 0.865, -0.37], [L - 0.02, 1.72, 0.22], CREAM);
    box([L - 0.05, 1.07, -0.24], [L - 0.04, 1.51, 0.09], 0x2c3339);
    box([L - 0.055, 1.11, -0.2], [L - 0.05, 1.47, 0.05], mat(0x1b232b, GLOW));
    cylinder([L - 0.06, 1.29, -0.075], 0.045, 0.012, RED, "x");
    box([L - 0.09, 1.02, 0.25], [L - 0.04, 1.265, 0.3], BLACK);
  });
  // Behind the door: the chamber opening and racked battery modules.
  part("inside", () => {
    box([L - 0.004, SPLIT + 0.08, -0.45], [L, TOP - 0.07, F - 0.04], 0x10161c);
    for (const y of [0.98, 1.3, 1.6]) {
      box([L - 0.03, y - 0.02, -0.42], [L - 0.004, y, F - 0.07], 0x8a9199);
      for (let z = -0.38; z < F - 0.14; z += 0.2) {
        box([L - 0.028, y, z], [L - 0.006, y + 0.17, z + 0.16], 0x2f6fd6);
        box([L - 0.03, y + 0.13, z + 0.03], [L - 0.028, y + 0.15, z + 0.06], 0xd9dde2);
        box([L - 0.03, y + 0.13, z + 0.1], [L - 0.028, y + 0.15, z + 0.13], 0xc0392b);
      }
    }
  });
  // See-through view: what is inside the cabinet.
  part("xray", () => {
    for (const y of [0.98, 1.3, 1.6]) {
      box([L + 0.08, y - 0.02, -0.45], [S2 - 0.08, y, 0.45], 0x8a9199);
      for (let x = L + 0.12; x < S2 - 0.25; x += 0.24)
        for (const z of [-0.38, -0.08, 0.22]) box([x, y, z], [x + 0.2, y + 0.17, z + 0.2], 0x2f6fd6);
    }
    cylinder([-0.35, 1.3, B + 0.12], 0.22, 0.1, 0x6b7480, "z");               // circulation fan
    for (const y of [0.86, 0.9]) cylinder([-0.3, y, 0], 0.018, 1.2, mat(0xff7a1a, GLOW), "x"); // heater
    box([S2 + 0.08, 1.2, B + 0.1], [R - 0.08, 1.7, B + 0.35], 0x24303b);     // controller
    for (let k = 0; k < 4; k++) box([S2 + 0.12 + k * 0.12, 1.3, B + 0.35], [S2 + 0.2 + k * 0.12, 1.6, B + 0.37], 0x3ddc84);
  });
  person(L - 0.45, B + 0.15);
  for (const [hy0, hy1] of [[1.6, 1.66], [0.85, 0.91]])
    box([L - 0.015, hy0, F - 0.02], [L + 0.09, hy1, F + 0.03], BLACK);

  // Front middle: red control panel with its HMI (black glass, switched off,
  // as on all the hero machines) and two knobs.
  box([-0.137, 1.03, F], [0.117, 1.435, F + 0.03], RED);
  box([-0.091, 1.245, F + 0.03], [0.07, 1.36, F + 0.036], mat(0x050607, SCREEN));
  for (const kx of [-0.059, 0.039]) cylinder([kx, 1.145, F + 0.04], 0.022, 0.02, BLACK, "z");

  // Vent grilles (vertical slits) on the lower front.
  const grille = (x0, x1, y0, y1) => {
    for (let x = x0; x < x1; x += 0.03) box([x, y0, F], [x + 0.014, y1, F + 0.01], SEAM);
  };
  grille(-0.86, -0.47, 0.22, 0.35);
  grille(-0.21, 0.19, 0.26, 0.45);

  // Open bay: two red gas cylinders and the bay door swung open on its right hinge.
  for (const cx of [0.55, 0.77]) {
    const cz = F - 0.1;
    cylinder([cx, 0.525, cz], 0.065, 0.55, RED, "y");
    cylinder([cx, 0.82, cz], 0.05, 0.05, RED, "y");
    cylinder([cx, 0.87, cz], 0.022, 0.06, 0x2a2f35, "y");
  }
  const DOOR = (110 * Math.PI) / 180;
  turnedBox([R - 0.01, F + 0.015], 0.56, 0.025, BAY0, BAY1, DOOR, BODY);
  turnedBox([R - 0.01 + Math.cos(DOOR) * 0.5, F + 0.015 + Math.sin(DOOR) * 0.5], 0.02, 0.05, 0.6, 0.7, DOOR, BLACK);

  // Back: panel seams and a service grille, so the rear isn't a flat slab.
  const seamB = (x0, y0, x1, y1) => box([x0, y0, B - 0.012], [x1, y1, B], SEAM);
  seamB(S1 - 0.008, Y0, S1 + 0.008, TOP);
  seamB(S2 - 0.008, Y0, S2 + 0.008, TOP + 0.03);
  seamB(L, SPLIT - 0.008, R, SPLIT + 0.008);
  for (let x = -0.2; x < 0.2; x += 0.03) box([x, 0.3, B - 0.014], [x + 0.014, 0.5, B], SEAM);
  for (let x = 0.47; x < 0.84; x += 0.03) box([x, 1.3, B - 0.014], [x + 0.014, 1.55, B], SEAM);

  // Vent slots on top of the tall cabinet.
  for (let x = 0.45; x < 0.86; x += 0.035) box([x, TOP + 0.03, -0.38], [x + 0.014, TOP + 0.034, -0.2], SEAM);

  // Top: blower (housing + motor on a bracket) with two pipes running to the
  // front, and two black exhaust stacks on steel flanges.
  box([-0.8, TOP, -0.42], [-0.5, TOP + 0.05, -0.2], 0x5d6670);
  cylinder([-0.76, 2.0, -0.31], 0.16, 0.09, 0x8d949c, "x");
  cylinder([-0.76, 2.0, -0.31], 0.07, 0.13, 0x7d838b, "x");
  cylinder([-0.6, 1.97, -0.31], 0.085, 0.2, 0x7f868f, "x");
  cylinder([-0.49, 1.97, -0.31], 0.05, 0.02, 0x7d838b, "x");
  for (const px of [-0.66, -0.57]) {
    cylinder([px, 1.9, -0.06], 0.022, 0.46, STEEL, "z");
    cylinder([px, 1.855, 0.17], 0.022, 0.09, STEEL, "y");
    cylinder([px, TOP + 0.005, 0.17], 0.035, 0.01, STEEL, "y");
  }
  for (const [sx, sz] of [[-0.27, -0.28], [-0.25, 0.1]]) {
    cylinder([sx, TOP + 0.008, sz], 0.1, 0.016, STEEL, "y");
    cylinder([sx, TOP + 0.11, sz], 0.05, 0.2, BLACK, "y");
    cylinder([sx, TOP + 0.215, sz], 0.054, 0.02, STEEL, "y");
  }
  cylinder([-0.14, 1.93, 0.1], 0.02, 0.18, STEEL, "x");
  cylinder([-0.05, 1.87, 0.1], 0.02, 0.12, STEEL, "y");

  // Castors: black swivel bracket + red wheel near each corner.
  for (const wx of [L + 0.09, R - 0.09])
    for (const wz of [B + 0.09, F - 0.09]) {
      box([wx - 0.045, 0.11, wz - 0.045], [wx + 0.045, Y0, wz + 0.045], BLACK);
      cylinder([wx, 0.07, wz], 0.07, 0.045, RED, "x");
      cylinder([wx, 0.07, wz], 0.025, 0.06, BLACK, "x");
    }

  return model(out, parts, { hinge: [L - 0.01, F - 0.02], opens: 1 });
}

// Rectangle outline (four thin bars) on one face of a box, for panel seams.
// face: "-x" | "+x" | "-z" | "+z"; at: that face's x or z; [u0,u1] runs along
// the face (z for x faces, x for z faces), [y0,y1] up it.
function outline(box, face, at, [u0, u1], [y0, y1], hex, w = 0.014, d = 0.006) {
  const out = face[0] === "-" ? -1 : 1;
  const bar = (a0, a1, b0, b1) => {
    const n0 = out > 0 ? at : at - d, n1 = out > 0 ? at + d : at;
    if (face[1] === "x") box([n0, b0, a0], [n1, b1, a1], hex);
    else box([a0, b0, n0], [a1, b1, n1], hex);
  };
  bar(u0, u1, y1 - w, y1);
  bar(u0, u1, y0, y0 + w);
  bar(u0, u0 + w, y0, y1);
  bar(u1 - w, u1, y0, y1);
}

// Thermal Cyclic Test Chamber, laid out from the slide 2 drawing (seen from
// above, front-left). A long dark-green cabinet runs front to back; the cream-
// door test chamber stands on a steel frame against its left side. On top: a
// horizontal tank at the back, a red box and a stack light at the front. The
// cabinet's left face has a cream control strip near the front.
export function thermalCyclicChamber() {
  const { out, box, cylinder, part, parts, person } = builder();
  const BODY = 0x414d4a, TOPC = 0x56625f, SEAM = 0x29312f, CREAM = 0xebe5d3, FRAME = 0x2f3836;
  const H = 1.4;                       // cabinet height
  const CX0 = -0.94, CX1 = 0, CZ0 = -0.54, CZ1 = 0.28, CY0 = 0.42, CY1 = 1.35; // chamber
  box([-1.65, 0, -1.65], [1.65, 0.002, 1.65], mat(0, SHADOW)); // soft floor shadow

  // Main cabinet with plinth and inset top panels.
  box([0.02, 0, -1.03], [0.98, 0.06, 1.03], 0x262d2b);
  box([0, 0.06, -1.05], [1, H, 1.05], BODY);
  box([0.04, H, -1.01], [0.96, H + 0.006, 0.07], TOPC);
  box([0.04, H, 0.13], [0.96, H + 0.006, 1.01], TOPC);
  // Panel seams on every side.
  outline(box, "-x", 0, [-1.0, -0.6], [0.12, 1.34], SEAM);
  outline(box, "-x", 0, [0.33, 0.7], [0.72, 1.34], SEAM);
  outline(box, "-x", 0, [0.33, 0.7], [0.12, 0.66], SEAM);
  outline(box, "+z", 1.05, [0.05, 0.95], [0.12, 1.34], SEAM);
  outline(box, "+x", 1, [-1.0, 0.0], [0.12, 1.34], SEAM);
  outline(box, "+x", 1, [0.05, 1.0], [0.12, 1.34], SEAM);
  outline(box, "-z", -1.05, [0.05, 0.95], [0.12, 1.34], SEAM);

  // Cream control strip on the cabinet's left face: the HMI at the top (black
  // glass, switched off, like the other machines'), indicator dots and a dial.
  box([-0.012, 0.12, 0.74], [0, 1.3, 0.94], CREAM);
  box([-0.02, 0.98, 0.76], [-0.012, 1.24, 0.92], SEAM);                    // bezel
  box([-0.026, 1.0, 0.775], [-0.02, 1.22, 0.905], mat(0x050607, SCREEN));   // screen
  for (const y of [0.86, 0.75, 0.64]) box([-0.02, y, 0.83], [-0.012, y + 0.025, 0.85], SEAM);
  cylinder([-0.018, 0.27, 0.84], 0.035, 0.012, SEAM, "x");

  // Top: horizontal tank on two saddles, red box, stack light.
  for (const sx of [0.38, 0.82]) box([sx - 0.04, H, -0.66], [sx + 0.04, H + 0.07, -0.44], FRAME);
  cylinder([0.6, 1.56, -0.55], 0.14, 0.72, 0x4b5855, "x");
  box([0.33, H, 0.62], [0.68, H + 0.28, 0.98], 0xc0392b);
  cylinder([0.1, H + 0.09, 0.78], 0.045, 0.18, 0x41703c, "y");
  cylinder([0.1, H + 0.23, 0.78], 0.045, 0.1, 0xb5402c, "y");
  cylinder([0.1, H + 0.285, 0.78], 0.03, 0.01, 0x7a2a1f, "y");

  // Test chamber: body, inset top, panel seam on its front, cream door with
  // window and handle on its left face.
  box([CX0, CY0, CZ0], [CX1, CY1, CZ1], BODY);
  box([CX0 + 0.04, CY1, CZ0 + 0.04], [CX1 - 0.04, CY1 + 0.006, CZ1 - 0.04], TOPC);
  outline(box, "+z", CZ1, [CX0 + 0.05, CX1 - 0.05], [CY0 + 0.05, CY1 - 0.05], SEAM);
  outline(box, "-z", CZ0, [CX0 + 0.05, CX1 - 0.05], [CY0 + 0.05, CY1 - 0.05], SEAM);
  part("door", () => {
    box([CX0 - 0.035, CY0 + 0.02, CZ0 + 0.015], [CX0, CY1 - 0.02, CZ1 - 0.015], CREAM);
    box([CX0 - 0.05, 0.64, -0.34], [CX0 - 0.035, 1.09, 0.0], 0xd8d1bc);
    box([CX0 - 0.056, 0.68, -0.31], [CX0 - 0.05, 1.05, -0.03], mat(0x58625f, GLOW));
    box([CX0 - 0.1, 0.69, 0.07], [CX0 - 0.035, 0.95, 0.12], 0x2e3634);
  });
  // Behind the door: the chamber opening, a shelf and a circuit board under test.
  part("inside", () => {
    box([CX0 - 0.004, CY0 + 0.04, CZ0 + 0.03], [CX0, CY1 - 0.04, CZ1 - 0.03], 0x1a2422);
    for (const y of [0.7, 1.0]) {
      box([CX0 - 0.03, y - 0.015, CZ0 + 0.06], [CX0 - 0.004, y, CZ1 - 0.06], 0xa7adb3);
      box([CX0 - 0.024, y, -0.4], [CX0 - 0.008, y + 0.012, 0.12], 0x1f7a3a);
      for (let z = -0.36; z < 0.1; z += 0.1) box([CX0 - 0.03, y + 0.012, z], [CX0 - 0.012, y + 0.04, z + 0.05], 0x222222);
    }
  });
  // See-through view: shelves and samples in the chamber, refrigeration in the cabinet.
  part("xray", () => {
    for (const y of [0.7, 1.0]) {
      box([CX0 + 0.08, y - 0.015, CZ0 + 0.08], [CX1 - 0.08, y, CZ1 - 0.08], 0xa7adb3);
      box([CX0 + 0.2, y, -0.4], [CX1 - 0.2, y + 0.012, 0.15], 0x1f7a3a);
    }
    cylinder([0.5, 0.35, -0.4], 0.2, 0.42, 0x2b2f33, "y");                      // compressor
    for (let y = 0.25; y < 1.25; y += 0.08) cylinder([0.5, y, 0.45], 0.012, 0.8, 0xb87333, "z"); // coil
    cylinder([0.5, 1.1, -0.85], 0.2, 0.08, 0x6b7480, "z");                       // fan
  });
  person(CX0 - 0.5, -0.95);

  // Steel stand under the chamber: four legs, rails at the floor and at the top.
  const fx0 = CX0 + 0.02, fx1 = CX1 - 0.06, fz0 = CZ0 + 0.02, fz1 = CZ1 - 0.02, t = 0.05;
  for (const x of [fx0, fx1 - t]) for (const z of [fz0, fz1 - t]) box([x, 0, z], [x + t, CY0, z + t], FRAME);
  for (const [y0, y1] of [[0.03, 0.08], [CY0 - 0.05, CY0]]) {
    box([fx0, y0, fz0], [fx1, y1, fz0 + t], FRAME);
    box([fx0, y0, fz1 - t], [fx1, y1, fz1], FRAME);
    box([fx0, y0, fz0], [fx0 + t, y1, fz1], FRAME);
    box([fx1 - t, y0, fz0], [fx1, y1, fz1], FRAME);
  }

  return model(out, parts, { hinge: [CX0 - 0.018, CZ1 - 0.015], opens: 1 });
}

// Flame Proof Hot Air Oven (HAO-64), built to the GA drawing
// SESS/URSC/HAO-64/R3 (mm in the drawing, metres here). Outer size 1045 wide
// x 1500 deep x 1360 high. The oven body (740 wide) has a chamfered front
// door with a black band over it; the electrical & instrumentation console
// (305 wide) runs down its right side, with the HMI on a 45° slope at the
// front. A DC console box (630 x 600 x 450) sits on a louvred AHU neck on
// top. Two louvred trapezoid skids underneath; feed-through flanges on the
// left; pipes to the pressure relief valve at the back.
// Colour schemes: the oven body stays brushed steel; `accent` paints the
// electrical console and the DC console box (null = all steel).
export const OVEN_THEMES = {
  steel: null,
  teal: mat(0x0a9696, PAINT),     // SESS brand teal
  charcoal: mat(0x30353d, PAINT), // dark grey powder coat
  blue: mat(0x2a56a6, PAINT),     // SESS brand blue
};
export function flameProofOven(theme = "steel") {
  const { out, box, cylinder, prismX, part, parts, person } = builder();
  // SS304 matte-finish body, gloss black trim, matte black grilles.
  const BODY = mat(0xc6c8cb, STEEL_MAT), SKID = mat(0xa9adb4, STEEL_MAT), SEAM = mat(0x7d828a, PAINT);
  const BLACK = mat(0x17181b, GLOSS), RED = mat(0xa8231c, PAINT), STEEL = mat(0xdfe2e6, STEEL_MAT);
  const GRILLE = mat(0x111214, MATTE), KNOB = mat(0x1f2125, GLOSS);
  const X0 = -0.5225, XS = 0.2225, X1 = 0.5225; // left side, oven|console split, right side
  const B = -0.75, F = 0.75, ZD = 0.6;           // back, front, back face of the door
  const Y0 = 0.1, YT = 0.8, CH = 0.068;          // body bottom and top, front chamfer

  // Soft shadow on the floor (shaded as a fading ellipse, see Machine3D.jsx).
  box([-0.95, 0, -1.15], [0.95, 0.002, 1.15], mat(0, SHADOW));

  // Two louvred trapezoid skids (100 high, 1020 long at the floor, 700 at the top).
  const trap = [[-0.55, 0], [0.47, 0], [0.283, Y0], [-0.414, Y0]];
  for (const [a, b] of [[-0.4545, -0.3445], [0.0575, 0.1675]]) {
    prismX(trap, a, b, SKID);
    for (let z = -0.33; z < 0.27; z += 0.04)
      for (const x of [a - 0.003, b]) box([x, 0.02, z], [x + 0.003, 0.08, z + 0.014], GRILLE);
  }

  // Oven body behind the door, and the door: chamfered top and bottom front
  // edges, red gasket line where it meets the body.
  box([X0, Y0, B], [XS - 0.005, YT, ZD], BODY);
  // Everything on the door swings with it (down to the latch handle).
  part("door", () => {
  const door = [[ZD, Y0], [F - CH, Y0], [F, Y0 + CH], [F, YT - CH], [F - CH, YT], [ZD, YT]];
  prismX(door, X0, XS - 0.005, BODY);
  });
  box([X0 - 0.003, Y0 + 0.006, ZD - 0.004], [XS - 0.003, YT + 0.003, ZD + 0.004], RED);
  part("door", () => {
  // Black band down the door, over its top, with a rounded bottom end.
  const band = [[ZD + 0.004, YT + 0.005], [F - CH + 0.002, YT + 0.005], [F + 0.005, YT - CH + 0.002], [F + 0.005, 0.31], [ZD + 0.004, 0.31]];
  prismX(band, -0.2675, -0.0125, BLACK);
  cylinder([-0.14, 0.31, F + 0.0025], 0.1275, 0.005, BLACK, "z", 40);
  // "SESS" on the band, in block letters (w wide, h tall, stroke k).
  const w = 0.044, h = 0.066, k = 0.011, LY = 0.45, LZ = F + 0.005;
  const stroke = (x0, y0, x1, y1) => box([x0, y0, LZ], [x1, y1, LZ + 0.003], mat(0xc8ccd2, STEEL_MAT));
  const S = (x) => {
    stroke(x, LY + h - k, x + w, LY + h); stroke(x, LY + (h - k) / 2, x + w, LY + (h + k) / 2); stroke(x, LY, x + w, LY + k);
    stroke(x, LY + h / 2, x + k, LY + h); stroke(x + w - k, LY, x + w, LY + h / 2);
  };
  const E = (x) => {
    stroke(x, LY, x + k, LY + h);
    stroke(x, LY + h - k, x + w, LY + h); stroke(x, LY + (h - k) / 2, x + w * 0.85, LY + (h + k) / 2); stroke(x, LY, x + w, LY + k);
  };
  [S, E, S, S].forEach((letter, i) => letter(-0.14 - 0.105 + i * (w + 0.0137)));
  // Door latch: handle on the door, keeper on the console.
  box([0.15, 0.43, F], [0.2, 0.48, F + 0.03], STEEL);
  cylinder([0.13, 0.455, F + 0.04], 0.012, 0.1, STEEL, "x");
  });
  box([0.235, 0.435, F], [0.27, 0.475, F + 0.025], STEEL);
  // Behind the door: the hot chamber with trays and samples.
  part("inside", () => {
    box([X0 + 0.03, Y0 + 0.03, ZD + 0.004], [XS - 0.035, YT - 0.03, ZD + 0.008], mat(0x3a2a20, GLOW));
    for (const y of [0.27, 0.45, 0.63]) {
      box([X0 + 0.04, y - 0.008, ZD + 0.008], [XS - 0.045, y, ZD + 0.05], mat(0xd6d9dd, STEEL_MAT));
      for (let x = X0 + 0.08; x < XS - 0.15; x += 0.16) box([x, y, ZD + 0.012], [x + 0.11, y + 0.05, ZD + 0.045], mat(0x6d5a48, PAINT));
    }
  });
  // See-through view: trays, heaters and the circulation fan inside the oven,
  // controllers in the console and the DC box.
  part("xray", () => {
    for (const y of [0.27, 0.45, 0.63]) box([X0 + 0.05, y - 0.008, B + 0.06], [XS - 0.05, y, ZD - 0.04], mat(0xd6d9dd, STEEL_MAT));
    for (const z of [-0.5, -0.2, 0.1, 0.4]) cylinder([-0.15, 0.16, z], 0.015, 0.62, mat(0xff7a1a, GLOW), "x");
    cylinder([-0.15, 0.45, B + 0.06], 0.18, 0.05, mat(0x8a9098, STEEL_MAT), "z");
    box([XS + 0.04, 0.2, -0.5], [X1 - 0.04, 0.6, 0.3], mat(0x24303b, PAINT));
    box([-0.4, 0.98, -0.38], [0.11, 1.28, -0.3], mat(0x1f7a3a, PAINT));
  });
  person(-0.86, 0.3);
  // Door hinges on the left side.
  for (const [y0, y1] of [[0.58, 0.72], [0.17, 0.31]]) {
    box([X0 - 0.035, y0, 0.575], [X0 + 0.002, y1, 0.665], STEEL);
    box([X0 - 0.04, y0 + 0.02, 0.6], [X0 - 0.03, y1 - 0.02, 0.64], SEAM);
  }

  // Console down the right side: 45° slope at the top front carries the HMI.
  const con = [[B, Y0], [F - CH, Y0], [F, Y0 + CH], [F, 0.6], [F - 0.2, YT], [B, YT]];
  const ACCENT = OVEN_THEMES[theme] ?? BODY;
  prismX(con, XS, X1, ACCENT);
  prismX(con.map(([z, y]) => [z + (z > 0 ? 0.002 : -0.002), y + (y > 0.5 ? 0.002 : -0.002)]), XS - 0.005, XS, SEAM);
  // HMI on the slope: bezel and screen (s along the slope, t out of it).
  const sl = (s, t) => [F - 0.7071 * s + 0.7071 * t, 0.6 + 0.7071 * s + 0.7071 * t];
  prismX([sl(0.035, 0), sl(0.25, 0), sl(0.25, 0.016), sl(0.035, 0.016)], 0.25, 0.49, mat(0x1c1d21, MATTE));
  // Black glass screen (switched off), a shade darker than its bezel.
  prismX([sl(0.06, 0.016), sl(0.225, 0.016), sl(0.225, 0.02), sl(0.06, 0.02)], 0.275, 0.465, mat(0x050607, SCREEN));
  // Console door on the front, hinged at the right edge.
  outline(box, "+z", F, [XS + 0.02, X1 - 0.03], [Y0 + CH + 0.01, 0.58], SEAM, 0.01, 0.004);
  for (const [y0, y1] of [[0.2, 0.27], [0.45, 0.52]]) box([X1 - 0.025, y0, F - 0.01], [X1 + 0.012, y1, F + 0.02], STEEL);
  // Side door on the console's right face, clamped with star knobs.
  box([X1, Y0 + 0.02, -0.235], [X1 + 0.004, YT - 0.02, -0.225], SEAM);
  for (const [y, z] of [[0.75, -0.26], [0.67, -0.2], [0.25, -0.2], [0.16, -0.26]]) {
    cylinder([X1 + 0.012, y, z], 0.03, 0.024, KNOB, "x");
    cylinder([X1 + 0.03, y, z], 0.012, 0.02, STEEL, "x");
  }

  // Top of the body: panel seams, and the raised square plate near the front.
  const top = (x0, z0, x1, z1) => box([x0, YT, z0], [x1, YT + 0.003, z1], SEAM);
  top(-0.446, -0.69, 0.1435, -0.68); top(-0.446, 0.57, 0.1435, 0.58);
  top(-0.446, -0.69, -0.436, 0.58); top(0.1335, -0.69, 0.1435, 0.58);
  box([-0.295, YT, 0.21], [-0.017, YT + 0.035, 0.48], BODY);
  box([-0.275, YT + 0.035, 0.23], [-0.037, YT + 0.055, 0.46], mat(0xcdd1d6, STEEL_MAT));

  // Feed-through flange (6 terminals) on the oven's left side.
  const feed = (y, z) => {
    cylinder([X0 - 0.02, y, z], 0.06, 0.04, STEEL, "x");
    cylinder([X0 - 0.044, y, z], 0.075, 0.012, mat(0xd0d3d8, STEEL_MAT), "x");
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2;
      cylinder([X0 - 0.052, y + Math.sin(a) * 0.042, z + Math.cos(a) * 0.042], 0.011, 0.008, BLACK, "x");
    }
  };
  feed(0.455, 0.35);

  // AHU neck with louvre grilles, and the DC console box on it.
  const NX0 = -0.3425, NX1 = 0.0675, NZ0 = -0.375, NZ1 = 0.03, NY1 = 0.905;
  box([NX0, YT, NZ0], [NX1, NY1, NZ1], mat(0xa3a7ae, STEEL_MAT));
  box([NX0 + 0.015, YT + 0.015, NZ1], [NX1 - 0.015, NY1 - 0.015, NZ1 + 0.003], GRILLE);
  for (let x = NX0 + 0.04; x < NX1 - 0.03; x += 0.05) box([x, YT + 0.015, NZ1], [x + 0.006, NY1 - 0.015, NZ1 + 0.006], mat(0x9a9ea5, STEEL_MAT));
  for (const x of [NX0 - 0.003, NX1]) {
    box([x, YT + 0.015, NZ0 + 0.015], [x + 0.003, NY1 - 0.015, NZ1 - 0.015], GRILLE);
    for (let z = NZ0 + 0.04; z < NZ1 - 0.03; z += 0.05) box([x - 0.002, YT + 0.015, z], [x + 0.005, NY1 - 0.015, z + 0.006], mat(0x9a9ea5, STEEL_MAT));
  }
  const BX0 = -0.4575, BX1 = 0.1725, BZ0 = -0.453, BZ1 = 0.147, BY0 = NY1, BY1 = 1.355;
  box([BX0, BY0, BZ0], [BX1, BY1, BZ1], ACCENT);
  box([BX0 + 0.006, BY0 + 0.006, BZ1], [BX1 - 0.006, BY1 - 0.006, BZ1 + 0.018], OVEN_THEMES[theme] ?? mat(0xcacdd2, STEEL_MAT)); // front door
  box([(BX0 + BX1) / 2 - 0.004, BY1, BZ0], [(BX0 + BX1) / 2 + 0.004, BY1 + 0.003, BZ1], SEAM); // top seam
  for (const y of [1.02, 1.24]) {
    box([BX1 - 0.01, y - 0.025, 0.1], [BX1 + 0.022, y + 0.025, BZ1 + 0.02], STEEL);
    cylinder([BX1 + 0.03, y, 0.0], 0.011, 0.2, STEEL, "z");
    cylinder([BX1 + 0.03, y, -0.07], 0.016, 0.06, BLACK, "z");
  }
  // Feed-through on the box's left side.
  cylinder([BX0 - 0.012, 1.08, -0.17], 0.06, 0.024, STEEL, "x");
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * Math.PI * 2;
    cylinder([BX0 - 0.026, 1.08 + Math.sin(a) * 0.035, -0.17 + Math.cos(a) * 0.035], 0.009, 0.008, BLACK, "x");
  }

  // Pipework: frame from the box's right side down to the console top and
  // forward along it; line from the back of the box to the relief valve.
  const PX = 0.2935;
  cylinder([PX, 1.05, -0.15], 0.012, 0.5, STEEL, "y");
  for (const y of [1.3, 0.95]) cylinder([(BX1 + PX) / 2, y, -0.15], 0.012, PX - BX1, STEEL, "x");
  cylinder([PX, YT + 0.014, 0.125], 0.012, 0.55, STEEL, "z");
  cylinder([0.05, 1.0, (BZ0 - 0.72) / 2], 0.012, 0.72 + BZ0, STEEL, "z");
  cylinder([0.05, 0.9, -0.72], 0.012, 0.2, STEEL, "y");
  cylinder([0.4, YT + 0.05, -0.7], 0.022, 0.1, STEEL, "y");
  cylinder([0.4, YT + 0.11, -0.7], 0.03, 0.03, KNOB, "y");

  return model(out, parts, { hinge: [X0, ZD], opens: -1, angle: 0.9 });
}

// Hot air oven as in the original slide 3 photo (the one kept on the site):
// a warm-grey cabinet on a black plinth, seen from the front-right. The door
// on the left (hinged at its left edge, red latch lever, blue gasket inside)
// opens onto a steel chamber with a circulation fan and a port in the back
// wall and a wire shelf. Control panel down the right of the front (black
// HMI and a red emergency button), blower housing on a neck on top, and a
// red / amber / green stack light at the back right.
export function ovenClassic() {
  const { out, box, cylinder, part, parts, person } = builder();
  const BODY = mat(0xdcd9d2, PAINT), PANEL = mat(0xe2dfd9, PAINT), NECK = mat(0xa5a29c, PAINT);
  const PLINTH = mat(0x1b1c1f, MATTE), BLACK = mat(0x17181b, GLOSS), STEEL = mat(0xd5d8dc, STEEL_MAT);
  const LINER = mat(0xb4b7bb, STEEL_MAT), DARK = mat(0x2b2e33, MATTE), BLUE = mat(0x2350b8, GLOSS), RED = mat(0xc8251d, GLOSS);
  const X0 = -0.5, X1 = 0.5, B = -0.57, F = 0.43; // sides, back, front
  const Y0 = 0.07, YT = 0.9;                       // body bottom (on the plinth) and top
  const OX0 = -0.43, OX1 = 0.21, OY0 = 0.21, OY1 = 0.82, CD = 0.5; // door opening and chamber depth
  const ZC = F - CD;                                // the chamber's back wall

  // Soft shadow on the floor, and the black plinth (set in a little).
  box([-0.95, 0, -1.05], [0.95, 0.002, 0.95], mat(0, SHADOW));
  box([X0 + 0.05, 0, B + 0.05], [X1 - 0.04, Y0, F - 0.05], PLINTH);

  // Cabinet, hollow behind the door: a block behind the chamber, then the
  // walls round the opening (their inner faces are the chamber's sides).
  box([X0, Y0, B], [X1, YT, ZC], BODY);
  box([X0, Y0, ZC], [OX0, YT, F], BODY);
  box([OX1, Y0, ZC], [X1, YT, F], BODY);
  box([OX0, OY1, ZC], [OX1, YT, F], BODY);
  box([OX0, Y0, ZC], [OX1, OY0, F], BODY);
  // Louvred vent on the back.
  box([-0.3, 0.3, B - 0.004], [0.3, 0.62, B], DARK);
  for (let y = 0.32; y < 0.6; y += 0.035) box([-0.29, y, B - 0.014], [0.29, y + 0.012, B - 0.004], mat(0xb9b6b0, PAINT));
  // Blue gasket lining the opening's mouth.
  const g = 0.02, gz = F - 0.03;
  box([OX0, OY0, gz], [OX0 + g, OY1, F + 0.001], BLUE);
  box([OX1 - g, OY0, gz], [OX1, OY1, F + 0.001], BLUE);
  box([OX0, OY1 - g, gz], [OX1, OY1, F + 0.001], BLUE);
  box([OX0, OY0, gz], [OX1, OY0 + g, F + 0.001], BLUE);
  // Latch keeper beside the opening, hinges at its left.
  box([OX1 + 0.006, 0.47, F], [OX1 + 0.036, 0.53, F + 0.02], STEEL);
  const DX0 = -0.455, DX1 = 0.236, DZ = F + 0.008, DT = 0.052; // door edges, back face, thickness
  for (const y of [0.3, 0.7]) box([DX0 - 0.022, y - 0.05, F - 0.01], [DX0 + 0.004, y + 0.05, DZ + DT], STEEL);

  // The door: panel, gasket on its back, red latch lever on its free edge.
  part("door", () => {
    box([DX0, 0.185, DZ], [DX1, 0.845, DZ + DT], BODY);
    box([DX0 + 0.02, 0.205, DZ + DT], [DX1 - 0.02, 0.825, DZ + DT + 0.002], PANEL);
    const gx0 = OX0 - 0.012, gx1 = OX1 + 0.012, gy0 = OY0 - 0.012, gy1 = OY1 + 0.012, t = 0.024;
    box([gx0, gy0, F], [gx0 + t, gy1, DZ], BLUE);
    box([gx1 - t, gy0, F], [gx1, gy1, DZ], BLUE);
    box([gx0, gy1 - t, F], [gx1, gy1, DZ], BLUE);
    box([gx0, gy0, F], [gx1, gy0 + t, DZ], BLUE);
    box([DX1 - 0.06, 0.47, DZ + DT], [DX1 - 0.02, 0.53, DZ + DT + 0.02], STEEL);
    cylinder([DX1 - 0.04, 0.5, DZ + DT + 0.035], 0.016, 0.03, STEEL, "z");
    cylinder([DX1 + 0.005, 0.5, DZ + DT + 0.045], 0.012, 0.1, RED, "x");
  });

  // Behind the door: steel back wall with the fan and a port, wire shelf.
  part("inside", () => {
    box([OX0 + g, OY0 + g, ZC], [OX1 - g, OY1 - g, ZC + 0.004], LINER);
    const fx = OX1 - 0.17, fy = 0.6;
    [[0.13, DARK], [0.118, STEEL], [0.1, DARK], [0.088, STEEL], [0.07, DARK], [0.058, STEEL], [0.04, DARK], [0.022, STEEL]]
      .forEach(([r, c], i) => cylinder([fx, fy, ZC + 0.008 + i * 0.002], r, 0.004, c, "z", 36));
    // Guard bars across the grille.
    box([fx - 0.125, fy - 0.005, ZC + 0.024], [fx + 0.125, fy + 0.005, ZC + 0.027], STEEL);
    box([fx - 0.005, fy - 0.125, ZC + 0.024], [fx + 0.005, fy + 0.125, ZC + 0.027], STEEL);
    cylinder([OX0 + 0.13, 0.62, ZC + 0.008], 0.055, 0.008, STEEL, "z");
    cylinder([OX0 + 0.13, 0.62, ZC + 0.012], 0.042, 0.004, DARK, "z");
    const sy = 0.36, sz0 = ZC + 0.03, sz1 = F - 0.05;
    for (const x of [OX0 + g, OX1 - g - 0.012]) box([x, sy - 0.012, sz0], [x + 0.012, sy, sz1], STEEL);
    for (const z of [sz0, sz1 - 0.012]) box([OX0 + g, sy - 0.012, z], [OX1 - g, sy, z + 0.012], STEEL);
    for (let z = sz0 + 0.03; z < sz1 - 0.02; z += 0.03) box([OX0 + g, sy - 0.006, z], [OX1 - g, sy, z + 0.004], STEEL);
  });

  // Control panel down the right of the front: black HMI with a red
  // emergency stop beneath its screen.
  box([0.255, 0.15, F], [0.49, 0.86, F + 0.022], PANEL);
  const PZ = F + 0.022;
  box([0.288, 0.38, PZ], [0.457, 0.71, PZ + 0.02], BLACK);
  box([0.302, 0.55, PZ + 0.02], [0.443, 0.69, PZ + 0.024], mat(0x050607, SCREEN));
  cylinder([0.3725, 0.44, PZ + 0.03], 0.03, 0.02, mat(0x3a3d42, GLOSS), "z");
  cylinder([0.3725, 0.44, PZ + 0.05], 0.026, 0.022, RED, "z");

  // On top: neck, blower housing, and the stack light at the back right.
  box([-0.27, YT, -0.24], [0.2, YT + 0.07, 0.06], NECK);
  box([-0.33, YT + 0.07, -0.3], [0.26, YT + 0.42, 0.12], BODY);
  box([-0.33, YT + 0.418, -0.095], [0.26, YT + 0.422, -0.085], NECK); // lid seam
  const LX = 0.43, LZ = -0.4;
  cylinder([LX, YT + 0.015, LZ], 0.055, 0.03, PLINTH, "y");
  cylinder([LX, YT + 0.14, LZ], 0.012, 0.22, PLINTH, "y");
  [[mat(0x1f8a3a, GLOSS), 0.25], [mat(0xe08a1a, GLOSS), 0.33], [RED, 0.41]]
    .forEach(([c, y]) => cylinder([LX, YT + y + 0.04, LZ], 0.035, 0.078, c, "y"));
  cylinder([LX, YT + 0.505, LZ], 0.035, 0.014, mat(0x6b6e73, GLOSS), "y");

  // See-through view: the circulation fan and its motor behind the back
  // wall, heaters under the shelf, the controller behind the panel.
  part("xray", () => {
    const MOTOR = mat(0x5a6068, STEEL_MAT), PCB = mat(0x1f7a3a, PAINT), RELAY = mat(0x3b4148, PAINT);
    // Fan motor behind the back wall, its shaft through to the fan.
    cylinder([OX1 - 0.17, 0.6, ZC - 0.1], 0.07, 0.14, MOTOR, "z");
    cylinder([OX1 - 0.17, 0.6, ZC - 0.015], 0.012, 0.04, STEEL, "z");
    // Heater elements under the shelf.
    for (const z of [ZC + 0.08, ZC + 0.22, ZC + 0.36]) cylinder([(OX0 + OX1) / 2, 0.26, z], 0.012, OX1 - OX0 - 0.08, mat(0xff7a1a, GLOW), "x");
    // Behind the panel: controller board, relays and a contactor.
    box([0.3, 0.48, 0.12], [0.45, 0.72, 0.13], PCB);
    for (const y of [0.3, 0.38]) for (const x of [0.3, 0.355, 0.41]) box([x, y, 0.1], [x + 0.04, y + 0.06, 0.16], RELAY);
    // Blower in the housing on top.
    cylinder([-0.03, YT + 0.245, -0.09], 0.13, 0.16, MOTOR, "z");
    cylinder([-0.03, YT + 0.245, 0.0], 0.05, 0.04, STEEL, "z");
  });
  person(-0.95, 0.3);

  return model(out, parts, { hinge: [DX0, DZ], opens: -1 });
}
