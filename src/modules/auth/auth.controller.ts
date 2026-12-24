import { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { sendSuccess } from '../../utils/response';
import { authService } from './auth.service';

export const signup = asyncHandler(async (req: Request, res: Response) => {
  const user = await authService.signup(req.body);
  sendSuccess(res, 201, 'User registered successfully', user);
});

export const login = asyncHandler(async (req: Request, res: Response) => {
  const result = await authService.login(req.body);
  sendSuccess(res, 200, 'Login successful', result);
});
