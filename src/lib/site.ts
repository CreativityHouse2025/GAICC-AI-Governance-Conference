/**
 * The public URL the site is deployed at, used for canonical links, Open Graph, the sitemap and the Stripe
 * return links. Set NEXT_PUBLIC_SITE_URL once the site has its own domain. Until then, on Vercel the
 * production address (or the branch preview address) is used, so payments never return to localhost.
 */
function vercelUrl(): string | undefined {
  const host =
    process.env.VERCEL_ENV === "production"
      ? process.env.VERCEL_PROJECT_PRODUCTION_URL
      : process.env.VERCEL_BRANCH_URL || process.env.VERCEL_URL;
  return host ? `https://${host}` : undefined;
}

export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || vercelUrl() || "http://localhost:3005").replace(/\/$/, "");
