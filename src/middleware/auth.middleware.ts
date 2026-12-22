import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { ApiError } from '../utils/ApiError';

export interface AuthUser { id: number; email: string; role: 'attendee' | 'organizer'; }
declare global { namespace Express { interface Request { user?: AuthUser } } }

export function authenticate(req: Request, _res: Response, next: NextFunction): void {
    const header = req.headers.authorization;
    if (!header) return next(new ApiError(401, 'Unauthorized: token is required'));
    const token = header.toLowerCase().startsWith('bearer ') ? header.slice(7).trim() : header.trim();
    if (!token) return next(new ApiError(401, 'Unauthorized: token is required'));
    try {
        const payload = jwt.verify(token, env.JWT_SECRET) as AuthUser;
        if (!payload.id || !payload.role) throw new Error('Invalid token payload');
        req.user = payload;
        next();
    } catch {
        next(new ApiError(401, 'Unauthorized: invalid or expired token'));
    }
}
