export type CurrencyCode = 'USD' | 'EUR' | 'GBP' | 'INR';

export const CURRENCIES: { code: CurrencyCode; label: string; symbol: string; rateFromUSD: number }[] = [
  { code: 'USD', label: 'USD ($)', symbol: '$', rateFromUSD: 1.0 },
  { code: 'EUR', label: 'EUR (€)', symbol: '€', rateFromUSD: 0.92 },
  { code: 'GBP', label: 'GBP (£)', symbol: '£', rateFromUSD: 0.79 },
  { code: 'INR', label: 'INR (₹)', symbol: '₹', rateFromUSD: 83.5 },
];

export const EXCHANGE_RATES: Record<CurrencyCode, number> = {
  USD: 1.0,
  EUR: 0.92,
  GBP: 0.79,
  INR: 83.5,
};

export function formatMoney(amountInUSD: number, targetCurrency: CurrencyCode = 'USD'): string {
  const rate = EXCHANGE_RATES[targetCurrency] || 1.0;
  const converted = amountInUSD * rate;

  const symbolMap: Record<CurrencyCode, string> = {
    USD: '$',
    EUR: '€',
    GBP: '£',
    INR: '₹',
  };

  const formatted = converted.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  return `${symbolMap[targetCurrency]}${formatted}`;
}
