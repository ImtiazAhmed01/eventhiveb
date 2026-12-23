import { ErrorRequestHandler } from 'express';
import { ZodError } from 'zod';
import { ApiError } from '../utils/ApiError';

export const errorMiddleware: ErrorRequestHandler = (error: unknown, _req, res, _next) => {
    if (error instanceof ZodError) {
        return res.status(400).json({
            success: false,
            message: 'Validation Error',
            errors: error.issues.map((issue) => ({ field: issue.path.join('.'), message: issue.message }))
        });
    }
    if (error instanceof ApiError) {
        return res.status(error.statusCode).json({
            success: false,
            message: error.message,
            ...(error.errors ? { errors: error.errors } : {})
        });
    }
    console.error('Unhandled application error:', error);
    return res.status(500).json({ success: false, message: 'Internal Server Error' });
};
