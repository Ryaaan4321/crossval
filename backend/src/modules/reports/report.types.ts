export interface ISummaryReport {
  documentCount: number;
  totalGrandTotal: number;
  totalTax: number;
  totalDiscount: number;
  from: Date;
  to: Date;
}