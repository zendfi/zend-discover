import { NextRequest, NextResponse } from "next/server";
import { callbackUrl, newAttempt } from "@/lib/auth";
import { cookieBase, OAUTH_COOKIE, safeNext } from "@/lib/session";
import { site } from "@/lib/site";

export const dynamic = "force-dynamic";

/**
 * Starts a sign-in. The state and the PKCE verifier stay in an HttpOnly cookie on this site; Zend
 * is only given the state and a hash of the verifier. The person signs in on Zend's own page.
 */
export function GET(req: NextRequest) {
  const next = safeNext(req.nextUrl.searchParams.get("next"));
  const { state, verifier, challenge } = newAttempt();
  const to = new URL("/connect/discover", site.appUrl);
  to.searchParams.set("state", state);
  to.searchParams.set("challenge", challenge);
  to.searchParams.set("return", callbackUrl(site.url));
  const res = NextResponse.redirect(to, 302);
  res.cookies.set(OAUTH_COOKIE, JSON.stringify({ state, verifier, next }), {
    ...cookieBase,
    path: "/auth",
    maxAge: 600,
  });
  res.headers.set("cache-control", "no-store");
  return res;
}
