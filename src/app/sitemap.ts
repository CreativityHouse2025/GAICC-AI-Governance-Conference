import type { MetadataRoute } from "next";
import { legal, legalLinks } from "@/content/legal";
import { siteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${siteUrl}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${siteUrl}/register`, changeFrequency: "monthly", priority: 0.8 },
    // Policy pages are listed once their wording is final (they are noindex while still a draft).
    ...(legal.draft ? [] : legalLinks.map((l) => ({ url: `${siteUrl}${l.href}`, changeFrequency: "yearly" as const, priority: 0.2 }))),
  ];
}
