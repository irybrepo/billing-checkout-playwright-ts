import { type Locator, type Page } from "@playwright/test";
import { parseCurrency } from "../utils/billingCalculator";

export class InventoryPage {
  readonly page: Page;
  readonly title: Locator;
  readonly cartBadge: Locator;
  readonly cartLink: Locator;

  constructor(page: Page) {
    this.page = page;
    this.title = page.locator('[data-test="title"]');
    this.cartBadge = page.locator('[data-test="shopping-cart-badge"]');
    this.cartLink = page.locator('[data-test="shopping-cart-link"]');
  }

  private itemCardByName(productName: string): Locator {
    return this.page.locator('[data-test="inventory-item"]').filter({
      has: this.page.locator('[data-test="inventory-item-name"]', { hasText: productName }),
    });
  }

  async addItemToCart(productName: string): Promise<number> {
    const card = this.itemCardByName(productName);
    const priceText = await card.locator('[data-test="inventory-item-price"]').innerText();
    await card.locator("button").click();
    return parseCurrency(priceText);
  }

  async openCart(): Promise<void> {
    await this.cartLink.click();
  }
}
