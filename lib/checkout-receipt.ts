/** Format the customer charge without confusing it with the order's USD ledger value. */
export function formatChargedTotal(quote: unknown, locale: string): string | null {
  if (!quote || typeof quote !== 'object') return null;
  const { chargeCurrency, chargeTotalMinor } = quote as Record<string, unknown>;
  if (typeof chargeCurrency !== 'string' || !/^[A-Z]{3}$/.test(chargeCurrency) ||
      typeof chargeTotalMinor !== 'number' || !Number.isSafeInteger(chargeTotalMinor) || chargeTotalMinor < 0) return null;
  const currency = new Intl.NumberFormat(locale, { style: 'currency', currency: chargeCurrency, currencyDisplay: 'code' });
  const digits = currency.resolvedOptions().maximumFractionDigits ?? 2;
  return currency.format(chargeTotalMinor / 10 ** digits);
}
