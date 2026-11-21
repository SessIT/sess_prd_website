// New-release chambers — full page content, one entry per chamber.
//
// Rendered by src/pages/NewReleases.jsx (/new-release) and
// src/pages/NewReleaseDetail.jsx (/new-release/<slug>), the "launch" template.
// To publish another release:
//   1. add { slug, name, navLabel } to ./newReleaseIndex.js (menu + search)
//   2. add the full entry below (same slug)
//   3. add a <Route path="/new-release/<slug>"> in App.jsx
//   4. add an SEO entry for '/new-release/<slug>' in src/seo/seoConfig.js
//
// Every block below is optional except hero, heroSpecs and specs.

import { NEW_RELEASE_INDEX } from './newReleaseIndex';

import ncHero from '../assets/newrelease/SESS_naturalconvectionchamber_NaturalConvectionChamberPage.webp';
import ncHeroSmall from '../assets/newrelease/SESS_naturalconvectionchamber_NaturalConvectionChamberPage_small.webp';
import ncDoorway from '../assets/newrelease/SESS_naturalconvectiondoorway_NaturalConvectionChamberPage.webp';
import ncEv from '../assets/newrelease/SESS_evconverter_NaturalConvectionChamberPage.webp';
import ncAc from '../assets/newrelease/SESS_acdcsupply_NaturalConvectionChamberPage.webp';
import ncPcb from '../assets/newrelease/SESS_powerpcb_NaturalConvectionChamberPage.webp';
import ncFan from '../assets/newrelease/SESS_fanlesscontroller_NaturalConvectionChamberPage.webp';

import insHero from '../assets/newrelease/SESS_insulatortestchamber_InsulatorTestChamberPage.webp';
import insHeroSmall from '../assets/newrelease/SESS_insulatortestchamber_InsulatorTestChamberPage_small.webp';
import insCoastal from '../assets/newrelease/SESS_coastalinsulator_InsulatorTestChamberPage.webp';
import insInterior from '../assets/newrelease/SESS_insulatorchamberinterior_InsulatorTestChamberPage.webp';
import insExterior from '../assets/newrelease/SESS_insulatorchamberexterior_InsulatorTestChamberPage.webp';
import insHmi from '../assets/newrelease/SESS_insulatorchamberhmi_InsulatorTestChamberPage.webp';
import insReview from '../assets/newrelease/SESS_insulatorprofilereview_InsulatorTestChamberPage.webp';
import note1 from '../assets/newrelease/SESS_fieldnote1_InsulatorTestChamberPage.webp';
import note2 from '../assets/newrelease/SESS_fieldnote2_InsulatorTestChamberPage.webp';
import note3 from '../assets/newrelease/SESS_fieldnote3_InsulatorTestChamberPage.webp';
import note4 from '../assets/newrelease/SESS_fieldnote4_InsulatorTestChamberPage.webp';
import note5 from '../assets/newrelease/SESS_fieldnote5_InsulatorTestChamberPage.webp';

const fromIndex = (slug) => NEW_RELEASE_INDEX.find((r) => r.slug === slug);

const ncCase = (image, label, title, test, measure, result, decision) => ({
  label, title, image,
  body: [
    { label: 'Test', text: test },
    { label: 'Measure', text: measure },
    { label: 'Example result', text: result, tone: 'result' },
    { label: 'Decision', text: decision, tone: 'decision' },
  ],
});

