/**
 * The public URL the site is deployed at, used for canonical links, Open Graph, the sitemap and the Stripe
 * return links. Set NEXT_PUBLIC_SITE_URL once the site has its own domain. Until then, on Vercel the
 * production address (or the branch preview address) is used. Note that Vercel reports the custom domain as
 * the production address as soon as it is added to the project, even before its DNS works. Stripe's return
 * links therefore use the visitor's own host instead (see returnOrigin in register/actions.ts).
 */
function vercelUrl(): string | undefined {
  const host =
    process.env.VERCEL_ENV === "production"
      ? process.env.VERCEL_PROJECT_PRODUCTION_URL
      : process.env.VERCEL_BRANCH_URL || process.env.VERCEL_URL;
  return host ? `https://${host}` : undefined;
}

export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || vercelUrl() || "http://localhost:3005").replace(/\/$/, "");
