# Spec 37 — Podcast in episodes (amends spec 31)

Status: built on `feat/podcast-episodes`, tested with episodes 1–3; ships when all six are rendered. First user:
FieldMark (6 episodes, script in
`~/.claude/projects/-Users-ruslan-portfolio/podcast_scripts/03b_fieldmark_v2.md`).

## Problem

Spec 31 fixed the podcast at one file of at most 4 minutes, cut into 15–60 s
chapters. Ruslan wants each case told as **5–7 short episodes of 2–4 minutes**,
one per block of the case, each with its own interesting moments. Two of
spec 31's limits block that:

1. Total length is capped at 240 s, and a chapter at 60 s.
2. Every chapter maps onto whole `##` sections, with no sharing. FieldMark's
   episodes 3–5 all live inside one `##` (*After launch*) and are anchored to
   its `###` sub-blocks, which have no ids today.

What spec 31 got right stays: the companion is opt-in, never interrupts
reading, shows which part of the text is playing, and audio ↔ video keep the
same second.

## Decision: one file, episodes as chapters

The 6 renders are joined into **one** video with ~0.6 s of silence between
episodes. A separate audio-only `.m4a` is extracted from it. Each episode is a
chapter of that one timeline.

Why one file and not six:
- The existing companion keeps working with small changes: cue above a
  heading, now-playing rule, dock, round video, drift card. All of it is
  already built on "one timeline with chapters".
- Audio and video can't drift apart (spec 31 rule 8 holds as is).
- Rejected: six separate files. That means swapping sources in the player,
  re-syncing the round video on every switch and six posters, which is more
  code for no gain to the listener.

## Behaviour

1. **Episode cue above its block.** `▶ Episode 3 of 6 · I tapped Notify five
   times · 2:40`, above the heading the episode is about. The heading can be
   a `##` or a `###`.
2. **Pause at the end of an episode.** When an episode ends, playback pauses.
   The dock shows `Next: Episode 4 · One model, one design, a new role ▶`.
   The listener chose one episode; we don't run on into the next one
   unasked. Tapping *Next* scrolls to that block (smooth unless reduced
   motion) and plays.
3. **Now-playing rule** marks the `##` sections the playing episode covers
   (for episodes that share *After launch*, that whole section). Which
   episode the reader is *in* comes from the anchors: the last anchor above
   40 % of the viewport. That drives the dock and the drift card.
4. **Drift card, dock and round video:** unchanged from spec 31, with
   "episode" instead of "chapter" in the copy.

## Data model (`content/case-studies/podcasts.ts`)

```ts
type Podcast = {
  format: "chapters" | "episodes";   // "chapters" = spec 31 (hrekov-dev), the default
  totalSec: number;
  audioSrc: string;                   // episodes: the extracted .m4a
  videoSrc: string;
  videoPoster: string;
  avatarInitial: string;
  avatarSrc?: string;
  chapters: PodcastChapter[];         // one per episode
};

type PodcastChapter = {
  id: string;
  title: string;                      // episode title
  gist: string;                       // ≤ 90 chars
  startSec: number;
  sectionIds: string[];               // ## sections the episode covers (for the rule)
  anchorId?: string;                  // heading the cue sits above; defaults to sectionIds[0]
};
```

## Limits (`validatePodcast()`)

| Rule | `chapters` (spec 31) | `episodes` (this spec) |
|---|---|---|
| Total length | ≤ 240 s | ≤ 1,500 s (25 min) |
| Parts | — | 5–7 episodes |
| Part length | 15–60 s | 120–240 s |
| Sections per part | 1–3 `##`, no sharing | 1–4 `##`; consecutive episodes may share one `##` if their `anchorId`s are different `###` headings |
| Coverage | every numbered `##` | every `##` between the first and last anchor |
| Gist | ≤ 90 chars | ≤ 90 chars |

## Format rules for an episode (in addition to spec 31 rules 6–10)

1. **Stands on its own.** The host's first line says whose story it is and
   what came before, in one sentence. A listener may start at episode 4.
2. **Ends on a hook** to the next episode, except the last one, which ends
   on the lesson.
3. **Real moments only.** Humour comes from things that happened and are in
   the case or the DEVLOG. Every number matches the MDX.
4. **Same Scene Instructions and settings on every render** of a case, so
   the studio doesn't change between episodes. Render episode 1 first and
   check the voice and studio before rendering the rest.

## Build

1. `###` headings get ids too. `rehype-case-sections` slugs them with the same
   rule as `##` (`seven-problems-on-the-plan-where-they-happened`).
   `extractChapters` stays `##`-only, so the chapter rail doesn't change.
2. `scripts/podcast-join.mjs <slug>` concatenates
   `public/videos/podcast-<slug>-1..N.mp4` with ffmpeg and inserts the
   silences. It writes `podcast-<slug>.mp4`, `podcast-<slug>.m4a` and a
   poster, and prints each episode's `startSec` for `podcasts.ts`.
3. The companion reads `format` and switches the limits and the copy. It also
   pauses at an episode's end and shows the *Next* dock.
4. `verify-podcasts` checks anchors against the rendered `##` and `###` ids.
5. Analytics: the existing `podcast_play` gets `episode`. One new event,
   `podcast_episode_complete` (`episode`), tells us whether anyone listens
   to the end.

## FieldMark mapping

The cue sits above the anchor; the now-playing rule runs from that anchor to
the next episode's anchor.

| Ep | Title | Anchor (cue sits above) | Block it marks |
|---|---|---|---|
| 1 | The plan is the app | `## Context` | Context → Prompt Architecture |
| 2 | The rejection that wrote the spec | `## Iteration Moment` | Iteration Moment → Results |
| 3 | I tapped Notify five times | `## After launch` | intro, chart, the findings plan |
| 4 | One model, one design, a new role | `### The seven problems, one by one` | the problem list, hours, AI toolchain |
| 5 | Basements, and Page five of one | `### The architecture, before and after` | architecture, helper role, 2.0 screens |
| 6 | The team, the numbers, the lesson | `## Reflection` | Reflection |

Episode 1 covers four `##` sections, hence the 1–4 limit. Episodes 3–5 share
`## After launch` with three different `###` anchors. Episode 6 talks about
the numbers and the team while the cue sits on Reflection: it's the
"looking back" episode, and anchors must follow article order.

## Open

- hrekov-dev stays on `chapters` until its recut. It's re-scripted last.
- Weight: about 17 min of 720p video is roughly 120 MB, streamed with range
  requests. The audio-only `.m4a` is ~16 MB, and the phone default is audio.
