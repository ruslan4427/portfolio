"use client";

// AI-narrated "Listen" for journal posts (spec 32).
//
// One slim row: play · label · time · waveform · time. The waveform is the
// real loudness of the narration (peaks from scripts/blog-audio-peaks.mjs),
// with a gap at each section start. Hovering it names the section; clicking,
// dragging or arrow keys seek. The same row docks bottom-right once the
// header copy scrolls off screen. There it shows the section being read,
// and that section gets the brick margin rule (data-podcast-now, the CSS
// from spec 31). Nothing autoplays, and the page never scrolls on its own.

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { track } from "@/lib/analytics";

export type BlogAudio = {
  src: string;
  totalSec: number;
  voice: string;
  sections: { id: string | null; startSec: number }[];
  peaks?: number[];
};

type Seg = { id: string | null; title: string; start: number; end: number };

const SKIP = 15;

function fmt(s: number) {
  const t = Math.max(0, Math.floor(s));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
}

function PlayIcon({ playing, size = 10 }: { playing: boolean; size?: number }) {
  return (
    <svg aria-hidden width={size} height={size} viewBox="0 0 10 10" fill="currentColor">
      {playing ? (
        <>
          <rect x="1.5" y="1" width="2.5" height="8" rx="0.5" />
          <rect x="6" y="1" width="2.5" height="8" rx="0.5" />
        </>
      ) : (
        <path d="M2 1.2v7.6a.5.5 0 0 0 .76.43l6.2-3.8a.5.5 0 0 0 0-.86L2.76.77A.5.5 0 0 0 2 1.2z" />
      )}
    </svg>
  );
}

