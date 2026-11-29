# Spec 35 — FieldMark case: the 1.0 → 2.0 story

Status: in progress (2026-11-29).

## Ask

Ruslan: FieldMark had a full review, then much of its functionality was
reworked and the UI was redone. The case should be updated to tell the whole
story, with the iterations.

## Decisions (Ruslan, 2026-11-29)

| Question | Choice |
|---|---|
| Structure | **Continuation, not a rewrite** (Ruslan, revised the same day: "не переписувати, а продовжити"). The 1.0 case stays as it was. After its Results comes "## After launch — what the field found": the first stage of field use with real users surfaced problems, and each gets a BeforeAfter (the problem → how we solved it) + Lesson. Then 2.0 as shipped, and Reflection with the new takeaways added. A first draft that rewrote the case as "Iterations 0–5" was rejected. |
| Brand | **FieldMark** (the app's own spelling since 2026-10-29). The slug `fieldmark` and the URL stay. |
| Hero | A new studio mockup with the real 2.0 plan screen (STABLE_LOGIC "Imagery"). |

## The arc (source: `~/fieldmark/DEVLOG.md`, git log)

0. 1.0 and the Apple rejection → native Sign in with Apple (09-12 → 09-19).
1. Automated UX audit: 24 findings, fixed as P0–P3. Some were artefacts
   of how the audit ran (10-24 → 10-29).
2. One marker model instead of two parallel pin systems: the v2.0 spec and
   migration (10-30).
3. Redesign: handoff → Claude Design → 45 mockups → design-system tokens →
   screen-by-screen PRs (11-03 → 11-05). The field test broke tasks:
   one task ended up split across two stores (11-06).
4. Crews and offline: roles redone on production (dry-run in a rolled-back
   transaction plus a full dump), then PowerSync offline in four phases,
   with an airplane-mode field test (11-07).
5. "Crashes on weak signal" turned out to be an iOS 26.6 keyboard crash;
   the device crash log found it (11-10).
6. Report by plan page, "a control looks like what it does", release 2.0.0
   build 55 (11-11 → 11-12).

## Rules

- A new named variant in `content/case-studies/CLAUDE.md` §1: "versioned
  case".
- Every number comes from a DEVLOG entry (the portfolio DEVLOG quotes the
  FieldMark numbers).
- No personal names of the foreman partner or of clients beyond what the
  case already shows.
- Token data for 2.0 doesn't exist. The scorecard stays labelled as the 1.0
  sprint (null-is-honest).
- Screens: the 1.0 SVG reconstructions stay as the "before". The 2.0 App
  Store captures (iPhone 6.3") are the "after".

## Also touched

`content/projects.ts` (name, tagline, metric), `content/case-lenses.ts`
(fieldmark lens copy), the hero image.

## Second pass (Ruslan, 2026-11-29)

"More detail and more interactive; show the architecture change and the
added role; use the designer's repository; animate the screens; use the plan
with pins."

- `components/mdx/FieldmarkFindings.tsx`: the 7 problems as markers on the
  2.0 Level 2 plan.
  - Severity uses the app's status hues: red = stopped work, amber = misled
    people, grey = slowed every fix.
  - A 1.0/2.0 switch turns every marker Done.
  - Tapping a marker shows what we saw, why, what we did, the commits and the
    lesson.
  - "Read all seven as text" is the fallback.
  - The interactive markers can't live inside PhoneRow, whose items are
    buttons.
- `components/mdx/phones/fieldmark2/*` and `FieldmarkPlanV2`,
  `FieldmarkTaskV2`, `FieldmarkReportV2`: animated reconstructions (§10) of
  the App Store captures, on the designer's tokens
  (`docs/design-system/tokens.css`, MarkerPin and StatusChip rules). The PNG
  stays as the lightbox source.
- Architecture: a two-row FlowSchema, 1.0 "every screen asks the server" vs
  2.0 "the phone holds the data".
- Roles: a CompareGrid of 1.0 Foreman / Installer vs 2.0 Crew / Helper (new).
