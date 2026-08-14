import { documentRepository } from '../documents/document.repository.js';
import { sumMoney } from '../../utils/money.js';
import { ApiError } from '../../utils/ApiError.js';
import type { ISummaryReport } from './report.types.js';

export const reportService = {
  getSummary: async (userId: string, from: Date, to: Date): Promise<ISummaryReport> => {
    if (from > to) {
      throw ApiError.badRequest('"from" date must be before or equal to "to" date');
    }

    const docs = await documentRepository.withOwner(userId).findByDateRange(from, to);

    return {
      documentCount: docs.length,
      totalGrandTotal: sumMoney(docs.map((d) => d.totals.grandTotal)),
      totalTax: sumMoney(docs.map((d) => d.totals.totalTax)),
      totalDiscount: sumMoney(docs.map((d) => d.totals.totalDiscount)),
      from,
      to,
    };
  },
};