// Non-component helpers for the new-release pages (kept apart from the
// components in NewReleaseParts.jsx so React Fast Refresh keeps working).
//
// Motion rules (see the perf conventions for this site): only transform /
// opacity change per frame, everything is driven by one passive scroll
// listener, and all of it is skipped for prefers-reduced-motion.
import { useEffect, useState } from 'react';

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/** A release's highlight colours as CSS variables (consumed by newRelease.css). */
export const themeVars = (release) => ({
  '--nl-accent': release.accent,
  '--nl-ink': release.accentInk,
});

/** Fade/slide in every [data-reveal] element under `rootRef` once it scrolls into view. */
export function useReveal(rootRef, deps = []) {
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;
    const els = [...root.querySelectorAll('[data-reveal]:not(.is-in)')];
    if (!('IntersectionObserver' in window) || prefersReducedMotion()) {
      els.forEach((el) => el.classList.add('is-in'));
      return undefined;
    }
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add('is-in');
          io.unobserve(e.target);
        }
      }),
      { rootMargin: '0px 0px -8% 0px', threshold: 0.08 }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}

/** True once the element has scrolled out of view above the viewport. */
export function useScrolledPast(ref) {
  const [past, setPast] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const update = () => setPast(el.getBoundingClientRect().bottom < 80);
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [ref]);
  return past;
}

const clamp01 = (n) => Math.min(1, Math.max(0, n));

/**
 * One scroll listener for every scroll-linked effect under `rootRef`:
 *   --nl-page on the root          page progress (0–1) for the top bar
 *   [data-parallax="0.2"]          translateY relative to the viewport centre
 *   [data-scrub]                   lights up its [data-w] words as it scrolls by
 *   [data-progress]                sets --p (0–1); children [data-step] get .on
 */
