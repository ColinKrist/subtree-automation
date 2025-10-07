import {
  test,
  expect,
} from "../../tools/playwright-shared/src/fixtures/baseFixture";

test.describe("User Login", () => {
  test("should login successfully with valid credentials", async ({
    loginPage,
    dashboardPage,
  }) => {
    await loginPage.goto();
    await loginPage.login("test@example.com", "password123");

    await loginPage.assertLoggedIn();

    const welcomeMessage = await dashboardPage.getWelcomeMessage();
    expect(welcomeMessage).toContain("Welcome");
  });

  test("should show error with invalid credentials", async ({
    loginPage,
    page,
  }) => {
    await loginPage.goto();
    await loginPage.login("invalid@example.com", "wrongpassword");

    const errorMessage = await page.locator(".error-message").textContent();
    expect(errorMessage).toContain("Invalid credentials");
  });

  test("should logout successfully", async ({ loginPage, dashboardPage }) => {
    await loginPage.goto();
    await loginPage.login("test@example.com", "password123");
    await loginPage.assertLoggedIn();

    await dashboardPage.logout();

    await expect(dashboardPage.page).toHaveURL(/\/login/);
  });
});
