import { z } from 'zod';

const discountSchema = z
  .object({
    type: z.enum(['fixed', 'percent']),
    value: z.number().min(0),
  })
  .strict();

const lineItemInputSchema = z
  .object({
    description: z.string().min(1, 'Description is required').trim(),
    quantity: z.number().min(1, 'Quantity must be >= 1'),
    unitPrice: z.number().min(0, 'Unit price must be >= 0'),
    discount: discountSchema.optional(),
    taxPercent: z.number().min(0).max(100).optional(),
  })
  .strict();

export const createDocumentSchema = z.object({
  body: z
    .object({
      title: z.string().min(1, 'Title is required').trim(),
      customer: z.string().min(1, 'Customer is required').trim(),
      issueDate: z.coerce.date(),
      lineItems: z.array(lineItemInputSchema).min(1, 'At least one line item is required'),
    })
    .strict(),
});

export const updateDocumentSchema = z.object({
  params: z.object({ id: z.string().min(1) }),
  body: z
    .object({
      title: z.string().min(1).trim().optional(),
      customer: z.string().min(1).trim().optional(),
      issueDate: z.coerce.date().optional(),
      lineItems: z.array(lineItemInputSchema).min(1).optional(),
    })
    .strict(),
});

export const documentIdSchema = z.object({
  params: z.object({ id: z.string().min(1) }),
});

export const reportQuerySchema = z.object({
  query: z.object({
    from: z.coerce.date(),
    to: z.coerce.date(),
  }),
});

export type CreateDocumentInput = z.infer<typeof createDocumentSchema>['body'];
export type UpdateDocumentInput = z.infer<typeof updateDocumentSchema>['body'];