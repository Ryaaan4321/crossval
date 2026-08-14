import type { ILineItemInput } from './type';

function round2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

export function parseLineItemsCSV(rawCsvText: string): { items: ILineItemInput[]; error?: string } {
  if (!rawCsvText || typeof rawCsvText !== 'string') {
    return { items: [], error: 'Empty or invalid file content.' };
  }

  if (rawCsvText.startsWith('PK\x03\x04')) {
    return {
      items: [],
      error: 'This file appears to be a binary Excel (.xlsx) file. Please export or save your file as a standard CSV (.csv) first.',
    };
  }

  const cleanText = rawCsvText
    .replace(/^\uFEFF/, '')
    .replace(/\0/g, '')
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n');

  const lines = cleanText
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length === 0) {
    return { items: [], error: 'CSV file is empty.' };
  }

  const sampleLine = lines[0];
  const delimiter = detectDelimiter(sampleLine);

  const headerRowRaw = parseCSVRow(lines[0], delimiter);
  const headerRow = headerRowRaw.map((h) => h.toLowerCase().replace(/[^a-z0-9%]/g, ''));

  let descIdx = headerRow.findIndex((h) => h.includes('desc') || h.includes('item') || h.includes('name') || h.includes('title'));
  let qtyIdx = headerRow.findIndex((h) => h.includes('qty') || h.includes('quant') || h.includes('count'));
  let priceIdx = headerRow.findIndex((h) => h.includes('price') || h.includes('rate') || h.includes('cost') || h.includes('unit'));
  let discTypeIdx = headerRow.findIndex((h) => h.includes('disctype') || h.includes('discounttype'));
  let discValIdx = headerRow.findIndex((h) => h.includes('discval') || h.includes('discountvalue') || h.includes('discount') || h.includes('disc') || h.includes('off'));
  let taxIdx = headerRow.findIndex((h) => h.includes('tax') || h.includes('vat') || h.includes('gst'));

  let startIndex = 1;
  const isHeaderValid = descIdx !== -1 || qtyIdx !== -1 || priceIdx !== -1;

  if (!isHeaderValid) {
    startIndex = 0;
    descIdx = 0;
    qtyIdx = 1;
    priceIdx = 2;
    discTypeIdx = 3;
    discValIdx = 4;
    taxIdx = 5;
  } else {
    if (descIdx === -1) descIdx = 0;
    if (qtyIdx === -1) qtyIdx = 1;
    if (priceIdx === -1) priceIdx = 2;
  }

  const items: ILineItemInput[] = [];

  for (let i = startIndex; i < lines.length; i++) {
    const row = parseCSVRow(lines[i], delimiter);
    if (row.length === 0 || (row.length === 1 && !row[0])) continue;

    const rawDesc = row[descIdx] || `Item #${items.length + 1}`;
    const description = rawDesc.trim();

    const rawQty = row[qtyIdx] ? row[qtyIdx].replace(/[^0-9.]/g, '') : '1';
    const quantity = Math.max(1, parseInt(rawQty, 10) || 1);

    const rawPrice = row[priceIdx] ? row[priceIdx].replace(/[^0-9.]/g, '') : '0';
    const parsedPrice = parseFloat(rawPrice);
    const unitPrice = !isNaN(parsedPrice) && parsedPrice >= 0 ? round2(parsedPrice) : 0;

    let discount: { type: 'fixed' | 'percent'; value: number } | undefined = undefined;

    const rawDiscTypeCell = discTypeIdx !== -1 && row[discTypeIdx] ? row[discTypeIdx].toLowerCase().trim() : '';
    const rawDiscValCell = discValIdx !== -1 && row[discValIdx] ? row[discValIdx].trim() : '';

    if (rawDiscTypeCell || rawDiscValCell) {
      if (rawDiscTypeCell === 'fixed' || rawDiscTypeCell === 'percent') {
        const valNum = parseFloat(rawDiscValCell.replace(/[^0-9.]/g, ''));
        if (!isNaN(valNum) && valNum > 0) {
          discount = {
            type: rawDiscTypeCell as 'fixed' | 'percent',
            value: rawDiscTypeCell === 'percent' ? round2(Math.min(100, valNum)) : round2(valNum),
          };
        }
      } else if (rawDiscValCell) {
        const hasPercent = rawDiscValCell.includes('%') || rawDiscValCell.toLowerCase().includes('percent');
        const hasDollar = rawDiscValCell.includes('$') || rawDiscValCell.toLowerCase().includes('fixed');
        const valNum = parseFloat(rawDiscValCell.replace(/[^0-9.]/g, ''));

        if (!isNaN(valNum) && valNum > 0) {
          if (hasPercent) {
            discount = { type: 'percent', value: round2(Math.min(100, valNum)) };
          } else if (hasDollar) {
            discount = { type: 'fixed', value: round2(valNum) };
          } else {
            if (valNum <= 100) {
              discount = { type: 'percent', value: round2(valNum) };
            } else {
              discount = { type: 'fixed', value: round2(valNum) };
            }
          }
        }
      }
    }

    let taxPercent: number | undefined = undefined;
    if (taxIdx !== -1 && row[taxIdx]) {
      const rawTax = row[taxIdx].replace(/[^0-9.]/g, '');
      const taxVal = parseFloat(rawTax);
      if (!isNaN(taxVal) && taxVal >= 0) {
        taxPercent = round2(Math.min(100, taxVal));
      }
    }

    items.push({
      description,
      quantity,
      unitPrice,
      discount,
      taxPercent,
    });
  }

  if (items.length === 0) {
    return { items: [], error: 'No valid line item data could be extracted from this CSV file.' };
  }

  return { items };
}

function detectDelimiter(headerLine: string): string {
  const commaCount = (headerLine.match(/,/g) || []).length;
  const semicolonCount = (headerLine.match(/;/g) || []).length;
  const tabCount = (headerLine.match(/\t/g) || []).length;
  const pipeCount = (headerLine.match(/\|/g) || []).length;

  if (semicolonCount > commaCount && semicolonCount > tabCount && semicolonCount > pipeCount) return ';';
  if (tabCount > commaCount && tabCount > semicolonCount && tabCount > pipeCount) return '\t';
  if (pipeCount > commaCount && pipeCount > semicolonCount && pipeCount > tabCount) return '|';
  return ',';
}

function parseCSVRow(rowStr: string, delimiter: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < rowStr.length; i++) {
    const char = rowStr[i];
    if (char === '"') {
      inQuotes = !inQuotes;
    } else if (char === delimiter && !inQuotes) {
      result.push(current.trim().replace(/^"|"$/g, ''));
      current = '';
    } else {
      current += char;
    }
  }
  result.push(current.trim().replace(/^"|"$/g, ''));
  return result;
}

export function downloadSampleCSVTemplate() {
  const csvContent = [
    'description,quantity,unitPrice,discountType,discountValue,taxPercent',
    'Cloud Architecture Setup,2,1200.00,percent,10,18',
    'API Microservices Core,1,3500.00,fixed,250,18',
    'Expedited Logistics & Support,5,50.00,,0,0',
  ].join('\n');

  const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', 'CrossVal_LineItems_Template.csv');
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
