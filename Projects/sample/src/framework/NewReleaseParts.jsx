// Shared building blocks for the new-release ("launch") pages.
import React, { useLayoutEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight, ArrowUpRight, Box, CloudRain, Cpu, Ruler, Sun, Target, Thermometer, Wind, Zap,
} from 'lucide-react';
import { animateWhenVisible, scaleNumbers } from './newReleaseUtils';

export const Arrow = ({ size = 16 }) => <ArrowRight size={size} strokeWidth={2.2} aria-hidden="true" />;

/**
 * Splits text into masked words that slide up one after another when an
 * ancestor gets `.is-in` (scroll reveal) or `.go` (hero, on load).
 * Screen readers get the plain sentence via aria-label.
 */
export function SplitText({ text, start = 0, className = '' }) {
  const words = text.split(' ');
  return (
    <span className={`nl-split ${className}`} aria-hidden="true">
      {words.map((w, i) => (
        <React.Fragment key={i}>
          <span className="w"><span style={{ '--i': start + i }}>{w}</span></span>
          {i < words.length - 1 ? ' ' : ''}
        </React.Fragment>
      ))}
    </span>
  );
}

/** Heading whose words reveal in sequence; keeps the full text for assistive tech. */
export function SplitHeading({ as = 'h2', text: raw, accent: accentProp, className = 'nl-h2' }) {
  const Tag = as;
  // "Plain words *serif accent*" — trailing words in asterisks get the serif italic
  const m = raw.match(/^(.*?)\s*\*(.+)\*\s*$/);
  const text = m ? m[1] : raw;
  const accent = m ? m[2] : accentProp;
  const count = text.split(' ').length;
  return (
    <Tag className={className} aria-label={accent ? `${text} ${accent}` : text}>
      <SplitText text={text} />
      {accent && <> <SplitText text={accent} start={count} className="nl-serif" /></>}
    </Tag>
  );
}

/** Number text (e.g. "5,000 h", "4.7 × 4.7 m") that counts up when it scrolls into view. */
export function CountUp({ value, delay = 0, ms = 1500 }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const el = ref.current;
    return animateWhenVisible(el, (t) => { if (el) el.textContent = scaleNumbers(value, t); }, ms, delay);
  }, [value, delay, ms]);
  return <span ref={ref} aria-label={value}>{value}</span>;
}

/** Endless ribbon of short phrases (duplicated once so the loop is seamless). */
export function Marquee({ items, tone = 'dark' }) {
  const row = (hidden) => (
    <div className="nl-marquee-row" aria-hidden={hidden || undefined}>
      {items.map((t, i) => (
        <span key={i} className={i % 2 ? 'o' : ''}>{t}<i aria-hidden="true">✦</i></span>
      ))}
    </div>
  );
  return (
    <div className={`nl-marquee ${tone}`} role="marquee" aria-label={items.join(', ')}>
      <div className="nl-marquee-track">{row(false)}{row(true)}</div>
    </div>
  );
}

// Icon names used in src/data/newReleases.js
const ICONS = { box: Box, rain: CloudRain, cpu: Cpu, ruler: Ruler, sun: Sun, target: Target, thermo: Thermometer, wind: Wind, zap: Zap };
export function TileIcon({ name, size = 20 }) {
  const I = ICONS[name] || Box;
  return <I size={size} strokeWidth={1.9} aria-hidden="true" />;
}

/** Image card linking to a release (used for "more releases"). */
export function ReleaseCard({ release, delay, wide = false }) {
  return (
    <Link to={release.path} className="nl-card" data-reveal data-delay={delay}
      style={{ '--c': release.accent, '--ci': release.accentInk }}>
      <img src={release.cardImage} srcSet={`${release.cardImage} 720w, ${release.hero.image} 1500w`}
        sizes={wide ? '(min-width: 1280px) 1216px, 100vw' : '(min-width: 768px) 50vw, 100vw'}
        style={{ objectPosition: release.hero.focus }} alt="" loading="lazy" width="720" height="480" />
      <span className="nl-chip">New release</span>
      <div className="nl-card-body">
        <small>{release.category}</small>
        <h3>{release.name}</h3>
        <p>{release.tagline}</p>
        <span className="nl-card-go">Explore the launch <ArrowUpRight size={18} aria-hidden="true" /></span>
      </div>
    </Link>
  );
}

