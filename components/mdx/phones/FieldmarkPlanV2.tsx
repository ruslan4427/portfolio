"use client";

import {
  F2_CSS, FONT, HomeIndicator, PLAN_BOTTOM, PLAN_TOP,
  STATUS, StatusBar, StatusIcon, T, VB_H, VB_W, WILLOW_IMG, WILLOW_PINS, WillowErase, WillowPin, type Status,
} from "./fieldmark2/shared";
import { usePlay } from "./fieldmark2/usePlay";

// FieldMark 2.0 plan viewer (chrome from v2/plan.png) on the real job:
// SST Willow Creek Phase 2, camera first-floor plan, page 3 of 13, with its 24
// markers (21 done, 3 needs review) as captured in floor-plan-pins.png.

// Plan area of that capture (1184 × 2574): the sheet from y 680 to 2330.
const SRC = { x: 0, y: 680, w: 1184, h: 1650 };
const DST_H = PLAN_BOTTOM - PLAN_TOP;
const DST_W = (SRC.w * DST_H) / SRC.h;
const DST_X = (VB_W - DST_W) / 2;
const toDst = (x: number, y: number) => [DST_X + ((x - SRC.x) * DST_W) / SRC.w, PLAN_TOP + ((y - SRC.y) * DST_H) / SRC.h] as const;
// Markers drop in top to bottom; the three Needs review ones then pulse.
const PINS = [...WILLOW_PINS].sort((a, b) => a.y - b.y);
const REVIEW = WILLOW_PINS.filter((p) => p.status === "review").map((p) => toDst(p.x, p.y));

const CHIPS: { x: number; w: number; status?: Status; n: number }[] = [
  { x: 44, w: 174, n: 24 },
  { x: 243, w: 140, status: "blocked", n: 0 },
  { x: 409, w: 140, status: "progress", n: 0 },
  { x: 575, w: 136, status: "review", n: 3 },
  { x: 737, w: 152, status: "done", n: 21 },
  { x: 916, w: 142, status: "ns", n: 0 },
];

export function FieldmarkPlanV2() {
  const { ref, onMouseEnter } = usePlay();
  return (
    <div ref={ref} onMouseEnter={onMouseEnter} className="f2-root relative w-full overflow-hidden" style={{ background: T.surface0 }}>
      <style dangerouslySetInnerHTML={{ __html: F2_CSS }} />
      <svg viewBox={`0 0 ${VB_W} ${VB_H}`} xmlns="http://www.w3.org/2000/svg" role="img"
        aria-label="FieldMark 2.0 plan viewer on the SST Willow Creek camera first-floor plan, page 3 of 13, 24 markers: 21 done, 3 need review, with status filter chips.">
        <rect width={VB_W} height={VB_H} fill={T.surface0} />
        <defs>
          <clipPath id="f2p-clip"><rect x="0" y={PLAN_TOP} width={VB_W} height={PLAN_BOTTOM - PLAN_TOP} /></clipPath>
          <filter id="f2p-sh" x="-10%" y="-10%" width="120%" height="140%"><feDropShadow dx="0" dy="6" stdDeviation="10" floodColor="#111318" floodOpacity="0.12" /></filter>
        </defs>
        <g className="m down" style={{ animationDelay: "0s" }}><StatusBar /></g>

        <g clipPath="url(#f2p-clip)">
          <rect x="0" y={PLAN_TOP} width={VB_W} height={DST_H} fill="#fff" />
          <g className="m rise" style={{ animationDelay: ".3s" }}>
            <svg x={DST_X} y={PLAN_TOP} width={DST_W} height={DST_H} viewBox={`${SRC.x} ${SRC.y} ${SRC.w} ${SRC.h}`} preserveAspectRatio="none">
              <image href={WILLOW_IMG} x="0" y="0" width="1184" height="2574" />
              <WillowErase />
            </svg>
          </g>
          <svg x={DST_X} y={PLAN_TOP} width={DST_W} height={DST_H} viewBox={`${SRC.x} ${SRC.y} ${SRC.w} ${SRC.h}`} preserveAspectRatio="none" overflow="visible">
            {PINS.map((p, i) => (
              <g key={p.i} className="m drop" style={{ animationDelay: `${0.6 + i * 0.045}s` }}>
                <WillowPin x={p.x} y={p.y} status={p.status} />
              </g>
            ))}
          </svg>
          {REVIEW.map(([x, y], i) => (
            <g key={i} className="m pop" style={{ animationDelay: `${1.8 + i * 0.12}s` }}>
              <circle cx={x} cy={y} r={62} fill="none" stroke={STATUS.review.solid} strokeWidth={6}>
                <animate attributeName="r" values="56;76;56" dur="2.2s" repeatCount="indefinite" />
                <animate attributeName="opacity" values="0.9;0.15;0.9" dur="2.2s" repeatCount="indefinite" />
              </circle>
            </g>
          ))}
        </g>

        {/* floating header */}
        <g className="m down" style={{ animationDelay: ".1s" }} fontFamily={FONT}>
          <rect x={44} y={215} width={116} height={118} rx={36} fill={T.surface1} filter="url(#f2p-sh)" />
          <path d="M112 252l-22 22 22 22" stroke={T.ink} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <rect x={183} y={200} width={679} height={150} rx={44} fill={T.surface1} filter="url(#f2p-sh)" />
          <text x={217} y={268} fontSize={44} fontWeight={800} fill={T.ink}>SST Willow Creek P2_TS...</text>
          <text x={217} y={318} fontSize={33} fontWeight={600} fill={T.inkMuted}>Page 3 of 13, 24 markers</text>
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
          <text x={592} y={2463} textAnchor="middle" fontSize={38} fontWeight={700} fill="#fff">Page 3 / 13</text>
        </g>
        <HomeIndicator />
      </svg>
    </div>
  );
}
