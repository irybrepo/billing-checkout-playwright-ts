import { expect, test } from "../../fixtures/base.fixture";
import {
  BillingSummarySchema,
  CheckoutApiResponseSchema,
  CustomerPayloadSchema,
} from "../../schemas/billing.schema";
import { calculateBillingSummary } from "../../utils/billingCalculator";

test.describe("Billing runtime contract validation with Zod", () => {
  test("validates calculated billing summary against runtime schema", () => {
    const summary = calculateBillingSummary([29.99, 9.99], 0.08);
    const parsed = BillingSummarySchema.parse(summary);

    expect(parsed.itemTotal).toBe(39.98);
    expect(parsed.tax).toBe(3.2);
    expect(parsed.total).toBe(43.18);
  });

  test("validates customer checkout input payload before submission", () => {
    const validCustomer = {
      firstName: "Iryna",
      lastName: "QA",
      postalCode: "21000",
    };

    expect(() => CustomerPayloadSchema.parse(validCustomer)).not.toThrow();
    expect(() =>
      CustomerPayloadSchema.parse({ firstName: "", lastName: "QA", postalCode: "21" }),
    ).toThrow();
  });

  test("validates mocked checkout API response status with JSON contract", async ({ page }) => {
    const mockEndpoint = "**/api/v1/checkout/confirm";

    await page.route(mockEndpoint, async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          orderId: "ORD-104829",
          status: "CONFIRMED",
          currency: "USD",
          summary: {
            itemTotal: 39.98,
            tax: 3.2,
            total: 43.18,
          },
        }),
      });
    });

    await page.goto("/");
    const apiResult = await page.evaluate(async () => {
      const response = await fetch("/api/v1/checkout/confirm", { method: "POST" });
      return { status: response.status, body: (await response.json()) as unknown };
    });

    expect(apiResult.status).toBe(200);
    const contractData = CheckoutApiResponseSchema.parse(apiResult.body);
    expect(contractData.orderId).toBe("ORD-104829");
    expect(contractData.summary.total).toBe(43.18);
  });

  test("rejects malformed checkout API payload with stringified price field", async ({ page }) => {
    const mockEndpoint = "**/api/v1/checkout/confirm";

    await page.route(mockEndpoint, async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          orderId: "ORD-104829",
          status: "CONFIRMED",
          currency: "USD",
          summary: {
            itemTotal: "39.98",
            tax: 3.2,
            total: 43.18,
          },
        }),
      });
    });

    await page.goto("/");
    const apiResult = await page.evaluate(async () => {
      const response = await fetch("/api/v1/checkout/confirm", { method: "POST" });
      return { status: response.status, body: (await response.json()) as unknown };
    });

    expect(apiResult.status).toBe(200);
    const validation = CheckoutApiResponseSchema.safeParse(apiResult.body);
    expect(validation.success).toBe(false);
  });
});
