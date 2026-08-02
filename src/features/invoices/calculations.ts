import type { InvoiceItemCalculationInput, InvoiceItemTotals, InvoiceTotals } from "./types";

const QUANTITY_SCALE = 10_000n;
const RATE_SCALE = 1_000_000n; // 100.0000% equals 1,000,000 rate units.
function divideRounded(value: bigint, divisor: bigint): bigint { return (value + divisor / 2n) / divisor; }
function parseScaled(value: string, decimalPlaces: number): bigint { const normalized = value.trim(); if (!/^\d+(?:\.\d+)?$/.test(normalized)) throw new Error("Value must be a non-negative decimal"); const [whole, fraction = ""] = normalized.split("."); if (fraction.length > decimalPlaces) throw new Error(`Value supports up to ${decimalPlaces} decimal places`); return BigInt(whole) * 10n ** BigInt(decimalPlaces) + BigInt(fraction.padEnd(decimalPlaces, "0") || "0"); }
function clamp(value: bigint, min: bigint, max: bigint): bigint { return value < min ? min : value > max ? max : value; }

export function calculateItemSubtotal(input: Pick<InvoiceItemCalculationInput, "quantity" | "unitPriceMinor">): bigint { if (input.unitPriceMinor < 0n) throw new Error("Unit price cannot be negative"); return divideRounded(input.unitPriceMinor * parseScaled(input.quantity, 4), QUANTITY_SCALE); }
export function calculateItemDiscount(subtotalMinor: bigint, discount?: InvoiceItemCalculationInput["discount"]): bigint { if (!discount) return 0n; if (discount.type === "fixed") return clamp(discount.valueMinor, 0n, subtotalMinor); const rate = clamp(parseScaled(discount.value, 4), 0n, 100n * 10_000n); return clamp(divideRounded(subtotalMinor * rate, RATE_SCALE), 0n, subtotalMinor); }
export function calculateItemTax(taxableMinor: bigint, taxPercentage: string): bigint { const rate = parseScaled(taxPercentage, 4); return divideRounded((taxableMinor < 0n ? 0n : taxableMinor) * rate, RATE_SCALE); }
export function calculateItemTotal(input: InvoiceItemCalculationInput): InvoiceItemTotals { const subtotalMinor = calculateItemSubtotal(input); const discountMinor = calculateItemDiscount(subtotalMinor, input.discount); const taxableMinor = subtotalMinor - discountMinor; const taxMinor = calculateItemTax(taxableMinor, input.taxPercentage); return { subtotalMinor, discountMinor, taxMinor, totalMinor: taxableMinor + taxMinor }; }
export function calculateInvoiceTotals(items: readonly InvoiceItemTotals[]): InvoiceTotals { return items.reduce<InvoiceTotals>((total, item) => ({ subtotalMinor: total.subtotalMinor + item.subtotalMinor, discountMinor: total.discountMinor + item.discountMinor, taxMinor: total.taxMinor + item.taxMinor, grandTotalMinor: total.grandTotalMinor + item.totalMinor }), { subtotalMinor: 0n, discountMinor: 0n, taxMinor: 0n, grandTotalMinor: 0n }); }
export const calculateInvoiceSubtotal = (items: readonly InvoiceItemTotals[]) => calculateInvoiceTotals(items).subtotalMinor;
export const calculateInvoiceDiscountTotal = (items: readonly InvoiceItemTotals[]) => calculateInvoiceTotals(items).discountMinor;
export const calculateInvoiceTaxTotal = (items: readonly InvoiceItemTotals[]) => calculateInvoiceTotals(items).taxMinor;
export const calculateInvoiceGrandTotal = (items: readonly InvoiceItemTotals[]) => calculateInvoiceTotals(items).grandTotalMinor;
