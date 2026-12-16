# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: smoke.spec.ts >> the landing page says what Discover is and leads to the store
- Location: e2e/smoke.spec.ts:18:5

# Error details

```
Error: expect(locator).toContainText(expected) failed

Locator: getByRole('heading', { level: 1 })
Expected substring: "Apps for the group chat."
Received string:    "Apps forthe group chat."
Timeout: 5000ms

Call log:
  - Expect "toContainText" getByRole('heading', { level: 1 }) with timeout 5000ms
  - waiting for getByRole('heading', { level: 1 })
    12 × locator resolved to <h1 id="hero-title" class="ld-hero-title">…</h1>
       - unexpected value "Apps forthe group chat."

```

```yaml
- heading "Apps for the group chat." [level=1]
```

# Test source

```ts
  1   | import { expect, test, type Page } from "@playwright/test";
  2   | import axe from "axe-core";
  3   | import { gzipSync } from "node:zlib";
  4   | 
  5   | /** Fails the test if the page logs an error or throws. */
  6   | function watchErrors(page: Page) {
  7   |   const errors: string[] = [];
  8   |   page.on("pageerror", (e) => errors.push(e.message));
  9   |   page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  10  |   return errors;
  11  | }
  12  | 
  13  | async function signIn(page: Page) {
  14  |   await page.goto("/signin");
  15  |   await expect(page.locator("summary[aria-label^='Account']")).toBeVisible({ timeout: 20_000 });
  16  | }
  17  | 
  18  | test("the landing page says what Discover is and leads to the store", async ({ page }) => {
  19  |   const errors = watchErrors(page);
  20  |   await page.goto("/");
> 21  |   await expect(page.getByRole("heading", { level: 1 })).toContainText("Apps for the group chat.");
      |                                                         ^ Error: expect(locator).toContainText(expected) failed
  22  |   await expect(page.getByRole("heading", { name: "A person at Zend looks at every app first." })).toBeAttached();
  23  |   await expect(page.getByRole("heading", { name: "Made something people would share?" })).toBeAttached();
  24  |   await page.getByRole("link", { name: "Browse apps" }).first().click();
  25  |   await expect(page).toHaveURL(/\/browse$/);
  26  |   expect(errors).toEqual([]);
  27  | });
  28  | 
  29  | test("the landing page keeps to plain words", async ({ page }) => {
  30  |   await page.goto("/");
  31  |   const text = (await page.locator("body").innerText()).toLowerCase();
  32  |   for (const banned of ["blockchain", "crypto", "stablecoin", "wallet", "gas fee", "smart contract", "on-chain", "usdc", "token"]) {
  33  |     expect(text, banned).not.toContain(banned);
  34  |   }
  35  | });
  36  | 
  37  | test("Home shows Featured and shelves, and logs no errors", async ({ page }) => {
  38  |   const errors = watchErrors(page);
  39  |   await page.goto("/browse");
  40  |   await expect(page.getByRole("heading", { name: "Featured apps" })).toBeAttached();
  41  |   await expect(page.getByRole("heading", { name: "Popular this week" })).toBeVisible();
  42  |   expect(errors).toEqual([]);
  43  | });
  44  | 
  45  | test("the first Tab stop is the skip link, and focus is always visible", async ({ page, isMobile }) => {
  46  |   test.skip(isMobile, "keyboard only");
  47  |   await page.goto("/");
  48  |   await page.keyboard.press("Tab");
  49  |   await expect(page.getByRole("link", { name: /skip to/i })).toBeFocused();
  50  |   for (let i = 0; i < 12; i++) {
  51  |     await page.keyboard.press("Tab");
  52  |     const outline = await page.evaluate(() => {
  53  |       const el = document.activeElement as HTMLElement | null;
  54  |       if (!el) return "none";
  55  |       // The search box shows focus on its pill (paper fill and an ink border), not on the bare input.
  56  |       if (el.tagName === "INPUT" && el.closest(".search")) {
  57  |         return getComputedStyle(el.closest(".search")!).borderTopColor === "rgb(15, 15, 14)" ? "solid" : "none";
  58  |       }
  59  |       return getComputedStyle(el).outlineStyle;
  60  |     });
  61  |     expect(outline, `stop ${i + 1}`).not.toBe("none");
  62  |   }
  63  | });
  64  | 
  65  | test("an app page has what a person needs before opening it", async ({ page }) => {
  66  |   await page.goto("/apps/coinflip");
  67  |   await expect(page.getByRole("heading", { level: 1, name: "Coin Flip" })).toBeVisible();
  68  |   await expect(page.getByRole("link", { name: "Open in Zend" })).toHaveAttribute("href", /\/apps\/coinflip$/);
  69  |   await expect(page.getByRole("heading", { name: "About this app" })).toBeVisible();
  70  |   const ld = await page.locator('script[type="application/ld+json"]').textContent();
  71  |   const data = JSON.parse(ld ?? "{}");
  72  |   expect(data["@type"]).toBe("SoftwareApplication");
  73  |   expect(data.aggregateRating, "no invented ratings").toBeUndefined();
  74  | });
  75  | 
  76  | test("a screenshot opens large, Escape closes it and focus returns", async ({ page }) => {
  77  |   await page.goto("/apps/coinflip");
  78  |   const first = page.locator("button.shot").first();
  79  |   test.skip((await first.count()) === 0, "the mock app has no screenshots");
  80  |   await first.click();
  81  |   await expect(page.getByRole("dialog")).toBeVisible();
  82  |   await page.keyboard.press("Escape");
  83  |   await expect(page.getByRole("dialog")).toBeHidden();
  84  |   await expect(first).toBeFocused();
  85  | });
  86  | 
  87  | test("an unknown app is a 404, not an empty page", async ({ page }) => {
  88  |   const r = await page.goto("/apps/does-not-exist");
  89  |   expect(r?.status()).toBe(404);
  90  | });
  91  | 
  92  | test("search finds an app, and a miss offers the categories", async ({ page }) => {
  93  |   await page.goto("/search?q=flip");
  94  |   await expect(page.getByRole("link", { name: /Coin Flip/ }).first()).toBeVisible();
  95  |   await page.goto("/search?q=zzzzzz");
  96  |   await expect(page.getByRole("link", { name: "Games" }).first()).toBeVisible();
  97  | });
  98  | 
  99  | test("sign in, see your apps, sign out", async ({ page, context }) => {
  100 |   await signIn(page);
  101 |   const cookies = await context.cookies();
  102 |   const session = cookies.find((c) => c.name === "zd_session");
  103 |   expect(session?.httpOnly).toBe(true);
  104 |   expect(session?.sameSite).toBe("Lax");
  105 |   expect(session?.domain).toBe("localhost"); // host-only: never a parent domain
  106 |   await page.goto("/me");
  107 |   await expect(page.getByRole("heading", { level: 1 })).toContainText("Hi,");
  108 |   await page.getByRole("button", { name: "Sign out" }).click();
  109 |   await expect(page).toHaveURL(/\/$/);
  110 |   expect((await context.cookies()).find((c) => c.name === "zd_session")).toBeUndefined();
  111 |   const me = await (await page.request.get("/api/me")).json();
  112 |   expect(me.signedIn).toBe(false);
  113 | });
  114 | 
  115 | test("a sign-in return with the wrong state is refused", async ({ page, context }) => {
  116 |   await page.goto("/signin"); // sets the attempt cookie and lands signed in; clear the session to test the callback alone
  117 |   await context.clearCookies({ name: "zd_session" });
  118 |   await page.goto("/auth/callback?code=abc&state=not-the-state");
  119 |   await expect(page).toHaveURL(/\/signin\/failed$/);
  120 | });
  121 | 
```