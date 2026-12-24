import { expect, test } from "@playwright/test";

test("home page renders 3 starting points and navigates cleanly", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "plain-language guide",
  );
  await expect(page.getByText("1. Learn about the GRE")).toBeVisible();
  await expect(page.getByText("2. Find my universities")).toBeVisible();
  await expect(page.getByText("3. Plan my loan")).toBeVisible();
});

test("recommender wizard produces grouped results and share link works in fresh session", async ({
  page,
  context,
}) => {
  await page.goto("/recommender");
  await expect(page.getByText("Step 1 of 5")).toBeVisible();
  await page.getByRole("button", { name: "Next" }).click();
  await expect(page.getByText("Step 2 of 5")).toBeVisible();
  await page.getByRole("button", { name: "Next" }).click();
  await expect(page.getByText("Step 3 of 5")).toBeVisible();
  await page.getByRole("button", { name: "Next" }).click();
  await expect(page.getByText("Step 4 of 5")).toBeVisible();
  await page.getByRole("button", { name: "Next" }).click();
  await expect(page.getByText("Step 5 of 5")).toBeVisible();
  await page.getByRole("button", { name: "See my recommendations" }).click();

  await expect(page.getByText(/matching programs found/i)).toBeVisible();
  await expect(
    page.getByRole("region", { name: "Ambitious recommendations" }),
  ).toBeVisible();
  await expect(
    page.getByRole("region", { name: "Target recommendations" }),
  ).toBeVisible();

  await page.getByRole("button", { name: "Copy shareable link" }).click();
  const shareUrl = page.url();
  expect(shareUrl).toContain("#state=");

  const freshPage = await context.newPage();
  await freshPage.goto(shareUrl);
  await expect(freshPage.getByText(/matching programs found/i)).toBeVisible();
  await freshPage.close();
});

test("compare page displays 3 universities side by side", async ({ page }) => {
  await page.goto(
    "/compare?slugs=gatech-ms-computer-science,tum-msc-informatics,tcd-msc-cs",
  );
  await expect(page.getByText("Georgia Institute of Technology")).toBeVisible();
  await expect(page.getByText("Technical University of Munich")).toBeVisible();
  await expect(page.getByText("Trinity College Dublin")).toBeVisible();
});

test("loan calculator computes EMI dynamically", async ({ page }) => {
  await page.goto("/loans");
  const emiOutput = page.getByTestId("emi-output");
  await expect(emiOutput).toBeVisible();
  const initialText = await emiOutput.textContent();
  await page.locator("#loan-principal").fill("5000000");
  await expect(emiOutput).not.toHaveText(initialText ?? "");
});

test("study plan generator switches to 12 weeks", async ({ page }) => {
  await page.goto("/study-plan");
  await page.getByRole("button", { name: "12 weeks" }).click();
  await expect(page.getByText("12-Week Plan")).toBeVisible();
  await expect(page.getByText("Week 12")).toBeVisible();
});
