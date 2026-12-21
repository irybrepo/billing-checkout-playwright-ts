import { expect, test } from "../fixtures/base.fixture";
import { calculateBillingSummary } from "../utils/billingCalculator";

test.use({ storageState: "playwright/.auth/user.json" });

test.describe("Checkout and billing calculations", () => {
  test("validates required customer fields", async ({
    authenticatedPage,
    inventoryPage,
    cartPage,
    checkoutPage,
  }) => {
    await expect(authenticatedPage).toHaveURL(/inventory\.html/);
    await inventoryPage.addItemToCart("Sauce Labs Backpack");
    await inventoryPage.openCart();

    await cartPage.proceedToCheckout();
    await checkoutPage.continueCheckout();
    await expect(checkoutPage.errorMessage).toContainText("First Name is required");

    await checkoutPage.fillCustomerInfo({
      firstName: "Iryna",
      lastName: "QA",
      postalCode: "21000",
    });
    await checkoutPage.continueCheckout();
    await expect(authenticatedPage).toHaveURL(/checkout-step-two\.html/);
  });

  test("verifies exact 8% tax rounding and completes order", async ({
    authenticatedPage,
    inventoryPage,
    cartPage,
    checkoutPage,
  }) => {
    await expect(authenticatedPage).toHaveURL(/inventory\.html/);

    const prices: number[] = [];
    prices.push(await inventoryPage.addItemToCart("Sauce Labs Backpack"));
    prices.push(await inventoryPage.addItemToCart("Sauce Labs Bike Light"));
    prices.push(await inventoryPage.addItemToCart("Sauce Labs Bolt T-Shirt"));

    await expect(inventoryPage.cartBadge).toHaveText("3");
    await inventoryPage.openCart();

    await expect(cartPage.cartItems).toHaveCount(3);
    await cartPage.proceedToCheckout();

    await checkoutPage.fillCustomerInfo({
      firstName: "Iryna",
      lastName: "QA",
      postalCode: "21000",
    });
    await checkoutPage.continueCheckout();

    const expectedSummary = calculateBillingSummary(prices, 0.08);
    const actualSummary = await checkoutPage.getDisplayedBillingSummary();

    expect(actualSummary).toEqual(expectedSummary);

    await checkoutPage.finishOrder();
    await expect(checkoutPage.completeHeader).toHaveText("Thank you for your order!");
  });
});
