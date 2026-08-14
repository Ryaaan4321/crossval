import type { Request } from 'express';
import type { Response } from 'express';
import type { NextFunction } from 'express';
import { ApiError } from '../utils/ApiError.js';

export const notFoundMiddleware = (req: Request, _res: Response, next: NextFunction) => {
  next(ApiError.notFound(`Route not found: ${req.method} ${req.originalUrl}`));
};