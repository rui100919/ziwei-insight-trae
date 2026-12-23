/** Only fixed, non-identifying diagnostic categories may be sent to analytics. */
export type ChartValidationFailure = 'profile_required' | 'birth_date_invalid' | 'place_timezone_required' | 'city_not_selected';

export function chartValidationFailure(input: {
  mode: 'select' | 'new'; selectedId: string;
  birthDate: string; birthPlace: string; timezone: string; cityPicked: boolean; longitude: string;
}): ChartValidationFailure | null {
  if (input.mode === 'select') return input.selectedId ? null : 'profile_required';
  const match = /^\d{4}-\d{2}-\d{2}$/.test(input.birthDate);
  if (!match) return 'birth_date_invalid';
  const [year, month, day] = input.birthDate.split('-').map(Number);
  const leap = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  const maxDay = [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][month - 1] ?? 0;
  if (year < 1 || day < 1 || day > maxDay) return 'birth_date_invalid';
  if (!input.birthPlace.trim() || !input.timezone.trim()) return 'place_timezone_required';
  if (!input.cityPicked && input.longitude.trim() === '') return 'city_not_selected';
  return null;
}

const SAFE_ERRORS = [
  'NEED_LOGIN', 'FREE_USED', 'PAYMENT_REQUIRED', 'NEED_VERIFY', 'RATE_LIMITED',
  'INVALID_TIMEZONE', 'TIME_UNKNOWN', 'INVALID_LANGUAGE', 'INVALID_REQUEST',
  'INVALID_GENDER', 'PROFILE_NOT_FOUND', 'AI_FAILED', 'SERVER_ERROR', 'IDEMPOTENCY_KEY_REUSED',
] as const;

export function chartRequestFailure(error: unknown): string {
  // Never forward a server-provided arbitrary string; it could contain birth data or IDs.
  return SAFE_ERRORS.find((known) => known === error) ?? 'http_error';
}
