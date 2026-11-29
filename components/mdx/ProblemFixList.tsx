"use client";

import { motion } from "framer-motion";

// A numbered problem → solution → implementation → time list (spec 35).
// Each row is one problem, with every label written out, so a recruiter can
// skim the bold lines and an engineer can read the implementation. Time chips
// are measured, never estimated: active Claude Code session hours, calendar
// dates and commits from the product's own git log.

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

type Item = {
  title: string;
  problem: string;
  solution: string;
  implementation: string;
  hours: string;
  when: string;
  commits?: number;
  hashes?: string[];
};

export function ProblemFixList({ items, caption }: { items: Item[]; caption?: string }) {
  return (
    <figure className="not-prose my-10">
      <ol className="space-y-4">
        {items.map((it, i) => (
          <motion.li
            key={it.title}
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false, margin: "0px 0px -60px 0px" }}
            transition={{ duration: 0.5, delay: 0.04 * (i % 3), ease: EASE }}
            className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 rounded-[var(--radius-card)] border border-[color:var(--hairline)] bg-[color:var(--bg-elevated)] p-5 sm:gap-x-6 sm:p-6"
          >
            <span aria-hidden className="font-serif text-4xl leading-none text-[color:var(--accent)] sm:text-5xl">{i + 1}</span>
            <div>
              <h4 className="font-serif text-xl leading-snug text-[color:var(--ink-primary)] sm:text-2xl">{it.title}</h4>
              <dl className="mt-3 grid gap-3 text-[15px] leading-relaxed text-[color:var(--ink-body)] sm:grid-cols-[120px_minmax(0,1fr)] sm:gap-x-4">
                {([
                  ["Problem", it.problem],
                  ["Solution", it.solution],
                  ["Implementation", it.implementation],
                ] as const).map(([k, v]) => (
                  <div key={k} className="contents">
                    <dt className="text-xs font-semibold uppercase tracking-wide text-[color:var(--ink-muted)] sm:pt-1">{k}</dt>
                    <dd className="-mt-2 sm:mt-0">{v}</dd>
                  </div>
                ))}
                <dt className="text-xs font-semibold uppercase tracking-wide text-[color:var(--ink-muted)] sm:pt-1.5">Time</dt>
                <dd className="-mt-2 flex flex-wrap gap-2 sm:mt-0">
                  <span className="rounded-[var(--radius-pill)] bg-[color:var(--accent)] px-2.5 py-1 text-sm font-semibold text-[color:var(--accent-ink)]">{it.hours}</span>
                  <span className="rounded-[var(--radius-pill)] border border-[color:var(--hairline)] px-2.5 py-1 text-sm text-[color:var(--ink-muted)]">{it.when}</span>
                  {it.commits !== undefined && (
                    <span className="rounded-[var(--radius-pill)] border border-[color:var(--hairline)] px-2.5 py-1 text-sm text-[color:var(--ink-muted)]">{it.commits} commits</span>
                  )}
                  {it.hashes?.map((h) => (
                    <span key={h} className="rounded-[var(--radius-pill)] border border-[color:var(--hairline)] px-2.5 py-1 font-mono text-xs leading-5 text-[color:var(--ink-muted)]">⌥ {h}</span>
                  ))}
                </dd>
              </dl>
            </div>
          </motion.li>
        ))}
      </ol>
      {caption && <figcaption className="mt-4 text-center text-sm text-[color:var(--ink-muted)]">{caption}</figcaption>}
    </figure>
  );
}
