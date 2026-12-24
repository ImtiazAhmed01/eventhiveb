import { ErrorRequestHandler } from 'express';
import { ZodError } from 'zod';
import { AppError } from '../utils/AppError';

interface HttpErrorLike {
  status?: number;
  statusCode?: number;
  type?: string;
  code?: string;
}

export const errorMiddleware: ErrorRequestHandler = (error: unknown, _req, res, _next) => {
  if (error instanceof ZodError) {
    res.status(400).json({
      success: false,
      message: 'Validation Error',
      errors: error.issues.map((issue) => ({
        field: issue.path.join('.'),
        message: issue.message
      }))
    });
    return;
  }

  if (error instanceof AppError) {
    res.status(error.statusCode).json({
      success: false,
      message: error.message,
      ...(error.errors ? { errors: error.errors } : {})
    });
    return;
  }

  const httpError = error as HttpErrorLike | null;

  if (error instanceof SyntaxError && (httpError?.status === 400 || httpError?.type === 'entity.parse.failed')) {
    res.status(400).json({
      success: false,
      message: 'Invalid JSON request body'
    });
    return;
  }

  if (httpError?.code === '22P02') {
    res.status(400).json({
      success: false,
      message: 'Invalid input syntax'
    });
    return;
  }

  if (httpError?.code === '23505') {
    res.status(409).json({
      success: false,
      message: 'Resource already exists'
    });
    return;
  }

  console.error('Unhandled application error:', error);
  res.status(500).json({
    success: false,
    message: 'Internal Server Error'
  });
};
