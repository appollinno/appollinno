import type { MetadataRoute } from "next";

const SITE = "https://restaurantemrfaife.com";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    { url: SITE, lastModified: now, changeFrequency: "monthly", priority: 1 },
    { url: `${SITE}/menu`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE}/bar`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
  ];
}
