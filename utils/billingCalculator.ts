export interface BillingSummary {
  itemTotal: number;
  tax: number;
  total: number;
}

const TAX_RATE = 0.08;

export function roundCurrency(amount: number): number {
  return Math.round((amount + Number.EPSILON) * 100) / 100;
}

export function parseCurrency(rawText: string): number {
  const match = rawText.match(/-?\d+(?:\.\d+)?/);
  if (!match) {
    throw new Error(`Invalid currency string: "${rawText}"`);
  }
  return roundCurrency(Number.parseFloat(match[0]));
}

export function calculateBillingSummary(
  itemPrices: readonly number[],
  taxRate: number = TAX_RATE,
): BillingSummary {
  const itemTotal = roundCurrency(itemPrices.reduce((sum, price) => sum + price, 0));
  const tax = roundCurrency(itemTotal * taxRate);
  const total = roundCurrency(itemTotal + tax);
  return { itemTotal, tax, total };
}
