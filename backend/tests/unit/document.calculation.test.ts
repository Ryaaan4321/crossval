import { calculateLineItem, calculateDocumentTotals, computeDocument } from '../../src/modules/documents/document.calculation.js';
import { describe, it, expect } from 'vitest';

describe('calculateLineItem - basic math', () => {
  it('computes subtotal as quantity * unitPrice with no discount/tax', () => {
    const li = calculateLineItem({ description: 'Widget', quantity: 3, unitPrice: 10 });
    expect(li.lineSubtotal).toBe(30);
    expect(li.discountAmount).toBe(0);
    expect(li.taxAmount).toBe(0);
    expect(li.lineTotal).toBe(30);
  });

  it('defaults taxPercent to 0 when omitted', () => {
    const li = calculateLineItem({ description: 'Widget', quantity: 1, unitPrice: 100 });
    expect(li.taxPercent).toBe(0);
  });
});

describe('calculateLineItem - fixed discount', () => {
  it('subtracts a fixed amount from the subtotal', () => {
    const li = calculateLineItem({
      description: 'Widget',
      quantity: 2,
      unitPrice: 50,
      discount: { type: 'fixed', value: 20 },
    });
    expect(li.lineSubtotal).toBe(100);
    expect(li.discountAmount).toBe(20);
    expect(li.lineTotal).toBe(80);
  });

  it('caps a fixed discount at the line subtotal (no negative totals)', () => {
    const li = calculateLineItem({
      description: 'Widget',
      quantity: 1,
      unitPrice: 10, 
      discount: { type: 'fixed', value: 500 },
    });
    expect(li.discountAmount).toBe(10);
    expect(li.lineTotal).toBe(0);
  });
});

describe('calculateLineItem - percent discount', () => {
  it('applies a percentage off the subtotal', () => {
    const li = calculateLineItem({
      description: 'Widget',
      quantity: 1,
      unitPrice: 200,
      discount: { type: 'percent', value: 25 },
    });
    expect(li.discountAmount).toBe(50);
    expect(li.lineTotal).toBe(150);
  });

  it('rejects a percent discount above 100', () => {
    expect(() =>
      calculateLineItem({
        description: 'Widget',
        quantity: 1,
        unitPrice: 100,
        discount: { type: 'percent', value: 101 },
      })
    ).toThrow(/discount percent/i);
  });

  it('rejects a negative percent discount', () => {
    expect(() =>
      calculateLineItem({
        description: 'Widget',
        quantity: 1,
        unitPrice: 100,
        discount: { type: 'percent', value: -5 },
      })
    ).toThrow(/discount percent/i);
  });
});

describe('calculateLineItem - tax ordering (tax after discount, per spec)', () => {
  it('applies tax to the discounted amount, not the raw subtotal', () => {
    const li = calculateLineItem({
      description: 'Widget',
      quantity: 1,
      unitPrice: 100,
      discount: { type: 'percent', value: 10 },
      taxPercent: 10,
    });
    expect(li.discountAmount).toBe(10);
    expect(li.taxAmount).toBe(9); 
    expect(li.lineTotal).toBe(99);
  });

  it('rejects tax percent above 100', () => {
    expect(() =>
      calculateLineItem({ description: 'Widget', quantity: 1, unitPrice: 100, taxPercent: 150 })
    ).toThrow(/tax percent/i);
  });

  it('rejects negative tax percent', () => {
    expect(() =>
      calculateLineItem({ description: 'Widget', quantity: 1, unitPrice: 100, taxPercent: -1 })
    ).toThrow(/tax percent/i);
  });
});

describe('calculateLineItem - input guards', () => {
  it('rejects quantity below 1', () => {
    expect(() =>
      calculateLineItem({ description: 'Widget', quantity: 0, unitPrice: 10 })
    ).toThrow(/quantity/i);
  });

  it('rejects negative unit price', () => {
    expect(() =>
      calculateLineItem({ description: 'Widget', quantity: 1, unitPrice: -1 })
    ).toThrow(/unit price/i);
  });
});

describe('calculateLineItem - rounding policy (round-per-line)', () => {
  it('rounds a repeating-decimal subtotal to 2dp at the line level', () => {
    const li = calculateLineItem({ description: 'Widget', quantity: 3, unitPrice: 3.333 });
    expect(li.lineSubtotal).toBe(10);
  });

  it('produces a discount amount rounded to 2dp for an awkward percentage', () => {
    const li = calculateLineItem({
      description: 'Widget',
      quantity: 1,
      unitPrice: 33.33,
      discount: { type: 'percent', value: 33 },
    });
    expect(li.discountAmount).toBe(11);
  });
});

describe('calculateDocumentTotals', () => {
  it('sums subtotal, discount, tax and grand total across line items', () => {
    const lineItems = [
      calculateLineItem({ description: 'A', quantity: 1, unitPrice: 100, taxPercent: 10 }),
      calculateLineItem({
        description: 'B',
        quantity: 2,
        unitPrice: 50,
        discount: { type: 'fixed', value: 10 },
        taxPercent: 5,
      }),
    ];
    const totals = calculateDocumentTotals(lineItems);
    expect(totals.subtotal).toBe(200);
    expect(totals.totalDiscount).toBe(10);
    expect(totals.totalTax).toBe(14.5);
    expect(totals.grandTotal).toBe(204.5);
  });

  it('returns all zeros for an empty line item list', () => {
    const totals = calculateDocumentTotals([]);
    expect(totals).toEqual({ subtotal: 0, totalDiscount: 0, totalTax: 0, grandTotal: 0 });
  });
});

describe('computeDocument', () => {
  it('wires calculateLineItem + calculateDocumentTotals together consistently', () => {
    const { lineItems, totals } = computeDocument([
      { description: 'A', quantity: 1, unitPrice: 100 },
      { description: 'B', quantity: 1, unitPrice: 50, discount: { type: 'percent', value: 50 } },
    ]);
    expect(lineItems).toHaveLength(2);
    expect(totals.grandTotal).toBe(lineItems.reduce((sum, li) => sum + li.lineTotal, 0));
  });

  it('propagates a per-line validation error so the caller can 400 it', () => {
    expect(() =>
      computeDocument([{ description: 'Bad', quantity: -1, unitPrice: 10 }])
    ).toThrow();
  });
});