export function useScrollFx(rootRef, deps = []) {
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;
    const reduced = prefersReducedMotion();
    const parallax = [...root.querySelectorAll('[data-parallax]')];
    const scrubs = [...root.querySelectorAll('[data-scrub]')].map((el) => ({ el, words: [...el.querySelectorAll('[data-w]')], lit: -1 }));
    const progress = [...root.querySelectorAll('[data-progress]')].map((el) => ({ el, steps: [...el.querySelectorAll('[data-step]')] }));

    if (reduced) {
      scrubs.forEach((s) => s.words.forEach((w) => w.classList.add('on')));
      progress.forEach((p) => { p.el.style.setProperty('--p', '1'); p.steps.forEach((s) => s.classList.add('on')); });
      return undefined;
    }

    const update = () => {
      const vh = window.innerHeight;
      const docH = document.documentElement.scrollHeight - vh;
      root.style.setProperty('--nl-page', docH > 0 ? (window.scrollY / docH).toFixed(4) : '0');

      parallax.forEach((el) => {
        const box = (el.parentElement || el).getBoundingClientRect();
        if (box.bottom < -200 || box.top > vh + 200) return;
        const offset = box.top + box.height / 2 - vh / 2;
        // capped to the media's overscan (inset −10/−12% in CSS) so no gap ever shows
        const limit = box.height * 0.09;
        const shift = Math.max(-limit, Math.min(limit, -offset * Number(el.dataset.parallax || 0.15)));
        el.style.transform = `translate3d(0, ${shift.toFixed(1)}px, 0)`;
      });

      scrubs.forEach((s) => {
        const r = s.el.getBoundingClientRect();
        const p = clamp01((vh * 0.85 - r.top) / (r.height + vh * 0.35));
        const lit = Math.round(p * s.words.length);
        if (lit === s.lit) return;
        s.words.forEach((w, i) => w.classList.toggle('on', i < lit));
        s.lit = lit;
      });

      progress.forEach(({ el, steps }) => {
        const r = el.getBoundingClientRect();
        const p = clamp01((vh * 0.62 - r.top) / r.height);
        el.style.setProperty('--p', p.toFixed(3));
        steps.forEach((s) => s.classList.toggle('on', (s.offsetTop + 12) / r.height <= p + 0.001));
      });
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}

/**
 * 3D tilt + cursor spotlight for every [data-tilt] card under `rootRef`
 * (mouse / trackpad only). Sets --mx/--my for the spotlight gradient.
 */
export function useTilt(rootRef, deps = []) {
  useEffect(() => {
    const root = rootRef.current;
    if (!root || prefersReducedMotion() || !window.matchMedia?.('(hover: hover) and (pointer: fine)').matches) return undefined;
    let current = null;
    const reset = (el) => { if (el) el.style.transform = ''; };
    const move = (e) => {
      const el = e.target.closest?.('[data-tilt]');
      if (el !== current) { reset(current); current = el; }
      if (!el) return;
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width;
      const y = (e.clientY - r.top) / r.height;
      const max = Number(el.dataset.tilt || 5);
      el.style.transform = `perspective(900px) rotateX(${((0.5 - y) * max).toFixed(2)}deg) rotateY(${((x - 0.5) * max).toFixed(2)}deg) translateY(-4px)`;
      el.style.setProperty('--mx', `${(x * 100).toFixed(1)}%`);
      el.style.setProperty('--my', `${(y * 100).toFixed(1)}%`);
    };
    const leave = () => { reset(current); current = null; };
    root.addEventListener('pointermove', move, { passive: true });
    root.addEventListener('pointerleave', leave);
    return () => {
      root.removeEventListener('pointermove', move);
      root.removeEventListener('pointerleave', leave);
      reset(current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}

// ── Count-up numbers ─────────────────────────────────────────────────────
const NUM = /\d[\d,]*(?:\.\d+)?/g;

/** Returns `text` with every number scaled by `t` (0–1), keeping decimals and thousands separators. */
export function scaleNumbers(text, t) {
  return text.replace(NUM, (tok) => {
    const hasComma = tok.includes(',');
    const clean = tok.replace(/,/g, '');
    const decimals = (clean.split('.')[1] || '').length;
    const v = Number(clean) * t;
    let fixed = v.toFixed(decimals);
    // keep zero-padding such as "02"
    if (!decimals && clean.length > 1 && clean.startsWith('0')) fixed = fixed.padStart(clean.length, '0');
    if (!hasComma) return fixed;
    const [int, dec] = fixed.split('.');
    return int.replace(/\B(?=(\d{3})+(?!\d))/g, ',') + (dec ? `.${dec}` : '');
  });
}

/**
 * Runs `cb(t)` with an eased 0→1 value over `ms`. Elements already on screen
 * start right away; others keep their real value until they scroll into view.
 * A safety timer always lands on the real value, even if animation frames
 * are paused (throttled background tab), so a number can never stick at 0.
 */
export function animateWhenVisible(el, cb, ms = 1400, delay = 0) {
  if (!el || prefersReducedMotion() || !('IntersectionObserver' in window)) { cb(1); return () => {}; }
  let raf = 0; let timer = 0; let safety = 0; let io = null;
  const run = () => {
    cb(0);
    safety = setTimeout(() => { cancelAnimationFrame(raf); cb(1); }, delay + ms + 400);
    timer = setTimeout(() => {
      const t0 = performance.now();
      const tick = (now) => {
        // rAF timestamps can be a little earlier than t0 — clamp so numbers never go negative
        const p = Math.min(1, Math.max(0, (now - t0) / ms));
        cb(1 - (1 - p) ** 4); // easeOutQuart
        if (p < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    }, delay);
  };
  const r = el.getBoundingClientRect();
  if (r.top < window.innerHeight && r.bottom > 0) {
    run();
  } else {
    io = new IntersectionObserver((entries) => {
      if (!entries[0].isIntersecting) return;
      io.disconnect();
      run();
    }, { threshold: 0.4 });
    io.observe(el);
  }
  return () => { io?.disconnect(); clearTimeout(timer); clearTimeout(safety); cancelAnimationFrame(raf); cb(1); };
}

/** Loads the serif accent font once, only on pages that use it (not site-wide). */
export function useAccentFont() {
  useEffect(() => {
    const id = 'nl-serif-font';
    if (document.getElementById(id)) return;
    const link = document.createElement('link');
    link.id = id;
    link.rel = 'stylesheet';
    link.href = 'https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&display=swap';
    document.head.appendChild(link);
  }, []);
}
