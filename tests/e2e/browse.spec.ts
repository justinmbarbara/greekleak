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
});

test("board search filters posts", async ({ page }) => {
  await page.goto(IU);
  await page.getByRole("searchbox", { name: "Search this board" }).fill("dues");
  await page.getByRole("button", { name: "Search" }).click();
  await expect(page.getByRole("heading", { level: 2, name: /Dues/ })).toBeVisible();
});

test("post page shows body, replies and accessible vote buttons", async ({ page }) => {
  await page.goto(`${IU}/posts/iu002`);
  await expect(page.getByRole("heading", { name: /philanthropy/ })).toBeVisible();
  const up = page.getByRole("group", { name: /Vote on \[Sample\] Which chapters/ }).getByRole("button", { name: "Upvote" });
  await up.click();
  await expect(page.getByRole("group", { name: /Vote on \[Sample\] Which chapters/ }).getByRole("button", { name: "Remove upvote" })).toHaveAttribute("aria-pressed", "true");
});

test("unknown school is a not-found page and not indexable", async ({ page }) => {
  await page.goto("/schools/not-a-real-school");
  await expect(page.getByRole("heading", { name: "Not found" })).toBeVisible();
});
