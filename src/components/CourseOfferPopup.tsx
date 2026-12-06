"use client";

import { useEffect, useRef, useState } from "react";
import { courseOffer } from "@/content/event";
import { markDismissed, popupSuppressed } from "@/lib/course-offer";
import { CourseOfferForm } from "./CourseOfferForm";
import { OfferInfo } from "./OfferInfo";

/** Show after this long on the page… */
const DELAY_MS = 5_000;
/** …or once this share of the page has been scrolled, or (desktop) when the pointer leaves the window. */
const SCROLL_SHARE = 0.5;
const DESKTOP = "(min-width: 641px)";

/**
 * The course discount, offered once the visitor has shown interest rather than
 * on arrival. Desktop: a centred modal. Phones: a card that slides up above the
 * register bar and leaves the page usable. Closing it keeps it away for two
 * weeks; signing up keeps it away for good.
 */
export function CourseOfferPopup() {
  const ref = useRef<HTMLDialogElement>(null);
  const [done, setDone] = useState(false);
  const doneRef = useRef(false);

  useEffect(() => {
    // Add ?offer to the URL to always show it, e.g. http://localhost:3005/?offer
    const forced = new URLSearchParams(window.location.search).has("offer");
    const hidden = () => !forced && popupSuppressed();
    if (hidden()) return;

    // Don't interrupt someone who is already looking at the offer section.
    let sectionInView = false;
    const section = document.getElementById("course-offer");
    const io = section ? new IntersectionObserver(([e]) => (sectionInView = e.isIntersecting)) : null;
    if (section) io?.observe(section);

    const open = () => {
      const dialog = ref.current;
      if (!dialog || dialog.open || (sectionInView && !forced) || hidden()) return;
      cleanup();
      if (window.matchMedia(DESKTOP).matches) dialog.showModal();
      else dialog.show();
    };

    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (max > 0 && window.scrollY / max >= SCROLL_SHARE) open();
    };
    const onLeave = (e: MouseEvent) => {
      if (!e.relatedTarget && e.clientY <= 0 && window.matchMedia(DESKTOP).matches) open();
    };

    const timer = window.setTimeout(open, DELAY_MS);
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("mouseout", onLeave);

    function cleanup() {
      window.clearTimeout(timer);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("mouseout", onLeave);
      io?.disconnect();
    }
    return cleanup;
  }, []);

  const close = () => ref.current?.close();

  return (
    <dialog
      ref={ref}
      className="offer-pop dark"
      aria-labelledby="offer-pop-title"
      onKeyDown={(e) => {
        // The phone card is non-modal, where browsers don't close on Esc by themselves.
        if (e.key === "Escape") close();
      }}
      onClose={() => {
        if (!doneRef.current) markDismissed();
      }}
      onClick={(e) => {
        // A click on the backdrop lands on the dialog itself, not its content.
        if (e.target === e.currentTarget) close();
      }}
    >
      <div className="offer-pop-body">
        <button type="button" className="offer-x" onClick={close} aria-label="Close">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </button>
        {done ? (
          <>
            <p className="label">{courseOffer.label}</p>
            <h2 id="offer-pop-title">{courseOffer.doneTitle}</h2>
            <p>{courseOffer.doneText}</p>
            <button type="button" className="btn btn-gold offer-continue" onClick={close} autoFocus>
              Continue to the site
            </button>
          </>
        ) : (
          <>
            <p className="label">{courseOffer.label}</p>
            <div className="offer-head">
              <h2 id="offer-pop-title">{courseOffer.title}</h2>
              <OfferInfo />
            </div>
            <CourseOfferForm
              source="popup"
              onDone={() => {
                doneRef.current = true;
                setDone(true);
              }}
            />
          </>
        )}
      </div>
    </dialog>
  );
}
