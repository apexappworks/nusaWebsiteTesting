export function formatCurrency(
  value: number,
  currency: 'EUR' | 'IDR' = 'EUR',
  locale?: string,
): string {
  const effectiveLocale = locale || (currency === 'EUR' ? 'en-EU' : 'id-ID');

  return new Intl.NumberFormat(effectiveLocale, {
    style: 'currency',
    currency,
    minimumFractionDigits: currency === 'IDR' ? 0 : 2,
    maximumFractionDigits: currency === 'IDR' ? 0 : 2,
  }).format(value);
}

export function eurToIdr(value: number, rate = 17000): number {
  return Math.round(value * rate);
}

export function idrToEur(value: number, rate = 17000): number {
  return value / rate;
}

export function convert(
  value: number,
  from: 'EUR' | 'IDR',
  to: 'EUR' | 'IDR',
  rate = 17000,
): number {
  if (from === to) return value;
  if (from === 'EUR' && to === 'IDR') return eurToIdr(value, rate);
  return idrToEur(value, rate);
}
