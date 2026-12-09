# Spec 39 — AI Product Designer positioning: companies, not agencies

Status: draft, 2026-12-07. LinkedIn part is done by Ruslan by hand (no API, no browser automation).

## Decisions (Ruslan, 2026-12-07)

| # | Question | Answer |
|---|---|---|
| 1 | Primary title | ~~Design Engineer~~ → **AI Product Designer** (2026-12-07: Ruslan does not hand-write code; Claude does. Never claim a coding stack.) |
| 2 | Where | **Houston, on-site** |
| 3 | Employment | Try **full-time and contract**; drop part-time and internship |
| 4 | US work authorization | **Yes** — state "Authorized to work in the US" |
| 5 | Weekly time | As much as needed |

## Diagnosis (LinkedIn archive, 2026-12-06)

- 108 conversations, 64 end with the other side; nearly all inbound is staffing
  agencies ("share your mail id") or ads. No direct in-house recruiter in 2026.
- 118 connections, 22 recruiters — all agencies (Pacer, Artech, Vastika, Pyramid…).
- 168 LinkedIn applications, 74 in Sept 2024, only 5 in all of 2026.
- Why agencies find him and companies don't:
  - headline "UX/UI Designer/Product Designer" = the agency keyword;
  - Open to Work: full-time + contract + part-time + **internship**, "casually browsing",
    title "User Experience Designer" → reads as "takes anything";
  - location Owings Mills, MD (moving to Houston, lease 2027-01-05);
  - About and positions say nothing about AI or the six products he shipped himself;
  - site says "solo builder · Available for new projects · Start a project"
    (freelance framing), JSON-LD says "Software Engineer", LinkedIn says UX/UI.
    Three stories, none of them "Design Engineer, Houston".

## Risk: "Design Engineer" in Houston

In Houston the bare title mostly means mechanical / oil & gas design engineering.
Recruiter search and job alerts will collide. Every public surface therefore
pairs the title with its domain: **"Design Engineer · product & UI"**, plus
React / TypeScript / Next.js / design systems keywords.

## Goal

A recruiter or hiring manager at a product company in Houston who lands on
LinkedIn or hrekov.dev knows in 10 seconds: Design Engineer (designs and ships
product UI in code), Houston on-site, authorized to work in the US, here is the
proof, here is how to reach him.

## Scope

**A. LinkedIn (Ruslan pastes; copy in `linkedin-profile.md`)** — headline, About,
new current position, Featured, skills, location, Open to Work settings.

**B. hrekov.dev (PR, explicit «так» before merge)**
1. `app/layout.tsx` JSON-LD: `jobTitle: "Design Engineer"`, Houston address, `knowsAbout`.
2. Hero: status pill and tagline say Design Engineer · Houston; secondary CTA
   becomes hiring-oriented (résumé stays).
3. `content/about.ts` bio: "studio of one / solo builder" → Design Engineer story.
4. `content/experience.ts` reconciled with LinkedIn (see "Conflicts").
5. Résumé PDF regenerated with the new title (`npm run resume:pdf`).
6. Contact: a "Hiring for a role" intent if not present.
7. OG images / meta descriptions that name the role.

**C. Outbound (weekly, tracked by aide)**
- Target list: Houston product companies with in-house design/frontend teams
  (healthtech/TMC, energy-tech, fintech, logistics, SaaS) + their open roles.
- 5 personal messages a week to hiring managers / design or eng leads, each
  tied to their product. Ruslan sends LinkedIn DMs by hand; email via aide button.
- aide: one ticket per company, follow-up reminder after 7 days, weekly summary.

## Conflicts to resolve before B4 (do not guess — check the résumé)

| Entry | LinkedIn | Site (`experience.ts`) |
|---|---|---|
| PIMU Services | Jun 2021 — **present** | 2021 — 2024 |
| Flynaut | Oct 2015 — Sep 2016 | 2016 — 2018 |
| First role | **B&J** Canada Software Solutions, 2014 — 2016 | **B&G** Canada, 2015 — 2016 |
| ITOMYCH | ITOMYCH **FUND**, 2022 — 2023 | ITOMYCH **STUDIO**, 2022 — 2023 |
| Full-stack engineering, remote 2022 — 2024 | absent | present |
| 2026 — now | absent | Solo studio |

## Success metrics (check at +30 and +60 days)

- Inbound from in-house recruiters / hiring managers: ≥ 2 by +60 days (baseline 0 in 2026).
- Recruiter search appearances (LinkedIn "Search appearances") trending up.
- Outbound: ≥ 20 targeted messages sent, ≥ 3 conversations, ≥ 1 interview by +60 days.
- hrekov.dev /resume.pdf downloads and /contact "hiring" submissions (GA4).

## Out of scope

LinkedIn automation of any kind; mass applications; posts strategy (spec 36 stands).

## Baseline (LinkedIn analytics, 2026-12-08, right after the profile rewrite)

14 profile views · 40 post impressions (7 days) · **2 search appearances** · 102 connections · 122 followers.
Compare at +30 days (2027-01-07) and +60 days.
