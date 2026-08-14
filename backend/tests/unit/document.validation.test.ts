import { describe, it, expect } from 'vitest';
import {
  createDocumentSchema,
  updateDocumentSchema,
  documentIdSchema,
  reportQuerySchema,
} from '../../src/modules/documents/document.validation.js';
const baseBody = {
  title: 'Invoice 1',
  customer: 'Acme Corp',
  issueDate: '2026-01-15',
  lineItems: [{ description: 'Widget', quantity: 2, unitPrice: 50 }],
};


describe('createDocumentSchema', () => {
  it('accepts a valid payload and coerces issueDate to a Date', () => {
    const parsed = createDocumentSchema.parse({ body: baseBody, query: {}, params: {} });
    expect(parsed.body.issueDate).toBeInstanceOf(Date);
    expect(parsed.body.lineItems).toHaveLength(1);
  });

  it('rejects an empty lineItems array', () => {
    expect(() =>
      createDocumentSchema.parse({ body: { ...baseBody, lineItems: [] }, query: {}, params: {} })
    ).toThrow();
  });

  it('rejects a missing title', () => {
    const { title, ...rest } = baseBody;
    expect(() => createDocumentSchema.parse({ body: rest, query: {}, params: {} })).toThrow();
  });

  it('rejects quantity below 1', () => {
    const body = { ...baseBody, lineItems: [{ description: 'X', quantity: 0, unitPrice: 10 }] };
    expect(() => createDocumentSchema.parse({ body, query: {}, params: {} })).toThrow();
  });

  it('rejects a negative unit price', () => {
    const body = { ...baseBody, lineItems: [{ description: 'X', quantity: 1, unitPrice: -5 }] };
    expect(() => createDocumentSchema.parse({ body, query: {}, params: {} })).toThrow();
  });

  it('rejects an invalid discount type', () => {
    const body = {
      ...baseBody,
      lineItems: [
        { description: 'X', quantity: 1, unitPrice: 10, discount: { type: 'bogus', value: 5 } },
      ],
    };
    expect(() => createDocumentSchema.parse({ body, query: {}, params: {} })).toThrow();
  });

  it('rejects server-computed fields the client should not control (.strict())', () => {
    expect(() =>
      createDocumentSchema.parse({
        body: { ...baseBody, status: 'finalized', totals: { grandTotal: 999999 } },
        query: {},
        params: {},
      })
    ).toThrow();
  });

  it('rejects computed fields tampering at the line-item level', () => {
    const body = {
      ...baseBody,
      lineItems: [
        { description: 'X', quantity: 1, unitPrice: 10, lineTotal: 1, discountAmount: 0 },
      ],
    };
    expect(() => createDocumentSchema.parse({ body, query: {}, params: {} })).toThrow();
  });
});

describe('updateDocumentSchema', () => {
  it('allows a partial body with only one field', () => {
    const parsed = updateDocumentSchema.parse({
      body: { title: 'New Title' },
      params: { id: 'abc123' },
      query: {},
    });
    expect(parsed.body.title).toBe('New Title');
    expect(parsed.body.customer).toBeUndefined();
  });

  it('requires params.id', () => {
    expect(() =>
      updateDocumentSchema.parse({ body: { title: 'x' }, params: {}, query: {} })
    ).toThrow();
  });

  it('still validates lineItems shape when provided', () => {
    expect(() =>
      updateDocumentSchema.parse({
        body: { lineItems: [{ description: 'X', quantity: -1, unitPrice: 10 }] },
        params: { id: 'abc123' },
        query: {},
      })
    ).toThrow();
  });
});

describe('documentIdSchema', () => {
  it('requires a non-empty id param', () => {
    expect(() => documentIdSchema.parse({ params: { id: '' }, body: {}, query: {} })).toThrow();
    expect(() =>
      documentIdSchema.parse({ params: { id: 'abc' }, body: {}, query: {} })
    ).not.toThrow();
  });
});

describe('reportQuerySchema', () => {
  it('coerces from/to query strings into Dates', () => {
    const parsed = reportQuerySchema.parse({
      query: { from: '2026-01-01', to: '2026-01-31' },
      body: {},
      params: {},
    });
    expect(parsed.query.from).toBeInstanceOf(Date);
    expect(parsed.query.to).toBeInstanceOf(Date);
  });

  it('rejects a missing from/to', () => {
    expect(() =>
      reportQuerySchema.parse({ query: { from: '2026-01-01' }, body: {}, params: {} })
    ).toThrow();
  });
});