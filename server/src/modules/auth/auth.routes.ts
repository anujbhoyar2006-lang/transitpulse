import { Router } from 'express';
import { z } from 'zod';
import { asyncHandler } from '../../shared/asyncHandler.js';
import { parseBody } from '../../shared/validation/validate.js';
import { loginLimiter } from '../../middleware/rateLimit.js';
import { authService } from './auth.service.js';

const loginSchema = z.object({ employeeCode: z.string().trim().min(1).max(50), password: z.string().min(1).max(200) });
const tokenSchema = z.object({ refreshToken: z.string().min(20).max(200) });

export const authRouter = Router();

authRouter.post('/auth/driver/login', loginLimiter, asyncHandler(async (req, res) => {
  const { employeeCode, password } = parseBody(loginSchema, req);
  res.json(await authService.login(employeeCode, password));
}));

authRouter.post('/auth/refresh', loginLimiter, asyncHandler(async (req, res) => {
  const { refreshToken } = parseBody(tokenSchema, req);
  res.json(await authService.refresh(refreshToken));
}));

authRouter.post('/auth/logout', asyncHandler(async (req, res) => {
  const { refreshToken } = parseBody(tokenSchema, req);
  await authService.logout(refreshToken);
  res.status(204).end();
}));
