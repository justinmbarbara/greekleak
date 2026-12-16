import { expect, test } from "@playwright/test";

const IU = "/schools/indiana-university-bloomington";

test("visitor reaches IU board from the homepage without an account", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Open IU board" }).click();
  await expect(page).toHaveURL(IU);
  await expect(page.getByRole("heading", { level: 1, name: "Indiana University Bloomington" })).toBeVisible();
  await expect(page.getByRole("link", { name: "New post" })).toBeVisible();
});

test("sorting and top windows change the URL", async ({ page }) => {
  await page.goto(IU);
  await page.getByRole("navigation", { name: "Sort posts" }).getByRole("link", { name: "Top" }).click();
  await expect(page).toHaveURL(/sort=top/);
  await page.getByRole("navigation", { name: "Time range" }).getByRole("link", { name: "All" }).click();
  await expect(page).toHaveURL(/t=all/);
  await expect(page.getByRole("heading", { level: 2, name: /Ancient thread for all-time top/ })).toBeVisible();
});

test("board search filters posts", async ({ page }) => {
  await page.goto(IU);
  // Phones fold the search behind an icon.
  const toggle = page.locator('summary[aria-label="Search this board"]');
  if (await toggle.isVisible()) {
    const box = page.getByRole("searchbox", { name: "Search this board" });
    await expect(async () => {
      if (!(await box.isVisible())) await toggle.click();
      await expect(box).toBeVisible({ timeout: 1000 });
    }).toPass();
  }
  await page.getByRole("searchbox", { name: "Search this board" }).fill("dues");
  await page.getByRole("button", { name: "Search" }).click();
  await expect(page.getByRole("heading", { level: 2, name: /Dues/ })).toBeVisible();
  await expect(page.getByRole("heading", { level: 2, name: /tailgates/ })).toHaveCount(0);
});

test("unknown school shows not found", async ({ page }) => {
  await page.goto("/schools/not-a-real-school");
  await expect(page.getByRole("heading", { name: "Not found" })).toBeVisible();
});

test("rankings list sample organizations with methodology", async ({ page }) => {
  await page.goto(`${IU}/sororities`);
  await expect(page.getByText("Sample Sorority Alpha")).toBeVisible();
  await expect(page.getByRole("heading", { name: "How the rating works" })).toBeVisible();
});

test("returning visitor gets a shortcut back to their last board", async ({ page }) => {
  await page.goto(IU, { waitUntil: "networkidle" });
  await page.goto("/");
  await page.getByRole("link", { name: /Back to Indiana University Bloomington/ }).click();
  await expect(page).toHaveURL(IU);
});

test("theme toggle switches and remembers the theme", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/");
  await page.getByRole("button", { name: "Switch to dark theme" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(page.getByRole("button", { name: "Switch to light theme" })).toBeVisible();
});

test("no horizontal overflow on key pages", async ({ page }) => {
  for (const path of ["/", "/schools", IU, `${IU}/fraternities`, `${IU}/new`]) {
    await page.goto(path);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow, path).toBeLessThanOrEqual(0);
  }
});
