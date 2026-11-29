# Spec 34 — Reach: make the channels lead back to the site

Status: dev.to part shipped with this PR. Search Console and the LinkedIn
review wait on Ruslan.

## Diagnosis (2026-11-29, after the spec 33 data cleanup)

In two months, about 6 or 7 outside people read the site. Per channel:

| Channel | What we found |
|---|---|
| dev.to (7 posts) | 0 reactions on any post. One real thread (3 comments on *Two Claudes, one app*). **0 visits to the site.** 5 of 7 bodies had no visible link back: the canonical URL is metadata readers never see, and placeholders said "see full post" with no link. Tags `meta`/`process` lead into feeds with 36 and 9 posts a week; `ai`/`webdev`/`productivity` have 1000+. |
| Google | robots.txt, sitemap (21 URLs) and the absence of noindex are fine, but Search Console isn't verified and the site doesn't show for its own name. 0 organic visits. |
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

## Next (needs Ruslan)

- Verify Search Console (DNS TXT in Vercel) and submit the sitemap.
- Read LinkedIn impressions for the last 2–3 posts.
- Optional: UTM on the LinkedIn "Full post" link (the app often drops the
  referrer, so those clicks land as direct).

## Measure

After 2–3 weeks, compare `sessionSource = devto` (UTM) with the zero
baseline, and check dev.to reactions after the tag change.
