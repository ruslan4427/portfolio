"use client";

// Podcast companion. The format template is in specs/31-podcast-companion.
//
//   • Chapter cue: a button above the heading of the first section each
//     chapter covers ("▶ Podcast · ch. 3 of 5 · 2:30 · 45 s" plus the gist).
//   • Now-playing rule: the sections the chapter covers, and their
//     chapter-rail links, get a brick rule (CSS in globals.css, keyed on
//     data-podcast-now).
//   • Moment dock: avatar with a progress ring at the right edge. It opens
//     the round video at the same second (the V key does too). On phones it
//     appears only once playback has started.
//   • Drift card: shown when none of the playing chapter's sections is on
//     screen. It offers "back to that part" or "play the part I'm reading".
// Opt-in throughout: nothing plays until the reader asks.
//
// Episodes format (specs/37-podcast-episodes): the same timeline holds 5–7
// episodes. Each cue sits above its anchor heading (## or ###), playback
// pauses at the end of an episode, and the dock offers the next one.

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { VideoModal } from "@/components/ui/VideoModal";
import { track } from "@/lib/analytics";
import { usePrefersReducedMotion } from "@/lib/motion";
import { anchorOf, validatePodcast, type Podcast, type PodcastChapter } from "@/content/case-studies/podcasts";

/** Seconds before an episode boundary where playback stops (inside the join gap). */
const EPISODE_STOP = 0.3;

