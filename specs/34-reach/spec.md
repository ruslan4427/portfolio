# Spec 34 — Reach: make the channels lead back to the site

Status:
- dev.to part shipped (PR #23), and the 7 live articles were republished
  on 2026-11-29.
- Crawl fixes shipped with the next PR.
- The LinkedIn review waits on Ruslan.

## Diagnosis (2026-11-29, after the spec 33 data cleanup)

In two months, about 6 or 7 outside people read the site. Per channel:

| Channel | What we found |
|---|---|
| dev.to (7 posts) | 0 reactions on any post. One real thread (3 comments on *Two Claudes, one app*). **0 visits to the site.** 5 of 7 bodies had no visible link back: the canonical URL is metadata readers never see, and placeholders said "see full post" with no link. Tags `meta`/`process` lead into feeds with 36 and 9 posts a week; `ai`/`webdev`/`productivity` have 1000+. |
| Google | See "Search (Search Console API)" below. A first check missed the existing Search Console property; it was verified all along. |
| LinkedIn | Posts end with "Full post: <url>". 2 outside visitors, one of whom reached /contact. Impressions are needed to tell "not seen" from "seen, not clicked". |

## dev.to changes (this PR)

- `renderMarkdownForDevto(mdx, frontmatter, canonicalUrl)`:
  - Placeholders link to the full post ("The diff — see it in the full
    post").
  - A footer reads "Originally published on hrekov.dev · Case studies ·
    Get in touch".
  - Every link carries `utm_source=devto&utm_medium=referral&utm_campaign=<slug>&utm_content=footer|placeholder`,
    so GA attributes the click even when the referrer is lost.
- `devtoTags` (optional, max 4, `^[a-z0-9]+$`) overrides `tags` on dev.to
  only. Site tags keep describing the post; dev.to tags pick live feeds.
- No automatic effect: republishing is `workflow_dispatch` only. The 7 live
  articles are updated one by one (`republish-one`, channel `devto`)
  after an explicit yes. PUT keeps the article id, URL and comments.

## Search (Search Console API, 2026-11-29)

`ga-reader` has restricted (read) access to the `https://hrekov.dev/` property.

- 26 impressions in two months, 0 clicks, average position 5.4. The only
  query above Google's privacy threshold is "smm factory".
- Index: 16 of 21 sitemap URLs are indexed.
  - /tools, /contact, *two-claudes-one-app* and *bridging-claude-design-and-code*
    are "Discovered, not indexed" (never crawled).
  - All six cases were crawled once, on 2026-09-28. The sitemap gave their
    `publishedAt` as lastmod, so Google saw no reason to come back after the
    podcast and number work.
- `/work/claude-shiploop` (removed in Sprint 16) still ranked around 1.5,
  but it served 200 + noindex.
- Every unknown `/work/*` and `/blog/*` slug answered 200 (a soft 404),
  because `notFound()` runs inside a streamed page (`loading.tsx`).

Fixes:

- Cases get `updatedAt` (the last substantive change), which the sitemap
  uses as lastmod.
- `dynamicParams = false` on both `[slug]` routes, so unknown slugs are a
  real 404. They now render the root not-found page instead of the segment
  one; the real status matters more.
- A permanent redirect from `/work/claude-shiploop` to `/tools`.
- Manual, by Ruslan: Search Console → URL inspection → request indexing
  for the 4 unindexed pages and the 6 cases (about 10 a day; not possible
  through the API).

## Next (needs Ruslan)

- Read LinkedIn impressions for the last 2–3 posts.
- Optional: UTM on the LinkedIn "Full post" link (the app often drops the
  referrer, so those clicks land as direct).

## Measure

After 2–3 weeks, compare `sessionSource = devto` (UTM) with the zero
baseline, and check dev.to reactions after the tag change.
