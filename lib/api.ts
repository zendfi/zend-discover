import { site } from "./site";
import type { Card, Detail, Home, Page } from "./types";

/** Data the pages may keep for this long (seconds). Pages revalidate every 5 minutes on top of it,
 *  so a suspended app is gone within about 7 minutes. */
export const DATA_REVALIDATE = 120;
// Pages use `export const revalidate = 300` (it must be a literal for Next), matching this.
export const PAGE_REVALIDATE = 300;

const building = process.env.NEXT_PHASE === "phase-production-build";

class NotFound extends Error {}
export const isNotFound = (e: unknown) => e instanceof NotFound;

/**
 * GET a public store endpoint from the server.
 *
 * - 404 throws `NotFound`; callers turn it into `notFound()`.
 * - Any other failure throws, so Next keeps serving the last good page. The one exception is the
 *   production build, where there is no earlier page to keep: it returns null and the page shows
 *   the "unavailable" state, which the next revalidation replaces.
 */
async function get<T>(path: string): Promise<T | null> {
  try {
    const r = await fetch(`${site.api}/api/zend/v2/store${path}`, {
      headers: { accept: "application/json" },
      next: { revalidate: DATA_REVALIDATE },
      signal: AbortSignal.timeout(4000),
    });
    if (r.status === 404) throw new NotFound(path);
    if (!r.ok) throw new Error(`Zend API ${r.status} for ${path}`);
    return (await r.json()) as T;
  } catch (e) {
    if (e instanceof NotFound) throw e;
    if (building) return null;
    throw e;
  }
}

/** Home is not a "page that may not exist": a 404 here means Zend's store routes aren't there, i.e. an outage. */
export const getHome = () =>
  get<Home>("/home").catch((e) => {
    if (!isNotFound(e)) throw e;
    if (building) return null;
    throw new Error("Zend store API has no /store/home");
  });

export const getApp = (slug: string) => get<Detail>(`/apps/${encodeURIComponent(slug)}`);

export const getList = (p: { category?: string; sort?: string; cursor?: string; limit?: number }) => {
  const q = new URLSearchParams();
  if (p.category) q.set("category", p.category);
  if (p.sort) q.set("sort", p.sort);
  if (p.cursor) q.set("cursor", p.cursor);
  if (p.limit) q.set("limit", String(p.limit));
  return get<Page>(`/apps?${q}`);
};

export const getSearch = (term: string, limit = 24) =>
  get<{ apps: Card[] }>(`/search?q=${encodeURIComponent(term)}&limit=${limit}`);

export const getCollection = (slug: string) =>
  get<{ slug: string; title: string; subtitle: string | null; apps: Card[] }>(`/collections/${encodeURIComponent(slug)}`);

export const getDeveloper = (slug: string) =>
  get<{ developer: { name: string; slug: string }; apps: Card[] }>(`/developers/${encodeURIComponent(slug)}`);
