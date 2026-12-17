// Scroll flight: as the visitor scrolls down from the hero, the machine on
// screen lifts off, waits small at the side while the page goes by, then
// flies into its own card in "Our Product" (DemoProducts.jsx) and lands
// there. Scrolling back up runs it backwards and the hero gets its machine
// back. Desktop only (lg and up), and not with reduced motion.
//
// The flyer is a still picture of the machine as it was when the flight
// started (copied from the 3D canvas, or the slide photo without 3D).

const START = 24;          // px scrolled before it lifts off
const LIFT = 0.55;         // of the window height: hero -> waiting spot
const ARRIVE = 0.9;        // of the window height: waiting spot -> card
const LAND_AT = 0.42;      // the card's top at this height of the window = landed
const PRODUCT_LINKS = { battery: "/battery-test-chamber", thermal: "/thermal-cyclic-chamber", oven: "/flame-proof-hot-air-oven" };

const ease = (x) => (x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2);
const clamp = (x) => Math.min(1, Math.max(0, x));
const mix = (a, b, t) => a + (b - a) * t;

export function startFlight(section) {
  if (!section || !window.matchMedia("(min-width: 1024px)").matches) return () => {};
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return () => {};

  const flyer = document.createElement("div");
  flyer.className = "sess-flyer";
  flyer.setAttribute("aria-hidden", "true");
  const pic = document.createElement("canvas");
  flyer.appendChild(pic);
  document.body.appendChild(flyer);

  let flight = null; // { wrap, model, src: rect at capture, y0: scroll at capture, aspect }
  let landed = null, raf = 0;

  // The machine on screen now: the active slide's (or the static hero's).
  const currentWrap = () => {
    const all = [...section.querySelectorAll(".sess-3d-wrap[data-m3d]")];
    return all.find((w) => { const r = w.getBoundingClientRect(); return r.width && r.left >= -2 && r.right <= window.innerWidth + 2; });
  };

  const capture = () => {
    const wrap = currentWrap();
    if (!wrap) return null;
    const live = [...wrap.querySelectorAll(".sess-3d-canvas")].find((c) => c.width && wrap.classList.contains("is-3d"));
    const img = wrap.querySelector("img");
    const from = live || img;
    if (!from) return null;
    const r = from.getBoundingClientRect();
    if (!r.width || !r.height) return null;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    pic.width = Math.round(r.width * dpr);
    pic.height = Math.round(r.height * dpr);
    const g = pic.getContext("2d");
    g.clearRect(0, 0, pic.width, pic.height);
    try {
      if (live) live.sessDraw?.(); // draw now, so the copy isn't of a cleared buffer
      if (live) g.drawImage(live, 0, 0, pic.width, pic.height);
      else {
        // object-fit: contain, as the photo is shown
        const s = Math.min(r.width / img.naturalWidth, r.height / img.naturalHeight) * dpr;
        const w = img.naturalWidth * s, h = img.naturalHeight * s;
        g.drawImage(img, (pic.width - w) / 2, (pic.height - h) / 2, w, h);
      }
    } catch { return null; }
    return { wrap, model: wrap.dataset.m3d, src: { x: r.left, y: r.top, w: r.width, h: r.height }, y0: window.scrollY };
  };

  const targetCard = (model) => {
    const link = PRODUCT_LINKS[model];
    const a = link && document.querySelector(`[data-products] a[href="${link}"]`);
    return a?.querySelector("img")?.parentElement || null;
  };

  const show = (on) => {
    flyer.style.display = on ? "block" : "none";
    if (flight) flight.wrap.style.visibility = on ? "hidden" : "";
  };
  const place = (x, y, w, h, extra = "", opacity = 1) => {
    flyer.style.transform = `translate3d(${x}px, ${y}px, 0) ${extra}`;
    flyer.style.width = `${w}px`;
    flyer.style.height = `${h}px`;
    flyer.style.opacity = opacity;
  };
  const land = (card) => {
    if (landed === card) return;
    landed?.classList.remove("sess-landed");
    landed = card;
    if (card) { card.classList.remove("sess-landed"); void card.offsetWidth; card.classList.add("sess-landed"); }
  };

  const update = () => {
    raf = 0;
    const y = window.scrollY, H = window.innerHeight, W = window.innerWidth;
    if (y < START) {
      if (flight) { show(false); flight = null; }
      land(null);
      return;
    }
    if (!flight) {
      flight = capture();
      if (!flight) return;
    }
    const { src, y0 } = flight;
    const aspect = src.h / src.w;
    // Where it starts (the hero machine, moving up with the page) ...
    const s = { x: src.x, y: src.y - (y - y0), w: src.w, h: src.h };
    // ... where it waits: small, at the right, below the middle ...
    const hw = Math.min(170, W * 0.13), hh = hw * aspect;
    const wait = { x: W - hw - 112, y: H * 0.56, w: hw, h: hh };
    // ... and the card it lands in.
    const card = targetCard(flight.model);
    const cr = card?.getBoundingClientRect();
    const landY = cr ? y + cr.top - H * LAND_AT : Infinity; // scroll position where it lands

    const lift = ease(clamp((y - START) / (H * LIFT)));
    let r = {
      x: mix(s.x, wait.x, lift), y: mix(s.y, wait.y, lift),
      w: mix(s.w, wait.w, lift), h: mix(s.h, wait.h, lift),
    };
    let tilt = Math.sin(lift * Math.PI) * 14, opacity = 1;
    if (cr) {
      const arrive = ease(clamp(1 - (landY - y) / (H * ARRIVE)));
      if (arrive > 0) {
        // Fit inside the card's picture box, keeping its shape.
        const k = Math.min(cr.width / src.w, cr.height / src.h);
        const t = { w: src.w * k, h: src.h * k };
        t.x = cr.left + (cr.width - t.w) / 2;
        t.y = cr.top + (cr.height - t.h) / 2;
        r = { x: mix(r.x, t.x, arrive), y: mix(r.y, t.y, arrive), w: mix(r.w, t.w, arrive), h: mix(r.h, t.h, arrive) };
        tilt = Math.sin(arrive * Math.PI) * -12;
        opacity = 1 - clamp((arrive - 0.82) / 0.18);
      }
      if (y >= landY) { show(false); land(card); return; }
    }
    land(null);
    show(true);
    place(r.x, r.y, r.w, r.h, `perspective(900px) rotateY(${tilt}deg)`, opacity);
  };

  const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
  const onResize = () => { if (flight) { show(false); flight = null; } onScroll(); };
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onResize);
  onScroll();

  return () => {
    window.removeEventListener("scroll", onScroll);
    window.removeEventListener("resize", onResize);
    cancelAnimationFrame(raf);
    if (flight) flight.wrap.style.visibility = "";
    land(null);
    flyer.remove();
  };
}
