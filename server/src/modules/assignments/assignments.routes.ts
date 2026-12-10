import { Router } from 'express';
import { asyncHandler } from '../../shared/asyncHandler.js';
import { requireDriver } from '../../middleware/auth.js';
import { assignmentsService } from './assignments.service.js';

export const assignmentsRouter = Router();
assignmentsRouter.get('/driver/me', requireDriver, asyncHandler(async (req, res) => {
  res.json(await assignmentsService.me(req.driver!.id));
}));
assignmentsRouter.get('/driver/assignment/current', requireDriver, asyncHandler(async (req, res) => {
  res.json(await assignmentsService.current(req.driver!.id));
}));
