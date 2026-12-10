"use client";

import { useEffect } from "react";
import { trackPurchase, type PurchaseParams } from "@/lib/tracking";

/**
 * Pushes the GTM Purchase event once per confirmed paid Stripe Checkout Session.
 * Rendered only when the server has verified payment_status === "paid".
 */
export function TrackPurchase(props: PurchaseParams) {
  const { sessionId, value, currency, seats, userData } = props;

  useEffect(() => {
    trackPurchase({ sessionId, value, currency, seats, userData });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- fire once per confirmed sessionId
  }, [sessionId]);

  return null;
}
