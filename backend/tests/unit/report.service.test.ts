import { describe, it, expect, vi, beforeEach } from 'vitest';
import { ApiError } from '../../src/utils/ApiError.js';

vi.mock('../../src/modules/documents/document.repository.js', () => {
  return {
    documentRepository: {
      withOwner: vi.fn(),
    },
  };
});

const { documentRepository } = await import('../../src/modules/documents/document.repository.js');
const { reportService } = await import('../../src/modules/reports/report.service.js');

const USER_ID = 'user-123';

function makeScopedRepo(overrides: Partial<Record<string, any>> = {}) {
  const repo = {
    create: vi.fn(),
    findAll: vi.fn(),
    findById: vi.fn(),
    updateById: vi.fn(),
    deleteById: vi.fn(),
    findByDateRange: vi.fn(),
    ...overrides,
  };
  vi.mocked(documentRepository.withOwner).mockReturnValue(repo as any);
  return repo;
}

const makeDoc = (overrides: Partial<{ grandTotal: number; totalTax: number; totalDiscount: number }> = {}) => ({
  totals: {
    subtotal: 0,
    totalDiscount: overrides.totalDiscount ?? 0,
    totalTax: overrides.totalTax ?? 0,
    grandTotal: overrides.grandTotal ?? 0,
  },
});

beforeEach(() => {
  vi.clearAllMocks();
});

describe('reportService.getSummary', () => {
  const from = new Date('2026-01-01');
  const to = new Date('2026-01-31');

  it('returns zeroed summary when no documents in range', async () => {
    const repo = makeScopedRepo({ findByDateRange: vi.fn().mockResolvedValue([]) });

    const result = await reportService.getSummary(USER_ID, from, to);

    expect(documentRepository.withOwner).toHaveBeenCalledWith(USER_ID);
    expect(repo.findByDateRange).toHaveBeenCalledWith(from, to);
    expect(result).toEqual({
      documentCount: 0,
      totalGrandTotal: 0,
      totalTax: 0,
      totalDiscount: 0,
      from,
      to,
    });
  });

  it('sums totals across multiple documents', async () => {
    makeScopedRepo({
      findByDateRange: vi.fn().mockResolvedValue([
        makeDoc({ grandTotal: 1200, totalTax: 0, totalDiscount: 50 }),
        makeDoc({ grandTotal: 300.5, totalTax: 15.25, totalDiscount: 0 }),
      ]),
    });

    const result = await reportService.getSummary(USER_ID, from, to);

    expect(result.documentCount).toBe(2);
    expect(result.totalGrandTotal).toBe(1500.5);
    expect(result.totalTax).toBe(15.25);
    expect(result.totalDiscount).toBe(50);
  });

  it('scopes the query to the requesting user', async () => {
    const repo = makeScopedRepo({ findByDateRange: vi.fn().mockResolvedValue([]) });

    await reportService.getSummary('user-42', from, to);

    expect(documentRepository.withOwner).toHaveBeenCalledWith('user-42');
    expect(repo.findByDateRange).toHaveBeenCalledWith(from, to);
  });

  it('rejects when from is after to', async () => {
    const repo = makeScopedRepo();
    const badFrom = new Date('2026-02-01');
    const badTo = new Date('2026-01-01');

    await expect(reportService.getSummary(USER_ID, badFrom, badTo)).rejects.toMatchObject({
      statusCode: 400,
    });
    expect(repo.findByDateRange).not.toHaveBeenCalled();
  });

  it('allows from equal to to', async () => {
    makeScopedRepo({ findByDateRange: vi.fn().mockResolvedValue([makeDoc({ grandTotal: 100 })]) });
    const same = new Date('2026-01-15');

    const result = await reportService.getSummary(USER_ID, same, same);

    expect(result.documentCount).toBe(1);
  });
});

describe('ApiError sanity check', () => {
  it('badRequest produces a 400', () => {
    expect(ApiError.badRequest('x').statusCode).toBe(400);
  });
});