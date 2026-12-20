import { expect, test } from "../fixtures/base.fixture";
import { calculateBillingSummary, roundCurrency } from "../utils/billingCalculator";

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

    await checkoutPage.fillCustomerInfo({ firstName: "Iryna", lastName: "", postalCode: "" });
    await checkoutPage.continueCheckout();
    await expect(checkoutPage.errorMessage).toContainText("Last Name is required");

    await checkoutPage.fillCustomerInfo({ firstName: "Iryna", lastName: "QA", postalCode: "" });
    await checkoutPage.continueCheckout();
    await expect(checkoutPage.errorMessage).toContainText("Postal Code is required");
  });

  test("verifies exact 8% tax rounding and completes order", async ({
    authenticatedPage,
    inventoryPage,
    cartPage,
    checkoutPage,
  }) => {
    await expect(authenticatedPage).toHaveURL(/inventory\.html/);
    const products = ["Sauce Labs Backpack", "Sauce Labs Bike Light", "Sauce Labs Bolt T-Shirt"];
    const capturedPrices: number[] = [];

    for (const product of products) {
      capturedPrices.push(await inventoryPage.addItemToCart(product));
    }

    await expect(inventoryPage.cartBadge).toHaveText(String(products.length));
    await inventoryPage.openCart();
    await expect(cartPage.cartItems).toHaveCount(products.length);

    await cartPage.proceedToCheckout();
    await checkoutPage.fillCustomerInfo({
      firstName: "Iryna",
      lastName: "QA",
      postalCode: "21000",
    });
    await checkoutPage.continueCheckout();

    const expected = calculateBillingSummary(capturedPrices);
    const displayed = await checkoutPage.getDisplayedBillingSummary();

    expect(displayed.itemTotal).toBe(expected.itemTotal);
    expect(displayed.tax).toBe(expected.tax);
    expect(displayed.total).toBe(expected.total);
    expect(roundCurrency(displayed.itemTotal + displayed.tax)).toBe(displayed.total);

    await checkoutPage.finishOrder();
    await expect(checkoutPage.completeHeader).toHaveText("Thank you for your order!");
  });
});
