import { NextRequest } from "next/server";
import { site } from "@/lib/site";

/** Sort and "Show more" on category pages: a thin, cached pass-through to Zend's public list. */
export async function GET(req: NextRequest) {
  const p = req.nextUrl.searchParams;
  const q = new URLSearchParams();
  for (const k of ["category", "sort", "cursor", "limit"]) {
    const v = p.get(k);
    if (v) q.set(k, v);
  }
  try {
    const r = await fetch(`${site.api}/api/zend/v2/store/apps?${q}`, {
      headers: { accept: "application/json" },
      signal: AbortSignal.timeout(4000),
    });
    return new Response(await r.text(), {
      status: r.status,
      headers: { "content-type": "application/json", "cache-control": r.ok ? "public, s-maxage=120, stale-while-revalidate=300" : "no-store" },
    });
  } catch {
    return Response.json({ error: "UNAVAILABLE" }, { status: 502, headers: { "cache-control": "no-store" } });
  }
}
