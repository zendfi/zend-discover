import { NextRequest, NextResponse } from "next/server";
import { cookieBase, SESSION_COOKIE } from "@/lib/session";
import { site } from "@/lib/site";

export const dynamic = "force-dynamic";

/** Ends this browser's session at Zend and clears the cookie. A form POST, never a link. */
export async function POST(req: NextRequest) {
  const origin = req.headers.get("origin");
  if (origin && origin !== new URL(site.url).origin) return new NextResponse("Not allowed", { status: 403 });
  const token = req.cookies.get(SESSION_COOKIE)?.value;
  if (token) {
    try {
      await fetch(`${site.api}/api/zend/v2/store/logout`, {
        method: "POST",
        headers: { authorization: `Bearer ${token}` },
        cache: "no-store",
        signal: AbortSignal.timeout(4000),
      });
    } catch {
      // Zend can't be reached: the cookie still goes, and the session ends by itself within 30 days.
    }
  }
  const res = NextResponse.redirect(new URL("/", site.url), 303);
  res.cookies.set(SESSION_COOKIE, "", { ...cookieBase, maxAge: 0 });
  res.headers.set("cache-control", "no-store");
  return res;
}
