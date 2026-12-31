# Spec 41 · Lexora Terms and Privacy on hrekov.dev

Class S. Approved by Ruslan via the Office on 2026-12-31 (publish, merge, deploy).

## Why
Lexora 1.1.0 adds Lexora Plus. App Review opens Terms from the Plus screen, so the
legal pages must cover the subscription. They move from noblelink.app/lexora/* to
hrekov.dev/lexora/*.

## What
- `/lexora/terms` and `/lexora/privacy`: route handlers returning static HTML
  (`lib/lexora-legal/*`). No portfolio layout, nav, fonts, analytics, consent banner or JS.
- Text: noble-saas pages + edits from `~/lexora/docs/app-review/1.1.0-submission.md` §4,
  plus: Plus at US$0.99/month, auto-renew, cancel ≥24 h before period end in Apple ID
  settings, refunds via Apple; AI; Google translation and TTS; voice answers; Crashlytics;
  account and data deletion. Contact lexora.app.help@gmail.com. Updated December 31, 2026.
- Lexora brand: blue on white, navy in dark mode, system font. Not the portfolio look.
- `proxy.ts` matcher skips `/lexora/` (no geo cookie on these pages).
- Not in portfolio nav or sitemap.

## Done when
Both URLs on https://hrekov.dev return 200 and contain "Lexora Plus".
