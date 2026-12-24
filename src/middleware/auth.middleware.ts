import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { AppError } from '../utils/AppError';

export type UserRole = 'attendee' | 'organizer';

export interface AuthUser {
  id: number;
  role: UserRole;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

export function authenticate(req: Request, _res: Response, next: NextFunction): void {
  const header = req.headers.authorization;

  if (!header) {
    next(new AppError(401, 'Unauthorized: token is required'));
    return;
  }

  const token = header.toLowerCase().startsWith('bearer ')
    ? header.slice(7).trim()
    : header.trim();

  if (!token) {
    next(new AppError(401, 'Unauthorized: token is required'));
    return;
  }

  try {
    const decoded = jwt.verify(token, env.JWT_SECRET);

    if (typeof decoded !== 'object' || decoded === null) {
      next(new AppError(401, 'Unauthorized: invalid or expired token'));
      return;
    }

    const id = Number((decoded as Record<string, unknown>).id);
    const role = (decoded as Record<string, unknown>).role;

    if (!Number.isInteger(id) || id <= 0 || (role !== 'attendee' && role !== 'organizer')) {
      next(new AppError(401, 'Unauthorized: invalid or expired token'));
      return;
    }

    req.user = { id, role };
    next();
  } catch {
    next(new AppError(401, 'Unauthorized: invalid or expired token'));
  }
}
