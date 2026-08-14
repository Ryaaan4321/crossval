import type { Response } from 'express';
import { reportService } from './report.service.js';
import { catchAsync } from '../../utils/catchAsyncError.js';
import type { AuthRequest } from '../../middlewares/auth.middleware.js';
import type { ReportQueryInput } from './report.validation.js';

export const reportController = {
  summary: catchAsync(async (req: AuthRequest, res: Response) => {
    const { from, to } = (req as AuthRequest & { validatedQuery: ReportQueryInput }).validatedQuery;
    const report = await reportService.getSummary(req.user!.id, from, to);
    res.status(200).json({ success: true, data: report });
  }),
};