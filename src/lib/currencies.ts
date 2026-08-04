export const CURRENCIES = [
  { code: "USD", name: "US Dollar" },
  { code: "EUR", name: "Euro" },
  { code: "GBP", name: "British Pound" },
  { code: "AED", name: "UAE Dirham" },
  { code: "INR", name: "Indian Rupee" },
] as const;

export function currencyOptions(current?: string) {
  if (!current || CURRENCIES.some(({ code }) => code === current)) return CURRENCIES;
  return [...CURRENCIES, { code: current, name: "Custom currency" }];
}
