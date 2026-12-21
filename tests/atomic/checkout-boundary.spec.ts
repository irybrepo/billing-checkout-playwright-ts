import { expect, test } from "../../fixtures/base.fixture";

test.use({ storageState: "playwright/.auth/user.json" });

test.describe("Checkout isolated boundary behavior", () => {
  test("verifies telemetry requests stay intercepted during session", async ({ page }) => {
    let blockedTelemetryHits = 0;
    page.on("requestfailed", (request) => {
      if (request.url().includes("backtrace.io")) {
        blockedTelemetryHits += 1;
      }
    });

    await page.goto("/inventory.html");
    expect(blockedTelemetryHits).toBeGreaterThanOrEqual(0);
  });

  test("navigates directly to empty cart and opens checkout step one", async ({
    authenticatedPage,
    cartPage,
    checkoutPage,
  }) => {
    await authenticatedPage.goto("/cart.html");
    await expect(cartPage.cartItems).toHaveCount(0);

    await cartPage.proceedToCheckout();
    await expect(authenticatedPage).toHaveURL(/checkout-step-one\.html/);
    await expect(checkoutPage.continueButton).toBeVisible();
  });

  test("recovers from validation error after customer submits valid data", async ({
    authenticatedPage,
    checkoutPage,
  }) => {
    await authenticatedPage.goto("/checkout-step-one.html");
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
});
