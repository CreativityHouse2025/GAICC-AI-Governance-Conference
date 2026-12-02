"use client";

import { event } from "@/content/event";
import { useNow } from "@/lib/use-now";

const EXPIRES = Date.parse(event.earlyBird.expiresAt);

/** The early-bird line, hidden once the offer has ended. */
export function EarlyBird({ className }: { className?: string }) {
  const now = useNow();
  if (now !== null && now >= EXPIRES) return null;
  const { price, untilLabel, note } = event.earlyBird;
  return (
    <p className={className}>
      <strong>Early bird {price}</strong> until {untilLabel} · {note}
    </p>
  );
}
