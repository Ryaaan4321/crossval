import { roundMoney,sumMoney } from '../../utils/money.js';
import type { ILineItem,IDocumentTotals,IDiscount } from './document.types.js';

export interface LineItemInput {
  description: string;
  quantity: number;
  unitPrice: number;
  discount?: IDiscount;
  taxPercent?: number;
}
export const calculateLineItem = (input: LineItemInput): ILineItem => {
  const { description, quantity, unitPrice, discount, taxPercent = 0 } = input;
  if (quantity < 1) {
    throw new Error('Quantity must be >= 1');
  }
  if (unitPrice < 0) {
    throw new Error('Unit price must be >= 0');
  }
  const lineSubtotal = roundMoney(quantity * unitPrice);
  let discountAmount = 0;
  if (discount) {
    if (discount.type === 'fixed') {
      discountAmount = roundMoney(discount.value);
      if (discountAmount > lineSubtotal) {
        discountAmount = lineSubtotal;
      }
    } else if (discount.type === 'percent') {
      if (discount.value < 0 || discount.value > 100) {
        throw new Error('Discount percent must be between 0 and 100');
      }
      discountAmount = roundMoney(lineSubtotal * (discount.value / 100));
    }
  }
  const discountedAmount = roundMoney(lineSubtotal - discountAmount);
  if (taxPercent < 0 || taxPercent > 100) {
    throw new Error('Tax percent must be between 0 and 100');
  }
  const taxAmount = roundMoney(discountedAmount * (taxPercent / 100));
  const lineTotal = roundMoney(discountedAmount + taxAmount);
  return {
    description,
    quantity,
    unitPrice,
    discount,
    taxPercent,
    lineSubtotal,
    discountAmount,
    taxAmount,
    lineTotal,
  };
};
export const calculateDocumentTotals = (lineItems: ILineItem[]): IDocumentTotals => {
  return {
    subtotal: sumMoney(lineItems.map((li) => li.lineSubtotal)),
    totalDiscount: sumMoney(lineItems.map((li) => li.discountAmount)),
    totalTax: sumMoney(lineItems.map((li) => li.taxAmount)),
    grandTotal: sumMoney(lineItems.map((li) => li.lineTotal)),
  };
};
export const computeDocument = (
  lineItemInputs: LineItemInput[]
): { lineItems: ILineItem[]; totals: IDocumentTotals } => {
  const lineItems = lineItemInputs.map(calculateLineItem);
  const totals = calculateDocumentTotals(lineItems);
  return { lineItems, totals };
};