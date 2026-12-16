import { expect, test, type Page } from "@playwright/test";
import axe from "axe-core";
import { gzipSync } from "node:zlib";

/** Fails the test if the page logs an error or throws. */
function watchErrors(page: Page) {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  return errors;
}

async function signIn(page: Page) {
  await page.goto("/signin");
  await expect(page.locator("summary[aria-label^='Account']")).toBeVisible({ timeout: 20_000 });
}

test("the landing page says what Discover is and leads to the store", async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Apps for the group chat.");
  await expect(page.getByRole("heading", { name: "A person at Zend looks at every app first." })).toBeAttached();
  await expect(page.getByRole("heading", { name: "Made something people would share?" })).toBeAttached();
  await page.getByRole("link", { name: "Browse apps" }).first().click();
  await expect(page).toHaveURL(/\/browse$/);
  expect(errors).toEqual([]);
});

test("the landing page keeps to plain words", async ({ page }) => {
  await page.goto("/");
  const text = (await page.locator("body").innerText()).toLowerCase();
  for (const banned of ["blockchain", "crypto", "stablecoin", "wallet", "gas fee", "smart contract", "on-chain", "usdc", "token"]) {
    expect(text, banned).not.toContain(banned);
  }
});

test("Home shows Featured and shelves, and logs no errors", async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto("/browse");
  await expect(page.getByRole("heading", { name: "Featured apps" })).toBeAttached();
  await expect(page.getByRole("heading", { name: "Popular this week" })).toBeVisible();
  expect(errors).toEqual([]);
});

test("the first Tab stop is the skip link, and focus is always visible", async ({ page, isMobile }) => {
  test.skip(isMobile, "keyboard only");
  await page.goto("/");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: /skip to/i })).toBeFocused();
  for (let i = 0; i < 12; i++) {
    await page.keyboard.press("Tab");
    const outline = await page.evaluate(() => {
      const el = document.activeElement as HTMLElement | null;
      if (!el) return "none";
      // The search box shows focus on its pill (paper fill and an ink border), not on the bare input.
      if (el.tagName === "INPUT" && el.closest(".search")) {
        return getComputedStyle(el.closest(".search")!).borderTopColor === "rgb(15, 15, 14)" ? "solid" : "none";
      }
      return getComputedStyle(el).outlineStyle;
    });
    expect(outline, `stop ${i + 1}`).not.toBe("none");
  }
});

test("an app page has what a person needs before opening it", async ({ page }) => {
  await page.goto("/apps/coinflip");
  await expect(page.getByRole("heading", { level: 1, name: "Coin Flip" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Open in Zend" })).toHaveAttribute("href", /\/apps\/coinflip$/);
  await expect(page.getByRole("heading", { name: "About this app" })).toBeVisible();
  const ld = await page.locator('script[type="application/ld+json"]').textContent();
  const data = JSON.parse(ld ?? "{}");
  expect(data["@type"]).toBe("SoftwareApplication");
  expect(data.aggregateRating, "no invented ratings").toBeUndefined();
});

test("a screenshot opens large, Escape closes it and focus returns", async ({ page }) => {
  await page.goto("/apps/coinflip");
  const first = page.locator("button.shot").first();
  test.skip((await first.count()) === 0, "the mock app has no screenshots");
  await first.click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toBeHidden();
  await expect(first).toBeFocused();
});

test("an unknown app is a 404, not an empty page", async ({ page }) => {
  const r = await page.goto("/apps/does-not-exist");
  expect(r?.status()).toBe(404);
});

test("search finds an app, and a miss offers the categories", async ({ page }) => {
  await page.goto("/search?q=flip");
  await expect(page.getByRole("link", { name: /Coin Flip/ }).first()).toBeVisible();
  await page.goto("/search?q=zzzzzz");
  await expect(page.getByRole("link", { name: "Games" }).first()).toBeVisible();
});

test("sign in, see your apps, sign out", async ({ page, context }) => {
  await signIn(page);
  const cookies = await context.cookies();
  const session = cookies.find((c) => c.name === "zd_session");
  expect(session?.httpOnly).toBe(true);
  expect(session?.sameSite).toBe("Lax");
  expect(session?.domain).toBe("localhost"); // host-only: never a parent domain
  await page.goto("/me");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Hi,");
  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page).toHaveURL(/\/$/);
  expect((await context.cookies()).find((c) => c.name === "zd_session")).toBeUndefined();
  const me = await (await page.request.get("/api/me")).json();
  expect(me.signedIn).toBe(false);
});

test("a sign-in return with the wrong state is refused", async ({ page, context }) => {
  await page.goto("/signin"); // sets the attempt cookie and lands signed in; clear the session to test the callback alone
  await context.clearCookies({ name: "zd_session" });
  await page.goto("/auth/callback?code=abc&state=not-the-state");
  await expect(page).toHaveURL(/\/signin\/failed$/);
});

test("signing out is a POST: a plain visit does nothing", async ({ page }) => {
  const r = await page.request.get("/signout");
  expect(r.status()).toBe(405);
});

test("security headers are on every page", async ({ page }) => {
  const r = await page.goto("/");
  const h = r!.headers();
  expect(h["content-security-policy"]).toContain("frame-ancestors 'none'");
  expect(h["x-content-type-options"]).toBe("nosniff");
  expect(h["referrer-policy"]).toBeTruthy();
});

test("the share picture for an app is a PNG", async ({ request }) => {
  const r = await request.get("/apps/coinflip/opengraph-image");
  expect(r.status()).toBe(200);
  expect(r.headers()["content-type"]).toContain("image/png");
});

for (const path of ["/", "/browse", "/apps/coinflip", "/c/games", "/search?q=flip", "/safety"]) {
  test(`no accessibility violations on ${path}`, async ({ page }) => {
    await page.goto(path);
    await page.waitForLoadState("networkidle");
    await page.addScriptTag({ content: axe.source });
    const result = await page.evaluate(() =>
      // @ts-expect-error axe is injected above
      window.axe.run(document, { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"] } }),
    );
    expect(result.violations.map((v: { id: string; help: string }) => `${v.id}: ${v.help}`)).toEqual([]);
  });
}

test("first load stays under 150 KB of JavaScript (gzipped) on the landing page, Home and an app page", async ({ page, isMobile }) => {
  test.skip(process.env.CI !== "true", "the dev server sends unminified scripts; this runs against `next start`");
  for (const path of ["/", "/browse", "/apps/coinflip"]) {
    let bytes = 0;
    let scripts = 0;
    const reading: Promise<void>[] = [];
    page.on("response", (r) => {
      if (r.request().resourceType() === "script" && r.url().startsWith("http://localhost:3000/_next/")) {
        scripts++;
        // Bodies are read after the page settles, so none is missed.
        reading.push(r.body().then((b) => void (bytes += gzipSync(b).length)));
      }
    });
    await page.goto(path, { waitUntil: "networkidle" });
    await Promise.all(reading);
    // React and Next's own runtime are about 120 KB of this; the store's own code is about 10 KB.
    expect(scripts, `${path} loaded scripts`).toBeGreaterThan(0);
    expect(bytes, `${path} (${isMobile ? "phone" : "desktop"})`).toBeLessThan(150 * 1024);
    page.removeAllListeners("response");
  }
});
