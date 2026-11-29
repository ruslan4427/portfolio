"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { FONT, STATUS, StatusIcon, T, WILLOW_PINS, WillowErase, WillowPin, type Status } from "./phones/fieldmark2/shared";

// Spec 35 · "What the field found", as the app itself would show it: the
// 2.0 plan with one marker per problem. In 1.0 the markers carry what the
// problem did to the work; switch to 2.0 and each turns Done. Tap a marker for
// what we saw, why, and what we changed. A plain-text list of all seven sits
// underneath (WCAG 1.1.1, and it's what search engines read).

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

type Finding = {
  n: number;
  title: string;
  kind: Status; // 1.0 severity: blocked = stopped work, review = misled people, ns = slowed every fix
  x: number;
  y: number;
  saw: string;
  why: string;
  did: string;
  commits: { hash: string; date: string; label: string }[];
  lesson: string;
};

const KIND: Partial<Record<Status, string>> = {
  blocked: "Stopped work",
  review: "Misled people",
  ns: "Slowed every fix",
};

const FINDINGS: Finding[] = [
  {
    n: 1, title: "“Did it save?”", kind: "review", x: 350, y: 960,
    saw: "A pin confirmed as Blocked stayed orange, the Not Started colour. “Foreman notified” flashed somewhere nobody could see, so the button got tapped again and again. A 5-scenario Maestro audit then found 24 issues in total.",
    why: "One missing switch case: Blocked fell through to orange. And every confirmation was a SnackBar drawn behind the full-height pin sheet.",
    did: "Feedback lives inside the sheet. Blocked takes one tap, with a photo as the recommended next step. Fixed in four PRs, P0 → P3. Two audit findings turned out to be artefacts of how the audit ran and were left alone.",
    commits: [{ hash: "769c570", date: "2026-10-24", label: "P0/P1" }, { hash: "ddf6f8d", date: "2026-10-29", label: "P3" }],
    lesson: "An automated audit reports how the audit ran. Check that a finding survives real use before fixing it.",
  },
  {
    n: 2, title: "“The plan looks compressed”", kind: "review", x: 880, y: 920,
    saw: "After uploading a plan, small labels and dimensions were unreadable at any zoom.",
    why: "The file was stored untouched; the viewer threw the resolution away. Each page was rasterised once at 2048 px and zoomed up to 8×, about 60 dpi on an A1 sheet.",
    did: "A 2048 px preview for the first paint, then the page on screen re-rendered at 4096 px in the background and swapped in without a flicker. Only the current page and its neighbours stay sharp.",
    commits: [{ hash: "0ba7202", date: "2026-10-29", label: "4096 px" }],
    lesson: "Check where the pixels are lost before touching the pipeline.",
  },
  {
    n: 3, title: "Two pin systems", kind: "ns", x: 560, y: 1420,
    saw: "A foreman's pins and an installer's markers sat on the same plan as two overlays. Each role saw a different picture, and every bug had to be fixed twice.",
    why: "Two tables, task_locations and markers, shared 95% of their behaviour but had their own picker, sheet and access rules.",
    did: "One marker model. A marker gets an optional task_id; a task's status is computed from its markers. Same screens for both roles.",
    commits: [{ hash: "ef2f9a3", date: "2026-10-30", label: "spec" }, { hash: "7008c4d", date: "2026-10-30", label: "migration" }],
    lesson: "When two features share 95% of their behaviour, the 5% is a reason to merge them.",
  },
  {
    n: 4, title: "A UI that hid its actions", kind: "ns", x: 180, y: 1290,
    saw: "Outlined boxes looked like text fields and like Cancel. After the redesign, a new task showed the previous task's pins, and buttons the mockups never drew were simply gone.",
    why: "Stock Material 3 gave every control the same look. The redesign rewrote screens from mockups, and the create sheet wrote to one table while the task screen read the other.",
    did: "45 Claude Design mockups on one token file, built screen by screen, then fixed build by build in the field under one rule: a control looks like what it does.",
    commits: [{ hash: "dc30ef6", date: "2026-11-05", label: "redesign" }, { hash: "919701f", date: "2026-11-07", label: "field fixes" }],
    lesson: "List a screen's actions before rewriting it from a mockup.",
  },
  {
    n: 5, title: "Roles and the client's report", kind: "review", x: 540, y: 1720,
    saw: "Whoever created a project became its Foreman. Reports numbered items 1, 2, 3 while the client works from their own punch list, so numbers were matched by hand.",
    why: "Roles came from authorship, not from the crew. The export used app order and had no rooms.",
    did: "Crews of one Foreman and one Installer, plus a new Helper role per project, migrated on production with dry-runs. Markers got Punch # and Room. The PDF goes plan page by plan page, for any period.",
    commits: [{ hash: "b753a98", date: "2026-11-07", label: "crews" }, { hash: "9ca46d3", date: "2026-11-11", label: "report" }],
    lesson: "An export is what people send to clients. Build it in the client's order.",
  },
  {
    n: 6, title: "No signal on site", kind: "blocked", x: 170, y: 2100,
    saw: "In basements and server rooms the app froze or showed nothing, and a status changed offline never reached the foreman.",
    why: "Every screen read the server, every plan downloaded on open, and notifications were a call the phone had to make online.",
    did: "PowerSync in four phases: a SQLite copy on the phone, a write queue, plans and media kept on the device, and notifications as rows that sync. Field test: a task and 4 pins made in airplane mode arrived seconds after the signal came back.",
    commits: [{ hash: "a00bd6e", date: "2026-11-07", label: "phase 1" }, { hash: "569002d", date: "2026-11-07", label: "phase 4" }],
    lesson: "If something must survive offline, make it data that syncs.",
  },
  {
    n: 7, title: "“It crashes on weak signal”", kind: "blocked", x: 650, y: 2200,
    saw: "On weak LTE the 2.0 candidate crashed 4 times, photos didn't load and a plan said “Page 5 of 1”.",
    why: "The crash logs pulled from the iPhone showed one exception on a keyboard key press: iOS 26.6 loading a legacy storyboard key for its shortcut menu. The network was a coincidence.",
    did: "The legacy key was removed. The weak-signal problems were fixed on their own: timeouts, retried page renders, media downloaded in the background.",
    commits: [{ hash: "e50dd2f", date: "2026-11-10", label: "fix" }],
    lesson: "Pull the crash log from the device before guessing.",
  },
];

