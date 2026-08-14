export type DocumentStatus = 'draft' | 'finalized';
export type DiscountType = 'fixed' | 'percent';

export interface IDiscount {
  type: DiscountType;
  value: number;
}

export interface ILineItemInput {
  description: string;
  quantity: number;
  unitPrice: number;
  discount?: IDiscount;
  taxPercent?: number;
}

export interface ILineItem extends ILineItemInput {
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
  _id: string;
  title: string;
  customer: string;
  issueDate: string;
  status: DocumentStatus;
  lineItems: ILineItem[];
  totals: IDocumentTotals;
  createdAt: string;
  updatedAt: string;
}

export interface ISummaryReport {
  documentCount: number;
  totalGrandTotal: number;
  totalTax: number;
  totalDiscount: number;
  from: string;
  to: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  details?:string;
}