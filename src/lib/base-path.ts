/**
 * The site lives under this path, e.g. www.creativity-house.com/gaicc: the main Creativity House site
 * forwards /gaicc to this project (Next.js multi-zones). next.config.ts reads it as `basePath`.
 * next/link adds it to links by itself; image `src` values and plain <a> links need it added by hand.
 */
export const BASE_PATH = "/gaicc";

/** A file under /public, with the base path in front (for next/image `src` and plain links). */
export const withBase = (path: string) => `${BASE_PATH}${path}`;
