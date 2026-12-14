import { cookies } from "next/headers";
import { SESSION_COOKIE } from "@/lib/session";
import { site } from "@/lib/site";
import type { Me } from "@/lib/types";

const noStore = { "cache-control": "private, no-store" };

/**
 * The signed-in person and the personal parts of the store: their people's apps and their own.
 * The browser never sees the store token: it lives in an HttpOnly cookie and is read here, on the server.
 */
export async function GET() {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return Response.json({ signedIn: false } satisfies Me, { headers: noStore });
  try {
    const r = await fetch(`${site.api}/api/zend/v2/store/me`, {
      headers: { accept: "application/json", authorization: `Bearer ${token}` },
      cache: "no-store",
      signal: AbortSignal.timeout(4000),
    });
    // An expired or revoked token reads as signed out. The cookie is cleared the next time they sign in.
    if (!r.ok) return Response.json({ signedIn: false } satisfies Me, { headers: noStore });
    const me = (await r.json()) as Omit<Me, "signedIn">;
    return Response.json({ signedIn: true, ...me } satisfies Me, { headers: noStore });
  } catch {
    return Response.json({ signedIn: false } satisfies Me, { headers: noStore });
  }
}
