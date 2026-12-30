"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { Pause, Play } from "lucide-react";
import { cn } from "@/lib/utils";

interface AmbientFilmProps {
  /** Path without extension; expects .webm, .mp4 and -poster.jpg beside it. */
  name: string;
  /** What the film shows, for people who can't see it. */
  label: string;
  className?: string;
}

/**
 * A silent film that plays while it is on screen. It waits for a click if the
 * visitor prefers reduced motion or is saving data, and can always be paused.
 */
export function AmbientFilm({ name, label, className }: AmbientFilmProps) {
  const ref = useRef<HTMLVideoElement>(null);
  const pausedByVisitor = useRef(false);
  const [playing, setPlaying] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    const saveData = (navigator as { connection?: { saveData?: boolean } }).connection?.saveData;
    const autoplay = !prefersReducedMotion && !saveData;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) video.pause();
        else if (autoplay && !pausedByVisitor.current) void video.play().catch(() => {});
      },
      { threshold: 0.35 }
    );
    observer.observe(video);
    return () => {
      observer.disconnect();
      video.pause();
    };
  }, [prefersReducedMotion]);

  function toggle() {
    const video = ref.current;
    if (!video) return;
    pausedByVisitor.current = !video.paused;
    if (video.paused) void video.play().catch(() => {});
    else video.pause();
  }

  return (
    <div className={cn("relative overflow-hidden bg-charcoal", className)}>
      <video
        ref={ref}
        poster={`${name}-poster.jpg`}
        aria-label={label}
        muted
        loop
        playsInline
        preload="none"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        className="absolute inset-0 h-full w-full object-cover"
      >
        <source src={`${name}.webm`} type="video/webm" />
        <source src={`${name}.mp4`} type="video/mp4" />
      </video>
      <button
        type="button"
        onClick={toggle}
        aria-label={playing ? "Pause film" : "Play film"}
        className="absolute bottom-4 right-4 z-10 flex h-11 w-11 items-center justify-center border border-cream/60 bg-charcoal/70 text-cream transition-colors hover:bg-charcoal"
      >
        {playing ? <Pause size={18} /> : <Play size={18} />}
      </button>
    </div>
  );
}
