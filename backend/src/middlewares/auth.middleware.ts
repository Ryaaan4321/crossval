import type { Request, Response, NextFunction } from 'express';
import type { ParamsDictionary } from 'express-serve-static-core';
import type { ParsedQs } from 'qs';
import { verifyToken } from '../utils/jwt.js';
import { ApiError } from '../utils/ApiError.js';
import { userRepository } from '../modules/users/user.repository.js';

export type AuthRequest<P = ParamsDictionary,
  ResBody = any,
  ReqBody = any,
  ReqQuery = ParsedQs,
  Locals extends Record<string, any> = Record<string, any>
> = Request<P, ResBody, ReqBody, ReqQuery, Locals> & {
  user?: { id: string; email: string };
};
export const authMiddleware = async (
  req: AuthRequest,
  _res: Response,
  next: NextFunction
) => {
  try {
    const header = req.headers.authorization;
    if (!header || !header.startsWith('Bearer ')) {
      throw ApiError.unauthorized('No token provided');
    }
    const parts = header.split(' ');
    const token = parts[1];
    if (!token) {
      throw ApiError.unauthorized('Malformed authorization header');
    }
    const payload = verifyToken(token);
    const user = await userRepository.findById(payload.userId);
    if (!user) {
      throw ApiError.unauthorized('User no longer exists');
    }
    req.user = { id: user._id.toString(), email: user.email };
    next();
  } catch (err) {
    if (err instanceof ApiError) return next(err);
    next(ApiError.unauthorized('Invalid or expired token'));
  }
};