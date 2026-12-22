import { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { success } from '../../utils/response';
import { authService } from './auth.service';

export const register = asyncHandler(async (req: Request, res: Response) => success(res, 201, 'User registered successfully', await authService.register(req.body)));
export const login = asyncHandler(async (req: Request, res: Response) => success(res, 200, 'Login successful', await authService.login(req.body)));
export const me = asyncHandler(async (req: Request, res: Response) => success(res, 200, 'User retrieved successfully', req.user));
