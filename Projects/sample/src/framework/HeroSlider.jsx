import React, { useCallback, useEffect, useLayoutEffect, useRef, useState, lazy, Suspense, startTransition } from "react";
import { Link } from "react-router-dom";
import { FaArrowLeft, FaArrowRight, FaPause, FaPlay } from "react-icons/fa";
import { useTheme } from "../context/ThemeContext";
import { HERO_FX, simulate } from "./heroFx";

// Swiper (JS + CSS) loads only when the carousel goes live — see HeroSwiper.jsx.
// Run fn when the browser has a free moment (soon, at the latest).
const idleThen = (fn) => ("requestIdleCallback" in window ? window.requestIdleCallback(fn, { timeout: 500 }) : setTimeout(fn, 1));

// Once a module has arrived it's used directly (loaded.X): React.lazy would
// still suspend on its first render and hold the update back ~300 ms.
const loaded = {};
const loadSwiper = () => import("./HeroSwiper").then((m) => { loaded.HeroSwiper = m.default; return m; });
const HeroSwiperLazy = lazy(loadSwiper);
// Rotating 3D machine (WebGL). Loads after the page is idle; the photo shows
// until its first frame is drawn, and stays as the fallback.
const loadMachine3D = () => import("./Machine3D").then((m) => { loaded.Machine3D = m.default; return m; });
const Machine3DLazy = lazy(loadMachine3D);

