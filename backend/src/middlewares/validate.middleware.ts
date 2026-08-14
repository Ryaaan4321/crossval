import type { Request, Response, NextFunction } from 'express';
import type { ZodObject, ZodRawShape } from 'zod';
export const validate = (schema: ZodObject<ZodRawShape>) => {
    return (req: Request, _res: Response, next: NextFunction) => {
        try {
            const parsed = schema.parse({
                body: req.body,
                query: req.query,
                params: req.params,
            });
            req.body = parsed.body ?? req.body;
            req.params = (parsed.params ?? req.params) as typeof req.params;
            (req as Request & { validatedQuery?: unknown }).validatedQuery = parsed.query;
            next();
        } catch (err) {
            next(err);
        }
    };
};