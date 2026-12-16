import { expect, test } from "@playwright/test";

const IU = "/schools/indiana-university-bloomington";
const uniq = () => Math.random().toString(36).slice(2, 10);

test("post, reply, vote and report anonymously; votes persist after refresh", async ({ page }) => {
  const title = `E2E test post ${uniq()}`;
  await page.goto(`${IU}/new`);
  await page.getByLabel("Title").fill(title);
  await page.getByLabel("Body").fill(`Automated test body <script>alert(1)</script> ${uniq()}`);
  await page.getByRole("button", { name: "Post anonymously" }).click();
  await expect(page).toHaveURL(/\/posts\/\d+$/);
  await expect(page.getByRole("heading", { name: title })).toBeVisible();
  // User text renders as text, not HTML.
  await expect(page.getByRole("article").getByText("<script>alert(1)</script>", { exact: false })).toBeVisible();

  const group = page.getByRole("group", { name: `Vote on ${title}` });
  await group.getByRole("button", { name: "Upvote" }).click();
  await expect(group.getByRole("button", { name: "Remove upvote" })).toHaveAttribute("aria-pressed", "true");
  await expect(group.getByLabel("Score 1")).toBeVisible();
  await page.reload();
  await expect(group.getByRole("button", { name: "Remove upvote" })).toHaveAttribute("aria-pressed", "true");

  // Change to a downvote, then remove it.
  await group.getByRole("button", { name: "Downvote" }).click();
  await expect(group.getByLabel("Score -1")).toBeVisible();
  await page.reload();
  await group.getByRole("button", { name: "Remove downvote" }).click();
  await expect(group.getByLabel("Score 0")).toBeVisible();
  await page.reload();
  await expect(group.getByRole("button", { name: "Upvote" })).toHaveAttribute("aria-pressed", "false");

  const reply = `Anonymous reply ${uniq()}`;
  await page.getByLabel("Add an anonymous reply").fill(reply);
  await page.getByRole("button", { name: "Reply anonymously" }).first().click();
  await expect(page.getByText(reply)).toBeVisible();

  // Nested reply
  const nested = `Nested reply ${uniq()}`;
  await page.getByRole("button", { name: "Reply", exact: true }).first().click();
  await page.getByLabel("Your reply").first().fill(nested);
  await page.getByRole("button", { name: "Reply anonymously" }).nth(1).click();
  await expect(page.getByText(nested)).toBeVisible();

  // Report the post
  await page.getByRole("link", { name: "Report" }).first().click();
  await page.getByLabel(/Spam or manipulation/).check();
  await page.getByRole("button", { name: "Submit report" }).click();
  await expect(page.getByText("Thanks. Moderators will review this report.")).toBeVisible();
});

test("validation errors are shown clearly", async ({ page }) => {
  await page.goto(`${IU}/new`);
  await page.getByLabel("Title").fill("hey");
  await page.getByRole("button", { name: "Post anonymously" }).click();
  await expect(page.getByText(/Title needs at least 5 characters/)).toBeVisible();
});

test("a failed submit keeps what the user typed", async ({ page }) => {
  await page.goto(`${IU}/new`);
  await page.getByLabel("Title").fill("hey");
  await page.getByLabel("Body").fill("This text must survive a failed submit.");
  await page.getByRole("button", { name: "Post anonymously" }).click();
  await expect(page.getByText(/Title needs at least 5 characters/)).toBeVisible();
  await expect(page.getByLabel("Title")).toHaveValue("hey");
  await expect(page.getByLabel("Body")).toHaveValue("This text must survive a failed submit.");
});

test("a write without a session cookie is refused", async ({ browser }) => {
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  await page.goto(`${IU}/new`);
  await ctx.clearCookies();
  await page.getByLabel("Title").fill(`No cookie ${uniq()}`);
  await page.getByLabel("Body").fill("Should be refused");
  await page.getByRole("button", { name: "Post anonymously" }).click();
  await expect(page.getByText(/session expired/i)).toBeVisible();
  await ctx.close();
});
