import { describe, it, expect, vi } from 'vitest';
import { z } from 'zod';
import { validate } from '../../src/middlewares/validate.middleware.js';

function makeExpress5LikeRequest(overrides: { body?: any; query?: any; params?: any }) {
  const req: any = {
    body: overrides.body ?? {},
    params: overrides.params ?? {},
  };
  Object.defineProperty(req, 'query', {
    get() {
      return overrides.query ?? {};
    },
    configurable: true,
    enumerable: true,
  });
  return req;
}

function makeNext() {
  return vi.fn();
}

describe('validate middleware - Express 5 req.query getter', () => {
  it('does not throw when the schema includes a query shape', () => {
    const schema = z.object({
      query: z.object({ from: z.coerce.date(), to: z.coerce.date() }),
      body: z.object({}).optional(),
      params: z.object({}).optional(),
    });
    const req = makeExpress5LikeRequest({ query: { from: '2026-01-01', to: '2026-01-31' } });
    const next = makeNext();

    expect(() => validate(schema)(req, {} as any, next)).not.toThrow();
    expect(next).toHaveBeenCalledWith();
  });

  it('exposes coerced values on req.validatedQuery (Date, not string)', () => {
    const schema = z.object({
      query: z.object({ from: z.coerce.date(), to: z.coerce.date() }),
      body: z.object({}).optional(),
      params: z.object({}).optional(),
    });
    const req = makeExpress5LikeRequest({ query: { from: '2026-01-01', to: '2026-01-31' } });
    const next = makeNext();

    validate(schema)(req, {} as any, next);

    expect((req as any).validatedQuery.from).toBeInstanceOf(Date);
    expect((req as any).validatedQuery.to).toBeInstanceOf(Date);
  });

  it('leaves req.query as raw strings even when a query schema is present', () => {
    const schema = z.object({
      query: z.object({ from: z.coerce.date(), to: z.coerce.date() }),
      body: z.object({}).optional(),
      params: z.object({}).optional(),
    });
    const req = makeExpress5LikeRequest({ query: { from: '2026-01-01', to: '2026-01-31' } });
    const next = makeNext();

    validate(schema)(req, {} as any, next);

    expect(req.query.from).toBe('2026-01-01');
  });

  it('calls next(error) instead of throwing when validation fails', () => {
    const schema = z.object({
      query: z.object({ from: z.coerce.date(), to: z.coerce.date() }),
      body: z.object({}).optional(),
      params: z.object({}).optional(),
    });
    const req = makeExpress5LikeRequest({ query: { from: 'not-a-date' } });
    const next = makeNext();

    validate(schema)(req, {} as any, next);

    expect(next).toHaveBeenCalledTimes(1);
    expect(next.mock.calls[0][0]).toBeInstanceOf(Error);
  });

  it('leaves req.query untouched when the schema has no query shape', () => {
    const schema = z.object({
      body: z.object({ title: z.string() }),
      params: z.object({}).optional(),
    });
    const originalQuery = { foo: 'bar' };
    const req = makeExpress5LikeRequest({ body: { title: 'x' }, query: originalQuery });
    const next = makeNext();

    validate(schema)(req, {} as any, next);

    expect(req.query).toEqual(originalQuery);
  });

  it('still updates req.body and req.params as before', () => {
    const schema = z.object({
      body: z.object({ title: z.string().trim() }),
      params: z.object({ id: z.string() }),
    });
    const req = makeExpress5LikeRequest({ body: { title: '  Hi  ' }, params: { id: 'abc' } });
    const next = makeNext();

    validate(schema)(req, {} as any, next);

    expect(req.body.title).toBe('Hi');
    expect(req.params.id).toBe('abc');
  });
});