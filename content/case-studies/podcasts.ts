// Podcast companion data per case study: the template contract.
//
// Two formats. "chapters" (specs/31-podcast-companion): one short podcast cut
// into 15–60 s chapters. "episodes" (specs/37-podcast-episodes): 5–7 episodes
// of 2–4 min joined into one file, each anchored to its block of the case and
// paused at its end. validatePodcast() below enforces the mechanical
// ones. It runs in dev from the component and at build time via
// scripts/verify-podcasts.mjs.
//
// If a slug is present here, the case page mounts <PodcastCompanion />.
// Chapters map onto MDX section ids produced by rehype-case-sections, which
// slugs the "## heading": "## 2. The stateless-model problem" becomes
// "2-the-stateless-model-problem". Check the real ids with
//   curl -s localhost:3000/work/<slug> | grep -o '<section[^>]*id="[^"]*"'

export type PodcastChapter = {
  /** Unique id, local to the podcast. Used as React key. */
  id: string;
  /** Short chapter title shown in the dock and the drift card. */
  title: string;
  /** One sentence (≤ 90 chars): what this part of the podcast claims. */
  gist: string;
  /** Seconds into audioSrc where this chapter starts. */
  startSec: number;
  /** Consecutive MDX section ids this chapter is about, in article order (1–3; 1–4 for episodes). */
  sectionIds: string[];
  /** Heading id (## section or ###) the cue sits above. Defaults to sectionIds[0]. */
  anchorId?: string;
};

export type Podcast = {
  /** "chapters" (spec 31, default) or "episodes" (spec 37). */
  format?: "chapters" | "episodes";
  /** Total length of the audio in seconds (≤ 240 for chapters, ≤ 1500 for episodes). */
  totalSec: number;
  /** Audio track (mp4 or m4a works). Same timeline as videoSrc. */
  audioSrc: string;
  /** Companion video, same timeline as audioSrc. Keep faces centred: the player crops it to a circle. */
  videoSrc: string;
  /** Poster for the video. */
  videoPoster: string;
  /** Single character shown if the avatar image is missing. */
  avatarInitial: string;
  /** Host portrait shown in the dock. */
  avatarSrc?: string;
  /** Chapters in play order. First chapter starts at 0. */
  chapters: PodcastChapter[];
};

export const PODCAST_LIMITS = {
  maxTotalSec: 240,
  minChapterSec: 15,
  maxChapterSec: 60,
  maxSectionsPerChapter: 3,
  maxGistChars: 90,
} as const;

/** Spec 37: a case told in episodes. */
export const EPISODE_LIMITS = {
  maxTotalSec: 1500,
  minEpisodes: 5,
  maxEpisodes: 7,
  minChapterSec: 120,
  maxChapterSec: 240,
  maxSectionsPerChapter: 4,
  maxGistChars: 90,
} as const;

/** The cue's anchor: an explicit heading id, else the first section. */
export const anchorOf = (c: PodcastChapter) => c.anchorId ?? c.sectionIds[0];

/**
 * Checks the mechanical template rules. Pass `sectionIds` (in article order)
 * to also check coverage, order and existence against the rendered MDX, and
 * `headingIds` (## and ### ids in order) to check episode anchors.
 * Returns human-readable problems; an empty list means the podcast conforms.
 */