function fmt(sec: number): string {
  if (!Number.isFinite(sec)) return "0:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

/** "§ 5–6" from section ids like "5-the-…", "6-devlog-…". */
function sectionRange(c: PodcastChapter): string {
  const nums = c.sectionIds.map((id) => id.match(/^\d+/)?.[0]).filter(Boolean);
  if (nums.length === 0) return c.title;
  return nums.length === 1 ? `§ ${nums[0]}` : `§ ${nums[0]}–${nums[nums.length - 1]}`;
}

/** Progress ring that scales with its box (viewBox 0–100). */
function Ring({ progress, stroke = 3 }: { progress: number; stroke?: number }) {
  const r = 50 - stroke;
  const c = 2 * Math.PI * r;
  return (
    <svg aria-hidden viewBox="0 0 100 100" className="pointer-events-none absolute inset-0 h-full w-full -rotate-90">
      <circle cx="50" cy="50" r={r} fill="none" stroke="var(--hairline)" strokeWidth={stroke} />
      <circle
        cx="50"
        cy="50"
        r={r}
        fill="none"
        stroke="var(--accent)"
        strokeWidth={stroke}
        strokeLinecap="round"
        strokeDasharray={c}
        strokeDashoffset={c * (1 - progress)}
      />
    </svg>
  );
}

export function PodcastCompanion({ podcast }: { podcast: Podcast }) {
  const reduced = usePrefersReducedMotion();
  const audioRef = useRef<HTMLAudioElement>(null);
  const bubbleRef = useRef<HTMLVideoElement>(null);

  const [mounted, setMounted] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [activeSectionId, setActiveSectionId] = useState<string | null>(null);
  const [inArticle, setInArticle] = useState(false);
  const [onScreen, setOnScreen] = useState<Set<string>>(() => new Set());
  const [cueHosts, setCueHosts] = useState<Record<string, HTMLElement>>({});
  const [bubble, setBubble] = useState<{ open: boolean; startAt: number; resumeAudio: boolean }>({
    open: false,
    startAt: 0,
    resumeAudio: false,
  });
  const [modal, setModal] = useState<{ open: boolean; startAt: number }>({ open: false, startAt: 0 });
  const [readingEpisodeId, setReadingEpisodeId] = useState<string | null>(null);
  const [endedId, setEndedId] = useState<string | null>(null);
  const prevTime = useRef(0);
  const episodes = podcast.format === "episodes";
  const indexOf = (c: PodcastChapter) => podcast.chapters.indexOf(c);
  /** "§ 5–6" for chapters, "Episode 3" for episodes. */
  const label = (c: PodcastChapter) => (episodes ? `Episode ${indexOf(c) + 1}` : sectionRange(c));

  // eslint-disable-next-line react-hooks/set-state-in-effect -- client-only mount gate
  useEffect(() => setMounted(true), []);

  const chapterOfSection = useCallback(
    (id: string | null) => {
      if (episodes) return podcast.chapters.find((c) => c.id === readingEpisodeId) ?? null;
      return id ? podcast.chapters.find((c) => c.sectionIds.includes(id)) ?? null : null;
    },
    [podcast, episodes, readingEpisodeId],
  );

  /** What playback controls drive: the round video if open, else audio. */
  const media = useCallback(
    (): HTMLMediaElement | null => (bubble.open ? bubbleRef.current : audioRef.current),
    [bubble.open],
  );

  // Dev-time template check against the rendered sections.
  useEffect(() => {
    if (process.env.NODE_ENV === "production") return;
    const ids = Array.from(document.querySelectorAll("article section[id]")).map((s) => s.id);
    const headings = Array.from(document.querySelectorAll("article section[id], article section h3[id]")).map((s) => s.id);
    const errs = validatePodcast(podcast, ids, headings);
    if (errs.length) console.warn("[podcast] template violations:\n- " + errs.join("\n- "));
  }, [podcast]);

  // Cue hosts: one <div> inserted before each chapter's anchor heading
  // (a section's own h2, or an h3 inside it for episodes).
  useEffect(() => {
    const hosts: Record<string, HTMLElement> = {};
    podcast.chapters.forEach((c) => {
      const anchor = document.getElementById(anchorOf(c));
      const heading = anchor?.tagName === "SECTION" ? anchor.querySelector(":scope > h2") : anchor;
      if (!heading?.parentNode) return;
      const host = document.createElement("div");
      host.dataset.podcastCue = c.id;
      heading.parentNode.insertBefore(host, heading);
      hosts[c.id] = host;
    });
    // eslint-disable-next-line react-hooks/set-state-in-effect -- DOM hosts exist only after mount
    setCueHosts(hosts);
    return () => Object.values(hosts).forEach((h) => h.remove());
  }, [podcast]);

  // Reading position, plus which mapped sections are on screen.
  useEffect(() => {
    const ids = new Set(podcast.chapters.flatMap((c) => c.sectionIds));
    const sections = Array.from(ids)
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => !!el);
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActiveSectionId(visible[0].target.id);
      },
      { rootMargin: "-25% 0px -60% 0px" },
    );
    const seenIo = new IntersectionObserver((entries) =>
      setOnScreen((prev) => {
        const next = new Set(prev);
        entries.forEach((e) => (e.isIntersecting ? next.add(e.target.id) : next.delete(e.target.id)));
        return next;
      }),
    );
    sections.forEach((s) => {
      io.observe(s);
      seenIo.observe(s);
    });
    const article = document.querySelector("article");
    const articleIo = article
      ? new IntersectionObserver(([e]) => setInArticle(e.isIntersecting), { rootMargin: "-10% 0px -10% 0px" })
      : null;
    if (article) articleIo?.observe(article);
    return () => {
      io.disconnect();
      seenIo.disconnect();
      articleIo?.disconnect();
    };
  }, [podcast]);

  // Episodes: which episode's block is being read. The last anchor above
  // 40% of the viewport wins, so episodes that share a ## still differ.
  useEffect(() => {
    if (!episodes) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      let id: string | null = null;
      for (const c of podcast.chapters) {
        const el = document.getElementById(anchorOf(c));
        if (el && el.getBoundingClientRect().top < window.innerHeight * 0.4) id = c.id;
      }
      setReadingEpisodeId(id);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [episodes, podcast]);

  // Time and play state follow whichever medium is active.
  useEffect(() => {
    const el = bubble.open ? bubbleRef.current : audioRef.current;
    if (!el) return;
    const onTime = () => {
      const t = el.currentTime;
      const prev = prevTime.current;
      prevTime.current = t;
      // Episodes: stop in the gap at an episode's end when playback (not a
      // seek) crosses it, and offer the next episode in the dock.
      if (episodes && !el.paused && t - prev > 0 && t - prev < 1.5) {
        const next = podcast.chapters.find((c) => c.startSec > 0 && prev < c.startSec - EPISODE_STOP && t >= c.startSec - EPISODE_STOP);
        if (next) {
          const ended = podcast.chapters[podcast.chapters.indexOf(next) - 1];
          el.pause();
          el.currentTime = Math.min(t, next.startSec - EPISODE_STOP);
          prevTime.current = el.currentTime;
          setEndedId(ended.id);
          track("podcast_episode_complete", { episode: podcast.chapters.indexOf(ended) + 1 });
        }
      }
      setCurrentTime(el.currentTime);
    };
    const onPlay = () => {
      setPlaying(true);
      setEndedId(null);
    };
    const onPause = () => setPlaying(false);
    const onEnded = () => {
      setPlaying(false);
      if (!episodes) return;
      const last = podcast.chapters[podcast.chapters.length - 1];
      setEndedId(last.id);
      track("podcast_episode_complete", { episode: podcast.chapters.length });
    };
    el.addEventListener("timeupdate", onTime);
    el.addEventListener("play", onPlay);
    el.addEventListener("pause", onPause);
    el.addEventListener("ended", onEnded);
    setPlaying(!el.paused);
    return () => {
      el.removeEventListener("timeupdate", onTime);
      el.removeEventListener("play", onPlay);
      el.removeEventListener("pause", onPause);
      el.removeEventListener("ended", onEnded);
    };
  }, [mounted, bubble.open, episodes, podcast]);

  const liveChapter =
    [...podcast.chapters].reverse().find((c) => c.startSec <= currentTime) ?? podcast.chapters[0];
  const started = playing || bubble.open || currentTime > 0;

  // Now-playing marks on sections and rail links (styled in globals.css).
  useEffect(() => {
    if (!started) return;
    const state = playing ? "playing" : "paused";
    const touched: Element[] = [];
    liveChapter.sectionIds.forEach((id) => {
      const section = document.getElementById(id);
      if (section) {
        section.setAttribute("data-podcast-now", state);
        touched.push(section);
      }
      document.querySelectorAll(`nav[aria-label="Chapters"] a[href="#${CSS.escape(id)}"]`).forEach((a) => {
        a.setAttribute("data-podcast-now", state);
        touched.push(a);
      });
    });
    return () => touched.forEach((el) => el.removeAttribute("data-podcast-now"));
  }, [liveChapter, started, playing]);

  /** Cue click: play, pause or jump on whichever medium is active. */
  const playChapter = useCallback(
    (c: PodcastChapter) => {
      const m = media();
      if (!m) return;
      const nowChapter =
        [...podcast.chapters].reverse().find((x) => x.startSec <= m.currentTime) ?? podcast.chapters[0];
      if (nowChapter.id === c.id && m.currentTime > 0) {
        if (m.paused) m.play().catch(() => {});
        else m.pause();
        return;
      }
      m.currentTime = c.startSec;
      prevTime.current = c.startSec;
      m.play().catch(() => {});
      track("podcast_play", {
        chapter: c.id,
        medium: bubble.open ? "video" : "audio",
        ...(episodes ? { episode: podcast.chapters.indexOf(c) + 1 } : {}),
      });
    },
    [media, podcast, bubble.open, episodes],
  );

  const scrollToChapter = useCallback(
    (c: PodcastChapter) => {
      const anchor = document.getElementById(anchorOf(c));
      const host = document.querySelector(`[data-podcast-cue="${CSS.escape(c.id)}"]`);
      (host ?? anchor)?.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
    },
    [reduced],
  );

  const openBubble = useCallback(() => {
    const audio = audioRef.current;
    const wasPlaying = !!audio && !audio.paused;
    const fallback = chapterOfSection(activeSectionId)?.startSec ?? 0;
    const startAt = audio && audio.currentTime > 0 ? audio.currentTime : fallback;
    audio?.pause();
    setBubble({ open: true, startAt, resumeAudio: wasPlaying });
    track("podcast_video_open", { at: Math.round(startAt) });
  }, [activeSectionId, chapterOfSection]);

  const closeBubble = useCallback(() => {
    const v = bubbleRef.current;
    const audio = audioRef.current;
    const t = v?.currentTime ?? bubble.startAt;
    const keepPlaying = v ? !v.paused : bubble.resumeAudio;
    v?.pause();
    setBubble((b) => ({ ...b, open: false }));
    if (audio) {
      audio.currentTime = t;
      setCurrentTime(t);
      if (keepPlaying) audio.play().catch(() => {});
    }
  }, [bubble.startAt, bubble.resumeAudio]);

  const expandBubble = useCallback(() => {
    const v = bubbleRef.current;
    const t = v?.currentTime ?? 0;
    v?.pause();
    setModal({ open: true, startAt: t });
  }, []);

  const closeModal = useCallback((t?: number) => {
    setModal((m) => ({ ...m, open: false }));
    const v = bubbleRef.current;
    if (v && typeof t === "number") {
      v.currentTime = t;
      v.play().catch(() => {});
    }
  }, []);

  // V toggles the round video; Esc closes it.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName))) return;
      if (modal.open) return;
      if (e.key === "v" || e.key === "V") {
        if (bubble.open) closeBubble();
        else openBubble();
      } else if (e.key === "Escape" && bubble.open) {
        closeBubble();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [bubble.open, modal.open, openBubble, closeBubble]);

  if (!mounted) return null;

  const total = podcast.totalSec;
  const progress = Math.min(1, Math.max(0, currentTime / total));
  const readingChapter = chapterOfSection(activeSectionId) ?? podcast.chapters[0];
  const dockChapter = started ? liveChapter : readingChapter;
  const dockMoment = started ? currentTime : readingChapter.startSec;
  const chapterEnd = (c: PodcastChapter) =>
    podcast.chapters[podcast.chapters.indexOf(c) + 1]?.startSec ?? total;
  const drifted = episodes
    ? started && !!readingEpisodeId && readingChapter.id !== liveChapter.id
    : started &&
      !!activeSectionId &&
      readingChapter.id !== liveChapter.id &&
      !liveChapter.sectionIds.some((id) => onScreen.has(id));
  /** Time as shown to people: inside the episode for episodes, else absolute. */
  const shown = (t: number, c: PodcastChapter) => (episodes ? Math.max(0, t - c.startSec) : t);
  const endedEpisode = !playing && endedId ? podcast.chapters.find((c) => c.id === endedId) ?? null : null;
  const nextEpisode = endedEpisode ? podcast.chapters[indexOf(endedEpisode) + 1] ?? null : null;
  // Desktop: dock whenever in the article. Phone: only once started (the cues are the entry).
  const dockVisibility = started ? "flex" : inArticle ? "hidden sm:flex" : "hidden";

  const cues = podcast.chapters.map((c, i) => {
    const host = cueHosts[c.id];
    if (!host) return null;
    const isLive = started && liveChapter.id === c.id;
    const len = chapterEnd(c) - c.startSec;
    const chProgress = isLive ? Math.min(1, Math.max(0, (currentTime - c.startSec) / len)) : 0;
    return createPortal(
      <button
        type="button"
        onClick={() => playChapter(c)}
        aria-label={
          isLive && playing
            ? `Pause podcast chapter ${i + 1}`
            : episodes
              ? `Play podcast episode ${i + 1} of ${podcast.chapters.length}, ${c.title}, ${fmt(len)}`
              : `Play podcast chapter ${i + 1}, ${c.title}, from ${fmt(c.startSec)}`
        }
        className="group mb-4 flex w-full max-w-[560px] items-start gap-3 rounded-[var(--radius-tile)] py-1 text-left focus-visible:shadow-[var(--focus-ring)] focus-visible:outline-none"
      >
        <span
          aria-hidden
          className={`mt-0.5 grid h-8 w-8 flex-shrink-0 place-items-center rounded-full border font-sans text-[11px] transition-colors duration-[var(--dur-fast)] ${
            isLive && playing
              ? "border-[color:var(--accent)] bg-[color:var(--accent)] text-[color:var(--accent-ink)]"
              : "border-[color:var(--outline)] bg-[color:var(--bg-elevated)] text-[color:var(--ink-primary)] group-hover:border-[color:var(--ink-primary)]"
          }`}
        >
          {isLive && playing ? "❚❚" : "▶"}
        </span>
        <span className="min-w-0 flex-1">
          <span
            className={`block font-sans text-[11px] font-semibold uppercase tracking-[0.08em] ${
              isLive ? "text-[color:var(--accent)]" : "text-[color:var(--ink-muted)]"
            }`}
          >
            {episodes
              ? isLive
                ? `${playing ? "Now playing" : "Paused"} · Episode ${i + 1} of ${podcast.chapters.length} · ${fmt(currentTime - c.startSec)} / ${fmt(len)}`
                : `Podcast · Episode ${i + 1} of ${podcast.chapters.length} · ${fmt(len)}`
              : isLive
                ? `${playing ? "Now playing" : "Paused"} · ${fmt(currentTime)} / ${fmt(chapterEnd(c))}`
                : `Podcast · ch. ${i + 1} of ${podcast.chapters.length} · ${fmt(c.startSec)} · ${len} s`}
            {!episodes && (
              <span className="font-normal normal-case tracking-normal text-[color:var(--ink-muted)]">
                {" "}
                · about {sectionRange(c)}
              </span>
            )}
          </span>
          {episodes && (
            <span className="mt-0.5 block font-sans text-[15px] font-semibold leading-snug text-[color:var(--ink-primary)]">
              {c.title}
            </span>
          )}
          <span className="mt-0.5 block font-sans text-[14px] leading-snug text-[color:var(--ink-body)]">{c.gist}</span>
          {isLive && (
            <span aria-hidden className="mt-2 block h-[2px] w-full max-w-[320px] rounded-full bg-[color:var(--hairline)]">
              <span
                className="block h-full rounded-full bg-[color:var(--accent)]"
                style={{ width: `${(chProgress * 100).toFixed(1)}%` }}
              />
            </span>
          )}
        </span>
      </button>,
      host,
      c.id,
    );
  });

  // On phones the open video already links back via "About § …", so the card would only crowd it.
  const driftCard = drifted && (
    <div className={`${bubble.open ? "hidden sm:block" : ""} w-[min(232px,calc(100vw-24px))] rounded-[var(--radius-tile)] border border-[color:var(--outline)] bg-[color:var(--bg-elevated)] p-3 shadow-[var(--shadow-float)]`}>
      <div className="font-sans text-[12px] leading-snug text-[color:var(--ink-body)]">
        You&apos;re reading <b>{label(readingChapter)}</b>. The podcast is on{" "}
        <b className="text-[color:var(--accent)]">{label(liveChapter)}</b>.
      </div>
      <div className="mt-2 flex gap-1.5">
        <button
          type="button"
          onClick={() => {
            scrollToChapter(liveChapter);
            track("podcast_drift_action", { action: "back" });
          }}
          className="h-8 flex-1 rounded-[var(--radius-pill)] border border-[color:var(--outline)] font-sans text-[11px] text-[color:var(--ink-primary)] hover:bg-[color:var(--bg-page)]"
        >
          ↑ Back to {label(liveChapter)}
        </button>
        <button
          type="button"
          onClick={() => {
            playChapter(readingChapter);
            track("podcast_drift_action", { action: "play_here" });
          }}
          className="h-8 flex-1 rounded-[var(--radius-pill)] bg-[color:var(--cta)] font-sans text-[11px] text-[color:var(--cta-ink)]"
        >
          ▶ Play {label(readingChapter)}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {cues}
      {createPortal(
        <>
          <audio ref={audioRef} src={podcast.audioSrc} preload="metadata" />

          <div
            className={`${dockVisibility} fixed bottom-[calc(5.5rem+env(safe-area-inset-bottom,0px))] right-3 z-[70] flex-col items-end gap-2 sm:bottom-auto sm:right-5 sm:top-1/2 sm:-translate-y-1/2`}
          >
            {bubble.open ? (
              <div className="flex flex-col items-center gap-2">
                <div className="relative h-[168px] w-[168px] sm:h-[232px] sm:w-[232px]">
                  <Ring progress={progress} stroke={1.6} />
                  <button
                    type="button"
                    onClick={() => {
                      const v = bubbleRef.current;
                      if (!v) return;
                      if (v.paused) v.play().catch(() => {});
                      else v.pause();
                    }}
                    aria-label={playing ? "Pause video" : "Play video"}
                    className="absolute inset-[5px] overflow-hidden rounded-full bg-black shadow-[var(--shadow-float)]"
                  >
                    <video
                      ref={bubbleRef}
                      src={podcast.videoSrc}
                      poster={podcast.videoPoster}
                      playsInline
                      autoPlay
                      onLoadedMetadata={(e) => {
                        e.currentTarget.currentTime = bubble.startAt;
                        e.currentTarget.play().catch(() => {});
                      }}
                      className="h-full w-full object-cover"
                    />
                    {!playing && (
                      <span className="absolute inset-0 grid place-items-center bg-[rgba(17,17,17,0.35)] font-sans text-[22px] text-white">
                        ▶
                      </span>
                    )}
                  </button>
                </div>
                <div className="w-[168px] text-center sm:w-[232px]">
                  <div className="font-sans text-[10px] font-semibold uppercase tracking-[0.1em] text-[color:var(--ink-muted)]">
                    {episodes
                      ? `${fmt(shown(currentTime, liveChapter))} / ${fmt(chapterEnd(liveChapter) - liveChapter.startSec)}`
                      : `${fmt(currentTime)} / ${fmt(total)}`}
                  </div>
                  <button
                    type="button"
                    onClick={() => scrollToChapter(liveChapter)}
                    className="max-w-full truncate font-sans text-[12px] font-semibold text-[color:var(--ink-primary)] underline decoration-[color:var(--accent)] decoration-2 underline-offset-4 sm:text-[13px]"
                  >
                    {episodes ? "" : "About "}{label(liveChapter)} · {liveChapter.title}
                  </button>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={expandBubble}
                    aria-label="Expand video"
                    className="h-8 rounded-[var(--radius-pill)] border border-[color:var(--outline)] bg-[color:var(--bg-elevated)] px-3 font-sans text-[12px] text-[color:var(--ink-primary)] hover:bg-[color:var(--bg-page)]"
                  >
                    ⤢ Expand
                  </button>
                  <button
                    type="button"
                    onClick={closeBubble}
                    aria-label="Close video, keep listening"
                    className="h-8 rounded-[var(--radius-pill)] border border-[color:var(--outline)] bg-[color:var(--bg-elevated)] px-3 font-sans text-[12px] text-[color:var(--ink-primary)] hover:bg-[color:var(--bg-page)]"
                  >
                    × Audio only
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={openBubble}
                aria-label={`Watch ${label(dockChapter)}, ${dockChapter.title}, from ${fmt(shown(dockMoment, dockChapter))}`}
                className="group flex items-center gap-3 focus-visible:outline-none"
              >
                <span className="pointer-events-none hidden whitespace-nowrap rounded-[var(--radius-pill)] bg-[color:var(--ink-primary)] px-3 py-1.5 font-sans text-[11px] font-medium text-[color:var(--bg-page)] opacity-0 transition-opacity duration-[var(--dur-fast)] group-hover:opacity-100 group-focus-visible:opacity-100 sm:inline">
                  Watch {label(dockChapter)} · from {fmt(shown(dockMoment, dockChapter))} <span className="opacity-60">(V)</span>
                </span>
                <span className="relative block h-14 w-14 rounded-full transition-transform duration-[var(--dur-fast)] group-hover:scale-105 group-focus-visible:shadow-[var(--focus-ring)] sm:h-16 sm:w-16">
                  <Ring progress={progress} />
                  <span className="absolute inset-[4px] overflow-hidden rounded-full bg-[color:var(--bg-page)] shadow-[var(--shadow-float)]">
                    {podcast.avatarSrc ? (
                      <Image src={podcast.avatarSrc} alt="" fill sizes="64px" className="object-cover" />
                    ) : (
                      <span className="grid h-full place-items-center font-serif text-xl">{podcast.avatarInitial}</span>
                    )}
                  </span>
                  <span
                    aria-hidden
                    className="absolute -bottom-1 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-[var(--radius-pill)] bg-[color:var(--ink-primary)] px-1.5 py-px font-sans text-[9px] font-semibold uppercase tracking-[0.08em] text-[color:var(--bg-page)]"
                  >
                    {playing ? "● Live" : "▶ Video"}
                  </span>
                </span>
              </button>
            )}
            {nextEpisode && !bubble.open && (
              <button
                type="button"
                onClick={() => {
                  scrollToChapter(nextEpisode);
                  playChapter(nextEpisode);
                }}
                className="w-[min(232px,calc(100vw-24px))] rounded-[var(--radius-tile)] border border-[color:var(--outline)] bg-[color:var(--bg-elevated)] p-3 text-left shadow-[var(--shadow-float)] hover:bg-[color:var(--bg-page)] focus-visible:shadow-[var(--focus-ring)] focus-visible:outline-none"
              >
                <span className="block font-sans text-[11px] font-semibold uppercase tracking-[0.08em] text-[color:var(--ink-muted)]">
                  Next · Episode {indexOf(nextEpisode) + 1} of {podcast.chapters.length} ▶
                </span>
                <span className="mt-0.5 block font-sans text-[13px] font-semibold leading-snug text-[color:var(--ink-primary)]">
                  {nextEpisode.title}
                </span>
              </button>
            )}
            {!nextEpisode && driftCard}
          </div>

          <VideoModal
            open={modal.open}
            onClose={closeModal}
            src={podcast.videoSrc}
            poster={podcast.videoPoster}
            startAt={modal.startAt}
            title="Podcast — full video"
          />
        </>,
        document.body,
      )}
    </>
  );
}
