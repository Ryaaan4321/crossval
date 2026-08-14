import type { Request, Response } from 'express';
import { authService } from './auth.service.js';
import { catchAsync } from '../../utils/catchAsyncError.js';
import type { SignupSchema,LoginSchema } from './auth.validation.js';
export const authController = {
  signup: catchAsync(async (req: Request<{}, {}, SignupSchema>, res: Response) => {
    const result = await authService.signup(req.body);
    res.status(201).json({ success: true, data: result });
  }),
  login: catchAsync(async (req: Request<{}, {}, LoginSchema>, res: Response) => {
    const result = await authService.login(req.body);
    res.status(200).json({ success: true, data: result });
  }),
};