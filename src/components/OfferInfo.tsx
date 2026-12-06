"use client";

import { useEffect, useId, useRef, useState } from "react";
import { courseOffer } from "@/content/event";

/** A small "i" button that shows how the email will be used. */
export function OfferInfo() {
  const id = useId();
  const ref = useRef<HTMLSpanElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open]);

  return (
    <span className="offer-info" ref={ref}>
      <button
        type="button"
        className="offer-i"
        aria-label="How we use your email"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((o) => !o)}
        onKeyDown={(e) => {
          if (e.key === "Escape" && open) {
            e.stopPropagation();
            setOpen(false);
          }
        }}
      >
        i
      </button>
      <span id={id} className="offer-tip" role="note" hidden={!open}>
        {courseOffer.privacy}
      </span>
    </span>
  );
}
