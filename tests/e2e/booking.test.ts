import { test, expect } from "@playwright/test";

test.describe("booking flow", () => {
  test("homepage loads and hero CTA links to booking", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("h1")).toContainText("Old paths");
    await page.locator("section#hero a:has-text('Book a Session')").first().click({ force: true });
    await expect(page).toHaveURL(/.*\/booking/);
  });

  test("booking form enforces required fields", async ({ page }) => {
    await page.goto("/booking");

    // Try to submit empty form; browser validation should block it.
    await page.getByRole("button", { name: /Book|Proceed/ }).click();

    // The form should report invalid (required fields empty).
    const formValid = await page.evaluate(() => {
      const form = document.querySelector("form");
      return form ? form.checkValidity() : false;
    });
    expect(formValid).toBe(false);
  });

  test("booking form renders all required fields", async ({ page }) => {
    await page.goto("/booking");

    // All expected form controls are present.
    await expect(page.getByPlaceholder("Your name")).toBeVisible();
    await expect(page.getByPlaceholder("you@example.com")).toBeVisible();
    await expect(page.getByPlaceholder("+1 (555) 000-0000")).toBeVisible();
    await expect(
      page.locator('input[type="datetime-local"]')
    ).toBeVisible();
    await expect(page.getByPlaceholder("A few sentences about the working you have in mind…")).toBeVisible();
    await expect(page.locator('input[type="checkbox"]')).toBeVisible();
    await expect(
      page.getByRole("button", { name: /Book|Proceed/ })
    ).toBeVisible();
  });
});
