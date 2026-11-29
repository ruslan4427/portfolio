// FieldMark 2.0 reconstruction kit (spec 35).
//
// Colours, sizes and component rules come from the designer's repository:
// ~/fieldmark/docs/design-system (tokens.css, components/MarkerPin,
// StatusChip), branch `design-system`, made with Claude Design. Per the case
// rulebook §10.2, screens inside the phone frame use the APP's language, not
// the portfolio's. The one deviation: the app bundles Manrope, but the
// portfolio allows two web fonts, so the phones fall back to the system sans.
//
// Geometry is in the 2.0 App Store capture's own units (1185 × 2576, the
// 1206 × 2622 PNG at the size it was measured). Plan, pins and labels are
// copied verbatim from public/case-studies/fieldmark/v2/plan.png.

export const VB_W = 1185;
export const VB_H = 2576;

export const FONT = "-apple-system, BlinkMacSystemFont, 'SF Pro Text', system-ui, sans-serif";

export const T = {
  surface0: "#F3F4F6",
  surface1: "#FFFFFF",
  line: "#E5E7EB",
  ink: "#1F2937",
  inkMuted: "#5F6775",
  primary: "#6D3FE0",
  primaryTint: "#EEE8FD",
  onPrimaryTint: "#5A2FC8",
  scrim: "rgba(17, 19, 24, 0.45)",
  flag: "#FFD60A",
} as const;

export type Status = "blocked" | "progress" | "review" | "done" | "ns";

export const STATUS: Record<Status, { text: string; solid: string; bg: string; label: string }> = {
  blocked: { text: "#C62828", solid: "#D92D35", bg: "#FDECEC", label: "Blocked" },
  progress: { text: "#0B6F86", solid: "#0891B2", bg: "#E0F4FA", label: "Started" },
  review: { text: "#A15C07", solid: "#F59E0B", bg: "#FEF3E2", label: "Needs review" },
  done: { text: "#0F7A55", solid: "#059669", bg: "#E3F6EE", label: "Done" },
  ns: { text: "#4B5563", solid: "#6B7280", bg: "#F1F2F4", label: "Not started" },
};

/** Status icon (Tabler shapes, simplified), drawn in a 24-unit box at (x, y) scaled by s. */
export function StatusIcon({ status, x, y, s = 1, color }: { status: Status; x: number; y: number; s?: number; color: string }) {
  const sw = 2.2;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round">
      {status === "blocked" && (
        <>
          <circle cx="12" cy="12" r="9" />
          <path d="M5.7 5.7l12.6 12.6" />
        </>
      )}
      {status === "progress" && (
        <>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 3a9 9 0 0 1 0 18z" fill={color} stroke="none" />
        </>
      )}
      {status === "review" && <path d="M5 21V4h11l-2 4 2 4H5" />}
      {status === "done" && (
        <>
          <circle cx="12" cy="12" r="9" />
          <path d="M8 12.5l3 3 5-6" />
        </>
      )}
      {status === "ns" && <circle cx="12" cy="12" r="9" />}
    </g>
  );
}

// ── The plan: "Level 2 - Low Voltage (LV-201, LV-202)", page 1 ────────────

export const PLAN_TOP = 763;
export const PLAN_BOTTOM = 2320;

type Room = { name: string; num: string; x: number; y: number };
const ROOMS: Room[] = [
  { name: "RECEPTION", num: "202", x: 218, y: 1181 },
  { name: "EXAM", num: "203", x: 474, y: 1181 },
  { name: "EXAM", num: "204", x: 710, y: 1181 },
  { name: "EXAM", num: "205", x: 946, y: 1181 },
  { name: "OFFIC", num: "206", x: 1160, y: 1181 },
  { name: "NURSE STATION", num: "208", x: 258, y: 1889 },
  { name: "BREAK ROOM", num: "209", x: 572, y: 1889 },
  { name: "MDF / IT", num: "210", x: 808, y: 1889 },
  { name: "RESTROOMS", num: "211", x: 1024, y: 1889 },
];

