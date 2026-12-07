import "server-only";
import Stripe from "stripe";

let client: Stripe | null = null;

/**
 * The Stripe client, or null when STRIPE_SECRET_KEY is not set (for example on a
 * fresh checkout of the repo). Callers show a friendly "payments are not set up"
 * message instead of crashing. Uses the API version pinned by the SDK.
 */
export function getStripe(): Stripe | null {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) return null;
  client ??= new Stripe(key, { appInfo: { name: "gaicc-conference-site" } });
  return client;
}
