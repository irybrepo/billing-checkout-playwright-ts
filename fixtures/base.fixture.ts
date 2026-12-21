import { test as base, expect, type Page } from "@playwright/test";
import { CartPage } from "../pages/CartPage";
import { CheckoutPage } from "../pages/CheckoutPage";
import { InventoryPage } from "../pages/InventoryPage";
import { LoginPage } from "../pages/LoginPage";

export interface FrameworkFixtures {
  networkGuard: void;
  loginPage: LoginPage;
  inventoryPage: InventoryPage;
  cartPage: CartPage;
  checkoutPage: CheckoutPage;
  authenticatedPage: Page;
}

const BLOCKED_TELEMETRY_PATTERNS = [
  "**/events.backtrace.io/**",
  "**/https://google-analytics.com**",
];

export const test = base.extend<FrameworkFixtures>({
  networkGuard: [
    async ({ page }, use) => {
      for (const pattern of BLOCKED_TELEMETRY_PATTERNS) {
        await page.route(pattern, (route) => route.abort());
      }
      await use();
    },
    { auto: true },
  ],
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  inventoryPage: async ({ page }, use) => {
    await use(new InventoryPage(page));
  },
  cartPage: async ({ page }, use) => {
    await use(new CartPage(page));
  },
  checkoutPage: async ({ page }, use) => {
    await use(new CheckoutPage(page));
  },
  authenticatedPage: async ({ page }, use) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login(
      process.env.STANDARD_USER ?? "standard_user",
      process.env.USER_PASSWORD ?? "secret_sauce",
    );
    await expect(page).toHaveURL(/inventory\.html/);
    await use(page);
  },
});

export { expect };
