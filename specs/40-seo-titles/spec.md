# Spec 40: search titles and descriptions

Status: approved by Ruslan 2026-12-18 («так»). Class S (metadata only, no visible design change).

## Why

Search Console, 2026-09-20 → 12-18: 97 impressions, 1 click. Half of impressions are /work/smm-factory
for "factory smm" (mostly India). All key pages are indexed; the problem is the snippet text:
- home title "Ruslan Hrekov — software, shipped honestly" carries no role, no "AI", no "Houston";
- case titles are bare product names ("FieldMark · Ruslan Hrekov"), so nothing says "iOS app".

Goals (spec 39 strategy): a recruiter who googles the name sees the role at once; long-tail local
queries ("AI product designer Houston"); cases findable as products.

## Change

1. Root `metadata.title.default` and OG title → "Ruslan Hrekov · AI Product Designer in Houston".
2. Optional case frontmatter `seoTitle` / `seoDescription`; `generateMetadata` prefers them over
   `title` / `tagline` (page H1 and cards keep `title`/`tagline`). The template still appends
   " · Ruslan Hrekov".
3. Fill them for every case. Facts only: FieldMark is the only App Store app; Lexora is not released;
   never claim Ruslan writes code ("designed and shipped with AI").
4. About / Work / Services titles gain the role keyword.

## Not changed

Visible H1s, copy, design, OG images, the smm-factory page itself.

## Verify

Build passes; rendered `<title>`/description on /, /about, /work, each case; re-check Search Console
at the 2027-01-08 review (impressions for name + "product designer" queries, CTR).
