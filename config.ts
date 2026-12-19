import "server-only";

import { formatDate, generateInvoiceNumber } from "@/lib/helpers";

export class BillingConfigError extends Error {}

function requiredEnv(name: string): string {
  const value = process.env[name];
  if (!value?.trim()) {
    throw new BillingConfigError(`${name} is required`);
  }
  return value;
}

function billingNumber(name: string, minimum: number): number {
  const value = Number(requiredEnv(name));
  if (!Number.isFinite(value) || value < minimum) {
    throw new BillingConfigError(`${name} must be a number of at least ${minimum}`);
  }
  return value;
}

interface InvoiceItem {
  name: string;
  quantity: number;
  unit_cost: number;
  description?: string;
}

export interface BillingOverrides {
  to?: string;
  clientEmail?: string;
  cc?: string;
  items?: InvoiceItem[];
  notes?: string;
}

export function getBillingData(overrides: BillingOverrides) {
  const date = formatDate(new Date());
  return {
    clientEmail: overrides.clientEmail || requiredEnv("BILLING_CLIENT_EMAIL"),
    cc: overrides.cc || process.env.BILLING_CC,
    invoice: {
      logo: process.env.BILLING_LOGO ?? "",
      from: requiredEnv("BILLING_FROM"),
      to: overrides.to || requiredEnv("BILLING_TO"),
      currency: requiredEnv("BILLING_CURRENCY"),
      number: generateInvoiceNumber(),
      date,
      due_date: date,
      items: overrides.items || [
        {
          name: requiredEnv("BILLING_ITEM_NAME"),
          quantity: billingNumber("BILLING_ITEM_QUANTITY", 1),
          unit_cost: billingNumber("BILLING_ITEM_UNIT_COST", 0),
          description: process.env.BILLING_ITEM_DESCRIPTION ?? "",
        },
      ],
      notes: overrides.notes || requiredEnv("BILLING_NOTES"),
    },
  };
}