// "Live test" card beside the machine: readings from the pretend test run in
// heroFx.js (the 3D window glow follows the same run), with a small graph.
function LiveReadout({ model, active, paused }) {
  const [state, setState] = useState(null);
  const run = useRef({ t: 0, hist: [] });
  useEffect(() => {
    if (!active) { run.current = { t: 0, hist: [] }; setState(null); return undefined; }
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let last = performance.now();
    const tick = () => {
      const now = performance.now();
      if (!paused) run.current.t += (now - last) / 1000;
      last = now;
      const sim = simulate(model, run.current.t);
      const h = run.current.hist;
      h.push(sim.value);
      if (h.length > 48) h.shift();
      setState({ ...sim, hist: h.slice() });
    };
    tick();
    if (reduced) return undefined;
    const id = setInterval(tick, 200);
    return () => clearInterval(id);
  }, [model, active, paused]);
  // Graph: last ~10 s of the reading, drawn left to right; y 0..100 in the
  // chart box (CSS sizes it), so the dot and labels can sit on it in HTML.
  const xy = state ? state.hist.map((v, i) => [
    (i / 47) * 100,
    Math.max(4, Math.min(96, 92 - ((v - state.min) / (state.max - state.min)) * 84)),
  ]) : [];
  const line = xy.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  const area = xy.length ? `0,100 ${line} ${xy[xy.length - 1][0].toFixed(1)},100` : "";
  const end = xy[xy.length - 1];
  const fmt = (v) => (state.unit === "V" ? v.toFixed(2) : Math.round(v)) + (state.unit === "V" ? " V" : "°");
  return (
    <div className={`sess-live${state ? " is-on" : ""}`} aria-hidden="true">
      {state && (
        <>
          <div className="sess-live-head"><span className="sess-live-dot" />{state.title}</div>
          {state.rows.map((r) => <div key={r.slice(0, 6)} className="sess-live-row">{r}</div>)}
          <div className="sess-live-chart">
            <div className="sess-live-plot">
            <svg viewBox="0 0 100 100" preserveAspectRatio="none">
              <defs>
                <linearGradient id={`sess-live-fill-${model}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="var(--color-primary-500)" stopOpacity=".28" />
                  <stop offset="1" stopColor="var(--color-primary-500)" stopOpacity="0" />
                </linearGradient>
              </defs>
              {[25, 50, 75].map((y) => <line key={y} x1="0" x2="100" y1={y} y2={y} className="sess-live-grid" vectorEffect="non-scaling-stroke" />)}
              <polygon points={area} fill={`url(#sess-live-fill-${model})`} />
              <polyline points={line} fill="none" stroke="var(--color-primary-500)" strokeWidth="1.8" vectorEffect="non-scaling-stroke" strokeLinejoin="round" strokeLinecap="round" />
            </svg>
            {end && <span className="sess-live-now" style={{ left: `${end[0]}%`, top: `${end[1]}%` }} />}
            </div>
            <span className="sess-live-axis sess-live-max">{fmt(state.max)}</span>
            <span className="sess-live-axis sess-live-min">{fmt(state.min)}</span>
          </div>
        </>
      )}
    </div>
  );
}

import Slider1 from "../assets/SESS_batterytestchamberbanner_Homepage.webp";
import Slider2 from "../assets/SESS_thermalcyclicchamberbanner_Homepage.webp";
import Slider3 from "../assets/SESS_flameproofovenbanner_Homepage.webp";
import Slider1Sm from "../assets/SESS_batterytestchamberbanner_Homepage_mobile.webp";
import Slider2Sm from "../assets/SESS_thermalcyclicchamberbanner_Homepage_mobile.webp";
import Slider3Sm from "../assets/SESS_flameproofovenbanner_Homepage_mobile.webp";

// Phones get the 640w file (~half the bytes). Keep in sync with the hero
// preload in vite.config.js (imagesizes must match for the preload to be used).
const HERO_SIZES = "(max-width: 1023px) min(calc(100vw - 4rem), 640px), (min-width: 1536px) 860px, 680px";
const HERO_MIN_H = "var(--hero-h)"; // see .sess-hero-media in index.css


const slides = [
  {
    image: Slider1,
    imageSm: Slider1Sm,
    model3d: "battery",
    title: "Battery Test Chamber",
    subtitle: '"Industrial-Grade Battery Validation Starts Here."',
    description: "Our chambers replicate real-world stress to ensure battery systems meet the highest safety and reliability standards.",
    link: "/battery-test-chamber",
    specs: ["1000 L capacity", "EUCAR Level 7", "Auto safety shutdown"], // from the product page
  },
  {
    image: Slider2,
    imageSm: Slider2Sm,
    model3d: "thermal",
    title: "Thermal Cyclic Test Chamber",
    subtitle: '"Precision Testing for Thermal Resilience."',
    description: "Accelerate validation of thermal resilience with accurate and programmable transition control.",
    link: "/thermal-cyclic-chamber",
    specs: ["−40°C to +150°C", "Fast ramp rates", "PLC + HMI control"], // from the product page
  },
  {
    image: Slider3,
    imageSm: Slider3Sm,
    model3d: "oven", // ovenClassic: laid out from this photo (the drawing-based model is kept, unused)
    title: "Flame Proof Hot Air Oven",
    subtitle: '"Where Heat Meets Hazard, We Deliver Confidence."',
    description: "Engineered to perform where failure isn't an option. Our flameproof systems ensure safety in the most demanding industrial zones.",
    link: "/flame-proof-hot-air-oven",
    specs: ["Up to 200°C", "CO monitoring", "Auto safety shutdown"], // from the product page
  },
];

const HeroSlider = () => {
  const Machine3DC = loaded.Machine3D || Machine3DLazy;
  const HeroSwiperC = loaded.HeroSwiper || HeroSwiperLazy;
  const prevRef = useRef(null);
  const nextRef = useRef(null);

  // index.html paints a static copy of slide 1 (#hero-shell, see heroShell in
  // vite.config.js) before any JS runs. Drop it before this hero's first paint.
  useLayoutEffect(() => {
    document.getElementById("hero-shell")?.remove();
  }, []);

  // The carousel goes live (Swiper loads, autoplay starts) on the visitor's
  // first interaction, or 10s after load. Until then slide 1 is plain markup:
  // Swiper's init forced a full-page layout (~450ms on a throttled phone) in
  // the middle of page load, and rotating early made slide 2 the LCP element.
  const [live, setLiveNow] = useState(false);
  // Swapping the static slide for the carousel must not flash: load Swiper
  // first, and switch in a transition so React keeps the static slide on
  // screen (no Suspense fallback remount) until the carousel is ready.
  const setLive = useCallback((on, also) => {
    loadSwiper().then(() => startTransition(() => { also?.(); setLiveNow(on); }));
  }, []);
  useEffect(() => {
    const events = ["scroll", "pointerdown", "keydown", "touchstart"];
    let timer;
    const start = () => {
      cleanup();
      setLive(true);
    };
    const onLoad = () => { timer = setTimeout(start, 10000); };
    const cleanup = () => {
      clearTimeout(timer);
      window.removeEventListener("load", onLoad);
      events.forEach((e) => window.removeEventListener(e, start));
    };
    events.forEach((e) => window.addEventListener(e, start, { once: true, passive: true }));
    if (document.readyState === "complete") onLoad();
    else window.addEventListener("load", onLoad);
    return cleanup;
  }, []);
  // Start the 3D viewer as soon as the hero photo is on screen (so it never
  // competes with the photo, the LCP, or the first paint). Its code and
  // Swiper's are fetched then, and it starts the moment they arrive. (It used
  // to wait for the whole page to load and then up to 2.5 s for an idle
  // moment: the photo stood still meanwhile.) The carousel
  // goes live at the same moment: the 3D machine then starts inside it and is
  // never swapped from the static slide mid-turn (that swap was a blink just
  // before slide 2). Autoplay is held while the machine turns, so slide 1
  // still stays up for its whole turn.
  // Scroll: as the hero scrolls away the machine shrinks a little and drifts
  // (index.css, .sess-3d-wrap uses --hero-scroll). Set here, on the section,
  // from the first paint, so the photo does it too: when only the 3D did it,
  // a page loaded part-way down (Chrome restores the scroll position on a
  // reload) showed the photo full size, then shrank it as the 3D took over.
  const sectionRef = useRef(null);
  useLayoutEffect(() => {
    const el = sectionRef.current;
    if (!el || !HERO_FX.scroll || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let k = -1;
    const onScroll = () => {
      const v = Math.min(1, Math.max(0, window.scrollY / Math.max(1, window.innerHeight * 0.8)));
      if (Math.abs(v - k) < 0.002) return;
      k = v;
      el.style.setProperty("--hero-scroll", v.toFixed(3));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      el.style.removeProperty("--hero-scroll");
    };
  }, []);

  // Scroll flight into "Our Product" (desktop): loaded once the page is idle.
  useEffect(() => {
    if (!HERO_FX.flight) return;
    let stop = null, gone = false;
    const id = setTimeout(() => import("./heroFlight").then((m) => { if (!gone) stop = m.startFlight(sectionRef.current); }), 1500);
    return () => { gone = true; clearTimeout(id); stop?.(); };
  }, []);

  const [show3d, setShow3d] = useState(false);
  // Only the slide on screen starts its 3D at first. Each 3D machine costs a
  // WebGL context, shaders and geometry; done all at once it blocked the page
  // (the typed title stopped, then the machine jumped into motion). The
  // others are built one at a time once the title has finished typing, their
  // geometry worked out in idle moments first (prepare3d); a slide shown
  // before then builds its own as it comes up (the photo stays till then).
  const [more3d, setMore3d] = useState(0); // 3D allowed on slides 0..more3d
  useEffect(() => {
    if (!show3d || more3d >= slides.length - 1) return undefined;
    let gone = false;
    const timer = setTimeout(() => {
      loadMachine3D()
        .then((m) => m.prepare3d(slides[more3d + 1].model3d))
        .then(() => idleThen(() => { if (!gone) setMore3d((n) => n + 1); }));
    }, more3d === 0 ? 2500 : 700);
    return () => { gone = true; clearTimeout(timer); };
  }, [show3d, more3d]);

  // The 3D starts in steps, each in its own idle moment, so no one task is
  // long enough to stall the typed title: the machine's geometry, then its
  // size table (prepare3d), then the carousel goes live (still the photo),
  // then the canvas is made and the machine starts turning.
  const [want3d, setWant3d] = useState(false);
  useEffect(() => {
    if (!want3d || !live || show3d) return undefined;
    let gone = false;
    idleThen(() => { if (!gone) setShow3d(true); });
    return () => { gone = true; };
  }, [want3d, live, show3d]);
  useEffect(() => {
    let timer, gone = false, went = false;
    const go = () => {
      if (gone || went) return;
      went = true;
      // Fetch the code now (the photo is already painted, so there's
      // nothing left for it to hold up), then the steps above.
      Promise.all([loadMachine3D(), loadSwiper()])
        .then(([m]) => m.prepare3d(slides[0].model3d))
        .then(() => idleThen(() => { if (!gone) setLive(true, () => setWant3d(true)); }), () => { /* offline: the photo stays */ });
    };
    // The hero photo: the static shell's (production) or this slide's.
    const img = document.querySelector("#hero-shell img, .sess-hero-media img");
    const painted = () => requestAnimationFrame(() => requestAnimationFrame(go)); // after it's painted
    if (!img || img.complete) painted();
    else {
      img.addEventListener("load", painted, { once: true });
      img.addEventListener("error", painted, { once: true });
      timer = setTimeout(painted, 2500); // the photo is slow: don't wait for it forever
    }
    return () => {
      gone = true;
      img?.removeEventListener("load", painted);
      img?.removeEventListener("error", painted);
      clearTimeout(timer);
    };
  }, []);

  // Each 3D slide turns once, then moves the carousel on. Autoplay is held
  // while a machine turns; if the carousel isn't live yet, finishing the turn
  // makes it live and it goes on to slide 2.
  const swiperRef = useRef(null);
  const turningRef = useRef(false);
  // One memory per machine: its angle and any turn in progress survive the
  // static hero being swapped for the carousel.
  const memory3d = useRef({}).current;
  const memoryFor = (model) => (memory3d[model] ||= {});
  const [goTo, setGoTo] = useState(null);
  const [current, setCurrent] = useState(0);
  // Pause button (WCAG 2.2.2: moving content needs a way to stop it).
  const [paused, setPaused] = useState(false);
  const pausedRef = useRef(false);
  // Progress bar in the active dot, set straight on the element each frame.
  const fillRef = useRef(null);
  const setFill = useCallback((x) => {
    if (fillRef.current) fillRef.current.style.transform = `scaleX(${x})`;
  }, []);
  const startAutoplay = (swiper) => { if (!pausedRef.current) swiper.autoplay.start(); };

  const onTurnStart = useCallback(() => {
    turningRef.current = true;
    swiperRef.current?.autoplay?.stop();
  }, []);
  const onTurnDone = useCallback(() => {
    turningRef.current = false;
    const swiper = swiperRef.current;
    if (swiper && !swiper.destroyed) {
      swiper.slideNext();
      startAutoplay(swiper);
    } else {
      setGoTo(1);
      setLive(true);
    }
  }, []);
  const holdAutoplay = useCallback(() => turningRef.current || pausedRef.current, []);
  const onSlideChange = useCallback((swiper) => {
    setCurrent(swiper.realIndex);
    setFill(0);
    // Auto-rotate switched off is for that machine only: the next one turns.
    if (pausedRef.current) { pausedRef.current = false; setPaused(false); }
    // Left a 3D slide mid-turn for a slide without one: give autoplay back.
    if (turningRef.current && !slides[swiper.realIndex].model3d) {
      turningRef.current = false;
      startAutoplay(swiper);
    }
  }, [setFill]);
  // Slides without a turning machine (no WebGL, reduced motion) use autoplay's clock.
  const onAutoplayTimeLeft = useCallback((swiper, timeLeft, left) => {
    if (!turningRef.current) setFill(1 - left);
  }, [setFill]);

  const togglePause = () => {
    const next = !pausedRef.current;
    pausedRef.current = next;
    setPaused(next);
    const swiper = swiperRef.current;
    if (!swiper || swiper.destroyed) return;
    if (next) swiper.autoplay.stop();
    else if (!turningRef.current) swiper.autoplay.start();
  };
  const showSlide = (i) => {
    const swiper = swiperRef.current;
    if (swiper && !swiper.destroyed) swiper.slideToLoop(i);
    else if (i !== current) { setGoTo(i); setLive(true); }
  };

  const { theme } = useTheme();
  const isDark = theme === "dark";

  const arrowStyle = {
    position: "absolute",
    top: "50%",
    transform: "translateY(-50%)",
    zIndex: 30,
    width: "44px",
    height: "44px",
    borderRadius: "var(--border-radius-full)",
    border: `1px solid ${isDark ? "var(--border-default)" : "var(--color-neutral-300)"}`,
    background: isDark ? "rgba(2,6,23,0.90)" : "var(--surface-default)",
    color: isDark ? "var(--text-body)" : "var(--color-neutral-500)",
    cursor: "pointer",
    transition: "var(--transition-base)",
    boxShadow: "var(--shadow-sm)",
  };

  const arrowHover = e => {
    e.currentTarget.style.borderColor = "var(--color-primary-500)";
    e.currentTarget.style.color       = "var(--color-primary-500)";
  };
  const arrowUnhover = e => {
    e.currentTarget.style.borderColor = isDark ? "var(--border-default)" : "var(--color-neutral-300)";
    e.currentTarget.style.color       = isDark ? "var(--text-body)" : "var(--color-neutral-500)";
  };

  const renderSlide = (slide, index, active = true) => (
    <div
      className="relative flex items-center w-full overflow-hidden"
      style={{
        minHeight: HERO_MIN_H,
        background: isDark ? "var(--color-neutral-950)" : "var(--bg-subtle)",
      }}
    >
      {/* Static gradient + slowly drifting orbs. The orbs animate with CSS
          transforms only (compositor thread); the old framer-motion loops
          animated background-position and repainted every frame. */}
      <div
        className="absolute inset-0 z-0"
        style={{
          background: isDark
            ? "linear-gradient(270deg, #020617, #0f172a, #111827, #020617)"
            : "linear-gradient(270deg, var(--color-neutral-50), var(--color-neutral-100), var(--color-neutral-0), var(--color-neutral-50))",
        }}
      />

      <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
        <div
          className="sess-orb-a"
          style={{
            position: "absolute", top: "2.5rem", right: "5rem",
            width: "288px", height: "288px", borderRadius: "50%",
            filter: "blur(48px)", opacity: 0.20,
            background: isDark ? "var(--color-primary-500)" : "var(--color-primary-200)",
          }}
        />
        <div
          className="sess-orb-b"
          style={{
            position: "absolute", bottom: "2.5rem", left: "6rem",
            width: "288px", height: "288px", borderRadius: "50%",
            filter: "blur(48px)", opacity: 0.20,
            background: isDark ? "var(--color-secondary-500)" : "var(--color-secondary-100)",
          }}
        />
      </div>

      {/* Centered content row — capped so ultra-wide (2K/4K) screens
          don't push the text to the far-left edge of the viewport */}
      <div className="sess-hero-row relative z-10 flex flex-col lg:flex-row items-center w-full max-w-[1760px] mx-auto">
      <div className="w-full lg:w-[45%] flex flex-col justify-center px-8 sm:px-16 pt-6 sm:pt-8 pb-2 lg:py-0 lg:pl-24">
        {/* Plain text, no entrance animation: it shows at once, as in the
            static copy index.html paints first. */}
        <div className="w-full max-w-[34rem] mx-auto lg:max-w-none">
          <div className="flex items-center gap-3 mb-4 sm:mb-6">
            <span className="min-w-0" style={{
              fontFamily: "var(--font-body)",
              fontSize: "var(--text-sm)",
              fontWeight: "var(--font-weight-semibold)",
              letterSpacing: "var(--tracking-wider)",
              textTransform: "uppercase",
              color: "var(--color-primary-500)",
            }}>
              {slide.title}
            </span>
            <div style={{ flex: 1, height: "1px", background: isDark ? "var(--border-default)" : "var(--color-neutral-300)" }} />
          </div>

          <h2
            className="sess-hero-title text-center mb-3 sm:mb-5"
            style={{
              color: isDark ? "var(--text-heading)" : "var(--color-neutral-900)",
              fontFamily: "var(--font-display)",
              fontWeight: "var(--font-weight-bold)",
              fontSize: "clamp(var(--text-2xl), 3vw, var(--text-3xl))",
              lineHeight: "var(--leading-tight)",
            }}
          >
            {slide.subtitle}
          </h2>

          <p
            className="sess-hero-desc text-center leading-relaxed mb-4 sm:mb-6 max-w-sm mx-auto"
            style={{
              fontSize: "var(--text-sm)",
              color: isDark ? "var(--text-body)" : "var(--color-neutral-500)",
              lineHeight: "var(--leading-relaxed)",
            }}
          >
            {slide.description}
          </p>

          {slide.specs && (
            <ul className="sess-hero-specs" aria-label={`${slide.title} key features`}>
              {slide.specs.map((spec) => <li key={spec}>{spec}</li>)}
            </ul>
          )}

          <div className="sess-hero-cta flex justify-center">
            <Link
              to={slide.link}
              className="hover:scale-[1.04] active:scale-[0.96]"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "var(--space-3)",
                padding: "var(--space-3) var(--space-5)",
                borderRadius: "var(--border-radius-full)",
                // primary-700: white text on primary-500 failed WCAG contrast (2.6:1)
                background: "var(--color-primary-700)",
                color: "var(--color-neutral-0)",
                fontSize: "var(--text-xs)",
                fontWeight: "var(--font-weight-semibold)",
                textTransform: "uppercase",
                letterSpacing: "var(--tracking-widest)",
                textDecoration: "none",
                transition: "var(--transition-base)",
              }}
              onMouseEnter={e => e.currentTarget.style.background = "#006060"}
              onMouseLeave={e => e.currentTarget.style.background = "var(--color-primary-700)"}
            >
              Learn More<span className="sr-only"> about the {slide.title}</span>
              <FaArrowRight style={{ fontSize: "12px" }} />
            </Link>
          </div>
        </div>
      </div>

      <div className="sess-hero-mediacol w-full lg:w-[55%] flex items-center justify-center px-8 lg:pl-20 lg:pr-4 pt-2 pb-16 lg:py-0">
        <div className="sess-3d-wrap sess-hero-media w-full" data-m3d={slide.model3d} style={slide.zoom ? { "--hero-zoom": slide.zoom } : undefined}>
        <img
          key={index}
          src={slide.image}
          srcSet={`${slide.imageSm} 640w, ${slide.image} 900w`}
          sizes={HERO_SIZES}
          alt={slide.title}
          width={900}
          height={765}
          fetchPriority={index === 0 ? "high" : "low"}
          loading={index === 0 ? "eager" : "lazy"}
          decoding={index === 0 ? "sync" : "async"}
          className="w-full h-auto object-contain"
          style={{ maxHeight: "100vh" }}
        />
        {slide.model3d && show3d && (active || index <= more3d) && (
          <Suspense fallback={null}>
            <Machine3DC
              model={slide.model3d}
              label={slide.title}
              playing={active}
              paused={paused}
              memory={memoryFor(slide.model3d)}
              onTogglePause={togglePause}
              onTurnStart={onTurnStart}
              onTurnDone={onTurnDone}
              onProgress={setFill}
            />
          </Suspense>
        )}
        {slide.model3d && show3d && HERO_FX.live && <LiveReadout model={slide.model3d} active={active} paused={paused} />}
        </div>
      </div>
      </div>
    </div>
  );
  const staticSlide = <div className="w-full" style={{ minHeight: HERO_MIN_H }}>{renderSlide(slides[0], 0)}</div>;

  return (
    <section
      ref={sectionRef}
      style={{
        position: "relative",
        width: "100%",
        overflow: "hidden",
        minHeight: HERO_MIN_H,
        background: isDark ? "var(--color-neutral-950)" : "var(--bg-subtle)",
      }}
    >
      <button
        ref={prevRef}
        className="hidden lg:flex items-center justify-center"
        style={{ ...arrowStyle, left: "clamp(1.5rem, 2.5vw, 2.5rem)" }}
        aria-label="Previous slide"
        onMouseEnter={arrowHover} onMouseLeave={arrowUnhover}
      >
        <FaArrowLeft style={{ fontSize: "14px" }} />
      </button>

      <button
        ref={nextRef}
        className="hidden lg:flex items-center justify-center"
        style={{ ...arrowStyle, right: "clamp(1.5rem, 2.5vw, 2.5rem)" }}
        aria-label="Next slide"
        onMouseEnter={arrowHover} onMouseLeave={arrowUnhover}
      >
        <FaArrowRight style={{ fontSize: "14px" }} />
      </button>

      {/* Pause/play and slide dots; the active dot fills as its slide plays. */}
      <div
        className="sess-hero-controls"
        style={{ background: isDark ? "rgba(2,6,23,0.75)" : "rgba(255,255,255,0.78)" }}
      >
        <button
          type="button"
          className="sess-hero-pause"
          onClick={togglePause}
          aria-label={paused ? "Play slideshow" : "Pause slideshow"}
        >
          {paused ? <FaPlay style={{ fontSize: "10px", marginLeft: "1px" }} /> : <FaPause style={{ fontSize: "10px" }} />}
        </button>
        {slides.map((s, i) => (
          <button
            key={i}
            type="button"
            className={`sess-hero-dot${i === current ? " is-active" : ""}`}
            onClick={() => showSlide(i)}
            aria-label={`Show slide ${i + 1}: ${s.title}`}
            aria-current={i === current ? "true" : undefined}
          >
            <span className="sess-hero-dot-bar">
              {i === current && <span ref={fillRef} className="sess-hero-dot-fill" />}
            </span>
          </button>
        ))}
      </div>

      {live ? (
        <Suspense fallback={staticSlide}>
          <HeroSwiperC
            slides={slides}
            renderSlide={renderSlide}
            prevRef={prevRef}
            nextRef={nextRef}
            minHeight={HERO_MIN_H}
            swiperRef={swiperRef}
            goTo={goTo}
            holdAutoplay={holdAutoplay}
            onSlideChange={onSlideChange}
            onAutoplayTimeLeft={onAutoplayTimeLeft}
          />
        </Suspense>
      ) : staticSlide}
    </section>
  );
};

export default HeroSlider;