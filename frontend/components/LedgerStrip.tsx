import type { IDocumentTotals } from '@/lib/type'

interface LedgerStripProps {
  totals: IDocumentTotals;
  currency?: string;
}

const fmt = (n: number, currency: string) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency, currencyDisplay: 'narrowSymbol' }).format(n);
export function LedgerStrip({ totals, currency = 'USD' }: LedgerStripProps) {
  const cells: Array<{ label: string; value: number; muted?: boolean }> = [
    { label: 'Subtotal', value: totals.subtotal, muted: true },
    { label: '\u2212 Discount', value: totals.totalDiscount, muted: true },
    { label: '+ Tax', value: totals.totalTax, muted: true },
  ];

  return (
    <div className="flex items-center gap-4 border-t border-border pt-3 text-xs">
      {cells.map((cell) => (
        <div key={cell.label} className="flex flex-col gap-0.5">
          <span className="text-muted">{cell.label}</span>
          <span className="tabular text-ink">{fmt(cell.value, currency)}</span>
        </div>
      ))}
      <div className="ml-auto flex flex-col items-end gap-0.5">
        <span className="text-muted">Total</span>
        <span className="tabular text-base font-medium text-accent">{fmt(totals.grandTotal, currency)}</span>
      </div>
    </div>
  );
}