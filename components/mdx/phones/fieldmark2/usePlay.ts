"use client";

import { useEffect, useRef } from "react";

/**
 * Case rulebook §10.4: play once when 35% visible, replay on hover. The
 * animation names are gated behind the `f2-play` class, so removing and
 * re-adding it really restarts every keyframe.
 */
export function usePlay() {
  const ref = useRef<HTMLDivElement>(null);
  const triggered = useRef(false);

  const play = () => {
    const el = ref.current;
    if (!el) return;
    el.classList.remove("f2-play");
    void el.offsetWidth;
    el.classList.add("f2-play");
  };

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !triggered.current) {
          triggered.current = true;
          play();
        }
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const onMouseEnter = () => {
    if (triggered.current) play();
  };

  return { ref, onMouseEnter };
}