export function validatePodcast(p: Podcast, sectionIds?: string[], headingIds?: string[]): string[] {
  const errs: string[] = [];
  const episodes = p.format === "episodes";
  const L = episodes ? EPISODE_LIMITS : PODCAST_LIMITS;
  if (p.totalSec > L.maxTotalSec) errs.push(`totalSec ${p.totalSec} > ${L.maxTotalSec}`);
  if (p.chapters.length === 0) errs.push("no chapters");
  if (episodes && (p.chapters.length < EPISODE_LIMITS.minEpisodes || p.chapters.length > EPISODE_LIMITS.maxEpisodes))
    errs.push(`${p.chapters.length} episodes (allowed ${EPISODE_LIMITS.minEpisodes}–${EPISODE_LIMITS.maxEpisodes})`);
  if (p.chapters[0] && p.chapters[0].startSec !== 0) errs.push("first chapter must start at 0");
  const ids = new Set<string>();
  p.chapters.forEach((c, i) => {
    if (ids.has(c.id)) errs.push(`duplicate chapter id "${c.id}"`);
    ids.add(c.id);
    const end = p.chapters[i + 1]?.startSec ?? p.totalSec;
    const len = end - c.startSec;
    if (len <= 0) errs.push(`chapter "${c.id}": startSec must strictly increase`);
    else if (len < L.minChapterSec || len > L.maxChapterSec)
      errs.push(`chapter "${c.id}" runs ${len}s (allowed ${L.minChapterSec}–${L.maxChapterSec}s)`);
    if (!c.gist?.trim()) errs.push(`chapter "${c.id}" has no gist`);
    else if (c.gist.length > L.maxGistChars)
      errs.push(`chapter "${c.id}" gist is ${c.gist.length} chars (> ${L.maxGistChars})`);
    if (c.sectionIds.length < 1 || c.sectionIds.length > L.maxSectionsPerChapter)
      errs.push(`chapter "${c.id}" covers ${c.sectionIds.length} sections (allowed 1–${L.maxSectionsPerChapter})`);
  });
  if (episodes && headingIds) {
    const order = p.chapters.map((c) => headingIds.indexOf(anchorOf(c)));
    p.chapters.forEach((c, i) => {
      if (order[i] < 0) errs.push(`episode "${c.id}" anchor "${anchorOf(c)}" not found in the MDX`);
    });
    if (order.some((n, i) => i > 0 && n >= 0 && order[i - 1] >= 0 && n <= order[i - 1]))
      errs.push("episode anchors must follow article order");
  }
  if (sectionIds && episodes) {
    // Episodes may share a ## (anchored to different ###), so check order and
    // coverage between the first and last section instead of exclusivity.
    p.chapters.flatMap((c) => c.sectionIds).forEach((id) => {
      if (!sectionIds.includes(id)) errs.push(`section id "${id}" not found in the MDX`);
    });
    const idx = p.chapters.flatMap((c) => c.sectionIds.map((id) => sectionIds.indexOf(id))).filter((n) => n >= 0);
    if (idx.some((n, i) => i > 0 && n < idx[i - 1])) errs.push("episodes must cover sections in article order");
    if (idx.length) {
      const span = sectionIds.slice(Math.min(...idx), Math.max(...idx) + 1);
      const missing = span.filter((_, k) => !idx.includes(k + Math.min(...idx)));
      if (missing.length) errs.push(`sections not covered by any episode: ${missing.join(", ")}`);
    }
  } else if (sectionIds) {
    const numbered = sectionIds.filter((id) => /^\d+-/.test(id));
    const mapped = p.chapters.flatMap((c) => c.sectionIds);
    mapped.forEach((id) => {
      if (!sectionIds.includes(id)) errs.push(`section id "${id}" not found in the MDX`);
    });
    const missing = numbered.filter((id) => !mapped.includes(id));
    if (missing.length) errs.push(`sections not covered by any chapter: ${missing.join(", ")}`);
    const order = mapped.map((id) => sectionIds.indexOf(id)).filter((n) => n >= 0);
    if (order.some((n, i) => i > 0 && n !== order[i - 1] + 1))
      errs.push("chapters must cover sections consecutively, in article order");
  }
  return errs;
}

