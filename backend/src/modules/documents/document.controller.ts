import type { Response } from 'express';
import { documentService } from './document.service.js';
import { catchAsync } from '../../utils/catchAsyncError.js';
import type { AuthRequest } from '../../middlewares/auth.middleware.js';
import type { CreateDocumentInput, UpdateDocumentInput } from './document.validation.js';

type IdParam = { id: string };

export const documentController = {
  create: catchAsync(async (req: AuthRequest<{}, any, CreateDocumentInput>, res: Response) => {
    const doc = await documentService.create(req.user!.id, req.body);
    res.status(201).json({ success: true, data: doc });
  }),

  list: catchAsync(async (req: AuthRequest, res: Response) => {
    const docs = await documentService.list(req.user!.id);
    res.status(200).json({ success: true, data: docs });
  }),

  getById: catchAsync(async (req: AuthRequest<IdParam>, res: Response) => {
    const doc = await documentService.getById(req.user!.id, req.params.id);
    res.status(200).json({ success: true, data: doc });
  }),

  update: catchAsync(async (req: AuthRequest<IdParam, any, UpdateDocumentInput>, res: Response) => {
    const doc = await documentService.update(req.user!.id, req.params.id, req.body);
    res.status(200).json({ success: true, data: doc });
  }),

  finalize: catchAsync(async (req: AuthRequest<IdParam>, res: Response) => {
    const doc = await documentService.finalize(req.user!.id, req.params.id);
    res.status(200).json({ success: true, data: doc });
  }),

  duplicate: catchAsync(async (req: AuthRequest<IdParam>, res: Response) => {
    const doc = await documentService.duplicate(req.user!.id, req.params.id);
    res.status(201).json({ success: true, data: doc });
  }),

  remove: catchAsync(async (req: AuthRequest<IdParam>, res: Response) => {
    await documentService.remove(req.user!.id, req.params.id);
    res.status(204).send();
  }),
};