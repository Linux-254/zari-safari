export type CurrencyCode = 'KES' | 'USD';

const KES_PER_USD = 129;

export function parseKesAmount(price?: string | null): number | null {
  if (!price) return null;
  const digits = price.replace(/[^0-9]/g, '');
  if (!digits) return null;
  const num = Number(digits);
  return Number.isFinite(num) && num > 0 ? num : null;
}

export function formatSafariPrice(
  price: string | undefined | null,
  currency: CurrencyCode,
  priceUnit?: string | null
): string {
  if (!price) return 'Custom quote';
  const unitSuffix = priceUnit ? ` / ${priceUnit}` : '';
  if (currency === 'KES') {
    return `From ${price}${unitSuffix}`;
  }
  const kes = parseKesAmount(price);
  if (!kes) return `From ${price}${unitSuffix}`;
  const usd = Math.max(10, Math.round(kes / KES_PER_USD / 5) * 5);
  return `Approx. $${usd.toLocaleString('en-US')}${unitSuffix}`;
}

export function formatPackageRate(
  kesAmount: number | null | undefined,
  fallbackNote: string | undefined,
  currency: CurrencyCode
): string {
  if (!kesAmount) return fallbackNote || 'Ask us';
  if (currency === 'KES') {
    return `Ksh ${kesAmount.toLocaleString('en-KE')}`;
  }
  const usd = Math.max(10, Math.round(kesAmount / KES_PER_USD / 5) * 5);
  return `~$${usd.toLocaleString('en-US')}`;
}