export const podcasts: Record<string, Podcast> = {
  fieldmark: {
    // Spec 37: six HeyGen episodes joined by scripts/podcast-join.mjs.
    // startSec / totalSec are the script's output; re-run it after any re-render.
    format: "episodes",
    totalSec: 898,
    audioSrc: "/videos/podcast-fieldmark.m4a",
    videoSrc: "/videos/podcast-fieldmark.mp4",
    videoPoster: "/videos/podcast-fieldmark-poster.jpg",
    avatarInitial: "R",
    avatarSrc: "/videos/hero-poster.jpg",
    chapters: [
      {
        id: "ep1",
        title: "The plan is the app",
        gist: "Why a floor plan beats a task list, and who decides when Claude builds.",
        startSec: 0,
        sectionIds: ["context", "problem", "division-of-labor", "prompt-architecture-analyze-propose-decide-implement"],
      },
      {
        id: "ep2",
        title: "Feelings don't compile",
        gist: "Apple said no, and the rejection email turned out to be the best spec.",
        startSec: 127.9,
        sectionIds: ["iteration-moment-apple-sign-in-rewrite", "trade-offs", "results-honest"],
      },
      {
        id: "ep3",
        title: "The scariest words in software",
        gist: "A real job site, a pin that stayed orange, and Notify pressed five times.",
        startSec: 290.9,
        sectionIds: ["after-launch-what-the-field-found"],
      },
      {
        id: "ep4",
        title: "Ghost pins and self-promotions",
        gist: "Two calendars, gloves in bright sun, ghost pins, and anyone could make themselves foreman.",
        startSec: 452.1,
        anchorId: "the-seven-problems-one-by-one",
        sectionIds: ["after-launch-what-the-field-found"],
      },
      {
        id: "ep5",
        title: "Solving the basement problem",
        gist: "No signal underground, one afternoon of work, and Page five of one.",
        startSec: 620.6,
        anchorId: "the-architecture-before-and-after",
        sectionIds: ["after-launch-what-the-field-found"],
      },
      {
        id: "ep6",
        title: "The thirty-minute fix",
        gist: "Who was on the team, what 20 days bought, and the lesson for the cover.",
        startSec: 767.8,
        sectionIds: ["reflection"],
      },
    ],
  },
  "hrekov-dev": {
    // Timings follow the template (about 3.5 min). The audio is still the
    // legacy 8:15 part-1 cut, so what you hear doesn't match yet. The recut
    // will be recorded to these chapters (spec 31).
    totalSec: 220,
    audioSrc: "/videos/podcast-hrekov-dev-part1.mp4",
    videoSrc: "/videos/podcast-hrekov-dev-part1.mp4",
    videoPoster: "/videos/podcast-hrekov-dev-part1-poster.jpg",
    avatarInitial: "R",
    avatarSrc: "/videos/hero-poster.jpg",
    chapters: [
      {
        id: "intro",
        title: "The system",
        gist: "This case is the site itself, and the model forgets everything between sessions.",
        startSec: 0,
        sectionIds: ["1-cold-open", "2-the-stateless-model-problem"],
      },
      {
        id: "layer",
        title: "The persistence layer",
        gist: "One folder of small memory files, and an index the model reads first.",
        startSec: 40,
        sectionIds: ["3-the-persistence-layer", "4-the-memorymd-index"],
      },
      {
        id: "discipline",
        title: "ShipLoop discipline",
        gist: "A silent classifier routes every prompt, so memory gets written as a side effect.",
        startSec: 85,
        sectionIds: ["5-the-discipline-that-produces-memory", "6-devlog-stablelogic-the-promotion-rate"],
      },
      {
        id: "results",
        title: "What it bought us",
        gist: "What the loop actually shipped, and the context it saves each session.",
        startSec: 130,
        sectionIds: ["7-what-the-machine-produced", "8-context-re-hydration-saved-per-session"],
      },
      {
        id: "steal",
        title: "How to steal it",
        gist: "Copy the shape, not the files, and the loop documents itself.",
        startSec: 175,
        sectionIds: ["9-how-to-steal-it", "10-after-the-first-case-what-the-machine-did-next", "11-the-recursive-close"],
      },
    ],
  },
};
