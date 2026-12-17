// Hero effect switches and the pretend test run. No React here: the early
// 3D intro (machineCore.js) uses these before React has loaded.
// Extra hero effects, each switchable on its own. Set one to false to remove
// it from the site; nothing else needs to change.
export const HERO_FX = {
  live: false,  // "live test" readout card beside the machine (off: it looked detached from the machine)
  heat: true,   // windows glow cold/warm with the simulated test
  size: false,  // a 1.75 m person beside the machine for scale (removed: not wanted)
  door: true,   // pull the door (drag it) to open it; the view turns to the front
  flight: false, // off for now: scrolling down, the machine flies into its card in "Our Product" (heroFlight.js; desktop). true = back on
  xray: true,   // hold the machine, or the "Inside view" button: see-through shell showing the internals
  // The buttons under the machine (Auto-rotate, Inside view) are in HeroMenus.jsx.
  scroll: true, // the machine turns and drifts as the hero scrolls away
};

// A pretend test run for each machine, shared by the readout card and the
// window glow so they always agree. t: seconds since the slide became active.
const wave = (t, period) => 0.5 - 0.5 * Math.cos((t / period) * Math.PI * 2); // 0..1..0
const COLD = [0.35, 0.7, 1.0], WARM = [1.0, 0.55, 0.15], AMBER = [1.0, 0.72, 0.25];

export function simulate(model, t) {
  if (model === "thermal") {
    // Cycles -40 °C .. +150 °C.
    const temp = -40 + 190 * wave(t + 1.2, 9);
    const rising = Math.sin(((t + 1.2) / 9) * Math.PI * 2) > 0;
    const hot = temp > 20;
    return {
      title: "Thermal cycle running",
      value: temp, unit: "°C", min: -40, max: 150,
      rows: [`Chamber ${temp.toFixed(1)} °C ${rising ? "▲ heating" : "▼ cooling"}`, "Ramp 5 °C/min · Cycle 12 / 50"],
      glow: hot ? WARM : COLD,
      glowAmt: hot ? Math.min(1, (temp - 20) / 130) * 0.9 : Math.min(1, (20 - temp) / 60) * 0.9,
    };
  }
  if (model === "oven") {
    // Ramps up and holds near 182 °C.
    const temp = 25 + 157 * (1 - Math.exp(-t / 2.2)) + Math.sin(t * 1.7) * 0.6;
    return {
      title: "Heating · flameproof",
      value: temp, unit: "°C", min: 0, max: 200,
      rows: [`Oven ${temp.toFixed(1)} °C ${temp < 178 ? "▲ heating" : "· holding"}`, "CO 0 ppm · Safe ✓"],
      glow: WARM, glowAmt: 0.25 + 0.6 * (temp - 25) / 157,
    };
  }
  // Battery: a cell under charge, voltage climbing, temperature watched.
  const volts = 3.42 + 0.36 * (1 - Math.exp(-t / 4)) + Math.sin(t * 2.3) * 0.004;
  const temp = 31 + 11 * (1 - Math.exp(-t / 5)) + Math.sin(t * 1.3) * 0.3;
  return {
    title: "Cell test running",
    value: volts, unit: "V", min: 3.3, max: 3.85,
    rows: [`Cell ${volts.toFixed(3)} V · ${temp.toFixed(1)} °C`, "EUCAR monitor · Safe ✓"],
    glow: AMBER, glowAmt: 0.35 + 0.25 * wave(t, 1.6),
  };
}
