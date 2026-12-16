import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { test } from "node:test";
import { browserLabel, callbackUrl, newAttempt, parseAttempt, sameSecret } from "../lib/auth.ts";
import { safeNext } from "../lib/session.ts";

test("the challenge is the unpadded base64url SHA-256 of the verifier, and fits what Zend accepts", () => {
  const { state, verifier, challenge } = newAttempt();
  assert.equal(challenge, createHash("sha256").update(verifier).digest("base64url"));
  assert.match(challenge, /^[A-Za-z0-9_-]{43}$/);
  assert.match(verifier, /^[A-Za-z0-9_.~-]{43,128}$/);
  assert.match(state, /^[A-Za-z0-9_-]{16,128}$/);
});

test("every attempt is different", () => {
  const a = newAttempt();
  const b = newAttempt();
  assert.notEqual(a.state, b.state);
  assert.notEqual(a.verifier, b.verifier);
});

test("the return address is the callback on this site, once", () => {
  assert.equal(callbackUrl("https://discover.usezend.app"), "https://discover.usezend.app/auth/callback");
  assert.equal(callbackUrl("https://discover.usezend.app/"), "https://discover.usezend.app/auth/callback");
});

test("state is compared without caring about timing, and only whole matches count", () => {
  assert.equal(sameSecret("abc", "abc"), true);
  assert.equal(sameSecret("abc", "abd"), false);
  assert.equal(sameSecret("abc", "abcd"), false);
  assert.equal(sameSecret("", "a"), false);
});

test("a bad or missing attempt cookie reads as no attempt", () => {
  assert.equal(parseAttempt(undefined), null);
  assert.equal(parseAttempt(""), null);
  assert.equal(parseAttempt("not json"), null);
  assert.equal(parseAttempt(JSON.stringify({ state: "s", verifier: 1, next: "/" })), null);
  assert.deepEqual(parseAttempt(JSON.stringify({ state: "s", verifier: "v", next: "/me" })), {
    state: "s",
    verifier: "v",
    next: "/me",
  });
});

test("the person only ever comes back to a path on this site", () => {
  assert.equal(safeNext("/apps/coinflip"), "/apps/coinflip");
  assert.equal(safeNext("/c/games?sort=new"), "/c/games?sort=new");
  for (const bad of [
    null,
    undefined,
    "",
    "apps",
    "//evil.example",
    "/\\evil.example",
    "https://evil.example",
    "/x://evil",
    "/signin?next=/",
    "/signout",
    "/auth/callback",
  ]) {
    assert.equal(safeNext(bad), "/browse", String(bad));
  }
  assert.equal(safeNext("/" + "a".repeat(500)).length, 200);
});

test("browsers get a short plain name", () => {
  assert.equal(
    browserLabel("Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36"),
    "Chrome on Linux",
  );
  assert.equal(
    browserLabel("Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1"),
    "Safari on iPhone",
  );
  assert.equal(
    browserLabel("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/126.0 Safari/537.36 Edg/126.0"),
    "Edge on Windows",
  );
  assert.equal(browserLabel(null), "A web browser");
  assert.equal(browserLabel("curl/8.0"), "A web browser");
});
