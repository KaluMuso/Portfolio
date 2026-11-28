import { MetadataRoute } from "next";
import { projects } from "@/data/projects";
import { SITE_CONFIG } from "@/lib/constants";

// Stable date (bump when public content meaningfully changes) so the sitemap
// doesn't claim every page changed on every build.
const LAST_MODIFIED = new Date("2026-11-28");

export default function sitemap(): MetadataRoute.Sitemap {
  const base = SITE_CONFIG.url;

  const staticRoutes: MetadataRoute.Sitemap = ([
    { url: base, priority: 1, changeFrequency: "weekly" },
    { url: `${base}/projects`, priority: 0.9, changeFrequency: "weekly" },
    { url: `${base}/services`, priority: 0.9, changeFrequency: "monthly" },
    { url: `${base}/waitlist`, priority: 0.8, changeFrequency: "monthly" },
    { url: `${base}/about`, priority: 0.7, changeFrequency: "monthly" },
    { url: `${base}/contact`, priority: 0.8, changeFrequency: "monthly" },
  ] as const).map((r) => ({ ...r, lastModified: LAST_MODIFIED }));

  const projectRoutes: MetadataRoute.Sitemap = projects.map((p) => ({
    url: `${base}/projects/${p.slug}`,
    lastModified: LAST_MODIFIED,
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  return [...staticRoutes, ...projectRoutes];
}
