"use client";

import { F2_CSS, FONT, HomeIndicator, STATUS, StatusBar, StatusIcon, T, VB_H, VB_W, type Status } from "./fieldmark2/shared";
import { usePlay } from "./fieldmark2/usePlay";

// FieldMark 2.0 task detail, rebuilt from v2/task_detail.png. The point of the
// screen: the task's status is not typed, it's computed from its markers.

const chevron = (x: number, y: number) => (
  <path d={`M${x} ${y - 14}l14 14-14 14`} stroke={T.ink} strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
);

function Legend({ items, x, y }: { items: [Status, string][]; x: number; y: number }) {
  const xs = items.map((_, i) =>
    items.slice(0, i).reduce((acc, [, t]) => acc + 52 + t.length * 19.5 + 34, x),
  );
  return (
    <g fontFamily={FONT}>
      {items.map(([st, text], i) => {
        const gx = xs[i];
        return (
          <g key={text}>
            <StatusIcon status={st} x={gx} y={y - 29} s={1.6} color={STATUS[st].text} />
            <text x={gx + 52} y={y} fontSize={34} fontWeight={700} fill={STATUS[st].text}>{text}</text>
          </g>
        );
      })}
    </g>
  );
}

export function FieldmarkTaskV2() {
  const { ref, onMouseEnter } = usePlay();
  return (
    <div ref={ref} onMouseEnter={onMouseEnter} className="f2-root relative w-full overflow-hidden" style={{ background: T.surface0 }}>
      <style dangerouslySetInnerHTML={{ __html: F2_CSS }} />
      <svg viewBox={`0 0 ${VB_W} ${VB_H}`} xmlns="http://www.w3.org/2000/svg" role="img"
        aria-label="FieldMark 2.0 task 'Install IP cameras, Level 2': Blocked, set by its markers; 2 of 5 markers done; assigned to Alex Morgan, due Mon, Nov 16; one plan page with its status counts.">
        <defs>
          <filter id="f2t-sh" x="-5%" y="-10%" width="110%" height="130%"><feDropShadow dx="0" dy="8" stdDeviation="14" floodColor="#1F2937" floodOpacity="0.06" /></filter>
        </defs>
        <rect width={VB_W} height={VB_H} fill={T.surface0} />
        <g className="m down"><StatusBar /></g>

        <g className="m down" style={{ animationDelay: ".08s" }} fontFamily={FONT}>
          <path d="M76 262l-12 13 12 13" stroke={T.primary} strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <text x={114} y={290} fontSize={42} fontWeight={700} fill={T.primary}>Tasks</text>
          <rect x={1024} y={215} width={118} height={118} rx={36} fill={T.surface1} />
          {[252, 274, 296].map((cy) => <circle key={cy} cx={1083} cy={cy} r={6} fill={T.ink} />)}
          <text x={44} y={410} fontSize={60} fontWeight={800} fill={T.ink}>Install IP cameras, Level 2</text>
        </g>

        <g className="m pop" style={{ animationDelay: ".3s" }} fontFamily={FONT}>
          <rect x={44} y={458} width={257} height={86} rx={43} fill={STATUS.blocked.solid} />
          <StatusIcon status="blocked" x={76} y={482} s={1.6} color="#fff" />
          <text x={126} y={513} fontSize={34} fontWeight={800} fill="#fff">Blocked</text>
        </g>
        <text className="m" style={{ animationDelay: ".42s" }} x={335} y={512} fontSize={32} fontWeight={600} fill={T.inkMuted} fontFamily={FONT}>Set by its markers</text>

        {/* progress card */}
        <g className="m rise" style={{ animationDelay: ".45s" }} fontFamily={FONT}>
          <rect x={44} y={588} width={1097} height={274} rx={40} fill={T.surface1} filter="url(#f2t-sh)" />
          <text x={88} y={675} fontSize={40} fontWeight={800} fill={T.ink}>2 of 5 markers done</text>
          <text x={1097} y={675} textAnchor="end" fontSize={40} fontWeight={800} fill={T.ink}>40%</text>
          <rect x={88} y={722} width={1009} height={16} rx={8} fill="#EEF0F3" />
        </g>
        <g className="m grow" style={{ animationDelay: ".7s" }}>
          <rect x={88} y={722} width={403} height={16} rx={8} fill={STATUS.done.solid} />
          <rect x={491} y={722} width={202} height={16} fill={STATUS.progress.solid} />
          <rect x={693} y={722} width={203} height={16} fill={STATUS.blocked.solid} />
        </g>
        <g className="m" style={{ animationDelay: ".95s" }}>
          <Legend x={88} y={808} items={[["done", "2 Done"], ["progress", "1 Started"], ["blocked", "1 Blocked"], ["ns", "1 Not started"]]} />
        </g>

        {/* info card */}
        <g className="m rise" style={{ animationDelay: ".6s" }} fontFamily={FONT}>
          <rect x={44} y={906} width={1097} height={576} rx={40} fill={T.surface1} filter="url(#f2t-sh)" />
          <text x={88} y={990} fontSize={40} fontWeight={600} fill={T.inkMuted}>Assigned</text>
          <circle cx={404} cy={987} r={37} fill={T.primaryTint} />
          <text x={404} y={1000} textAnchor="middle" fontSize={32} fontWeight={800} fill={T.onPrimaryTint}>A</text>
          <text x={470} y={1001} fontSize={42} fontWeight={800} fill={T.ink}>Alex Morgan</text>
          {chevron(1066, 987)}
          <path d="M44 1068H1141" stroke={T.line} strokeWidth={3} />
          <text x={88} y={1155} fontSize={40} fontWeight={600} fill={T.inkMuted}>Due</text>
          <text x={362} y={1155} fontSize={42} fontWeight={800} fill={T.ink}>Mon, Nov 16</text>
          {chevron(1066, 1140)}
          <path d="M44 1211H1141" stroke={T.line} strokeWidth={3} />
          <text x={88} y={1298} fontSize={40} fontWeight={600} fill={T.inkMuted}>Description</text>
          {["Five cameras per LV-201. Mount", "at 9'-0\" AFF, white Cat6 home run", "to MDF 210."].map((l, i) => (
            <text key={l} x={362} y={1298 + i * 65} fontSize={40} fontWeight={600} fill={T.ink}>{l}</text>
          ))}
        </g>

        {/* plans */}
        <g className="m rise" style={{ animationDelay: ".8s" }} fontFamily={FONT}>
          <text x={44} y={1612} fontSize={46} fontWeight={800} fill={T.ink}>Plans</text>
          <path d="M854 1595h36M872 1577v36" stroke={T.primary} strokeWidth={5} strokeLinecap="round" />
          <text x={1115} y={1612} textAnchor="end" fontSize={42} fontWeight={700} fill={T.primary}>Add plan</text>
          <rect x={44} y={1677} width={1097} height={295} rx={40} fill={T.surface1} filter="url(#f2t-sh)" />
          <rect x={88} y={1771} width={107} height={107} rx={26} fill={T.primaryTint} />
          <path d="M120 1802l18-7 22 8 18-7v46l-18 7-22-8-18 7zM138 1795v46M160 1803v46" stroke={T.primary} strokeWidth={5} fill="none" strokeLinejoin="round" />
          <text x={228} y={1755} fontSize={40} fontWeight={800} fill={T.ink}>Level 2 - Low Voltage (LV-201,</text>
          <text x={228} y={1815} fontSize={40} fontWeight={800} fill={T.ink}>LV-202), p.1</text>
          {chevron(1066, 1825)}
        </g>
        <g className="m" style={{ animationDelay: "1.05s" }}>
          <Legend x={228} y={1870} items={[["ns", "1 Not started"], ["blocked", "1 Blocked"], ["progress", "1 Started"]]} />
          <Legend x={228} y={1930} items={[["done", "2 Done"]]} />
        </g>

        {/* media bar */}
        <g className="m rise" style={{ animationDelay: "1.2s" }} fontFamily={FONT}>
          <path d="M0 2278H1185" stroke={T.line} strokeWidth={3} />
          <rect x={44} y={2313} width={532} height={138} rx={36} fill={T.primaryTint} />
          <rect x={172} y={2348} width={22} height={40} rx={11} fill="none" stroke={T.primary} strokeWidth={5} />
          <path d="M162 2378a21 21 0 0 0 42 0M183 2399v14" stroke={T.primary} strokeWidth={5} fill="none" strokeLinecap="round" />
          <text x={232} y={2398} fontSize={44} fontWeight={800} fill={T.onPrimaryTint}>Voice note</text>
          <rect x={610} y={2313} width={532} height={138} rx={36} fill={T.primaryTint} />
          <rect x={778} y={2358} width={44} height={36} rx={8} fill="none" stroke={T.primary} strokeWidth={5} />
          <circle cx={800} cy={2376} r={10} fill="none" stroke={T.primary} strokeWidth={5} />
          <text x={849} y={2398} fontSize={44} fontWeight={800} fill={T.onPrimaryTint}>Photo</text>
        </g>
        <HomeIndicator />
      </svg>
    </div>
  );
}
