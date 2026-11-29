# Spec 36 — LinkedIn posts written for LinkedIn

Status: shipped with this PR. No live post yet: the next scheduled journal
post is the first real test.

## Data (LinkedIn per-post exports, 2026-11-29)

| Posted | Post | Impressions | Reached | Reactions / comments | Link clicks |
|---|---|---|---|---|---|
| 09-30 | Launching the journal | 209 | 163 | 0 / 0 | 1 |
| 09-30 | Shipping the cross-poster | 107 | 63 | 0 / 0 | 1 |
| 10-07 | No company, no API | 157 | 71 | 1 / 0 | 0 |
| 10-17 | Classify before you code | 100 | 29 | 1 / 2 | 2 |
| 10-22 | Shipping claude-shiploop | 56 | 8 | 1 / 2 | 0 |
| 10-28 | Two Claudes, one app | 42 | 16 | 0 / 0 | 0 |
| 11-12 | Bridging Claude Design… | 31 | 23 | 1 / 0 | 0 |

That's 702 impressions and 4 link clicks (0.6 %). Reach fell with almost
every post.

Viewers: software engineers, founders and product designers, in Bengaluru,
Chicago and New York, mostly IT services and software development.

## Diagnosis

1. The publisher pasted the article's first 2,900 characters, cut at "…",
   with the link after the cut. The feed shows about 3 lines; nobody reached
   the link.
2. Each post had a link in it, and LinkedIn reaches fewer people for posts
   that link out. With no early reactions, every post reached fewer people
   than the last.
3. Several posts went out by hand near midnight Chicago time.
4. The one post with a claim to argue with (Classify before you code) got
   the only comments, profile views and 2 of the 4 clicks.

## Change

- `linkedinPost` frontmatter, validated in `content/blog.ts`:
  - up to 1,300 characters, no URL;
  - shape: a hook line, then 3–5 short lines, then a question.
- `renderLinkedInPost()` posts that copy plus up to 3 hashtags.
- The link goes in the first comment, through `socialActions` with
  `w_member_social`. It carries
  `utm_source=linkedin&utm_medium=social&utm_campaign=<slug>&utm_content=first-comment`.
- If the comment fails, the post stays up and the log prints the comment to
  add by hand.
- A post without images is text-only (no ARTICLE link card).
- The publisher refuses a post that has no `linkedinPost`.
- Schedule: Tue–Thu, 13:00–15:00 UTC.
- The blog-drafter skill drafts `linkedinPost` too.

## Not changed

- Already-published posts. Republishing deletes the old post together with
  its reactions and comments.
- The human part: reply to comments in the first hour.

## Measure

- Per-post xlsx exports every 2 weeks, dropped into Downloads.
- `sessionSource = linkedin` with `utm_content = first-comment` in GA.
- Success = more than 1 % clicks per impression, and reach that stops
  falling.

## Open

- Community Management API access (`r_member_postAnalytics`) would make the
  exports automatic. It needs an application in the LinkedIn developer
  portal.
