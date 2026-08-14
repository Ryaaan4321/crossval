import { DocumentModel} from './document.model.js';
import type { DocumentDoc } from './document.model.js';
import type { Types, FilterQuery, UpdateQuery } from 'mongoose';
import type { IDocument } from './document.types.js';

type OwnerId = string | Types.ObjectId;

export const documentRepository = {
  withOwner: (userId: OwnerId) => {
    const ownerFilter = { userId };
    return {
      create: async (data: Partial<IDocument>): Promise<DocumentDoc> => {
        return DocumentModel.create({ ...data, userId });
      },
      findAll: async (extraFilter: FilterQuery<IDocument> = {}): Promise<DocumentDoc[]> => {
        return DocumentModel.find({ ...ownerFilter, ...extraFilter })
          .sort({ createdAt: -1 })
          .exec();
      },
      findById: async (id: string | Types.ObjectId): Promise<DocumentDoc | null> => {
        return DocumentModel.findOne({ _id: id, ...ownerFilter }).exec();
      },
      updateById: async (
        id: string | Types.ObjectId,
        update: UpdateQuery<IDocument>
      ): Promise<DocumentDoc | null> => {
        return DocumentModel.findOneAndUpdate({ _id: id, ...ownerFilter }, update, {
          new: true,
          runValidators: true,
        }).exec();
      },
      deleteById: async (id: string | Types.ObjectId): Promise<DocumentDoc | null> => {
        return DocumentModel.findOneAndDelete({ _id: id, ...ownerFilter }).exec();
      },
      findByDateRange: async (from: Date, to: Date): Promise<DocumentDoc[]> => {
        return DocumentModel.find({
          ...ownerFilter,
          issueDate: { $gte: from, $lte: to },
        }).exec();
      },
    };
  },
};
export type ScopedDocumentRepository = ReturnType<typeof documentRepository.withOwner>;