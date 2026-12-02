/**
 * The public URL the site is deployed at, used for canonical links, Open Graph
 * and the sitemap. Set NEXT_PUBLIC_SITE_URL in the hosting environment.
 */
export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");
