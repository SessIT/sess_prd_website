// /new-release/<slug> — "launch" template for a newly released chamber.
// All content comes from src/data/newReleases.js.
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, Download, Mail, Phone } from 'lucide-react';
import { NEW_RELEASES, getRelease } from '../data/newReleases';
import { openEnquiry } from '../framework/openEnquiry';
import { Arrow, TileIcon, ReleaseCard, InsulatorIllustration, SplitHeading, SplitText, CountUp, Marquee } from '../framework/NewReleaseParts';
import { themeVars, useReveal, useScrolledPast, useScrollFx, useTilt, useAccentFont } from '../framework/newReleaseUtils';
import NotFound from './NotFound';
import './newRelease.css';

const pad = (n) => String(n).padStart(2, '0');

// ── Hero ────────────────────────────────────────────────────────────────
function Hero({ r, heroRef }) {
  const h = r.hero;
  // start the intro animation after first paint
  const [go, setGo] = useState(false);
  useEffect(() => { const t = setTimeout(() => setGo(true), 60); return () => clearTimeout(t); }, []);
  return (
    <section className={`nl-hero${go ? ' go' : ''}`} ref={heroRef}>
      <div className="nl-hero-media" data-parallax="0.28">
        <img src={h.image} alt={h.imageAlt} width="1500" height="1000" fetchPriority="high" style={{ objectPosition: h.focus }} />
      </div>
      <div className="nl-wrap nl-hero-inner">
        <nav className="nl-crumbs nl-in" style={{ '--d': 0 }} aria-label="Breadcrumb">
          <Link to="/">Home</Link><i aria-hidden="true">/</i>
          <Link to="/new-release">New Release</Link><i aria-hidden="true">/</i>
          <span aria-current="page">{r.shortName}</span>
        </nav>
        <span className="nl-pill nl-in" style={{ '--d': 1 }}><b>New release</b>{h.kicker}</span>
        <h1 aria-label={`${h.title} ${h.titleAccent || ''}`.trim()}>
          <SplitText text={h.title} start={2} />
          {h.titleAccent && <span className="nl-h1-accent"><SplitText text={h.titleAccent} start={2 + h.title.split(' ').length} className="nl-serif" /></span>}
        </h1>
        <p className="nl-hero-tag nl-in" style={{ '--d': 6 }}>{h.tagline}</p>
        <div className="nl-hero-actions nl-in" style={{ '--d': 7 }}>
          <button type="button" className="nl-btn nl-btn-accent" onClick={() => openEnquiry(r.name)}>
            Request a quote <Arrow />
          </button>
          <a className="nl-btn nl-btn-glass" href="#specs">View specifications</a>
        </div>
        <div className="nl-specbar nl-in" style={{ '--d': 8 }}>
          {r.heroSpecs.map((s, i) => (
            <div key={s.label}><strong><CountUp value={s.value} delay={700 + i * 120} /></strong><span>{s.label}</span></div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ── Overview: statement + bento ─────────────────────────────────────────
function Overview({ r }) {
  const st = r.statement;
  let firstStat = true;
  return (
    <section id="overview" className="nl-section">
      <div className="nl-wrap">
        {st && (
          <div className="nl-statement" data-reveal>
            <span className="nl-label">{st.label}</span>
            <p data-scrub>
              {/* each word keeps its trailing space, so highlights run unbroken */}
              {st.parts.flatMap((p, i) => (p.t.match(/\s*\S+\s*/g) || []).map((w, j) => (
                <span key={`${i}-${j}`} data-w className={p.hl ? 'hl' : undefined}>{w}</span>
              )))}
            </p>
            {st.audiences && (
              <div className="nl-aud">
                {st.audiences.map((a) => <div key={a.title}><h3>{a.title}</h3><p>{a.text}</p></div>)}
              </div>
            )}
          </div>
        )}
        {r.bento && (
          <div className="nl-bento">
            {r.bento.map((t, i) => {
              const delay = (i % 3) + 1;
              if (t.kind === 'image') {
                return (
                  <article key={i} className={`nl-tile img ${t.size || ''}`} data-reveal data-delay={delay} data-tilt="3">
                    <img src={t.image} alt={t.alt} loading="lazy" />
                    <div className="nl-tile-copy"><h3>{t.title}</h3><p>{t.text}</p></div>
                  </article>
                );
              }
              if (t.kind === 'stat') {
                const dark = firstStat; firstStat = false;
                return (
                  <article key={i} className={`nl-tile stat${dark ? ' dark' : ''} ${t.size || ''}`} data-reveal data-delay={delay} data-tilt="6">
                    <span className="nl-tile-icon"><TileIcon name={t.icon} /></span>
                    <strong><CountUp value={t.value} delay={200} /></strong>
                    <p>{t.label}</p>
                  </article>
                );
              }
              return (
                <article key={i} className={`nl-tile ${t.size || ''}`} data-reveal data-delay={delay} data-tilt="6">
                  <span className="nl-tile-icon"><TileIcon name={t.icon} /></span>
                  <h3>{t.title}</h3>
                  <p>{t.text}</p>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

// ── Use-case carousel ───────────────────────────────────────────────────
function UseCases({ u }) {
  const trackRef = useRef(null);
  const [state, setState] = useState({ index: 0, atStart: true, atEnd: false });

  const measure = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    const card = el.firstElementChild;
    const step = card ? card.getBoundingClientRect().width + 16 : el.clientWidth;
    const atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 4;
    setState({
      // at the end, the last cards are all in view — show the last number
      index: atEnd ? u.items.length - 1 : Math.min(u.items.length - 1, Math.round(el.scrollLeft / step)),
      atStart: el.scrollLeft < 4,
      atEnd,
    });
  }, [u.items.length]);

  useEffect(() => {
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [measure]);

  const go = (dir) => {
    const el = trackRef.current;
    const card = el?.firstElementChild;
    if (!el || !card) return;
    el.scrollBy({ left: dir * (card.getBoundingClientRect().width + 16), behavior: 'smooth' });
  };

  return (
    <section id="uses" className="nl-section nl-soft">
      <div className="nl-wrap">
        <div className="nl-cases-head" data-reveal>
          <div>
            <span className="nl-label">{u.label}</span>
            <SplitHeading text={u.title} />
            {u.intro && <p className="nl-lead">{u.intro}</p>}
          </div>
          <div className="nl-arrows">
            <button type="button" onClick={() => go(-1)} disabled={state.atStart} aria-label="Previous"><ArrowLeft size={18} /></button>
            <span className="nl-count" aria-live="polite">{pad(state.index + 1)} / {pad(u.items.length)}</span>
            <button type="button" onClick={() => go(1)} disabled={state.atEnd} aria-label="Next"><ArrowRight size={18} /></button>
          </div>
        </div>
        <div className="nl-track" ref={trackRef} onScroll={measure} role="list" data-reveal data-delay="1">
          {u.items.map((it, i) => (
            <article className="nl-case" key={`${it.label}-${i}`} role="listitem" data-tilt="4" aria-label={`${pad(i + 1)} of ${pad(u.items.length)}: ${it.label}`}>
              <div className="nl-case-media">
                <span className="nl-case-num" aria-hidden="true">{pad(i + 1)}</span>
                <span className="nl-chip">{it.label}</span>
                {it.image
                  ? <img src={it.image} alt="" loading="lazy" />
                  : <InsulatorIllustration stage={it.illustration} color={it.color} />}
              </div>
              <div className="nl-case-body">
                <h3>{it.title}</h3>
                {it.body.map((b, j) => (
                  <p key={j} className={b.tone || undefined}>{b.label && <b>{b.label}: </b>}{b.text}</p>
                ))}
              </div>
            </article>
          ))}
        </div>
        <div className="nl-dots" aria-hidden="true">
          {u.items.map((_, i) => <span key={i} className={i === state.index ? 'on' : ''} />)}
        </div>
        {u.footnote && <p className="nl-foot">{u.footnote}</p>}
      </div>
    </section>
  );
}

// ── Journey timeline (dark) ─────────────────────────────────────────────
function Journey({ j }) {
  return (
    <section id="journey" className="nl-section nl-journey">
      <div className="nl-wrap">
        <div data-reveal>
          <span className="nl-label">{j.label}</span>
          <SplitHeading text={j.title} />
          {j.intro && <p className="nl-lead">{j.intro}</p>}
        </div>
        <div className="nl-journey-grid">
          <figure className="nl-jmedia" data-reveal>
            <img src={j.image} alt={j.imageAlt} loading="lazy" />
            {j.inset && <div className="nl-inset"><img src={j.inset} alt={j.insetAlt} loading="lazy" /></div>}
            {j.caption && <figcaption>{j.caption}</figcaption>}
          </figure>
          <ol className="nl-steps" data-reveal data-delay="1" data-progress>
            {j.steps.map((s) => (
              <li key={s.phase} data-step>
                <span className="nl-phase">{s.phase}</span>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
                {s.note && <small>{s.note}</small>}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

// ── Temperature-rise calculator ─────────────────────────────────────────
function Calculator({ t }) {
  const [v, setV] = useState({ air: String(t.defaults.air), surface: String(t.defaults.surface), limit: String(t.defaults.limit) });
  const num = (x) => (String(x).trim() === '' ? NaN : Number(x));
  const rise = num(v.surface) - num(v.air);
  const margin = num(v.limit) - num(v.surface);
  const fmt = (n) => (Number.isFinite(n) ? `${Math.round(n * 100) / 100} °C` : '—');
  let verdict = 'Enter a surface temperature and a point limit.';
  if (Number.isFinite(margin)) {
    verdict = margin === 0 ? 'Exactly at the chosen limit at this point.'
      : `${Math.round(Math.abs(margin) * 100) / 100} °C ${margin > 0 ? 'below' : 'above'} the chosen limit at this point.`;
  }
  const field = (k, label) => (
    <label key={k}>{label}
      <input type="number" inputMode="decimal" step="any" value={v[k]} onChange={(e) => setV((p) => ({ ...p, [k]: e.target.value }))} />
    </label>
  );
  return (
    <section id="worked-example" className="nl-section">
      <div className="nl-wrap">
        <div data-reveal>
          <span className="nl-label">{t.label}</span>
          <SplitHeading text={t.title} />
        </div>
        <div className="nl-tool">
          <div className="nl-calc" data-reveal>
            <span className="nl-label">Interactive · illustrative values</span>
            <h3>Read a component result</h3>
            <p>Enter the local air and surface temperatures, and a limit defined for that same point.</p>
            <div className="nl-fields">
              {field('air', 'Local air (°C)')}
              {field('surface', 'Surface (°C)')}
              {field('limit', 'Point limit (°C)')}
            </div>
            <div className="nl-results" aria-live="polite">
              <div><span>Temperature rise</span><output>{fmt(rise)}</output></div>
              <div className={Number.isFinite(margin) && margin < 0 ? 'warn' : ''}><span>Remaining margin</span><output>{fmt(margin)}</output></div>
            </div>
            <p className="nl-verdict">{verdict}</p>
            <p className="nl-fine">Arithmetic on example inputs — not a prediction or a chamber performance specification.</p>
          </div>
          <div className="nl-howto" data-reveal data-delay="1">
            <span className="nl-label">Measurement practice</span>
            <h3>Make the comparison repeatable.</h3>
            <ol>{t.steps.map((s) => <li key={s}>{s}</li>)}</ol>
            <div className="nl-refs">
              {t.references.map((ref) => <a key={ref.href} href={ref.href} target="_blank" rel="noopener noreferrer">{ref.label} ↗</a>)}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// ── Specifications (tabbed) ─────────────────────────────────────────────
function Specs({ r }) {
  const s = r.specs;
  const [tab, setTab] = useState(0);
  const tabRefs = useRef([]);
  const onKey = (e) => {
    const n = s.groups.length;
    const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!d) return;
    e.preventDefault();
    const next = (tab + d + n) % n;
    setTab(next);
    tabRefs.current[next]?.focus();
  };
  const g = s.groups[tab];
  return (
    <section id="specs" className="nl-section nl-soft">
      <div className="nl-wrap nl-specs">
        <div data-reveal>
          <span className="nl-label">Specifications</span>
          <SplitHeading text={s.title} />
          <p className="nl-lead">{s.note}</p>
          <div className="nl-hero-actions">
            <button type="button" className="nl-btn nl-btn-brand" onClick={() => openEnquiry(r.name)}>Request a quote <Arrow /></button>
          </div>
        </div>
        <div data-reveal data-delay="1">
          <div className="nl-tabs" role="tablist" aria-label="Specification groups" onKeyDown={onKey}>
            {s.groups.map((grp, i) => (
              <button key={grp.name} type="button" role="tab" id={`spec-t${i}`} aria-controls="spec-panel"
                aria-selected={tab === i} tabIndex={tab === i ? 0 : -1}
                ref={(el) => { tabRefs.current[i] = el; }} onClick={() => setTab(i)}>
                {grp.name}
              </button>
            ))}
          </div>
          <dl className="nl-table" role="tabpanel" id="spec-panel" aria-labelledby={`spec-t${tab}`} key={tab} style={{ margin: 0 }}>
            {g.rows.map(([k, val]) => <div key={k}><dt>{k}</dt><dd>{val}</dd></div>)}
          </dl>
        </div>
      </div>
    </section>
  );
}

function Resources({ res }) {
  return (
    <section id="resources" className="nl-section">
      <div className="nl-wrap">
        <div data-reveal>
          <span className="nl-label">{res.label}</span>
          <SplitHeading text={res.title} />
        </div>
        <div className="nl-notes">
          {res.items.map((n, i) => (
            <a key={n.href} className="nl-note" href={n.href} download data-reveal data-delay={(i % 3) + 1}
              aria-label={`Download field note: ${n.label} (JPG)`}>
              <figure><img src={n.thumb} alt="" loading="lazy" width="480" height="600" /><span><Download size={16} /></span></figure>
              <b>{n.label}</b>
              <small>Field note {pad(i + 1)} · JPG</small>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}

function Faq({ faqs }) {
  return (
    <section id="faq" className="nl-section">
      <div className="nl-wrap nl-faq">
        <div data-reveal>
          <span className="nl-label">FAQ</span>
          <SplitHeading text="Questions," accent="answered." />
          <p className="nl-lead">Something else you need to know? <Link to="/contact" style={{ color: 'var(--text-link)', fontWeight: 650 }}>Ask our engineers →</Link></p>
        </div>
        <div data-reveal data-delay="1">
          {faqs.map((f, i) => (
            <details key={f.q} open={i === 0}>
              <summary>{f.q}</summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

function Cta({ r }) {
  const c = r.cta;
  return (
    <section id="contact" className="nl-section" style={{ paddingTop: 0 }}>
      <div className="nl-wrap">
        <div className="nl-cta" data-reveal>
          <div>
            <span className="nl-label">Talk to the engineers who built it</span>
            <SplitHeading text={c.title} />
            <p className="nl-lead">{c.text}</p>
            <ul className="nl-ticks">{c.checklist.map((x) => <li key={x}><Check size={18} aria-hidden="true" />{x}</li>)}</ul>
            <div className="nl-cta-actions">
              <button type="button" className="nl-btn nl-btn-white" onClick={() => openEnquiry(r.name)}>{c.button} <Arrow /></button>
              <Link to="/contact" className="nl-btn nl-btn-glass">Contact SESS</Link>
            </div>
          </div>
          {c.image ? (
            <figure className="nl-cta-img"><img src={c.image} alt={c.imageAlt} loading="lazy" /></figure>
          ) : (
            <div className="nl-cta-side">
              <a href="tel:+917548873688"><span>Call our office<small>+91 75488 73688</small></span><Phone size={20} aria-hidden="true" /></a>
              <a href="mailto:sales@sess.co.in"><span>Email the sales team<small>sales@sess.co.in</small></span><Mail size={20} aria-hidden="true" /></a>
              <Link to="/design"><span>Custom chamber design<small>See how we engineer to your method</small></span><ArrowRight size={20} aria-hidden="true" /></Link>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

// ── Floating launch bar ─────────────────────────────────────────────────
function LaunchBar({ r, show }) {
  return (
    <div className={`nl-bar${show ? ' show' : ''}`} aria-hidden={!show}>
      <img src={r.cardImage} alt="" width="46" height="46" />
      <div className="nl-bar-text"><strong>{r.name}</strong><span>New release · {r.category}</span></div>
      <a href="#specs" tabIndex={show ? 0 : -1}>Specs</a>
      <button type="button" className="nl-btn nl-btn-accent" tabIndex={show ? 0 : -1} onClick={() => openEnquiry(r.name)}>Request quote</button>
    </div>
  );
}

// ── Page ────────────────────────────────────────────────────────────────
export default function NewReleaseDetail({ slug }) {
  const r = getRelease(slug);
  const rootRef = useRef(null);
  const heroRef = useRef(null);
  const pastHero = useScrolledPast(heroRef);
  useReveal(rootRef, [slug]);
  useScrollFx(rootRef, [slug]);
  useTilt(rootRef, [slug]);
  useAccentFont();
  if (!r) return <NotFound />;
  const others = NEW_RELEASES.filter((x) => x.slug !== slug);

  return (
    <div className="nl-page" style={themeVars(r)} ref={rootRef}>
      <div className="nl-progress" aria-hidden="true" />
      <Hero r={r} heroRef={heroRef} />
      {r.marquee && <Marquee items={r.marquee} />}
      <Overview r={r} />
      {r.useCases && <UseCases u={r.useCases} />}
      {r.journey && <Journey j={r.journey} />}
      {r.tool?.kind === 'calculator' && <Calculator t={r.tool} />}
      <Specs r={r} />
      {r.resources && <Resources res={r.resources} />}
      {r.faqs && <Faq faqs={r.faqs} />}
      {r.cta && <Cta r={r} />}
      {others.length > 0 && (
        <section className="nl-section nl-soft">
          <div className="nl-wrap">
            <div className="nl-cases-head" data-reveal>
              <div>
                <span className="nl-label">More new releases</span>
                <SplitHeading text="Explore other recent" accent="launches." />
              </div>
              <Link to="/new-release" className="nl-btn nl-btn-line">View all new releases <Arrow /></Link>
            </div>
            <div className="nl-cards" data-count={Math.min(others.length, 2)}>
              {others.slice(0, 2).map((x, i) => <ReleaseCard key={x.slug} release={x} delay={i + 1} wide={others.length === 1} />)}
            </div>
          </div>
        </section>
      )}
      <LaunchBar r={r} show={pastHero} />
    </div>
  );
}
