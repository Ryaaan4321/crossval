import type { IDocument } from './type';

export function exportDocumentsToCSV(docs: IDocument[], filename = 'CrossVal_Documents.csv') {
  const headers = [
    'Document ID',
    'Title',
    'Customer',
    'Issue Date',
    'Status',
    'Subtotal',
    'Total Discount',
    'Total Tax',
    'Grand Total',
  ];

  const rows = docs.map((doc) => {
    const totals = doc.totals || { subtotal: 0, totalDiscount: 0, totalTax: 0, grandTotal: 0 };
    return [
      `INV-${doc._id.slice(-8).toUpperCase()}`,
      `"${(doc.title || '').replace(/"/g, '""')}"`,
      `"${(doc.customer || '').replace(/"/g, '""')}"`,
      doc.issueDate,
      doc.status,
      totals.subtotal.toFixed(2),
      totals.totalDiscount.toFixed(2),
      totals.totalTax.toFixed(2),
      totals.grandTotal.toFixed(2),
    ];
  });

  const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
