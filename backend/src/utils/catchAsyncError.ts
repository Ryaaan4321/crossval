import type { Request, Response, NextFunction, RequestHandler } from 'express';

export const catchAsync = <Req extends Request = Request,
  Res extends Response = Response >(
  fn: (req: Req, res: Res, next: NextFunction) => Promise<unknown>
): RequestHandler<any, any, any, any, any> => {
  return (req, res, next) => {
    Promise.resolve(fn(req as Req, res as Res, next)).catch(next);
  };
};