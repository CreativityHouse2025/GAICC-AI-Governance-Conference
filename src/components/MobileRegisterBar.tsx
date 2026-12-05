"use client";

import { useEffect, useState } from "react";
import { REGISTER_URL, event, venue } from "@/content/event";
import { ExternalLink } from "./ExternalLink";
import { CalendarIcon, PinIcon } from "./Icons";

/**
 * Phones only: a bar fixed to the bottom of the screen with the date, the venue
 * and Register. It stays in view while scrolling and slides away once the
 * footer area (the closing call to action) comes into view.
 */
export function MobileRegisterBar() {
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const end = document.getElementById("closing");
    if (!end) return;
    const io = new IntersectionObserver(([e]) => setHidden(e.isIntersecting));
    io.observe(end);
    return () => io.disconnect();
  }, []);

  return (
    <div className={`m-bar${hidden ? " is-hidden" : ""}`} inert={hidden}>
      <div className="m-bar-info">
        <p>
          <CalendarIcon />
          {event.dateLabel}
        </p>
        <p>
          <PinIcon />
          <span>{venue.name}</span>
        </p>
      </div>
      <ExternalLink className="btn btn-gold" href={REGISTER_URL} srHint={`on ${event.organiser}`}>
        Register
      </ExternalLink>
    </div>
  );
}
