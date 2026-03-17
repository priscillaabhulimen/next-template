import { expect, test } from "@playwright/test";

test.describe("Login flow", () => {
  test("shows validation errors on empty submit", async ({ page }) => {
    await page.goto("/login");
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(page.getByText("Invalid email address")).toBeVisible();
  });

  test("shows error on invalid credentials", async ({ page }) => {
    await page.goto("/login");
    await page.getByLabel("Email").fill("wrong@example.com");
    await page.getByLabel("Password").fill("wrongpassword");
    await page.getByRole("button", { name: "Sign in" }).click();
    // Adjust the error text to match what your backend returns
    await expect(page.getByRole("alert")).toBeVisible();
  });

  test("redirects authenticated users away from login", async ({ page }) => {
    // Set a fake cookie to simulate an authenticated session
    await page.context().addCookies([
      {
        name: "auth_token",
        value: "fake-token-for-test",
        domain: "localhost",
        path: "/",
      },
    ]);
    await page.goto("/login");
    await expect(page).toHaveURL("/dashboard");
  });
});
