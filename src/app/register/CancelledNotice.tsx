"use client";

import { useSearchParams } from "next/navigation";

/** Shown when the visitor comes back from Stripe Checkout without paying. */
export function CancelledNotice() {
  if (useSearchParams().get("cancelled") !== "1") return null;
  return (
    <p className="reg-notice" role="status">
      Payment was cancelled and nothing was charged. Your details are below if you&rsquo;d like to try again.
    </p>
  );
}
