import { expect, test } from "@playwright/test";
import {
  calculateBillingSummary,
  parseCurrency,
  roundCurrency,
} from "../../utils/billingCalculator";

test.describe("Billing currency math boundary checks", () => {
  test("resolves binary floating point drift during addition", () => {
    expect(roundCurrency(0.1 + 0.2)).toBe(0.3);
    expect(roundCurrency(19.99 + 9.99 + 15.99)).toBe(45.97);
  });

  test("rounds half cent tax values upward accurately", () => {
    expect(roundCurrency(0.805)).toBe(0.81);
    const summary = calculateBillingSummary([10.06], 0.08);
    expect(summary.itemTotal).toBe(10.06);
    expect(summary.tax).toBe(0.8);
    expect(summary.total).toBe(10.86);
  });

  test("handles zero item list with zero totals", () => {
    const summary = calculateBillingSummary([]);
    expect(summary).toEqual({ itemTotal: 0, tax: 0, total: 0 });
  });

  test("parses formatted price labels while rejecting non numeric text", () => {
    expect(parseCurrency("Item total: $39.98")).toBe(39.98);
    expect(() => parseCurrency("No currency value")).toThrow("Invalid currency string");
  });
});
