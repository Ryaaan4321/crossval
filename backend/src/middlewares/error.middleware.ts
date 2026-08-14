import type { Request } from 'express';
import type { Response } from 'express';
import type { NextFunction } from 'express';
import { ZodError } from 'zod';
import mongoose from 'mongoose';
import { ApiError } from '../utils/ApiError.js';
import { logger } from '../utils/logger.js';

interface ErrorResponseBody {
  success: false;
  message: string;
  details?: unknown;
  stack?: string;
}
export const errorMiddleware = (
  err: unknown,
  req: Request,
  res: Response,
  _next: NextFunction
) => {
  let apiError: ApiError;
  if (err instanceof ApiError) {
    apiError = err;
  } else if (err instanceof ZodError) {
    apiError = ApiError.badRequest('Validation failed', err.flatten());
  } else if (err instanceof mongoose.Error.ValidationError) {
    apiError = ApiError.badRequest('Validation failed', err.errors);
  } else if (err instanceof mongoose.Error.CastError) {
    apiError = ApiError.badRequest(`Invalid ${err.path}: ${err.value}`);
  } else if (isMongoDuplicateKeyError(err)) {
    apiError = ApiError.conflict('Duplicate value', (err as { keyValue?: unknown }).keyValue);
  } else if (err instanceof Error) {
    apiError = ApiError.internal(err.message);
  } else {
    apiError = ApiError.internal('Something went wrong');
  }
  if (!apiError.isOperational) {
    logger.error(`[${req.method} ${req.originalUrl}]`, err);
  } else {
    logger.warn(`[${req.method} ${req.originalUrl}] ${apiError.statusCode} ${apiError.message}`);
  }
  const body: ErrorResponseBody = {
    success: false,
    message: apiError.isOperational ? apiError.message : 'Internal server error',
  };

  if (apiError.isOperational && apiError.details) {
    body.details = apiError.details;
  }
  if (process.env.NODE_ENV === 'development' && err instanceof Error) {
    body.stack = err.stack;
  }
  res.status(apiError.statusCode).json(body);
};
function isMongoDuplicateKeyError(err: unknown): err is { code: number; keyValue?: unknown } {
  return typeof err === 'object' && err !== null && (err as { code?: number }).code === 11000;
}