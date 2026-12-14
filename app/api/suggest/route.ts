import { NextRequest } from "next/server";
import { site } from "@/lib/site";

/** Search-as-you-type suggestions (up to 6 apps). The browser only ever talks to this origin. */
export async function GET(req: NextRequest) {
  const q = (req.nextUrl.searchParams.get("q") ?? "").trim();
  if (q.length < 2 || q.length > 64) return Response.json({ apps: [] });
  try {
    const r = await fetch(`${site.api}/api/zend/v2/store/search?q=${encodeURIComponent(q)}&suggest=1`, {
      headers: { accept: "application/json" },
      signal: AbortSignal.timeout(3000),
    });
    if (!r.ok) return Response.json({ apps: [] });
    return new Response(await r.text(), {
      headers: { "content-type": "application/json", "cache-control": "public, s-maxage=120, stale-while-revalidate=300" },
    });
  } catch {
    return Response.json({ apps: [] });
  }
}
