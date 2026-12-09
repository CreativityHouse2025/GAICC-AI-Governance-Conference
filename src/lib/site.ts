import { BASE_PATH } from "./base-path";

/**
 * The public URL of the site, base path included (e.g. https://www.creativity-house.com/gaicc). Used for
 * canonical links, Open Graph, the sitemap and structured data. Set NEXT_PUBLIC_SITE_URL to it once the main
 * site forwards /gaicc here. Until then, on Vercel the project's own address is used.
 * Stripe's return links don't use this: they follow the visitor's own host (returnOrigin in register/actions.ts).
 */
function vercelOrigin(): string | undefined {
  // The deployment's own *.vercel.app address. (VERCEL_PROJECT_PRODUCTION_URL is avoided on purpose: it switches
  // to a custom domain as soon as one is added to the project, even before that domain works.)
  const host = process.env.VERCEL_ENV === "production" ? "gaicc-ai-governance-conference.vercel.app" : process.env.VERCEL_BRANCH_URL || process.env.VERCEL_URL;
  return host ? `https://${host}${BASE_PATH}` : undefined;
}

export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || vercelOrigin() || `http://localhost:3005${BASE_PATH}`).replace(/\/$/, "");