const RELEASES = [
  // ───────────────────────────────────────────────────────────────────────
  {
    ...fromIndex('natural-convection-test-chamber'),
    shortName: 'Natural Convection Chamber',
    category: 'Walk-in climatic chamber',
    tagline: 'Thermal testing for electronics in still air — at walk-in scale.',
    summary:
      'A 61 m³ walk-in room where powered electronics cool by natural convection at a steady, controlled ambient — so engineers can find the component with the least thermal margin.',
    accent: '#c6ef7e',
    accentInk: '#0d2b25',
    cardImage: ncHeroSmall,
    highlights: ['≈ 61 m³ still-air room', 'Ambient +5 °C to 50 °C', '32-probe mapping reported'],
    hero: {
      image: ncHero,
      imageAlt: 'Freestanding ivory-and-sage SESS walk-in chamber with the outer door open, showing a stainless inner doorway into a clear specimen room.',
      focus: '72% 50%',
      kicker: 'Walk-in natural-convection chamber',
      title: 'Natural Convection',
      titleAccent: 'Test Chamber',
      tagline: 'How hot does a powered component get when no chamber fan is blowing across it? Set the ambient, run the product as intended — and find the part with the least thermal margin.',
    },
    heroSpecs: [
      { value: '4.7 × 4.7 m', label: 'Room footprint' },
      { value: '2.75 m', label: 'Internal height' },
      { value: '≈ 61 m³', label: 'Specimen volume' },
      { value: '32', label: 'Probes in reported mapping' },
    ],
    marquee: ['Natural convection', 'Still air', '≈ 61 m³ walk-in', '±1 °C at 35 °C', '32-probe mapping', 'EV power electronics', 'AC–DC supplies', 'Power PCBs', 'LED drivers', 'Fanless controllers'],
    statement: {
      label: 'Overview',
      parts: [
        { t: 'A still-air test box can hold a board. This chamber holds ' },
        { t: 'the whole installation', hl: true },
        { t: ' — a 61 m³ room where products cool only by ' },
        { t: 'natural convection', hl: true },
        { t: ', at a steady ambient you control.' },
      ],
    },
    bento: [
      { kind: 'image', size: 'wide', image: ncPcb, alt: 'Illustrative power PCB with a thermal camera in an electronics lab.', title: 'Find the part with the least thermal margin', text: 'Run the product as intended, then compare temperature rise and remaining margin at named measurement points.' },
      { kind: 'stat', value: '≈ 61 m³', label: 'Still-air specimen room', icon: 'box' },
      { kind: 'feature', icon: 'thermo', title: 'Steady, controlled ambient', text: 'Ambient +5 °C to 50 °C (project specification, subject to the room ambient).' },
      { kind: 'feature', icon: 'wind', title: 'No forced airflow', text: 'Air moves only as the powered equipment warms it — the way it cools in service.' },
      { kind: 'stat', value: '±1 °C', label: 'At 35 °C across 16 designated points (specification)', icon: 'target' },
      { kind: 'image', size: 'long', image: ncDoorway, alt: 'Outer door open onto the recessed stainless inner door and the clear specimen floor.', title: 'Two doorways, one clear floor', text: 'An outer enclosure around an unobstructed inner specimen room.' },
      { kind: 'feature', size: 'long', icon: 'ruler', title: 'Room-scale fixtures', text: 'Test representative mounting and compare temperatures at low, middle and high positions.' },
    ],
    useCases: {
      label: 'Applications',
      title: 'Eight decisions this chamber helps engineers *make.*',
      intro: 'Each example links a test condition to a measurement, a possible result and a design decision.',
      footnote: 'Examples are illustrative, not measured customer data. Product images are generic concept illustrations.',
      items: [
        ncCase(ncEv, 'EV DC–DC converters', 'Which component limits sustained output?',
          'Compare two sustained output loads at the same input voltage and local ambient, with production mounting and any specified cold plate or fan.',
          'Local air, converter case, and the defined points on the switch and inductor, plus output power.',
          'A switch case at 84 °C against a 90 °C case-point limit leaves 6 °C of margin.',
          'Review the switch heat path before increasing output; repeat at the same load.'),
        ncCase(ncAc, 'Industrial AC–DC supplies', 'Which input condition leaves the least margin?',
          'At the same DC output power and ambient, compare two permitted AC input conditions in the normal housing.',
          'Transformer surface, the specified capacitor case point and the heat sink — each against its own limit.',
          'A capacitor case at 76 °C on one input and 81 °C on the other: the second is 5 °C hotter.',
          'Use the hotter input for the next margin check; review placement, cooling or rating if needed.'),
        ncCase(ncPcb, 'Power-conversion PCBs', 'Did a layout revision move or reduce the hot spot?',
          'Run revisions A and B at equal power, orientation and fixture; let both settle; image accessible surfaces.',
          'Locate the hot spot thermally, confirm with a contact probe, subtract local air for each run.',
          'At 25 °C air: 78 °C (53 °C rise) vs 72 °C (47 °C rise) — a 6 °C improvement.',
          'Keep the change if it repeats and the hot spot hasn’t moved to another component.'),
        ncCase(ncFan, 'Fanless industrial controllers', 'Which mounting orientation runs cooler?',
          'Same workload, lid closed, in two permitted mounting positions with unchanged vent clearance.',
          'The same internal component, housing point and local ambient at steady state.',
          'A 32 °C rise in one position vs 40 °C in another — 8 °C more rise.',
          'Specify the cooler orientation, or review fins and clearances if both must be supported.'),
        ncCase(ncAc, 'LED luminaires & drivers', 'Is the driver or the LED board setting the limit?',
          'Fixed drive setting and production housing; compare two agreed ambients.',
          'Driver case point, LED board reference point, heat sink and local air vs each limit.',
          'Driver margin 4 °C, LED board margin 12 °C — the driver is closer to its limit.',
          'Review driver placement or thermal contact first, then recheck the assembly.'),
        ncCase(ncFan, 'DIN-rail I/O modules', 'Do neighbours heat the centre module?',
          'Compare an isolated module with a populated rail at the same per-module load, spacing and ambient.',
          'Equivalent points on centre and edge modules, terminals and nearby air.',
          'The centre terminal runs 7 °C warmer on a populated rail.',
          'Check spacing or load allowance before issuing installation guidance.'),
        ncCase(ncPcb, 'Precision sensors & instruments', 'Does self-heating change the reading?',
          'Constant reference input, fixture and ambient; compare idle and sustained measurement modes.',
          'Sensor-body temperature and indicated value against an independent reference.',
          'Only the higher-power mode shows a repeatable offset at a fixed reference.',
          'Review placement, compensation or warm-up time; validate against the reference.'),
        ncCase(ncEv, 'Bidirectional EV power electronics', 'Does power-flow direction change the limit?',
          'Compare forward and reverse operation at matched power, ambient and cooling.',
          'Direction, input/output power, local air and the same component points.',
          'Forward is limited by a switch, reverse by an inductor.',
          'Review thermal margin and protection settings for each direction separately.'),
      ],
    },
    journey: {
      label: 'Engineering journey',
      title: 'From specification *to verified room.*',
      intro: 'How this chamber was specified, accepted and then checked by the team that received it.',
      image: ncDoorway,
      imageAlt: 'Recessed stainless inner door and clear specimen floor of the SESS natural-convection chamber.',
      caption: 'Inner specimen room · concept view',
      steps: [
        { phase: 'Specification', title: '35 °C · 16 points', text: 'Steady-state calibration check at 35 °C with ±1 °C tolerance across 16 designated points; operating range ambient +5 °C to 50 °C, subject to the room ambient.' },
        { phase: 'Factory acceptance', title: 'Tested by SESS', text: 'SESS completed factory acceptance testing before delivery.' },
        { phase: 'Customer mapping', title: '32 thermocouples', text: 'The receiving team checked low, middle and high positions and reported roughly 0.3 °C difference between controller indication and probe readings.', note: 'Reported trials included 10, 21, 23, 28 and 30 °C. These are individual reported checks, not a guaranteed range or a certified uniformity rating.' },
      ],
    },
    tool: {
      kind: 'calculator',
      label: 'Worked example',
      title: 'Temperature rise and margin answer *different questions.*',
      defaults: { air: 30, surface: 84, limit: 90 },
      steps: [
        'Keep the product’s own cooling (fan, heat sink or liquid loop). “Natural convection” describes the chamber air around it.',
        'Match load, mounting, orientation and clearances; record local air outside the hot plume, after settling.',
        'Locate hot spots with a thermal camera; confirm critical points with a contact sensor. A case reading is not a junction limit.',
      ],
      references: [
        { label: 'TI — semiconductor thermal metrics', href: 'https://www.ti.com/lit/an/spra953d/spra953d.pdf' },
        { label: 'TDK-Lambda — AC–DC cooling & mounting', href: 'https://product.tdk.com/system/files/dam/doc/product/power/switching-power/ac-dc-converter/instruction_manual/gws250_apl.pdf' },
      ],
    },
    specs: {
      title: 'Technical *specifications*',
      note: 'Figures are from the project specification and reported acceptance checks — not a general catalogue specification. Every SESS chamber is engineered to your specimen and method.',
      groups: [
        { name: 'Test space', rows: [
          ['Chamber type', 'Walk-in, natural-convection (still-air) specimen room inside an outer enclosure'],
          ['Footprint', '4.7 × 4.7 m'],
          ['Internal height', '2.75 m'],
          ['Volume', 'About 61 m³'],
          ['Access', 'Outer door plus recessed stainless inner door to a clear specimen floor'],
        ] },
        { name: 'Performance', rows: [
          ['Operating range', 'Ambient +5 °C to 50 °C (subject to the room ambient)'],
          ['Calibration check', '±1 °C at 35 °C across 16 designated points'],
          ['Airflow', 'No forced airflow across the specimen'],
        ] },
        { name: 'Verification', rows: [
          ['Factory acceptance', 'Completed by SESS before delivery'],
          ['Customer mapping', '32 thermocouples at low, middle and high positions'],
          ['Reported difference', 'About 0.3 °C, controller indication vs probe readings (reported, not certified)'],
        ] },
      ],
    },
    faqs: [
      { q: 'What is natural-convection testing?', a: 'The powered product is tested without forced airflow from a chamber fan, so it cools only as the surrounding air is warmed — as it would in many real installations. The chamber holds a steady ambient so temperature rise and remaining margin can be compared run to run.' },
      { q: 'How large is the test space?', a: 'The specimen room is 4.7 × 4.7 m with a 2.75 m internal height — about 61 m³ — so complete assemblies can be tested with their normal mounting and instruments.' },
      { q: 'What ambient range does it cover?', a: 'The project specification is ambient +5 °C to 50 °C, subject to the room ambient conditions.' },
      { q: 'How was the chamber verified?', a: 'The specification called for ±1 °C at 35 °C across 16 points. SESS completed factory acceptance testing, and the receiving team then mapped it with 32 thermocouples, reporting roughly 0.3 °C difference between controller and probes.' },
      { q: 'Can SESS build one to a different size?', a: 'Yes — SESS designs chambers around your specimen, heat load and method. Share your requirements and our design team will propose a configuration.' },
    ],
    cta: {
      title: 'What has to stay cool *in your design?*',
      text: 'Share the specimen size, sustained heat load, mounting position, target ambients and the component limits you need to check.',
      checklist: ['Specimen dimensions & mounting', 'Sustained heat load', 'Target ambient temperatures', 'Component or surface limits'],
      button: 'Discuss a natural-convection test',
    },
  },

  // ───────────────────────────────────────────────────────────────────────
  {
    ...fromIndex('insulator-test-chamber'),
    shortName: 'Insulator Test Chamber',
    category: 'Multi-stress walk-in chamber',
    tagline: 'Climate, solar, rain and salt spray — with high-voltage leakage-current monitoring.',
    summary:
      'A 20 m³ walk-in chamber for outdoor polymeric insulators that repeats specified solar, rain and salt exposures while the lab monitors leakage current at a controlled voltage.',
    accent: '#6fe3cc',
    accentInk: '#06262c',
    cardImage: insHeroSmall,
    highlights: ['20 m³ working volume', 'Up to 50 kV source', '5,000 h programme basis'],
    hero: {
      image: insHero,
      imageAlt: 'An outdoor substation insulator in coastal light beside the SESS walk-in insulator test chamber with its brushed stainless finish.',
      focus: '60% 50%',
      kicker: 'Multi-stress walk-in chamber',
      title: 'Insulator',
      titleAccent: 'Test Chamber',
      tagline: 'Bring substation weather indoors. Repeat specified solar, rain and salt exposures while the lab monitors leakage current at a controlled voltage.',
    },
    heroSpecs: [
      { value: '20 m³', label: 'Working volume' },
      { value: '6.5 kW', label: 'Solar lamp rating' },
      { value: '50 kV', label: 'HV source capability' },
      { value: '5,000 h', label: 'Programme design basis' },
    ],
    marquee: ['IEC TR 62730 basis', 'Climate 0–60 °C', 'Solar exposure', 'Rain', 'Salt spray', 'Up to 50 kV', 'Leakage current', '5,000 h programme', 'Siemens S7-1500', 'USB data export'],
    statement: {
      label: 'Overview',
      parts: [
        { t: 'If two insulators see different weather, how do you compare them? This chamber gives both ' },
        { t: 'the same weather', hl: true },
        { t: ' — climate, sun, rain and salt — while the lab watches ' },
        { t: 'leakage current', hl: true },
        { t: ' at a controlled voltage.' },
      ],
      audiences: [
        { title: 'Insulator manufacturers', text: 'Compare a material or shed design change with a reference specimen under the same exposure.' },
        { title: 'Equipment & utility teams', text: 'Choose the wetting, contamination and solar stages that represent the installation.' },
        { title: 'High-voltage test labs', text: 'Relate a change in current to the applied voltage and the active weather stage.' },
      ],
    },
    bento: [
      { kind: 'image', size: 'wide', image: insCoastal, alt: 'Droplets on the sheds of an outdoor insulator at a coastal substation.', title: 'What changes when salt gets wet?', text: 'Wet salt deposits can form a more conductive surface path. The chamber reproduces that stage while the voltage stays the same.' },
      { kind: 'stat', value: '20 m³', label: '3,000 × 2,700 × 2,400 mm working volume', icon: 'box' },
      { kind: 'feature', icon: 'sun', title: 'Solar exposure', text: 'A central 6.5 kW lamp (power rating) adds radiant exposure to a programmed segment.' },
      { kind: 'feature', icon: 'rain', title: 'Rain & salt spray', text: 'Nozzle assemblies around the lamp provide wetting and salt-contamination stages.' },
      { kind: 'stat', value: '0–60 °C', label: '30–95 % RH climate range (project sheet)', icon: 'thermo' },
      { kind: 'image', size: 'long', image: insInterior, alt: 'Actual chamber interior with the central enclosed solar lamp, radial brackets, spray nozzles and blue supply tubes.', title: 'Inside the real chamber', text: 'Lamp enclosure in the centre; spray fittings on the surrounding arms.' },
      { kind: 'feature', size: 'long', icon: 'zap', title: 'HV leakage monitoring', text: 'External variable transformer up to 50 kV; the HMI shows kV and leakage current in mA.' },
    ],
    useCases: {
      label: 'Exposure stages',
      title: 'Four stages. *One comparable programme.*',
      intro: 'Swipe through the stages to see what changes around the insulator — and what to compare.',
      footnote: 'Illustrative stages, not live chamber data or a prescribed cycle. The lab’s test method defines order, duration, voltage and overlaps.',
      items: [
        { label: 'Stage 01 · Climate', illustration: 'climate', color: '#b8e76e', title: 'A controlled starting point',
          body: [
            { text: 'Hold the specified air temperature and humidity before comparing electrical readings. The setpoint is the target; the measured value is what the chamber reached.' },
            { label: 'Compare', text: 'Only after the agreed conditioning period, at the same specified voltage.', tone: 'decision' },
          ] },
        { label: 'Stage 02 · Solar', illustration: 'sun', color: '#ffb85d', title: 'Radiant exposure, separate from air temperature',
          body: [
            { text: 'The central lamp adds solar exposure to a segment. 6.5 kW is the lamp power rating — not the irradiance in W/m² at the specimen.' },
            { label: 'Compare', text: 'Document specimen position, exposure time and the irradiance the method requires.', tone: 'decision' },
          ] },
        { label: 'Stage 03 · Rain', illustration: 'rain', color: '#7fcaff', title: 'The transition to a wet surface',
          body: [
            { text: 'A rain stage wets the specimen. A change in leakage current helps locate the part of the cycle that needs closer inspection.' },
            { label: 'Compare', text: 'At the same applied voltage and the same point in a repeat wetting stage.', tone: 'decision' },
          ] },
        { label: 'Stage 04 · Salt spray', illustration: 'salt', color: '#56dcc9', title: 'Introduce salt contamination',
          body: [
            { text: 'Salt spray deposits contamination. When that layer becomes wet it can give a more conductive path along the surface.' },
            { label: 'Compare', text: 'Matched reference and salt-exposed specimens — current readings together with visual inspection.', tone: 'decision' },
          ] },
      ],
    },
    journey: {
      label: 'Controls & evidence',
      title: 'Know what was set — *and what the chamber reached.*',
      intro: 'A Siemens S7-1500 PLC with a 10-inch HMI ties every climate setting and auxiliary exposure to a timed segment.',
      image: insHmi,
      imageAlt: 'SESS HMI profile editor showing segment duration, temperature and humidity fields, and rain, salt and solar auxiliary selections.',
      caption: 'SESS profile editor · example values, not a recommended recipe',
      inset: insExterior,
      insetAlt: 'Brushed-steel chamber exterior with the illuminated viewing window and HMI panel.',
      steps: [
        { phase: 'Program', title: 'Segment by segment', text: 'Set segment time, temperature, humidity and the solar, rain and salt outputs in the profile editor.' },
        { phase: 'Run', title: 'Live monitoring', text: 'The monitor shows the active segment, elapsed time and remaining cycles, with applied kV and leakage current.' },
        { phase: 'Record', title: 'Logged & exportable', text: 'Temperature, RH and air-saturator temperature are logged at a selected interval, with USB export and alarm history.' },
        { phase: 'Endure', title: '5,000-hour basis', text: 'Designed around a multi-stress programme referencing IEC TR 62730. Programme length is a lab exposure duration — not field life or a certification.' },
      ],
    },
    specs: {
      title: 'Technical *specifications*',
      note: 'Figures are from the project sheet — not a general catalogue specification. Confirm the temperature–humidity combination required for each stage.',
      groups: [
        { name: 'Test space', rows: [
          ['Working volume', '3,000 W × 2,700 D × 2,400 H mm'],
          ['Volume', '19.44 m³ (rounded to 20 m³)'],
          ['Construction', 'Walk-in, brushed stainless steel with viewing window'],
        ] },
        { name: 'Exposures', rows: [
          ['Climate', '0–60 °C, 30–95 % RH'],
          ['Solar', 'Central lamp, 6.5 kW power rating (not irradiance at the specimen)'],
          ['Rain & salt spray', 'Nozzle assemblies, selectable per programme segment'],
          ['Combination', 'Stages can be combined where the test method permits'],
        ] },
        { name: 'Electrical', rows: [
          ['HV source', 'External variable transformer, up to 50 kV rating'],
          ['Monitoring', 'Applied voltage (kV) and leakage current (mA) on the HMI'],
        ] },
        { name: 'Controls & data', rows: [
          ['Controller', 'Siemens S7-1500 PLC'],
          ['HMI', '10-inch touch panel with profile editor and alarm history'],
          ['Data log', 'Temperature, RH, air-saturator temperature; USB export'],
          ['Programme basis', '5,000-hour multi-stress design, referencing IEC TR 62730'],
        ] },
      ],
    },
    resources: {
      label: 'Field notes',
      title: 'Five illustrated test notes *to share with your team.*',
      items: [
        { thumb: note1, href: '/images/new-releases/SESS-insulator-field-note-01-substation-weather.jpg', label: 'Chamber overview' },
        { thumb: note2, href: '/images/new-releases/SESS-insulator-field-note-02-rain-and-salt.jpg', label: 'Rain and salt' },
        { thumb: note3, href: '/images/new-releases/SESS-insulator-field-note-03-solar-exposure.jpg', label: 'Solar exposure' },
        { thumb: note4, href: '/images/new-releases/SESS-insulator-field-note-04-leakage-current.jpg', label: 'Leakage current' },
        { thumb: note5, href: '/images/new-releases/SESS-insulator-field-note-05-programmed-cycles.jpg', label: 'Programmed cycles' },
      ],
    },
    faqs: [
      { q: 'Which standard is the chamber designed around?', a: 'It is designed around a 5,000-hour multi-stress programme basis referencing IEC TR 62730, which describes tracking and erosion testing of polymeric insulators. The programme length is a laboratory exposure duration; it does not certify a specimen or establish field life.' },
      { q: 'Which exposures can it run?', a: 'Climate (0–60 °C, 30–95 % RH per the project sheet), solar, rain and salt spray. Each is selected per programme segment and can be combined where the test method permits.' },
      { q: 'How is leakage current monitored?', a: 'An external variable transformer supplies the test voltage, up to a 50 kV source rating. The HMI shows the applied voltage in kV and the leakage current in mA.' },
      { q: 'Is 6.5 kW the solar irradiance?', a: 'No. 6.5 kW is the lamp power rating. The irradiance at the specimen depends on position and must be set to what the method requires.' },
      { q: 'Can test data be exported?', a: 'Yes. Temperature, relative humidity and air-saturator temperature are logged at a selected interval and exported by USB; alarm history is available on the HMI.' },
    ],
    cta: {
      title: 'What does your insulator *need to withstand?*',
      text: 'Tell us the specimen and fixtures, the exposure profile and the electrical evidence you need — we’ll configure the chamber around it.',
      checklist: ['Specimen size & mounting', 'Exposure profile & irradiance', 'Test voltage & current criteria', 'Records & export format'],
      image: insReview,
      imageAlt: 'Test engineer reviewing the controls of a closed SESS chamber.',
      button: 'Discuss your insulator test',
    },
  },
];

export const NEW_RELEASES = RELEASES;
export const getRelease = (slug) => RELEASES.find((r) => r.slug === slug);