/** Floor plan drawing (walls, doors, grid bubbles, labels) in capture units. */
export function ClinicPlan({ className }: { className?: string }) {
  const wall = { stroke: "#111", strokeWidth: 5, fill: "none" } as const;
  const thin = { stroke: "#111", strokeWidth: 2.5, fill: "none" } as const;
  const door = (x: number, y: number, flip = false) => (
    <path
      key={`${x}-${y}`}
      d={flip ? `M${x} ${y} v-58 a58 58 0 0 1 58 58` : `M${x} ${y} v58 a58 58 0 0 0 58 -58`}
      {...thin}
    />
  );
  return (
    <g className={className}>
      <rect x="0" y={PLAN_TOP} width={VB_W} height={PLAN_BOTTOM - PLAN_TOP} fill="#FFFFFF" />
      {/* grid bubbles */}
      {[["B", 80], ["C", 592], ["D", 1063]].map(([l, x]) => (
        <g key={l as string}>
          <circle cx={x as number} cy={838} r={21} fill="#fff" stroke="#444" strokeWidth={2} />
          <text x={x as number} y={846} textAnchor="middle" fontSize={20} fontWeight={700} fill="#222" fontFamily={FONT}>{l}</text>
          <path d={`M${x} 860 V915`} stroke="#999" strokeWidth={2} strokeDasharray="8 8" />
        </g>
      ))}
      {/* top row */}
      <path d={`M0 918 H${VB_W}`} {...wall} />
      {[80, 356, 592, 828, 1063].map((x) => <path key={x} d={`M${x} 918 V1470`} {...wall} />)}
      <path d={`M0 1470 H120 M178 1470 H396 M454 1470 H632 M690 1470 H868 M926 1470 H1104 M1162 1470 H${VB_W}`} {...wall} />
      {[120, 396, 632, 868, 1104].map((x) => door(x, 1470, true))}
      {/* bottom row */}
      <path d={`M0 1628 H120 M178 1628 H474 M532 1628 H946 M1004 1628 H${VB_W}`} {...wall} />
      {[80, 434, 710, 906, 1142].map((x) => <path key={x} d={`M${x} 1628 V2178`} {...wall} />)}
      <path d={`M0 2178 H${VB_W}`} {...wall} />
      {[120, 474, 946].map((x) => door(x, 1628))}
      {/* closet symbols */}
      <rect x="35" y="1485" width="32" height="32" {...thin} />
      <text x="51" y="1506" textAnchor="middle" fontSize={11} fontWeight={700} fontFamily={FONT}>CR</text>
      <text x="72" y="1489" fontSize={13} fontFamily={FONT}>CR-1</text>
      <rect x="842" y="1642" width="32" height="32" {...thin} />
      <text x="858" y="1663" textAnchor="middle" fontSize={11} fontWeight={700} fontFamily={FONT}>CR</text>
      {/* labels */}
      {ROOMS.map((r) => (
        <g key={r.name + r.num} fontFamily={FONT} textAnchor="middle" fill="#111">
          <text x={r.x} y={r.y} fontSize={20} fontWeight={700}>{r.name}</text>
          <text x={r.x} y={r.y + 24} fontSize={17}>{r.num}</text>
        </g>
      ))}
      <text x={592} y={1558} textAnchor="middle" fontSize={20} fontWeight={700} fontFamily={FONT}>CORRIDOR  200</text>
      <text x={0} y={2266} fontSize={17} fontFamily={FONT}>OLTAGE PLAN     SCALE: 1/8&quot; = 1&apos;-0&quot;</text>
    </g>
  );
}

export type PlanPin = { id: string; x: number; y: number; status: Status };

/** The 12 markers visible on page 1, verbatim from the capture. */
export const PLAN_PINS: PlanPin[] = [
  { id: "D-2", x: 474, y: 980, status: "done" },
  { id: "D-3", x: 710, y: 980, status: "done" },
  { id: "D-4", x: 946, y: 980, status: "review" },
  { id: "D-5", x: 1160, y: 980, status: "progress" },
  { id: "AP-2", x: 710, y: 1334, status: "progress" },
  { id: "D-1", x: 218, y: 1432, status: "done" },
  { id: "C-4", x: 160, y: 1551, status: "blocked" },
  { id: "C-5", x: 749, y: 1668, status: "ns" },
  { id: "AP-3", x: 258, y: 2021, status: "ns" },
  { id: "AP-4", x: 572, y: 2021, status: "ns" },
  { id: "C-2", x: 42, y: 2140, status: "done" },
  { id: "D-6", x: 258, y: 2140, status: "ns" },
];

/** A 2.0 marker disc: status fill, yellow flag ring and the "F" badge, as in the capture. */
export function MarkerDisc({ x, y, status, label, r = 48 }: { x: number; y: number; status: Status; label: string; r?: number }) {
  const fs = label.length > 3 ? 24 : 27;
  return (
    <g>
      <circle cx={x} cy={y + 4} r={r + 3} fill="rgba(17,19,24,0.18)" />
      <circle cx={x} cy={y} r={r} fill={T.flag} />
      <circle cx={x} cy={y} r={r - 5} fill={STATUS[status].solid} />
      <text x={x} y={y + fs * 0.36} textAnchor="middle" fontSize={fs} fontWeight={800} fill="#fff" fontFamily={FONT}>
        {label}
      </text>
      <circle cx={x + r * 0.66} cy={y - r * 0.66} r={17} fill={T.flag} />
      <text x={x + r * 0.66} y={y - r * 0.66 + 7} textAnchor="middle" fontSize={19} fontWeight={800} fill="#7A4D00" fontFamily={FONT}>F</text>
    </g>
  );
}

