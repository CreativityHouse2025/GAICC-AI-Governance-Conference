"use client";

import { event, venue } from "@/content/event";
import { useNow } from "@/lib/use-now";

const START = Date.parse(event.start);
const END = Date.parse(event.end);

const pad = (n: number) => String(n).padStart(2, "0");

export function Countdown() {
  const now = useNow();
  const diff = now === null ? null : START - now;

  let status: string | null = null;
  if (now !== null && diff !== null && diff <= 0) {
    status = now < END ? `Happening now at ${venue.name}` : "Thank you to everyone who joined us.";
  }

  let d = "--", h = "--", m = "--", s = "--", sr = "";
  if (diff !== null && diff > 0) {
    const days = Math.floor(diff / 864e5);
    const hours = Math.floor(diff / 36e5) % 24;
    const mins = Math.floor(diff / 6e4) % 60;
    d = String(days);
    h = pad(hours);
    m = pad(mins);
    s = pad(Math.floor(diff / 1e3) % 60);
    // Changes once a minute, so screen readers aren't flooded every second.
    sr = `${days} days, ${hours} hours and ${mins} minutes to go.`;
  }

  return (
    <div className="countdown" role="group" aria-labelledby="cd-title">
      <p className="label" id="cd-title">
        Countdown to opening
      </p>
      {status ? (
        <p className="status">{status}</p>
      ) : (
        <div>
          <div className="tiles" aria-hidden="true">
            <Tile value={d} unit="Days" />
            <Tile value={h} unit="Hours" />
            <Tile value={m} unit="Minutes" />
            <Tile value={s} unit="Seconds" />
          </div>
          <p className="sr-only">{sr}</p>
        </div>
      )}
      <p className="when">{event.doorsLabel}</p>
    </div>
  );
}

function Tile({ value, unit }: { value: string; unit: string }) {
  return (
    <div className="tile">
      <b>{value}</b>
      <small>{unit}</small>
    </div>
  );
}
