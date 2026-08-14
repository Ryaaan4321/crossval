import { documentRepository } from './document.repository.js';
import { computeDocument } from './document.calculation.js';
import { ApiError } from '../../utils/ApiError.js';
import type { CreateDocumentInput, UpdateDocumentInput } from './document.validation.js';
import type { DocumentDoc } from './document.model.js';
export const documentService = {
  create: async (userId: string, input: CreateDocumentInput): Promise<DocumentDoc> => {
    const repo = documentRepository.withOwner(userId);
    const { lineItems, totals } = safeCompute(input.lineItems);
    return repo.create({
      title: input.title,
      customer: input.customer,
      issueDate: input.issueDate,
      status: 'draft', 
      lineItems,
      totals,
    });
  },
  list: async (userId: string): Promise<DocumentDoc[]> => {
    return documentRepository.withOwner(userId).findAll();
  },
  getById: async (userId: string, documentId: string): Promise<DocumentDoc> => {
    const doc = await documentRepository.withOwner(userId).findById(documentId);
    if (!doc) throw ApiError.notFound('Document not found');
    return doc;
  },
  update: async (
    userId: string,
    documentId: string,
    input: UpdateDocumentInput
  ): Promise<DocumentDoc> => {
    const repo = documentRepository.withOwner(userId);
    const existing = await repo.findById(documentId);

    if (!existing) throw ApiError.notFound('Document not found');
    if (existing.status === 'finalized') {
      throw ApiError.conflict('Cannot edit a finalized document');
    }

    const updatePayload: Record<string, unknown> = {};
    if (input.title !== undefined) updatePayload.title = input.title;
    if (input.customer !== undefined) updatePayload.customer = input.customer;
    if (input.issueDate !== undefined) updatePayload.issueDate = input.issueDate;
    if (input.lineItems !== undefined) {
      const { lineItems, totals } = safeCompute(input.lineItems);
      updatePayload.lineItems = lineItems;
      updatePayload.totals = totals;
    }
    const updated = await repo.updateById(documentId, updatePayload);
    if (!updated) throw ApiError.notFound('Document not found');

    return updated;
  },

  finalize: async (userId: string, documentId: string): Promise<DocumentDoc> => {
    const repo = documentRepository.withOwner(userId);
    const existing = await repo.findById(documentId);
    if (!existing) throw ApiError.notFound('Document not found');
    if (existing.status === 'finalized') {
      throw ApiError.conflict('Document is already finalized');
    }
    if (existing.lineItems.length === 0) {
      throw ApiError.badRequest('Cannot finalize a document with no line items');
    }
    for (const item of existing.lineItems) {
      if (item.quantity <= 0 || item.unitPrice < 0) {
        throw ApiError.badRequest('Cannot finalize document with invalid line items (quantity must be > 0 and unit price >= 0)');
      }
    }
    const updated = await repo.updateById(documentId, { status: 'finalized' });
    if (!updated) throw ApiError.notFound('Document not found');
    return updated;
  },

  duplicate: async (userId: string, documentId: string): Promise<DocumentDoc> => {
    const repo = documentRepository.withOwner(userId);
    const existing = await repo.findById(documentId);
    if (!existing) throw ApiError.notFound('Document not found');
    const { lineItems, totals } = safeCompute(existing.lineItems);
    return repo.create({
      title: `${existing.title} (Copy)`,
      customer: existing.customer,
      issueDate: new Date().toISOString().split('T')[0],
      status: 'draft',
      lineItems,
      totals,
    });
  },

  remove: async (userId: string, documentId: string): Promise<void> => {
    const repo = documentRepository.withOwner(userId);
    const existing = await repo.findById(documentId);
    if (!existing) throw ApiError.notFound('Document not found');
    if (existing.status === 'finalized') {
      throw ApiError.conflict('Cannot delete a finalized document');
    }
    await repo.deleteById(documentId);
  },
};
function safeCompute(lineItems: CreateDocumentInput['lineItems']) {
  try {
    return computeDocument(lineItems);
  } catch (err) {
    if (err instanceof Error) {
      throw ApiError.badRequest(err.message);
    }
    throw err;
  }
}