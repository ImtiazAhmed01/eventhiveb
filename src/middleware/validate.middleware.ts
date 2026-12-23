
import { Request, Response, NextFunction } from 'express';
import { ZodType } from 'zod';

export function validate(schema: ZodType, source: 'body' | 'params' | 'query' = 'body') {
    return (req: Request, _res: Response, next: NextFunction): void => {
        const result = schema.safeParse(req[source]);
        if (!result.success) return next(result.error);
        if (source === 'query') Object.defineProperty(req, 'query', { value: result.data, writable: true, configurable: true });
        else (req as any)[source] = result.data;
        next();
    };
}
