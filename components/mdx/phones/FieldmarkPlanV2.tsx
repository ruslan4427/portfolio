"use client";

import {
  ClinicPlan, F2_CSS, FONT, HomeIndicator, MarkerDisc, PLAN_BOTTOM, PLAN_PINS, PLAN_TOP,
  STATUS, StatusBar, StatusIcon, T, VB_H, VB_W, type Status,
} from "./fieldmark2/shared";
import { usePlay } from "./fieldmark2/usePlay";

// FieldMark 2.0 plan viewer, rebuilt from v2/plan.png: floating header, status
// filter chips with counts, the plan, markers dropping in top to bottom.

const CHIPS: { x: number; w: number; status?: Status; n: number }[] = [
  { x: 44, w: 174, n: 27 },
  { x: 243, w: 140, status: "blocked", n: 2 },
  { x: 409, w: 140, status: "progress", n: 5 },
  { x: 575, w: 136, status: "review", n: 1 },
  { x: 737, w: 152, status: "done", n: 11 },
  { x: 916, w: 142, status: "ns", n: 8 },
];

export function FieldmarkPlanV2() {
  const { ref, onMouseEnter } = usePlay();
  const pins = [...PLAN_PINS].sort((a, b) => a.y - b.y);
  return (
    <div ref={ref} onMouseEnter={onMouseEnter} className="f2-root relative w-full overflow-hidden" style={{ background: T.surface0 }}>
      <style dangerouslySetInnerHTML={{ __html: F2_CSS }} />
      <svg viewBox={`0 0 ${VB_W} ${VB_H}`} xmlns="http://www.w3.org/2000/svg" role="img"
        aria-label="FieldMark 2.0 plan viewer: Level 2 - Low Voltage, page 1 of 2, 27 markers, with status filter chips and numbered markers on a clinic floor plan.">
        <rect width={VB_W} height={VB_H} fill={T.surface0} />
        <defs>
          <clipPath id="f2p-clip"><rect x="0" y={PLAN_TOP} width={VB_W} height={PLAN_BOTTOM - PLAN_TOP} /></clipPath>
          <filter id="f2p-sh" x="-10%" y="-10%" width="120%" height="140%"><feDropShadow dx="0" dy="6" stdDeviation="10" floodColor="#111318" floodOpacity="0.12" /></filter>
        </defs>
        <g className="m down" style={{ animationDelay: "0s" }}><StatusBar /></g>

        <g clipPath="url(#f2p-clip)">
          <g className="m" style={{ animationDelay: ".3s" }}><ClinicPlan /></g>
          {pins.map((p, i) => (
            <g key={p.id} className="m drop" style={{ animationDelay: `${0.55 + i * 0.07}s` }}>
              <MarkerDisc x={p.x} y={p.y} status={p.status} label={p.id} />
            </g>
          ))}
        </g>

        {/* floating header */}
        <g className="m down" style={{ animationDelay: ".1s" }} fontFamily={FONT}>
          <rect x={44} y={215} width={116} height={118} rx={36} fill={T.surface1} filter="url(#f2p-sh)" />
          <path d="M112 252l-22 22 22 22" stroke={T.ink} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <rect x={183} y={200} width={679} height={150} rx={44} fill={T.surface1} filter="url(#f2p-sh)" />
          <text x={217} y={268} fontSize={44} fontWeight={800} fill={T.ink}>Level 2 - Low Voltage (LV...</text>
          <text x={217} y={318} fontSize={33} fontWeight={600} fill={T.inkMuted}>Page 1 of 2, 27 markers</text>
          <rect x={884} y={215} width={118} height={118} rx={36} fill={T.surface1} filter="url(#f2p-sh)" />
          <path d="M935 250l7 19 19 7-19 7-7 19-7-19-19-7 19-7zM962 247l3 8 8 3-8 3-3 8-3-8-8-3 8-3zM962 285l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill={T.primary} />
          <rect x={1024} y={215} width={118} height={118} rx={36} fill={T.surface1} filter="url(#f2p-sh)" />
          {[252, 274, 296].map((cy) => <circle key={cy} cx={1083} cy={cy} r={6} fill={T.ink} />)}
        </g>

        {/* status filter chips */}
        {CHIPS.map((c, i) => {
          const on = !c.status;
          const col = c.status ? STATUS[c.status].text : "#fff";
          return (
            <g key={c.x} className="m pop" style={{ animationDelay: `${0.18 + i * 0.06}s` }} fontFamily={FONT}>
              <rect x={c.x} y={372} width={c.w} height={118} rx={59} fill={on ? T.primary : T.surface1} filter="url(#f2p-sh)" stroke={on ? "none" : T.line} strokeWidth={2} />
              {c.status ? (
                <>
                  <StatusIcon status={c.status} x={c.x + 30} y={412} s={1.55} color={col} />
                  <text x={c.x + 82} y={445} fontSize={36} fontWeight={800} fill={col}>{c.n}</text>
                </>
              ) : (
                <text x={c.x + c.w / 2} y={445} textAnchor="middle" fontSize={36} fontWeight={800} fill={col}>All {c.n}</text>
              )}
            </g>
          );
        })}

        {/* page pill */}
        <g className="m rise" style={{ animationDelay: "1.45s" }} fontFamily={FONT}>
          <rect x={325} y={2370} width={535} height={160} rx={80} fill="#6B6B6B" />
          <path d="M432 2430l-14 20 14 20M752 2430l14 20-14 20" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <text x={592} y={2463} textAnchor="middle" fontSize={38} fontWeight={700} fill="#fff">Page 1 / 2</text>
        </g>
        <HomeIndicator />
      </svg>
    </div>
  );
}
