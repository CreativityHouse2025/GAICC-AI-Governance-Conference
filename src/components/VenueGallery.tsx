"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";

type Photo = { src: string; caption: string; alt: string };

const AUTOPLAY_MS = 5000;

/** Large crossfading slideshow with arrows, a caption bar and a thumbnail strip. */
export function VenueGallery({ photos, label }: { photos: readonly Photo[]; label: string }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const thumbs = useRef<HTMLUListElement>(null);
  const count = photos.length;

  const go = useCallback((i: number) => setIndex(((i % count) + count) % count), [count]);

  // Autoplay, unless the visitor prefers reduced motion or is interacting with the gallery.
  useEffect(() => {
    if (paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = window.setTimeout(() => go(index + 1), AUTOPLAY_MS);
    return () => window.clearTimeout(t);
  }, [index, paused, go]);

  // Keep the active thumbnail in view on narrow screens, without scrolling the page.
  useEffect(() => {
    const strip = thumbs.current;
    const el = strip?.children[index] as HTMLElement | undefined;
    if (strip && el) strip.scrollTo({ left: el.offsetLeft - (strip.clientWidth - el.clientWidth) / 2, behavior: "smooth" });
  }, [index]);

  const current = photos[index];

  return (
    <div
      className="vg"
      role="region"
      aria-roledescription="carousel"
      aria-label={label}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") go(index + 1);
        if (e.key === "ArrowLeft") go(index - 1);
      }}
    >
      <div className="vg-stage">
        {photos.map((p, i) => (
          <Image
            key={p.src}
            src={p.src}
            alt={i === index ? p.alt : ""}
            aria-hidden={i !== index}
            fill
            sizes="(max-width: 1120px) 100vw, 1072px"
            className={i === index ? "on" : undefined}
          />
        ))}
        <div className="vg-bar">
          <p aria-live={paused ? "polite" : "off"}>
            <span className="vg-count">
              {String(index + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
            </span>
            {current.caption}
          </p>
          <div className="vg-arrows">
            <button type="button" aria-label="Previous photo" onClick={() => go(index - 1)}>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M15 5l-7 7 7 7" />
              </svg>
            </button>
            <button type="button" aria-label="Next photo" onClick={() => go(index + 1)}>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>
        </div>
        {!paused ? <span key={index} className="vg-progress" aria-hidden="true" /> : null}
      </div>

      <ul className="vg-thumbs" ref={thumbs}>
        {photos.map((p, i) => (
          <li key={p.src}>
            <button
              type="button"
              aria-label={`Show photo ${i + 1}: ${p.caption}`}
              aria-current={i === index ? "true" : undefined}
              onClick={() => go(i)}
            >
              <Image src={p.src} alt="" fill sizes="140px" />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