// The real job: "SST Willow Creek Phase 2 — Camera first floor plan", page 3
// of 13, as FieldMark shows it (public/case-studies/fieldmark/floor-plan-pins.png,
// already in the 1.0 section). Cropped from just under the app bar to the
// sheet's bottom edge, in the capture's own pixels.
const IMG = "/case-studies/fieldmark/floor-plan-pins.png";
const IMG_W = 1184;
const IMG_H = 2574;
const CROP_Y = 440;
const CROP_H = 2340 - CROP_Y;

function Pin({ f, v2, active, delay, onSelect }: { f: Finding; v2: boolean; active: boolean; delay: number; onSelect: () => void }) {
  const left = (f.x / IMG_W) * 100;
  const top = ((f.y - CROP_Y) / CROP_H) * 100;
  return (
    <motion.button
      type="button"
      onClick={onSelect}
      aria-pressed={active}
      aria-label={`Problem ${f.n}: ${f.title.replace(/[“”]/g, "")}, ${v2 ? "fixed in 2.0" : KIND[f.kind]}`}
      initial={{ opacity: 0, y: -18, scale: 0.6 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: false, margin: "-40px" }}
      transition={{ duration: 0.5, delay: 0.3 + f.n * 0.07, ease: EASE }}
      className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
      style={{ left: `${left}%`, top: `${top}%`, width: "8%", aspectRatio: "1", outlineColor: T.primary }}
    >
      <span
        className="flex h-full w-full items-center justify-center rounded-full font-extrabold text-white"
        style={{
          background: v2 ? STATUS.done.solid : T.primary,
          boxShadow: active
            ? `0 0 0 3px #fff, 0 0 0 6px ${v2 ? STATUS.done.solid : T.primary}, 0 6px 14px rgba(17,19,24,.35)`
            : "0 0 0 2.5px #fff, 0 3px 10px rgba(17,19,24,.35)",
          transform: active ? "scale(1.2)" : "scale(1)",
          transition: `background-color .45s ${delay}s, transform .25s, box-shadow .25s`,
          fontFamily: FONT,
          fontSize: "clamp(11px, 1.15vw, 14px)",
        }}
      >
        {v2 ? "✓" : f.n}
      </span>
    </motion.button>
  );
}

