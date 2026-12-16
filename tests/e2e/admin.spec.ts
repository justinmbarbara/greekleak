import { expect, test, type Page } from "@playwright/test";
import { execFileSync } from "node:child_process";
import { totpAt } from "../../src/lib/admin/crypto";

const IU = "/schools/indiana-university-bloomington";
const uniq = () => Math.random().toString(36).slice(2, 10);

function createAdmin(email: string, role = "owner") {
  const out = execFileSync("node", ["--env-file-if-exists=.env.local", "scripts/create-admin.mts", email, role], { encoding: "utf8" });
  return { password: /Password[^:]*: (\S+)/.exec(out)![1], secret: /Authenticator secret: (\S+)/.exec(out)![1] };
}

async function signIn(page: Page, email: string, creds: { password: string; secret: string }) {
  await page.goto("/admin/login");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(creds.password);
  await page.getByLabel("Authenticator code").fill(totpAt(creds.secret, Math.floor(Date.now() / 30_000)));
  await page.getByRole("button", { name: "Sign in" }).click();
}

test.describe.configure({ mode: "serial" });
// Admin is a desktop tool, and the login limit (10 per 15 min per IP) would trip if both projects ran it.
test.skip(({ isMobile }) => isMobile, "admin runs on desktop only");

test("admin pages are not reachable without signing in", async ({ page, request }) => {
  await page.goto("/admin/reports");
  await expect(page).toHaveURL(/\/admin\/login$/);
  // A forged cookie doesn't help: the server checks it against the database.
  await page.context().addCookies([{ name: "gl_admin", value: "forged-token", url: "http://localhost:3000/admin" }]);
  await page.goto("/admin/reports");
  await expect(page).toHaveURL(/\/admin\/login$/);
  const res = await request.get("/admin", { maxRedirects: 0 });
  expect(res.status()).toBe(307);
});

test("wrong code or reused code is refused", async ({ page }) => {
  const email = `wrong-${uniq()}@example.test`;
  const creds = createAdmin(email);
  await signIn(page, email, { ...creds, secret: "JBSWY3DPEHPK3PXP" });
  await expect(page.getByText(/incorrect, or the account is locked/)).toBeVisible();
  await signIn(page, email, creds);
  await expect(page.getByText("Platform activity (aggregate only)")).toBeVisible();
  // Same code again in a fresh browser = replay, refused.
  await page.context().clearCookies();
  await signIn(page, email, creds);
  await expect(page.getByText(/incorrect, or the account is locked/)).toBeVisible();
});

test("a report reaches the dashboard and the post can be removed and restored", async ({ page, browser }) => {
  // Visitor posts and reports.
  const visitor = await (await browser.newContext()).newPage();
  const title = `Report flow ${uniq()}`;
  await visitor.goto(`${IU}/new`);
  await visitor.getByLabel("Title").fill(title);
  await visitor.getByLabel("Body").fill(`Body ${uniq()}`);
  await visitor.getByRole("button", { name: "Post anonymously" }).click();
  await expect(visitor).toHaveURL(/\/posts\/\d+$/);
  const postUrl = visitor.url();
  await visitor.getByRole("link", { name: "Report" }).first().click();
  await visitor.getByLabel(/Doxxing/).check();
  await visitor.getByRole("button", { name: "Submit report" }).click();
  await expect(visitor.getByText(/Thanks/)).toBeVisible();

  const email = `owner-${uniq()}@example.test`;
  await signIn(page, email, createAdmin(email));
  await expect(page).toHaveURL(/\/admin$/);
  await page.goto("/admin/reports");
  const item = page.locator("li", { hasText: title });
  await expect(item).toContainText("Doxxing");
  await item.getByRole("button", { name: "Remove" }).click();
  await expect(page.locator("li", { hasText: title })).toHaveCount(0);

  await visitor.goto(postUrl);
  await expect(visitor.getByRole("heading", { name: "Not found" })).toBeVisible();

  await page.goto(`/admin/content?q=${encodeURIComponent(title.split(" ").pop()!)}&removed=1`);
  await page.locator("li", { hasText: title }).getByRole("button", { name: "Restore" }).click();
  await expect(page.locator("li", { hasText: title })).toHaveCount(0); // left the "removed only" list
  await visitor.goto(postUrl);
  await expect(visitor.getByRole("heading", { name: title })).toBeVisible();

  await page.goto("/admin/log");
  await expect(page.locator("tbody")).toContainText("restore");
  await expect(page.locator("tbody")).toContainText("remove");
});

test("moderators can't manage ads or the directory", async ({ page }) => {
  const email = `mod-${uniq()}@example.test`;
  await signIn(page, email, createAdmin(email, "moderator"));
  await expect(page).toHaveURL(/\/admin$/);
  await page.goto("/admin/ads");
  await expect(page.getByRole("button", { name: /^direct/ })).toHaveCount(0);
  await page.goto("/admin/directory");
  await expect(page.getByText("Owner only.").first()).toBeVisible();
});

test("owner can run a sponsored campaign that is clearly labeled", async ({ page }) => {
  const email = `ads-${uniq()}@example.test`;
  await signIn(page, email, createAdmin(email));
  await expect(page).toHaveURL(/\/admin$/);
  await page.goto("/admin/ads");
  const headline = `Sponsor ${uniq()}`;
  const name = `E2E campaign ${uniq()}`;
  await page.getByLabel("Name").fill(name);
  await page.getByLabel("Advertiser").fill("Test Pizza Co");
  await page.getByLabel("Headline").fill(headline);
  await page.getByLabel("Destination URL").fill("https://example.com/");
  const now = new Date(Date.now() - 3600_000).toISOString().slice(0, 16);
  const later = new Date(Date.now() + 86400_000).toISOString().slice(0, 16);
  await page.locator('input[name="starts"]').fill(now);
  await page.locator('input[name="ends"]').fill(later);
  await page.getByRole("button", { name: "Create campaign" }).click();
  await page.locator("li", { hasText: name }).getByRole("button", { name: "Enable" }).click();
  await expect(page.locator("li", { hasText: name })).toContainText("ENABLED");
  await page.getByRole("button", { name: /^direct/ }).click();

  const visitor = await (await page.context().browser()!.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
  await visitor.goto(IU);
  const ad = visitor.getByRole("complementary", { name: "Advertisement" }).filter({ hasText: headline });
  await expect(ad).toBeVisible();
  await expect(ad).toContainText("Advertisement");

  // Turn ads back off and the slot disappears entirely.
  await page.goto("/admin/ads");
  await page.getByRole("button", { name: /^off/ }).click();
  await visitor.reload();
  await expect(visitor.getByRole("complementary", { name: "Advertisement" })).toHaveCount(0);
  await page.locator("li", { hasText: name }).getByRole("button", { name: "Disable" }).click();
});
