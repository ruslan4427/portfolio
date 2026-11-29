# Spec 32 — Listen to journal posts (AI narration)

Status: pilot on one post (`launching-the-journal`). The rollout to all posts
waits until Ruslan has heard the voice.

## Problem

Journal readers (developers arriving from LinkedIn and dev.to) sometimes want
to listen rather than read. The case-study podcast (spec 31) is a conversation
*about* the text. That format costs too much per post, and a 500–1900 word
post doesn't need two hosts.

## Decision

Option B of three:

| | Option | Verdict |
|---|---|---|
| A | Browser `speechSynthesis` | Rejected: robotic, and the voice differs on every device. |
| **B** | **Pre-generated Gemini TTS** | **Chosen.** |
| C | Per-post podcast dialogue | Rejected: a script and a render per post doesn't scale. |

The voice is synthetic (Gemini prebuilt voice), not Ruslan's clone, which is
blocked on ElevenLabs.

**No "AI voice" label (Ruslan, 2026-11-28).** He judged it noise for readers.
The trade-off was raised and accepted: a listener may assume the voice is
Ruslan's. To avoid claiming it outright, nothing names him as the speaker.
The lock-screen artist is the neutral "hrekov.dev journal", not his name.

## Narration rules (`lib/blog-narration.ts`)

1. Read the prose, never the markup. Say visuals **as a thesis** (Ruslan,
   2026-11-29: "код не треба озвучувати, тільки тезісно" [don't voice code, only the gist]).
   - Fenced code, tables, `Diff` and `PromptLog` become a five-word pointer
     ("The code is on the page.").
   - Asides and figures with a `summary`/`title`/`caption` are said as the
     caption's first sentence, if it has ≤ 20 words. Otherwise they're
     skipped. Captionless figures are silent.
   - v1 said "There's an aside here on <whole caption>; it's on the page."
     That was rejected: two-sentence captions read as clutter.
2. The intro is the title and the tagline, followed by the text before the
   first `##`.
3. Each `##` becomes its own segment, starting with the heading. Segment ids
   are the same as `rehype-case-sections`.
4. Inline markup is stripped: links keep their text, and code keeps its
   characters.

## Generation (`npm run audio:blog -- <slug>`)

- One Gemini TTS call per segment (`gemini-3.8-flash-tts`, voice `Charon`). We
  get exact section start times by construction, so no forced alignment is
  needed.
- **No style prompt.** The TTS model reads instructions aloud (verified
  2026-11-28: "Read this calmly…" was spoken). It also rejects
  `systemInstruction`.
- **Every clip is transcribed back and compared to the source.** It must
  reach ≥ 90 % in-order word recall and have ≤ 10 % extra words. Otherwise it
  is retried up to three times, then the run fails. This catches spoken
  instructions, skipped lines and invented words.
- Clips are joined with a 0.6 s pause and encoded once as AAC 64 kbps mono
  to `public/audio/blog/<slug>.m4a`.
- `content/blog/audio.json` stores `{src, totalSec, voice, model, textHash,
  generatedAt, sections[{id, startSec}]}`.

## Staleness gate (`npm run verify:blog-audio`, in `prebuild`)

The build fails if a post's narration hash differs from the one in
`audio.json`, or its section list changed. Editing the prose means
regenerating the audio (or removing the entry), so the voice never reads an
older version of the post. Frontmatter-only edits (distribution, artifacts)
don't change the hash, so the publish automation is unaffected.

## UX

- **One slim row**, after Ruslan's reference (a desktop music player, made
  more minimal): `▶ · Listen · 0:00 ▁▃▇▅▂ 1:55`. No artwork, no
  extra icons. It never autoplays.
  - The waveform is the **real loudness** of the narration.
    `scripts/blog-audio-peaks.mjs` stores 120 RMS peaks in `audio.json`, and
    the player resamples them to about one bar per 4 px. A narrow dock
    doesn't turn into noise.
  - Each section start is a gap in the waveform, so the structure shows
    without extra UI.
  - Played bars are ink; the rest are `--outline`.
  - Hovering names the section and the time. Click or drag to seek. It is a
    `role="slider"` with arrow keys: ±5 s, or ±15 s with Shift.
- **Dock.** The same row, fixed bottom-right. It appears only once the header
  row has scrolled off screen, so there are never two players in view.
  - "Listen" is replaced by the heading of the section being read. Tapping it
    scrolls back to that section.
  - It shows the time remaining and a ✕ (stop and close).
  - Iterations: v1 was a white pill (too plain), v2 an ink card with section
    segments (too heavy). v3 is the waveform row.
- **Now reading:** the section being narrated gets the spec 31 brick margin
  rule (`data-podcast-now`, the same CSS). It dims when paused. Scroll is
  never moved for the reader.
- **Media Session:** lock-screen and headset controls on phones, with the
  artist set to "hrekov.dev journal" (never Ruslan's name; see above).
- **Analytics:** `blog_listen_play` and `blog_listen_complete` (`{slug}`).

## Pilot exit criteria

- Ruslan listens to `launching-the-journal` and approves the voice. If he
  doesn't, try another voice (`--voice=`) before dropping the feature.
- Desktop and phone: the trigger works, the pill doesn't collide with
  BackToTop or the feedback CTA, the section mark follows the narration, and
  there are no console errors.

## Open

- Roll out to the remaining six posts, about 3–13 min each. Long code-heavy
  posts (`classify-before-you-code`) may sound choppy with many pointers.
  Listen before shipping.
- Add an RSS `<enclosure>` so podcast apps can pick the audio up? Not until
  the pilot shows anyone listens.
