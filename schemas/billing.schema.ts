import { z } from "zod";

export const CurrencyCodeSchema = z.enum(["USD", "EUR"]);

export const BillingSummarySchema = z.object({
  itemTotal: z.number().nonnegative(),
  tax: z.number().nonnegative(),
  total: z.number().nonnegative(),
});

export const CustomerPayloadSchema = z.object({
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  postalCode: z.string().min(3),
});

export const CheckoutApiResponseSchema = z.object({
  orderId: z.string().regex(/^ORD-\d{6}$/),
  status: z.enum(["CONFIRMED", "PENDING", "DECLINED"]),
  currency: CurrencyCodeSchema,
  summary: BillingSummarySchema,
});

export type BillingSummaryContract = z.infer<typeof BillingSummarySchema>;
export type CustomerPayloadContract = z.infer<typeof CustomerPayloadSchema>;
export type CheckoutApiResponse = z.infer<typeof CheckoutApiResponseSchema>;
