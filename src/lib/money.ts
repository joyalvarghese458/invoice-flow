const FALLBACK_MINOR_UNITS = 2;

export function currencyMinorUnits(currency: string, locale = "en"): number {
  try { return new Intl.NumberFormat(locale, { style: "currency", currency }).resolvedOptions().maximumFractionDigits ?? FALLBACK_MINOR_UNITS; }
  catch { return FALLBACK_MINOR_UNITS; }
}

export function decimalToMinorUnits(input: string, currency = "USD"): bigint {
  const value = input.trim().replaceAll(",", "");
  if (!/^[+-]?\d+(?:\.\d+)?$/.test(value)) throw new Error("Enter a valid decimal amount");
  const precision = currencyMinorUnits(currency); const negative = value.startsWith("-"); const unsigned = value.replace(/^[+-]/, "");
  const [whole, fraction = ""] = unsigned.split("."); const kept = fraction.slice(0, precision).padEnd(precision, "0"); const nextDigit = Number(fraction[precision] ?? "0");
  let minor = BigInt(whole) * 10n ** BigInt(precision) + BigInt(kept || "0"); if (nextDigit >= 5) minor += 1n;
  return negative ? -minor : minor;
}

export function minorUnitsToDecimal(minor: bigint, currency = "USD"): string {
  const precision = currencyMinorUnits(currency); const negative = minor < 0n; const absolute = negative ? -minor : minor; const divisor = 10n ** BigInt(precision);
  const whole = absolute / divisor; const fraction = (absolute % divisor).toString().padStart(precision, "0"); return `${negative ? "-" : ""}${whole}${precision ? `.${fraction}` : ""}`;
}

export function formatCurrency(minor: bigint, currency = "USD", locale = "en-US"): string {
  const precision = currencyMinorUnits(currency, locale);
  const divisor = 10n ** BigInt(precision);
  const whole = minor / divisor;
  const remainder = minor % divisor;
  const numericValue = Number(whole) + Number(remainder) / Number(divisor);
  if (!Number.isSafeInteger(Number(whole))) throw new Error("Amount is too large to format safely");
  return new Intl.NumberFormat(locale, { style: "currency", currency }).format(numericValue);
}
