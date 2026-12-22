/** Configure the currency selector only; never fix billing_currency or billing country. */
export function dodoCheckoutFlags(input: {
  automaticCurrencyOnly: boolean;
  merchantPaysFx: boolean;
}): { allow_currency_selection?: false; allow_discount_code?: false } | undefined {
  if (!input.automaticCurrencyOnly && !input.merchantPaysFx) return undefined;
  return {
    ...(input.automaticCurrencyOnly ? { allow_currency_selection: false as const } : {}),
    ...(input.merchantPaysFx ? { allow_discount_code: false as const } : {}),
  };
}
