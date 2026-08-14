import { Schema, model, Document as MongooseDocument, Types } from 'mongoose';
import  type { IDocument,ILineItem,IDiscount } from './document.types.js';

const discountSchema = new Schema<IDiscount>(
  {
    type: { type: String, enum: ['fixed', 'percent'], required: true },
    value: { type: Number, required: true, min: 0 },
  },
  { _id: false } 
);
const lineItemSchema = new Schema<ILineItem>(
  {
    description: { type: String, required: true, trim: true },
    quantity: { type: Number, required: true, min: 1 },
    unitPrice: { type: Number, required: true, min: 0 },
    discount: { type: discountSchema, required: false },
    taxPercent: { type: Number, min: 0, max: 100, default: 0 },
    lineSubtotal: { type: Number, required: true },
    discountAmount: { type: Number, required: true },
    taxAmount: { type: Number, required: true },
    lineTotal: { type: Number, required: true },
  },
  { _id: true }
);

const documentSchema = new Schema<IDocument & MongooseDocument>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true },
    customer: { type: String, required: true, trim: true },
    issueDate: { type: Date, required: true },
    status: { type: String, enum: ['draft', 'finalized'], default: 'draft', required: true },
    lineItems: { type: [lineItemSchema], default: [] },
    totals: {
      subtotal: { type: Number, required: true, default: 0 },
      totalDiscount: { type: Number, required: true, default: 0 },
      totalTax: { type: Number, required: true, default: 0 },
      grandTotal: { type: Number, required: true, default: 0 },
    },
  },
  { timestamps: true }
);
documentSchema.index({ userId: 1, issueDate: 1 });
documentSchema.index({ userId: 1, createdAt: -1 });

documentSchema.set('toJSON', {
  transform: (_doc, ret: Record<string, any>) => {
    delete ret.__v;
    return ret;
  },
});
export const DocumentModel = model<IDocument & MongooseDocument>('Document', documentSchema);
export type DocumentDoc = InstanceType<typeof DocumentModel>;