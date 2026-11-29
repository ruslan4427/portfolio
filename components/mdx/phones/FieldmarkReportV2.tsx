"use client";

import { F2_CSS, FONT, HomeIndicator, STATUS, StatusBar, StatusIcon, T, VB_H, VB_W, type Status } from "./fieldmark2/shared";
import { usePlay } from "./fieldmark2/usePlay";

// FieldMark 2.0 "Create report" sheet, rebuilt from v2/report.png. The sheet
// slides up over the plan; the period is "by last change", written on the
// phone so an offline edit keeps its real time.

const PERIODS = ["All time", "Today", "Last 7 days", "This month", "Choose dates"];
const STATUSES: Status[] = ["blocked", "review", "progress", "ns", "done"];

export function FieldmarkReportV2() {
  const { ref, onMouseEnter } = usePlay();
  return (
    <div ref={ref} onMouseEnter={onMouseEnter} className="f2-root relative w-full overflow-hidden" style={{ background: "#8E9196" }}>
      <style dangerouslySetInnerHTML={{ __html: F2_CSS }} />
      <svg viewBox={`0 0 ${VB_W} ${VB_H}`} xmlns="http://www.w3.org/2000/svg" role="img"
        aria-label="FieldMark 2.0 Create report sheet over the plan: period by last change (All time, Today, Last 7 days, This month, Choose dates), five statuses all ticked, and a Create PDF button.">
        <defs>
          <filter id="f2r-sh" x="-5%" y="-10%" width="110%" height="130%"><feDropShadow dx="0" dy="6" stdDeviation="12" floodColor="#1F2937" floodOpacity="0.05" /></filter>
        </defs>
        {/* the plan behind, under the scrim */}
        <rect width={VB_W} height={VB_H} fill={T.surface0} />
        <g fontFamily={FONT}>
          <rect x={44} y={215} width={116} height={118} rx={36} fill={T.surface1} />
          <rect x={183} y={200} width={679} height={150} rx={44} fill={T.surface1} />
          <text x={217} y={268} fontSize={44} fontWeight={800} fill={T.ink}>Level 2 - Low Voltage (LV...</text>
          <text x={217} y={318} fontSize={33} fontWeight={600} fill={T.inkMuted}>Page 1 of 2, 27 markers</text>
          <rect x={884} y={215} width={118} height={118} rx={36} fill={T.surface1} />
          <rect x={1024} y={215} width={118} height={118} rx={36} fill={T.surface1} />
        </g>
        <rect width={VB_W} height={VB_H} fill={T.scrim} />
        <StatusBar dim />

        <g className="m sheet" style={{ animationDelay: ".1s" }}>
          <rect x={0} y={326} width={VB_W} height={VB_H} rx={56} fill={T.surface0} />
          <rect x={539} y={348} width={107} height={12} rx={6} fill="#C8CBD0" />
        </g>

        <g className="m rise" style={{ animationDelay: ".45s" }} fontFamily={FONT}>
          <text x={44} y={442} fontSize={48} fontWeight={800} fill={T.ink}>Create report</text>
          <text x={44} y={528} fontSize={34} fontWeight={600} fill={T.inkMuted}>Period (by last change)</text>
          <rect x={44} y={562} width={1097} height={766} rx={40} fill={T.surface1} filter="url(#f2r-sh)" />
        </g>
        {PERIODS.map((p, i) => {
          const y = 637 + i * 153;
          return (
            <g key={p} className="m rise" style={{ animationDelay: `${0.55 + i * 0.06}s` }} fontFamily={FONT}>
              {i > 0 && <path d={`M44 ${y - 76}H1141`} stroke={T.line} strokeWidth={3} />}
              <text x={88} y={y + 14} fontSize={42} fontWeight={700} fill={T.ink}>{p}</text>
              {i === 0 ? (
                <path d={`M1052 ${y}l16 16 30-32`} stroke={T.primary} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
              ) : (
                <path d={`M1066 ${y - 14}l14 14-14 14`} stroke={T.ink} strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
              )}
            </g>
          );
        })}

        <g className="m rise" style={{ animationDelay: ".9s" }} fontFamily={FONT}>
          <text x={44} y={1406} fontSize={34} fontWeight={600} fill={T.inkMuted}>Statuses</text>
          <rect x={44} y={1440} width={1097} height={763} rx={40} fill={T.surface1} filter="url(#f2r-sh)" />
        </g>
        {STATUSES.map((st, i) => {
          const y = 1515 + i * 153;
          return (
            <g key={st}>
              <g className="m rise" style={{ animationDelay: `${1.0 + i * 0.06}s` }} fontFamily={FONT}>
                {i > 0 && <path d={`M44 ${y - 76}H1141`} stroke={T.line} strokeWidth={3} />}
                <StatusIcon status={st} x={89} y={y - 24} s={2} color={STATUS[st].text} />
                <text x={175} y={y + 14} fontSize={42} fontWeight={700} fill={T.ink}>{STATUS[st].label}</text>
              </g>
              <g className="m pop" style={{ animationDelay: `${1.25 + i * 0.07}s` }}>
                <rect x={1034} y={y - 33} width={65} height={65} rx={13} fill={T.primary} />
                <path d={`M1051 ${y}l10 10 20-20`} stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
              </g>
            </g>
          );
        })}

        <g className="m rise" style={{ animationDelay: "1.65s" }} fontFamily={FONT}>
          <rect x={44} y={2258} width={1097} height={140} rx={70} fill={T.primary} />
          <rect x={442} y={2306} width={36} height={44} rx={5} fill="none" stroke="#fff" strokeWidth={4} />
          <text x={460} y={2334} textAnchor="middle" fontSize={11} fontWeight={800} fill="#fff">PDF</text>
          <text x={506} y={2344} fontSize={46} fontWeight={800} fill="#fff">Create PDF</text>
        </g>
        <HomeIndicator />
      </svg>
    </div>
  );
}
