import { Page } from "@playwright/test";

export class DashboardPage {
  constructor(readonly page: Page) {}

  async goto() {
    await this.page.goto("/dashboard");
  }

  async getWelcomeMessage() {
    return await this.page.textContent(".welcome-message");
  }

  async navigateToSettings() {
    await this.page.click('[data-testid="settings-link"]');
  }

  async logout() {
    await this.page.click('[data-testid="logout-button"]');
  }
}