// ── Insulator schematic used by the exposure-stage cards ──────────────────
const SHEDS = [67, 88, 109, 130, 151, 172];
const GRID_X = Array.from({ length: 20 }, (_, i) => i * 25);
const GRID_Y = Array.from({ length: 11 }, (_, i) => i * 25);
const shed = (y) =>
  `M229 ${y} C217 ${y + 5},200 ${y + 9},185 ${y + 10} Q179 ${y + 13} 185 ${y + 15} H295 Q301 ${y + 13} 295 ${y + 10} C280 ${y + 9},263 ${y + 5},251 ${y} Z`;
// deterministic droplets / mist (same positions on every render)
const DROPS = [];
for (let c = 0; c < 9; c += 1) for (let r = 0; r < 4; r += 1) DROPS.push([25 + c * 51, 42 - (c % 3) * 3 + r * 55]);
const MIST = Array.from({ length: 90 }, (_, i) => [((i * 91) % 470) + 8, ((i * 43) % 170) + 52, [1.6, 2.1, 2.6][i % 3]]);

export function InsulatorIllustration({ stage, color }) {
  return (
    <svg viewBox="0 0 480 270" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
      <g stroke="#1f3d48" strokeWidth=".75">
        {GRID_X.map((x) => <path key={`x${x}`} d={`M${x} 0V270`} />)}
        {GRID_Y.map((y) => <path key={`y${y}`} d={`M0 ${y}H480`} />)}
      </g>
      {stage === 'climate' && (
        <g stroke={color} fill="none" strokeWidth="2.7">
          <path d="M49 112v-22a6 6 0 1 1 12 0v22a12 12 0 1 1 -12 0Z" />
          <path d="M55 101v25m17-32h10m-10 10h7" />
          <path d="M392 99 Q364 133 392 136 Q420 133 392 99Z" />
        </g>
      )}
      {stage === 'sun' && (
        <g stroke={color} strokeWidth="3" fill="none">
          <circle cx="90" cy="93" r="21" />
          <g className="nl-rays">
            {Array.from({ length: 8 }, (_, i) => {
              const a = (i * Math.PI) / 4;
              return <line key={i} x1={90 + 33 * Math.cos(a)} y1={93 + 33 * Math.sin(a)} x2={90 + 45 * Math.cos(a)} y2={93 + 45 * Math.sin(a)} />;
            })}
            <path d="m130 119 43 23m-48-7 38 28m-52-17 27 31" strokeWidth="2" />
          </g>
        </g>
      )}
      {stage === 'rain' && (
        <g className="nl-drops" stroke={color} opacity=".8" strokeWidth="2.8">
          {DROPS.map(([x, y]) => <path key={`${x}-${y}`} d={`m${x} ${y} -8 12`} />)}
        </g>
      )}
      {stage === 'salt' && (
        <g className="nl-mist" fill={color} opacity=".86">
          {MIST.map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} />)}
        </g>
      )}
      <g fill="#183843" stroke={color} strokeWidth="2.6" strokeLinejoin="round">
        <path d="M231 57H249V208H231Z" />
        <path d="M234 42H246V57H234Z" />
        {SHEDS.map((y) => <path key={y} d={shed(y)} />)}
        <path d="M227 208H253V218H227Z" />
      </g>
      <path d="M146 219h188" fill="none" stroke="#819b9b" strokeWidth="1.7" />
      <text x="240" y="249" textAnchor="middle" fill="#c4d4d3" fontFamily="sans-serif" fontSize="11" letterSpacing="1.2">
        OUTDOOR INSULATOR · SCHEMATIC
      </text>
    </svg>
  );
}
