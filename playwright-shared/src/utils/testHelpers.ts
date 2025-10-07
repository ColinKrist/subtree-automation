import { Page } from "@playwright/test";

export async function waitForNetworkIdle(page: Page, timeout = 5000) {
  await page.waitForLoadState("networkidle", { timeout });
}

export async function clearAllCookies(page: Page) {
  await page.context().clearCookies();
}

export async function takeFullPageScreenshot(page: Page, name: string) {
  await page.screenshot({ path: `screenshots/${name}.png`, fullPage: true });
}

export function generateTestEmail(prefix = "test") {
  const timestamp = Date.now();
  return `${prefix}+${timestamp}@example.com`;
}

export function generateRandomString(length = 10) {
  return Math.random()
    .toString(36)
    .substring(2, length + 2);
}
