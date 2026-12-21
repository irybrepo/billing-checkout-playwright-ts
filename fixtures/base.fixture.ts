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
    await page.goto("/inventory.html");
    await expect(page).toHaveURL(/inventory\.html/);
    await use(page);
  },
});

export { expect };
