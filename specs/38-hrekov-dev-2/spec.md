# Spec 38 — hrekov-dev case: audit, then the second chapter

Status: Parts A and B built (2026-12-03); Part C (podcast) follows after merge.

## Ask

Ruslan, 2026-11-26: hrekov-dev gets reworked "at the very end, when
everything is ready". FieldMark is done (spec 35, spec 37), so the end is now.
A podcast in the episodes format (spec 37) comes after the text. A script
written on today's case would repeat its errors.

## Why

The case is about a machine that keeps its own numbers honest, and it
contradicts itself in at least ten places. Most of them date from October.
One was mine in PR #29: the tiles said 72 days and the prose said
seventy-one.

## Part A — audit (every claim against disk or git)

| Where | The case says | Truth (2026-12-01) |
|---|---|---|
| §1 prose, ActivityChart title | seventy-one days | 72 (PR #30 fixes) |
| §3 | "Twenty-eight Markdown files" + the 28-file listing | 52 files |
| §3 MetricGrid | 16 + 9 + 2 + 1 = 28 by type | recount by `type:` frontmatter |
| §3, §4 | "one file out of thirty", "Thirty files" | 52 |
| §8 | "2 min × thirty files ≈ sixty minutes" | frontmatter already says ~104 min · 52 files |
| §10 TechNotes | "The 57 journal entries" | 92 |
| §10 TechNotes | "Five committed feature specs" | 29 spec folders |
| §5 | "a nine-class classifier (Q … O)" | ten: E (Expert) was added 2026-10-03 |
| §1 ActivityChart | 3 phases, 19 days, "fifteen sprints" | the whole span: 2026-09-20 → today |
| frontmatter `dateRange` | 2026-09-20 → 2026-10-10 | 2026-09-20 → 2026-11-30 |
| §7 | "Five case studies drafted, one shipped, four in review" | all six are live |
| §7, §10 | DotGrid across the page, idle "breathing wave", `DotGrid.tsx` | HeroDots, home hero only, no idle motion (Sprint 28) |
| §7 | "Monochrome dot-grid canvas … over the warm-paper page" | same as above |
| §3 | the `MEMORY.md` excerpt and file listing | regenerate from disk, or label "as of 2026-09-27" |

Rule for the fix: a stale number becomes either the true one or a dated
snapshot ("as of 2026-09-27"). Never a guess.

The guard learns words. `verify-case-study-numbers.mjs` fails if a spelled-out
count ("seventy-one calendar days", "Ninety-two journal entries", "Fifty-two
memory files") disagrees with disk, the same as it already does for digits.
A negative test with the old values must fail.

## Part B — the second chapter (continuation, not a rewrite)

Same shape as FieldMark 2.0. The October case stays. After §10 comes
"## After the first case — what the machine did next". It covers
2026-10-10 → 2026-11-30, and every claim comes from a DEVLOG entry.

Arc, from the DEVLOG headings:

1. **The machine went public** (10-14 → 10-18). ShipLoop open-sourced, the
   /tools scorecard, the claude-shiploop meta case. Sprints 15–18.
2. **Eleven sprints in two days** (10-21 → 10-22). Sprints 20–30 rebuilt the
   whole site: lens reader, diagram notation, /work, /tools, Journal,
   /contact, home, HeroDots, studio imagery, résumé PDF.
3. **A month of silence** (10-23 → 11-26). One cron entry. Work picked up on
   11-27 with the next spec number (31). The session-start cost after a
   month is the real test of §8. *To verify from the 11-27 transcript before
   any claim is made.*
4. **Listening and reach** (11-27 → 11-29). Podcast companion, narrated
   journal posts, conversion events and GA hygiene, crawl fixes, LinkedIn
   posts written for LinkedIn. Specs 31–36.
5. **The guard that caught its own case** (11-28 → 12-01). `verify:numbers`
   grew from slug drift to tile checks to spelled-out numbers. FieldMark had
   to stop contradicting git (≈10 h, not 18 h). This case had to stop
   contradicting itself (Part A). Lesson: a case that measures itself must be
   checked by a script, because humans skim past words.

Each item gets a measured number (dates, entry counts, spec counts) and one
lesson. The ActivityChart covers the whole span, so the month of silence is
visible as a flat stretch.

## Part C — podcast

Spec 37 format, 5–6 episodes of 2–3 min, Marieke + Ruslan, conversational
(StarTalk spirit). Written after Parts A and B merge, against the merged text.
Draft mapping:

| Ep | Covers |
|---|---|
| 1 | §1–2 Cold open + the stateless model |
| 2 | §3–4 Memory files + the index |
| 3 | §5–6 ShipLoop + the promotion rate |
| 4 | §7–9 What it produced, ramp-up, how to steal it |
| 5 | Second chapter 1–3: public, eleven sprints, the silence |
| 6 | Second chapter 4–5 + §10: the guard, the recursive close |

The legacy 8:15 part-1 audio and the old template chapters in `podcasts.ts`
are replaced.

## Not in scope

- New imagery. The three screenshots in §7 stay. Re-capture them only if they
  show the old DotGrid.
- The token scorecard. 2.0 sessions have no token data (null-is-honest).

## Open questions for Ruslan

1. Is the second chapter's arc right (5 items)? Anything missing or not
   worth telling?
2. "A month of silence": OK to tell it openly? It's honest and it tests the
   case's thesis. It also shows a gap.
