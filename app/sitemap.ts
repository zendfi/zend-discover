import type { MetadataRoute } from "next";
import { getHome, getList } from "@/lib/api";
import { site } from "@/lib/site";

// A new or removed listing shows up within about 10 minutes.
export const revalidate = 600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const entries: MetadataRoute.Sitemap = [
    { url: site.url, lastModified: now, changeFrequency: "daily", priority: 1 },
    { url: `${site.url}/browse`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: `${site.url}/safety`, changeFrequency: "yearly", priority: 0.2 },
  ];
  const home = await getHome().catch(() => null);
  for (const c of home?.nav ?? []) entries.push({ url: `${site.url}/c/${c.key}`, lastModified: now, changeFrequency: "daily", priority: 0.7 });
  for (const c of home?.collections ?? []) entries.push({ url: `${site.url}/collections/${c.slug}`, lastModified: now, priority: 0.5 });

  const devs = new Set<string>();
  let cursor: string | undefined;
  for (let i = 0; i < 20; i++) {
    const page = await getList({ sort: "name", cursor, limit: 48 }).catch(() => null);
    if (!page) break;
    for (const a of page.apps) {
      entries.push({ url: `${site.url}/apps/${a.slug}`, lastModified: now, changeFrequency: "weekly", priority: 0.8 });
      if (a.developer) devs.add(a.developer.slug);
    }
    if (!page.next_cursor) break;
    cursor = page.next_cursor;
  }
  for (const d of devs) entries.push({ url: `${site.url}/developer/${d}`, lastModified: now, priority: 0.4 });
  return entries;
}
