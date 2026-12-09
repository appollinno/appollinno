"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

/**
 * The churrasco clip is ~2.9 MB. Most of this restaurant's visitors are on
 * mobile data in Matola, so we never make them pay for it by default:
 *
 *  - small screens keep the poster image only,
 *  - "prefers-reduced-motion" keeps the poster image only,
 *  - on larger screens it loads only once the section is near the viewport.
 *
 * The poster is a real <img>, so the section looks finished either way and
 * nothing shifts when the video does arrive.
 */
export function ChurrascoVideo({ poster, src }: { poster: string; src: string }) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [play, setPlay] = useState(false);

  useEffect(() => {
    const bigEnough = window.matchMedia("(min-width: 768px)").matches;
    const motionOk = window.matchMedia("(prefers-reduced-motion: no-preference)").matches;
    const saveData =
      (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    if (!bigEnough || !motionOk || saveData) return;

    const el = hostRef.current;
    if (!el) return;

    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setPlay(true);
          io.disconnect();
        }
      },
      { rootMargin: "300px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={hostRef} aria-hidden className="absolute inset-0 -z-10">
      <Image src={poster} alt="" fill sizes="100vw" className="object-cover" />
      {play ? (
        <video
          className="absolute inset-0 h-full w-full object-cover"
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          poster={poster}
        >
          <source src={src} type="video/mp4" />
        </video>
      ) : null}
    </div>
  );
}
