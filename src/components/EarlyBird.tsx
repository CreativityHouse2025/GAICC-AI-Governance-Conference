"use client";

import { event } from "@/content/event";
import { useNow } from "@/lib/use-now";

const EXPIRES = Date.parse(event.earlyBird.expiresAt);

/** The early-bird line; once the offer has ended, the standard price instead. */
export function EarlyBird({ className }: { className?: string }) {
  const now = useNow();
  const { price, untilLabel, note, standardPrice } = event.earlyBird;
  if (now !== null && now >= EXPIRES) {
    return (
      <p className={className}>
        <strong>Tickets {standardPrice}</strong> · {note}
      </p>
    );
  }
  return (
    <p className={className}>
      <strong>Early bird {price}</strong> until {untilLabel} · {note}
    </p>
  );
}
