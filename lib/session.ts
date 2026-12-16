/** The store token, kept in an HttpOnly cookie for discover.usezend.app only (never `.usezend.app`). */
export const SESSION_COOKIE = "zd_session";
/** The short-lived state and PKCE verifier for one sign-in attempt. */
export const OAUTH_COOKIE = "zd_oauth";

export const SESSION_MAX_AGE = 30 * 24 * 60 * 60;

/** Where a sign-in with no (or a bad) return path lands: the store, not the landing page. */
export const DEFAULT_NEXT = "/browse";

/** A return path is accepted only if it stays on this site: one leading slash, no scheme, no `//`. */
export function safeNext(next: string | null | undefined): string {
  if (!next || !next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\") || next.includes("://")) return DEFAULT_NEXT;
  if (next.startsWith("/signin") || next.startsWith("/signout") || next.startsWith("/auth")) return DEFAULT_NEXT;
  return next.slice(0, 200);
}

export const cookieBase = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  // No `domain`: the cookie belongs to discover.usezend.app and nothing else.
  path: "/",
};
