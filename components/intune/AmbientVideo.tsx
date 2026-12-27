"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";

interface AmbientVideoProps {
  /** Base name in /public/videos/intune, without extension. */
  name: string;
  /** What the footage shows, used to name the pause/play control. */
  label: string;
  /** Load straight away (hero) instead of waiting until it is near the viewport. */
  priority?: boolean;
  /** A lighter `${name}-mobile` rendition exists for small screens. */
  mobile?: boolean;
}

/**
 * Silent, looping background footage. It plays only while on screen, never
 * starts by itself under prefers-reduced-motion, and always has a pause
 * control (WCAG 2.2.2).
 */
export function AmbientVideo({ name, label, priority = false, mobile = false }: AmbientVideoProps) {
  const ref = useRef<HTMLVideoElement>(null);
  // null = follow the default; true/false = the visitor chose.
  const choice = useRef<boolean | null>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;

    const sync = () => {
      const wanted = choice.current ?? !reduce.matches;
      if (visible && wanted) {
        // Autoplay can be refused (e.g. low-power mode): the poster stays.
        video.play().catch(() => {});
      } else {
        video.pause();
      }
    };

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    observer.observe(video);
    reduce.addEventListener("change", sync);
    return () => {
      observer.disconnect();
      reduce.removeEventListener("change", sync);
    };
  }, []);

  const toggle = () => {
    const video = ref.current;
    if (!video) return;
    choice.current = video.paused;
    if (video.paused) video.play().catch(() => {});
    else video.pause();
  };

  const base = `/videos/intune/${name}`;

  return (
    <>
      <video
        ref={ref}
        className="az-video"
        poster={`${base}.jpg`}
        preload={priority ? "auto" : "none"}
        muted
        loop
        playsInline
        disablePictureInPicture
        aria-hidden="true"
        tabIndex={-1}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
      >
        {mobile && (
          <>
            <source src={`${base}-mobile.webm`} type="video/webm" media="(max-width: 640px)" />
            <source src={`${base}-mobile.mp4`} type="video/mp4" media="(max-width: 640px)" />
          </>
        )}
        <source src={`${base}.webm`} type="video/webm" />
        <source src={`${base}.mp4`} type="video/mp4" />
      </video>
      <button
        type="button"
        className="az-videoToggle"
        onClick={toggle}
        aria-label={`${playing ? "Pausar" : "Reproduzir"} vídeo: ${label}`}
      >
        {playing ? <Pause aria-hidden="true" size={18} /> : <Play aria-hidden="true" size={18} />}
      </button>
    </>
  );
}
