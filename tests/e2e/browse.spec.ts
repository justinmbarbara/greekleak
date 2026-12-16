import { expect, test } from "@playwright/test";

const IU = "/schools/indiana-university-bloomington";

test("visitor reaches IU board from the homepage without an account", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: /Go to Indiana University Bloomington/ }).click();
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
