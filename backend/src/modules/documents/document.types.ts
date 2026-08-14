import { Types } from 'mongoose';

export type DocumentStatus = 'draft' | 'finalized';
export type DiscountType = 'fixed' | 'percent';

export interface IDiscount {
  type: DiscountType;
  value: number;
}
export interface ILineItem {
  description: string;
  quantity: number;
  unitPrice: number;
  discount?: IDiscount;
  taxPercent?: number;
  lineSubtotal: number;
  discountAmount: number;
  taxAmount: number;
  lineTotal: number;
}
export interface IDocumentTotals {
  subtotal: number;
  totalDiscount: number;
  totalTax: number;
  grandTotal: number;
}
export interface IDocument {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  title: string;
  customer: string;
  issueDate: Date;
  status: DocumentStatus;
  lineItems: ILineItem[];
  totals: IDocumentTotals;
  createdAt: Date;
  updatedAt: Date;
}