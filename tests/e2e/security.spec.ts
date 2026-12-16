import { expect, test } from "@playwright/test";

const IU = "/schools/indiana-university-bloomington";
const uniq = () => Math.random().toString(36).slice(2, 10);

test("security headers are set", async ({ request }) => {
  const res = await request.get(IU);
  const h = res.headers();
  expect(h["content-security-policy"]).toContain("frame-ancestors 'none'");
  expect(h["content-security-policy"]).toContain("object-src 'none'");
  expect(h["x-content-type-options"]).toBe("nosniff");
  expect(h["referrer-policy"]).toBe("strict-origin-when-cross-origin");
  expect(h["x-powered-by"]).toBeUndefined();
  const cookie = h["set-cookie"] ?? "";
  expect(cookie).toMatch(/gl_sid=/);
  expect(cookie).toMatch(/HttpOnly/i);
  expect(cookie).toMatch(/SameSite=lax/i);
});

test("rapid repeated posting from one session is slowed down", async ({ page }) => {
  for (let i = 0; i < 3; i++) {
    await page.goto(`${IU}/new`);
    await page.getByLabel("Title").fill(`Burst test ${i} ${uniq()}`);
    await page.getByLabel("Body").fill(`Burst body ${uniq()}`);
    await page.getByRole("button", { name: "Post anonymously" }).click();
    if (i < 2) await expect(page).toHaveURL(/\/posts\/\d+$/);
    else await expect(page.getByText(/doing that too often/)).toBeVisible();
  }
});

test("replaying an identical post is rejected", async ({ browser }) => {
  const title = `Replay test ${uniq()}`;
  const body = `Replay body ${uniq()}`;
  for (const expectOk of [true, false]) {
    const ctx = await browser.newContext(); // a different "person" each time
    const page = await ctx.newPage();
    await page.goto(`${IU}/new`);
    await page.getByLabel("Title").fill(title);
    await page.getByLabel("Body").fill(body);
    await page.getByRole("button", { name: "Post anonymously" }).click();
    if (expectOk) await expect(page).toHaveURL(/\/posts\/\d+$/);
    else await expect(page.getByText(/already exists on this board/)).toBeVisible();
    await ctx.close();
  }
});
