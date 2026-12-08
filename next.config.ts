import type { NextConfig } from "next";
import { BASE_PATH } from "./src/lib/base-path";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // Served at www.creativity-house.com/gaicc through the main site (multi-zones), so every page, asset
  // and API route lives under /gaicc. See README "Hosting under creativity-house.com/gaicc".
  basePath: BASE_PATH,
  experimental: {
    // The form's server actions are posted from the main domain, which forwards them here.
    serverActions: { allowedOrigins: ["www.creativity-house.com", "creativity-house.com"] },
  },
  async redirects() {
    // The bare project address (…vercel.app/) goes to the site.
    return [{ source: "/", destination: BASE_PATH, basePath: false, permanent: false }];
  },
};

export default nextConfig;