/** Real-loudness waveform as a slider. Played bars are ink, the rest faint. */
function Waveform({
  peaks: source,
  segs,
  time,
  total,
  onSeek,
  className = "flex-1",
}: {
  peaks: number[];
  segs: Seg[];
  time: number;
  total: number;
  onSeek: (sec: number) => void;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [hover, setHover] = useState<number | null>(null); // 0–1
  const dragging = useRef(false);
  // One bar per ~4px of width, so a narrow dock doesn't turn into noise.
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setWidth(e.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const n = Math.max(24, Math.min(source.length, Math.round((width || 400) / 4)));
  // Average (not max) per bar keeps the dynamics; then rescale to the loudest bar.
  const avg = Array.from({ length: n }, (_, i) => {
    const a = Math.floor((i * source.length) / n);
    const b = Math.max(a + 1, Math.floor(((i + 1) * source.length) / n));
    const chunk = source.slice(a, b);
    return chunk.reduce((x, y) => x + y, 0) / chunk.length;
  });
  const top = Math.max(...avg) || 1;
  const peaks = avg.map((v) => (v / top) * 100);
  // Bars that start a section become gaps, so the structure shows.
  const gaps = new Set(segs.slice(1).map((g) => Math.round((g.start / total) * n)));
  const played = total ? time / total : 0;
  const at = (x: number) => {
    const r = ref.current!.getBoundingClientRect();
    return Math.min(1, Math.max(0, (x - r.left) / r.width));
  };
  const segAt = (f: number) => {
    let s = segs[0];
    for (const g of segs) if (f * total >= g.start) s = g;
    return s;
  };

  return (
    <div
      ref={ref}
      role="slider"
      tabIndex={0}
      aria-label="Seek narration"
      aria-valuemin={0}
      aria-valuemax={Math.round(total)}
      aria-valuenow={Math.round(time)}
      aria-valuetext={`${fmt(time)} of ${fmt(total)}, ${segAt(played)?.title ?? ""}`}
      onPointerDown={(e) => {
        dragging.current = true;
        e.currentTarget.setPointerCapture(e.pointerId);
        onSeek(at(e.clientX) * total);
      }}
      onPointerMove={(e) => {
        if (e.pointerType === "mouse") setHover(at(e.clientX));
        if (dragging.current) onSeek(at(e.clientX) * total);
      }}
      onPointerUp={() => (dragging.current = false)}
      onPointerLeave={() => setHover(null)}
      onKeyDown={(e) => {
        const step = e.shiftKey ? SKIP : 5;
        if (e.key === "ArrowRight") onSeek(Math.min(total, time + step));
        else if (e.key === "ArrowLeft") onSeek(Math.max(0, time - step));
        else if (e.key === "Home") onSeek(0);
        else return;
        e.preventDefault();
      }}
      className={`relative h-8 min-w-0 ${className} cursor-pointer touch-none rounded-[var(--radius-tile)] focus-visible:shadow-[var(--focus-ring)] focus-visible:outline-none`}
    >
      <svg aria-hidden viewBox={`0 0 ${n * 3} 32`} preserveAspectRatio="none" className="h-full w-full">
        {peaks.map((p, i) =>
          gaps.has(i) ? null : (
            <rect
              key={i}
              x={i * 3}
              width={2}
              y={16 - Math.max(1.5, (p / 100) * 14)}
              height={Math.max(3, (p / 100) * 28)}
              rx={1}
              fill={
                i / n < played
                  ? "var(--ink-primary)"
                  : hover !== null && i / n < hover
                    ? "var(--ink-faint)"
                    : "var(--outline)"
              }
            />
          ),
        )}
      </svg>
      {hover !== null && (
        <span
          className="pointer-events-none absolute bottom-full mb-1.5 -translate-x-1/2 whitespace-nowrap rounded-[var(--radius-pill)] bg-[color:var(--ink-primary)] px-2.5 py-1 font-sans text-[11px] text-[color:var(--bg-page)] tabular-nums"
          style={{ left: `${Math.min(85, Math.max(15, hover * 100))}%` }}
        >
          {segAt(hover).title} · {fmt(hover * total)}
        </span>
      )}
    </div>
  );
}

export function ListenPlayer({
  slug,
  title,
  audio,
  sectionTitles,
}: {
  slug: string;
  title: string;
  audio: BlogAudio;
  /** Section id → heading text, for the "now reading" label. */
  sectionTitles: Record<string, string>;
}) {
  const ref = useRef<HTMLAudioElement>(null);
  const rowRef = useRef<HTMLDivElement>(null);
  const completed = useRef(false);
  const [mounted, setMounted] = useState(false);
  const [started, setStarted] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [total, setTotal] = useState(audio.totalSec);
  const [rowVisible, setRowVisible] = useState(true);

  // eslint-disable-next-line react-hooks/set-state-in-effect -- portal needs document
  useEffect(() => setMounted(true), []);

  // Dock only once the header row is off screen: never two players in view.
  useEffect(() => {
    const el = rowRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setRowVisible(e.isIntersecting), { rootMargin: "-64px 0px 0px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const segs: Seg[] = audio.sections.map((s, i) => ({
    id: s.id,
    title: s.id ? (sectionTitles[s.id] ?? s.id) : "Intro",
    start: s.startSec,
    end: audio.sections[i + 1]?.startSec ?? total,
  }));
  let currentIndex = 0;
  segs.forEach((g, i) => {
    if (time >= g.start) currentIndex = i;
  });
  const current = segs[currentIndex];
  const peaks = audio.peaks?.length ? audio.peaks : new Array(120).fill(40);

  // Mark the section being read.
  useEffect(() => {
    const clear = () =>
      document.querySelectorAll("article section[data-podcast-now]").forEach((el) => el.removeAttribute("data-podcast-now"));
    clear();
    if (started && current?.id) document.getElementById(current.id)?.setAttribute("data-podcast-now", playing ? "playing" : "paused");
    return clear;
  }, [started, playing, current?.id]);

  const begin = useCallback(
    (from: string) => {
      if (!started) track("blog_listen_play", { slug, from });
      setStarted(true);
    },
    [slug, started],
  );

  const toggle = useCallback(() => {
    const a = ref.current;
    if (!a) return;
    if (a.paused) {
      begin("button");
      void a.play();
    } else a.pause();
  }, [begin]);

  const seekTo = (sec: number) => {
    const a = ref.current;
    if (!a) return;
    a.currentTime = sec;
    setTime(sec);
    begin("waveform");
    if (a.paused) void a.play();
  };
  const seek = (d: number) => seekTo(Math.min(Math.max(0, (ref.current?.currentTime ?? 0) + d), total));

  const stop = () => {
    const a = ref.current;
    if (a) {
      a.pause();
      a.currentTime = 0;
    }
    setStarted(false);
    setTime(0);
  };

  const jumpToText = () => {
    if (!current?.id) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.getElementById(current.id)?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  };

  // Lock-screen / headset controls on phones.
  useEffect(() => {
    if (!started || !("mediaSession" in navigator)) return;
    navigator.mediaSession.metadata = new MediaMetadata({ title, artist: "hrekov.dev journal" });
    navigator.mediaSession.setActionHandler("seekbackward", () => seek(-SKIP));
    navigator.mediaSession.setActionHandler("seekforward", () => seek(SKIP));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [started, title]);

  const playBtn = (size: string) => (
    <button
      type="button"
      onClick={toggle}
      aria-label={playing ? "Pause narration" : started ? "Resume narration" : `Listen to this post, ${fmt(total)}`}
      className={`grid ${size} shrink-0 place-items-center rounded-full bg-[color:var(--cta)] text-[color:var(--cta-ink)] transition-transform duration-[var(--dur-fast)] hover:scale-105 focus-visible:shadow-[var(--focus-ring)] focus-visible:outline-none`}
    >
      <PlayIcon playing={playing} size={10} />
    </button>
  );
  const timeCls = "shrink-0 font-sans text-[12px] tabular-nums text-[color:var(--ink-muted)]";
  const rowCls =
    "flex items-center rounded-[var(--radius-pill)] border border-[color:var(--hairline)] bg-[color:var(--bg-elevated)]";

  return (
    <>
      <audio
        ref={ref}
        src={audio.src}
        preload="none"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => Number.isFinite(e.currentTarget.duration) && setTotal(e.currentTarget.duration)}
        onEnded={() => {
          setPlaying(false);
          if (!completed.current) {
            completed.current = true;
            track("blog_listen_complete", { slug });
          }
        }}
      />

      <div ref={rowRef} className={`${rowCls} w-full max-w-[560px] gap-3 py-1.5 pl-1.5 pr-4`}>
        {playBtn("h-9 w-9")}
        <span className="hidden shrink-0 font-sans text-[13px] text-[color:var(--ink-primary)] sm:inline">
          Listen
        </span>
        <span className={timeCls}>{fmt(time)}</span>
        <Waveform peaks={peaks} segs={segs} time={time} total={total} onSeek={seekTo} />
        <span className={timeCls}>{fmt(total)}</span>
      </div>

      {mounted &&
        started &&
        !rowVisible &&
        createPortal(
          <div
            role="region"
            aria-label="Narration player"
            className={`${rowCls} fixed bottom-[calc(5.5rem+env(safe-area-inset-bottom,0px))] right-3 z-[70] max-w-[calc(100vw-24px)] gap-2 py-1 pl-1 pr-1 shadow-[var(--shadow-float)] sm:right-5`}
          >
            {playBtn("h-8 w-8")}
            <button
              type="button"
              onClick={jumpToText}
              className="max-w-[104px] shrink truncate rounded-[var(--radius-tile)] text-left font-sans text-[12px] text-[color:var(--ink-primary)] hover:underline hover:decoration-[color:var(--accent)] hover:underline-offset-4 focus-visible:shadow-[var(--focus-ring)] focus-visible:outline-none"
              aria-label={`Now reading: ${current?.title}. Scroll to it`}
              title={current?.title}
            >
              {current?.title}
            </button>
            <Waveform peaks={peaks} segs={segs} time={time} total={total} onSeek={seekTo} className="w-[96px] shrink-0" />
            <span className={timeCls}>−{fmt(total - time)}</span>
            <button
              type="button"
              onClick={stop}
              aria-label="Stop and close player"
              className="grid h-7 w-7 shrink-0 place-items-center rounded-full text-[11px] text-[color:var(--ink-muted)] hover:bg-[color:var(--bg-page)] hover:text-[color:var(--ink-primary)] focus-visible:shadow-[var(--focus-ring)] focus-visible:outline-none"
            >
              ✕
            </button>
          </div>,
          document.body,
        )}
    </>
  );
}
