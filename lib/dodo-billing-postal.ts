// Dodo sandbox verified that these billing countries accept an explicit empty
// ZIP with a pre-confirmed, immutable local-currency quote. Do not send a
// fabricated postcode or omit the property (omitting it was rejected for HK).
export function requiresDodoPostalCode(country: string): boolean {
  return country !== 'HK' && country !== 'AE';
}

export function normalizeDodoPostalCode(country: string, input: unknown): string | null {
  if (!/^[A-Z]{2}$/.test(country)) return null;
  if (!requiresDodoPostalCode(country)) return '';
  if (typeof input !== 'string') return null;
  const postal = input.trim();
  return /^[A-Z0-9][A-Z0-9 -]{0,15}$/i.test(postal) ? postal : null;
}
