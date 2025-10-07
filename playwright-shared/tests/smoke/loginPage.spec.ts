import { test, expect } from "../../src/fixtures/baseFixture";

test.describe("LoginPage - Smoke Tests", () => {
  test("should navigate to login page", async ({ loginPage }) => {
    await loginPage.goto();
    await expect(loginPage.page).toHaveURL(/\/login/);
  });

  test("should display login form elements", async ({ loginPage }) => {
    await loginPage.goto();
    await expect(loginPage.page.locator("#username")).toBeVisible();
    await expect(loginPage.page.locator("#password")).toBeVisible();
    await expect(loginPage.page.locator("button[type=submit]")).toBeVisible();
  });

  test("should accept username and password input", async ({ loginPage }) => {
    await loginPage.goto();
    await loginPage.page.fill("#username", "testuser");
    await loginPage.page.fill("#password", "testpass");

    const username = await loginPage.page.inputValue("#username");
    const password = await loginPage.page.inputValue("#password");

    expect(username).toBe("testuser");
    expect(password).toBe("testpass");
  });
});
