import { NextRequest, NextResponse } from "next/server";
import { browserLabel, callbackUrl, parseAttempt, sameSecret } from "@/lib/auth";
import { cookieBase, OAUTH_COOKIE, safeNext, SESSION_COOKIE, SESSION_MAX_AGE } from "@/lib/session";
import { site } from "@/lib/site";

export const dynamic = "force-dynamic";

const to = (path: string) => {
  const res = NextResponse.redirect(new URL(path, site.url), 303);
  res.headers.set("cache-control", "no-store");
  // The attempt is over either way.
  res.cookies.set(OAUTH_COOKIE, "", { ...cookieBase, path: "/auth", maxAge: 0 });
  return res;
};

/** Zend sends the person back here with a one-time code. We trade it for a session. */
export async function GET(req: NextRequest) {
  const code = req.nextUrl.searchParams.get("code");
  const state = req.nextUrl.searchParams.get("state");
  const attempt = parseAttempt(req.cookies.get(OAUTH_COOKIE)?.value);
  // No attempt on this browser, or the state doesn't match: someone else's link, or an old tab.
  if (!code || !state || !attempt || !sameSecret(state, attempt.state)) return to("/signin/failed");

  let body: { token?: string; expires_at?: string } | null = null;
  try {
    const r = await fetch(`${site.api}/api/zend/v2/store/token`, {
      method: "POST",
      headers: { "content-type": "application/json", accept: "application/json" },
      body: JSON.stringify({
        code,
        code_verifier: attempt.verifier,
        redirect_uri: callbackUrl(site.url),
        label: browserLabel(req.headers.get("user-agent")),
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(6000),
    });
    if (r.ok) body = await r.json();
  } catch {
    /* handled below */
  }
  if (!body?.token) return to("/signin/failed");

  const res = to(safeNext(attempt.next));
  res.cookies.set(SESSION_COOKIE, body.token, { ...cookieBase, maxAge: SESSION_MAX_AGE });
  return res;
}
