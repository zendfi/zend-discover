import { createHash, randomBytes, timingSafeEqual } from "node:crypto";

const b64url = (b: Buffer) => b.toString("base64url");

/** A fresh sign-in attempt: `state` (our own check value) and the PKCE verifier only this server knows. */
export function newAttempt() {
  const state = b64url(randomBytes(16));
  const verifier = b64url(randomBytes(32));
  const challenge = b64url(createHash("sha256").update(verifier).digest());
  return { state, verifier, challenge };
}

/** The one return address Zend will accept. It must match `STORE_REDIRECT_URIS` on the core exactly. */
export const callbackUrl = (siteUrl: string) => `${siteUrl.replace(/\/$/, "")}/auth/callback`;

export function sameSecret(a: string, b: string): boolean {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

export interface Attempt {
  state: string;
  verifier: string;
  next: string;
}

/** Reads the `zd_oauth` cookie value. Anything that doesn't look right reads as no attempt. */
export function parseAttempt(raw: string | undefined): Attempt | null {
  if (!raw) return null;
  try {
    const v = JSON.parse(raw) as Partial<Attempt>;
    if (typeof v.state === "string" && typeof v.verifier === "string" && typeof v.next === "string") {
      return { state: v.state, verifier: v.verifier, next: v.next };
    }
  } catch {
    /* fall through */
  }
  return null;
}

/** "Chrome on Linux": a plain name for this browser, shown in Zend under the person's web sign-ins. */
export function browserLabel(ua: string | null): string {
  if (!ua) return "A web browser";
  const browser = /Edg\//.test(ua)
    ? "Edge"
    : /OPR\/|Opera/.test(ua)
      ? "Opera"
      : /Firefox\//.test(ua)
        ? "Firefox"
        : /Chrome\//.test(ua)
          ? "Chrome"
          : /Safari\//.test(ua)
            ? "Safari"
            : "A web browser";
  const os = /Android/.test(ua)
    ? "Android"
    : /iPhone|iPad|iPod/.test(ua)
      ? "iPhone"
      : /Windows/.test(ua)
        ? "Windows"
        : /Mac OS X|Macintosh/.test(ua)
          ? "Mac"
          : /Linux/.test(ua)
            ? "Linux"
            : null;
  return os ? `${browser} on ${os}` : browser;
}
