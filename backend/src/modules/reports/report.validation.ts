import { z } from 'zod';

export const reportQuerySchema = z.object({
  query: z.object({
    from: z.coerce.date(),
    to: z.coerce.date(),
  }),
});

export type ReportQueryInput = z.infer<typeof reportQuerySchema>['query'];