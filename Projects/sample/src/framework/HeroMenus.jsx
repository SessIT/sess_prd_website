// Controls beside the hero machine: an Auto-rotate on/off button and an
// Inside view button (see-through shell), and the label by the mouse over
// the door ("Pull to open the door"). They write the shared view state
// (heroFx.js) that Machine3D reads.
import { HERO_FX, modeOf, setMode, useView } from "./heroFx";

const Icon = ({ d, children }) => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {d && <path d={d} />}{children}
  </svg>
);
const ICONS = {
  door: <Icon d="M4 21V3h11v18M15 5l5 2v14l-5-2" />,
  in: <Icon><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></Icon>,
  turn: <Icon><path d="M21 12a9 9 0 1 1-3-6.7" /><path d="M21 3v6h-6" /></Icon>,
};

// A compact button: icon (and name unless iconOnly; it's still read out and shown as a tooltip).
// Filled teal when on, plain white when off.
function Switch({ label, icon, on, onClick, iconOnly = false }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} title={label} onClick={onClick}>
      {icon}{!iconOnly && <span>{label}</span>}
    </button>
  );
}

// Top right of the machine's box: auto-rotate on/off (it also holds the slideshow, as
// the hero's pause did) and the inside view on/off.
export function MachineControls({ model, rotating, onToggleRotate, canRotate }) {
  const inside = modeOf(useView(model)) === "in";
  return (
    <div className="sess-3d-controls swiper-no-swiping">
      {canRotate && <Switch label="Auto-rotate" iconOnly icon={ICONS.turn} on={rotating} onClick={onToggleRotate} />}
      {HERO_FX.xray && (
        <Switch label="Inside view" iconOnly icon={ICONS.in} on={inside} onClick={() => setMode(model, inside ? "out" : "in")} />
      )}
    </div>
  );
}

// Label by the mouse over the door: pull to open (or push to close).
export function CursorLabel({ model, at }) {
  const v = useView(model);
  return (
    <span className="sess-cursor-label" style={{ transform: `translate(${at.x + 16}px, ${at.y + 18}px)` }} aria-hidden="true">
      {ICONS.door}{v.door ? "Push to close the door" : "Pull to open the door"}
    </span>
  );
}
