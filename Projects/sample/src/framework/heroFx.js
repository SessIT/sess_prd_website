import { useSyncExternalStore } from "react";

export { HERO_FX, simulate } from "./heroSim";

// ---- Shared view state per machine: the ring menu (HeroMenus.jsx) writes here, the 3D view reads it.
// xray: 0..1 see-through; size: person beside it; door: open.
const BLANK = Object.freeze({ xray: 0, size: false, door: false });
const views = {};
const subs = new Set();
const emit = () => subs.forEach((f) => f());
const subscribe = (f) => { subs.add(f); return () => subs.delete(f); };
export const getView = (model) => views[model] || BLANK;
export function setView(model, patch) {
  const cur = getView(model);
  if (Object.keys(patch).every((k) => cur[k] === patch[k])) return;
  views[model] = { ...cur, ...patch };
  emit();
}
export const resetView = (model) => setView(model, BLANK);
// One view at a time: "out" (normal), "door", "in" (see-through), "size".
export const modeOf = (v) => (v.size ? "size" : v.xray > 0.5 ? "in" : v.door ? "door" : "out");
export const setMode = (model, mode) =>
  setView(model, { ...BLANK, xray: mode === "in" ? 1 : 0, size: mode === "size", door: mode === "door" });
export const useView = (model) => useSyncExternalStore(subscribe, () => getView(model), () => BLANK);
