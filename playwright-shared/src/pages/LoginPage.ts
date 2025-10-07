import { Page } from "@playwright/test";

export class LoginPage {
  constructor(readonly page: Page) {}

  async goto() {
    await this.page.goto("/login");
  }

  async login(username: string, password: string) {
    await this.page.fill("#username", username);
    await this.page.fill("#password", password);
    await this.page.click("button[type=submit]");
  }

  async loginWithMFA(username: string, password: string, mfaCode: string) {
    await this.login(username, password);
    await this.page.waitForSelector("#mfa-code");
    await this.page.fill("#mfa-code", mfaCode);
    await this.page.click("#verify-mfa");
  }

  async assertLoggedIn() {
    await this.page.waitForURL("/dashboard");
  }
}