export function FieldmarkFindings({ caption }: { caption?: string }) {
  const [v2, setV2] = useState(false);
  const [sel, setSel] = useState(0);
  const f = FINDINGS[sel];
  const counts = (["blocked", "review", "ns"] as Status[]).map((k) => [k, FINDINGS.filter((x) => x.kind === k).length] as const);

  return (
    <motion.figure
      className="not-prose my-10"
      initial={{ opacity: 0, y: 28, scale: 0.985 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: false, margin: "0px 0px -80px 0px" }}
      transition={{ duration: 0.7, ease: EASE }}
    >
      {/* version switch */}
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div role="group" aria-label="App version" className="inline-flex rounded-[var(--radius-pill)] border border-[color:var(--hairline)] bg-[color:var(--bg-elevated)] p-1">
          {[false, true].map((on) => (
            <button
              key={String(on)}
              type="button"
              aria-pressed={v2 === on}
              onClick={() => setV2(on)}
              className={`rounded-[var(--radius-pill)] px-4 py-1.5 text-sm font-medium transition ${v2 === on ? "bg-[color:var(--ink-primary)] text-[color:var(--bg-page)]" : "text-[color:var(--ink-muted)] hover:text-[color:var(--ink-primary)]"}`}
            >
              {on ? "2.0 · all fixed" : "1.0 · what we found"}
            </button>
          ))}
        </div>
        <p className="text-sm text-[color:var(--ink-muted)]">Tap a violet number. Switch to 2.0 to see them close.</p>
      </div>

      <div className="grid gap-5 md:grid-cols-[minmax(0,300px)_minmax(0,1fr)] md:items-start">
        {/* the app */}
        <div className="relative mx-auto w-full max-w-[320px] overflow-hidden rounded-[var(--radius-tile)] border border-[color:var(--hairline)]" style={{ background: T.surface0 }}>
          <svg viewBox={`0 ${CROP_Y} ${IMG_W} ${CROP_H}`} className="block h-auto w-full" aria-hidden>
            <rect x="0" y={CROP_Y} width={IMG_W} height={CROP_H} fill={T.surface0} />
            <image href={IMG} x="0" y="0" width={IMG_W} height={IMG_H} preserveAspectRatio="none" />
            <WillowErase />
            {[...WILLOW_PINS].sort((a, b) => a.y - b.y).map((p, i) => (
              <motion.g
                key={p.i}
                initial={{ opacity: 0, y: -40, scale: 0.6 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: false, margin: "-40px" }}
                transition={{ duration: 0.5, delay: 0.15 + i * 0.035, ease: EASE }}
                style={{ transformBox: "fill-box", transformOrigin: "center" }}
              >
                <WillowPin x={p.x} y={p.y} status={p.status} />
              </motion.g>
            ))}
            <g fontFamily={FONT}>
              <rect x={24} y={462} width={1136} height={190} rx={44} fill={T.surface1} stroke={T.line} strokeWidth={2} />
              <text x={64} y={540} fontSize={50} fontWeight={800} fill={T.ink}>SST Willow Creek · {v2 ? "2.0" : "1.0"}</text>
              <text x={64} y={604} fontSize={36} fontWeight={600} fill={T.inkMuted}>Camera first floor · 7 problems {v2 ? "fixed" : "found"}</text>
              {v2 ? (
                <g>
                  <StatusIcon status="done" x={880} y={530} s={2} color={STATUS.done.text} />
                  <text x={940} y={568} fontSize={42} fontWeight={800} fill={STATUS.done.text}>7 Done</text>
                </g>
              ) : (
                counts.map(([k, n], i) => (
                  <g key={k}>
                    <StatusIcon status={k} x={800 + i * 120} y={530} s={1.7} color={STATUS[k].text} />
                    <text x={850 + i * 120} y={566} fontSize={40} fontWeight={800} fill={STATUS[k].text}>{n}</text>
                  </g>
                ))
              )}
            </g>
          </svg>
          {FINDINGS.map((x, i) => (
            <Pin key={x.n} f={x} v2={v2} active={sel === i} delay={i * 0.08} onSelect={() => setSel(i)} />
          ))}
        </div>

        {/* the story of the selected marker */}
        <div className="rounded-[var(--radius-card)] border border-[color:var(--hairline)] bg-[color:var(--bg-elevated)] p-5 sm:p-6" aria-live="polite">
          <AnimatePresence mode="wait">
            <motion.div
              key={`${sel}-${v2}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.25, ease: EASE }}
            >
              <div className="flex flex-wrap items-center gap-2 text-xs text-[color:var(--ink-muted)]">
                <span
                  className="inline-flex items-center gap-1.5 rounded-[var(--radius-pill)] px-2.5 py-1 font-semibold"
                  style={{ background: v2 ? STATUS.done.bg : T.primaryTint, color: v2 ? STATUS.done.text : T.onPrimaryTint }}
                >
                  Problem {f.n} · {v2 ? "Fixed in 2.0" : KIND[f.kind]}
                </span>
              </div>
              <h4 className="mt-3 font-serif text-2xl leading-tight text-[color:var(--ink-primary)]">{f.title}</h4>
              <dl className="mt-4 space-y-3 text-[15px] leading-relaxed text-[color:var(--ink-body)]">
                {(v2
                  ? [["What we did", f.did], ["Why it happened", f.why]]
                  : [["What we saw", f.saw], ["Why it happened", f.why]]
                ).map(([k, val]) => (
                  <div key={k}>
                    <dt className="text-xs font-semibold uppercase tracking-wide text-[color:var(--ink-muted)]">{k}</dt>
                    <dd className="mt-1">{val}</dd>
                  </div>
                ))}
              </dl>
              {v2 && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {f.commits.map((c) => (
                    <span key={c.hash} className="inline-flex items-center gap-1.5 rounded-[var(--radius-pill)] border border-[color:var(--hairline)] px-2.5 py-1 font-mono text-xs text-[color:var(--ink-muted)]">
                      ⌥ {c.hash} · {c.date} · {c.label}
                    </span>
                  ))}
                </div>
              )}
              <p className="mt-4 border-t border-[color:var(--hairline)] pt-3 text-[15px] italic text-[color:var(--ink-body)]">
                <span className="not-italic font-semibold">Lesson:</span> {f.lesson}
              </p>
            </motion.div>
          </AnimatePresence>
          <div className="mt-5 flex items-center justify-between">
            <button type="button" onClick={() => setSel((sel + 6) % 7)} className="rounded-[var(--radius-pill)] border border-[color:var(--hairline)] px-3 py-1.5 text-sm text-[color:var(--ink-muted)] transition hover:text-[color:var(--ink-primary)]">← Previous</button>
            <span className="text-xs text-[color:var(--ink-muted)]">{sel + 1} / 7</span>
            <button type="button" onClick={() => setSel((sel + 1) % 7)} className="rounded-[var(--radius-pill)] border border-[color:var(--hairline)] px-3 py-1.5 text-sm text-[color:var(--ink-muted)] transition hover:text-[color:var(--ink-primary)]">Next →</button>
          </div>
        </div>
      </div>

      {caption && <figcaption className="mt-4 text-center text-sm text-[color:var(--ink-muted)]">{caption}</figcaption>}

      <details className="mt-4 rounded-[var(--radius-tile)] border border-[color:var(--hairline)] bg-[color:var(--bg-elevated)] px-4 py-3 text-sm text-[color:var(--ink-body)]">
        <summary className="cursor-pointer font-medium text-[color:var(--ink-primary)]">Read all seven as text</summary>
        <ol className="mt-3 space-y-3">
          {FINDINGS.map((x) => (
            <li key={x.n}>
              <strong>{x.n}. {x.title}</strong> ({KIND[x.kind]}). <em>Saw:</em> {x.saw} <em>Why:</em> {x.why} <em>Did:</em> {x.did}{" "}
              <span className="font-mono text-xs">({x.commits.map((c) => c.hash).join(", ")})</span>
            </li>
          ))}
        </ol>
      </details>
    </motion.figure>
  );
}
