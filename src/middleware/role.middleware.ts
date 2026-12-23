import { Request, Response, NextFunction } from 'express';
import { ApiError } from '../utils/ApiError';

export function allowRoles(...roles: Array<'attendee' | 'organizer'>) {
    return (req: Request, _res: Response, next: NextFunction): void => {
        if (!req.user || !roles.includes(req.user.role)) return next(new ApiError(403, 'Forbidden: insufficient permissions'));
        next();
    };
}