/** iOS status bar at 09:41, as in the App Store captures. */
export function StatusBar({ dim = false }: { dim?: boolean }) {
  const ink = dim ? "#2b2d31" : "#000";
  return (
    <g fontFamily={FONT}>
      <text x={225} y={102} textAnchor="middle" fontSize={50} fontWeight={700} fill={ink}>09:41</text>
      <rect x={424} y={38} width={337} height={98} rx={49} fill="#000" />
      <g fill={ink}>
        <rect x={842} y={88} width={12} height={15} rx={2} />
        <rect x={861} y={80} width={12} height={23} rx={2} />
        <rect x={880} y={71} width={12} height={32} rx={2} />
      </g>
      <path d="M921 84a40 40 0 0 1 50 0M930 94a26 26 0 0 1 32 0" stroke={ink} strokeWidth={7} fill="none" strokeLinecap="round" />
      <circle cx={946} cy={103} r={5} fill={ink} />
      <rect x={994} y={68} width={80} height={36} rx={10} fill="none" stroke={ink} strokeWidth={3.5} opacity={0.5} />
      <rect x={999} y={73} width={70} height={26} rx={6} fill={ink} />
      <rect x={1077} y={79} width={5} height={13} rx={2} fill={ink} opacity={0.5} />
    </g>
  );
}

export function HomeIndicator() {
  return <rect x={381} y={2540} width={423} height={14} rx={7} fill="#000" />;
}

/** Shared CSS for every FieldMark 2.0 reconstruction (prefix .f2-). */
export const F2_CSS = `
  .f2-root .m { opacity: 0; animation-duration: .5s; animation-fill-mode: both;
    animation-timing-function: cubic-bezier(0.22, 1, 0.36, 1); transform-box: fill-box; transform-origin: center; }
  @keyframes f2-down { from { opacity:0; transform: translateY(-14px) } to { opacity:1; transform: none } }
  @keyframes f2-rise { from { opacity:0; transform: translateY(18px) } to { opacity:1; transform: none } }
  @keyframes f2-fade { from { opacity:0 } to { opacity:1 } }
  @keyframes f2-drop { 0% { opacity:0; transform: translateY(-60px) scale(.6) } 70% { opacity:1; transform: translateY(6px) scale(1.06) } 100% { opacity:1; transform: none } }
  @keyframes f2-grow { from { opacity:1; transform: scaleX(0) } to { opacity:1; transform: scaleX(1) } }
  @keyframes f2-pop { 0% { opacity:0; transform: scale(.3) } 70% { opacity:1; transform: scale(1.12) } 100% { opacity:1; transform: none } }
  @keyframes f2-sheet { from { opacity:1; transform: translateY(100%) } to { opacity:1; transform: none } }
  .f2-root.f2-play .m { animation-name: f2-fade; }
  .f2-root.f2-play .m.down { animation-name: f2-down; }
  .f2-root.f2-play .m.rise { animation-name: f2-rise; }
  .f2-root.f2-play .m.drop { animation-name: f2-drop; animation-duration: .6s; }
  .f2-root.f2-play .m.grow { animation-name: f2-grow; transform-origin: 0% 50%; animation-duration: .7s; }
  .f2-root.f2-play .m.pop { animation-name: f2-pop; }
  .f2-root.f2-play .m.sheet { animation-name: f2-sheet; animation-duration: .6s; transform-box: view-box; }
  @media (prefers-reduced-motion: reduce) {
    .f2-root .m { animation: none !important; opacity: 1 !important; transform: none !important; }
  }
`;

// ── The real job: SST Willow Creek, camera first-floor plan ────────────────
// Marker positions come from the 1.0 reconstruction (24 pins measured on
// floor-plan-pins.png in a 430 × 934 frame), scaled back to the capture's
// 1184 × 2574 pixels. Green = Done, the three red/orange ones = Needs review.
import { PINS as WILLOW_RAW } from "../FieldmarkFloorPlan";

export const WILLOW_IMG = "/case-studies/fieldmark/floor-plan-pins.png";
export const WILLOW_W = 1184;
export const WILLOW_H = 2574;
const SX = WILLOW_W / 430;
const SY = WILLOW_H / 934;
export const WILLOW_PINS = WILLOW_RAW.map((p, i) => ({
  i,
  x: p.x * SX,
  y: p.y * SY,
  status: (p.color === "green" ? "done" : "review") as Status,
}));

/** White discs that hide the pins baked into the capture, so animated ones can land there. */
export function WillowErase() {
  return (
    <g>
      {WILLOW_PINS.map((p) => (
        <circle key={p.i} cx={p.x} cy={p.y} r={70} fill="#FFFFFF" />
      ))}
    </g>
  );
}

/** One plan marker in the app's style: status disc, yellow flag ring, "C" type letter, "F" badge. */
export function WillowPin({ x, y, status }: { x: number; y: number; status: Status }) {
  return <MarkerDisc x={x} y={y} status={status} label="C" r={50} />;
}
