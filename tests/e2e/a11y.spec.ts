import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const IU = "/schools/indiana-university-bloomington";
const pages = ["/", "/schools", IU, `${IU}?sort=top&t=all`, `${IU}/fraternities`, `${IU}/new`, "/rules", "/privacy", "/admin/login"];

for (const scheme of ["light", "dark"] as const) {
  test.describe(`${scheme} mode`, () => {
    test.use({ colorScheme: scheme });
    for (const path of pages) {
      test(`no WCAG A/AA violations on ${path}`, async ({ page }) => {
        await page.goto(path);
        await page.waitForLoadState("networkidle");
        const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
        const summary = results.violations.map((v) => `${v.id}: ${v.nodes.length} × ${v.nodes[0]?.target.join(" ")}`);
        expect(summary).toEqual([]);
      });
    }
  });
}

test("post page with replies is accessible", async ({ page }) => {
  await page.goto(IU);
  await page.getByRole("heading", { level: 2 }).first().getByRole("link").click();
  await page.waitForURL(/\/posts\/\d+/);
  await page.waitForLoadState("networkidle");
  const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
  expect(results.violations.map((v) => `${v.id}: ${v.nodes[0]?.target.join(" ")}`)).toEqual([]);
});

test("keyboard users can reach and use voting", async ({ page, isMobile }) => {
  test.skip(isMobile, "keyboard test on desktop");
  await page.goto(IU);
  await page.keyboard.press("Tab"); // skip link
  await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
  const up = page.getByRole("button", { name: "Upvote" }).first();
  await up.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("button", { name: "Remove upvote" }).first()).toBeVisible();
});
