import { Request, Response, NextFunction } from 'express';
import { ZodType } from 'zod';

type RequestSource = 'body' | 'params' | 'query';

export function validate(schema: ZodType, source: RequestSource = 'body') {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req[source]);

    if (!result.success) {
      next(result.error);
      return;
    }

    if (source === 'query') {
      Object.defineProperty(req, 'query', {
        value: result.data,
        writable: true,
        configurable: true
      });
    } else if (source === 'params') {
      req.params = result.data as Request['params'];
    } else {
      req.body = result.data;
    }

    next();
  };
}
