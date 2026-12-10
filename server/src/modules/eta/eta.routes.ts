import { Router } from 'express';
import { asyncHandler } from '../../shared/asyncHandler.js';
import { parseParam } from '../../shared/validation/validate.js';
import { etaService } from './eta.service.js';

export const etaRouter = Router();
etaRouter.get('/trips/:tripId/etas', asyncHandler(async (req, res) => {
  res.json(await etaService.getTripEtas(parseParam(req, 'tripId')));
}));
