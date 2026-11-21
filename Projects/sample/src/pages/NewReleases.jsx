// /new-release — every recently launched SESS chamber (content: src/data/newReleases.js).
import React, { useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, ClipboardCheck, Factory, Wrench } from 'lucide-react';
import { NEW_RELEASES } from '../data/newReleases';
import { openEnquiry } from '../framework/openEnquiry';
import { Arrow, CountUp, Marquee, SplitHeading } from '../framework/NewReleaseParts';
import { useReveal, useScrollFx, useTilt, useAccentFont } from '../framework/newReleaseUtils';
import './newRelease.css';

const pad = (n) => String(n).padStart(2, '0');

const WHY = [
  { Icon: Factory, title: 'Designed & built in Chennai', text: 'Every launch is engineered by the SESS design team around a real specimen and test method.' },
  { Icon: ClipboardCheck, title: 'Configured to your method', text: 'Size, exposures and instrumentation are set around the specimen and test method you share with us.' },
  { Icon: Wrench, title: 'Installed & supported', text: 'Installation, calibration support and AMC from the team that built it.' },
];

export default function NewReleases() {
  const rootRef = useRef(null);
  useReveal(rootRef);
  useScrollFx(rootRef);
  useTilt(rootRef);
  useAccentFont();

  return (
    <div className="nl-page" ref={rootRef}>
      <div className="nl-progress" aria-hidden="true" />
      <section className="nl-lhero">
        <div className="nl-wrap nl-lhero-grid">
          <div data-reveal>
            <nav className="nl-crumbs" aria-label="Breadcrumb">
              <Link to="/">Home</Link><i aria-hidden="true">/</i>
              <span aria-current="page">New Release</span>
            </nav>
            <span className="nl-label">New Release</span>
            <SplitHeading as="h1" className="" text="Latest launches from the SESS" accent="test floor." />
            <p className="nl-lead">
              Purpose-built chambers we have recently engineered and delivered — each with the application it serves,
              how it was verified and the specifications that matter to your lab.
            </p>
          </div>
          <div className="nl-index" data-reveal data-delay="1">
            <div className="nl-index-head"><span>Launches on this page</span><strong><CountUp value={pad(NEW_RELEASES.length)} delay={400} /></strong></div>
            {NEW_RELEASES.map((r, i) => (
              <Link key={r.slug} to={r.path}>
                <span>{pad(i + 1)}</span>
                <span><b>{r.name}</b><small>{r.category}</small></span>
                <ArrowUpRight size={18} aria-hidden="true" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      <Marquee items={NEW_RELEASES.flatMap((r) => r.marquee || []).slice(0, 14)} />

      <section className="nl-section">
        <div className="nl-wrap">
          {NEW_RELEASES.map((r, i) => (
            <Link key={r.slug} to={r.path} className="nl-launch" data-reveal
              style={{ '--c': r.accent, '--ci': r.accentInk }} aria-label={`${r.name} — explore the launch`}>
              <div className="nl-launch-media" data-parallax="0.12">
                <img src={r.hero.image} alt={r.hero.imageAlt} width="1500" height="1000" loading={i === 0 ? 'eager' : 'lazy'}
                  style={{ objectPosition: r.hero.focus }} />
              </div>
              <span className="nl-launch-num" aria-hidden="true">{pad(i + 1)}</span>
              <div className="nl-launch-body">
                <div>
                  <span className="nl-chip">Launch {pad(i + 1)} · New release</span>
                  <h2>{r.hero.title} <span className="nl-launch-accent">{r.hero.titleAccent}</span></h2>
                  <p>{r.summary}</p>
                  <ul>{r.highlights.map((h) => <li key={h}>{h}</li>)}</ul>
                </div>
                <span className="nl-launch-go">Explore the launch <Arrow /></span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="nl-section nl-soft">
        <div className="nl-wrap">
          <div data-reveal>
            <span className="nl-label">Why SESS</span>
            <SplitHeading text="Every launch starts with a" accent="customer’s test." />
          </div>
          <div className="nl-why">
            {WHY.map((w, i) => {
              const Icon = w.Icon;
              return (
                <div key={w.title} data-reveal data-delay={i + 1} data-tilt="5">
                  <span className="nl-tile-icon"><Icon size={20} strokeWidth={1.9} aria-hidden="true" /></span>
                  <h3>{w.title}</h3>
                  <p>{w.text}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="nl-section">
        <div className="nl-wrap">
          <div className="nl-cta" data-reveal>
            <div>
              <span className="nl-label">Custom engineering</span>
              <SplitHeading text="Have a test no standard chamber" accent="can run?" />
              <p className="nl-lead">Share your specimen, heat load, exposures and the evidence you need — our design team will propose a chamber around it.</p>
              <div className="nl-cta-actions">
                <button type="button" className="nl-btn nl-btn-white" onClick={() => openEnquiry('Custom test chamber')}>Discuss your test <Arrow /></button>
                <Link to="/products" className="nl-btn nl-btn-glass">View all products</Link>
              </div>
            </div>
            <div className="nl-cta-side">
              {NEW_RELEASES.map((r) => (
                <Link key={r.slug} to={r.path}><span>{r.shortName}<small>{r.tagline}</small></span><ArrowUpRight size={20} aria-hidden="true" /></Link>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
