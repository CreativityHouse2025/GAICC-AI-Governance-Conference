"use client";

import { useEffect, useRef, useState } from "react";

/**
 * A self-hosted video that plays (muted, as browsers require for autoplay) when
 * at least half of it is on screen and pauses when it scrolls away. It doesn't
 * autoplay for visitors who prefer reduced motion, and stops autoplaying once
 * the visitor pauses it themselves.
 */
export function AutoVideo({ src, poster, title }: { src: string; poster?: string; title: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [muted, setMuted] = useState(true);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    // React doesn't reliably apply the `muted` attribute, and browsers only autoplay muted video.
    v.defaultMuted = true;
    v.muted = true;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let ours = false; // true while a pause comes from scrolling away, not from the visitor
    let userPaused = false;
    const onPause = () => {
      if (!ours) userPaused = true;
      ours = false;
    };
    const onPlay = () => (userPaused = false);
    v.addEventListener("pause", onPause);
    v.addEventListener("play", onPlay);

    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          if (!userPaused && v.paused) v.play().catch(() => {});
        } else if (!v.paused) {
          ours = true;
          v.pause();
        }
      },
      { threshold: 0.5 },
    );
    io.observe(v);
    return () => {
      io.disconnect();
      v.removeEventListener("pause", onPause);
      v.removeEventListener("play", onPlay);
    };
  }, []);

  const unmute = () => {
    const v = ref.current;
    if (!v) return;
    v.muted = false;
    v.loop = false;
    if (v.paused) v.play().catch(() => {});
  };

  return (
    <>
      <video
        ref={ref}
        src={src}
        poster={poster}
        title={title}
        muted
        loop
        playsInline
        controls
        preload="metadata"
        onVolumeChange={(e) => setMuted(e.currentTarget.muted)}
      />
      {muted ? (
        <button type="button" className="video-sound" onClick={unmute}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor" stroke="none" />
            <path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12" />
          </svg>
          Tap for sound
        </button>
      ) : null}
    </>
  );
}
