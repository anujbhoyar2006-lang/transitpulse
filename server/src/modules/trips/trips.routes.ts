import { Router } from 'express';
import { z } from 'zod';
import { asyncHandler } from '../../shared/asyncHandler.js';
import { requireDriver } from '../../middleware/auth.js';
import { parseBody, parseParam } from '../../shared/validation/validate.js';
import { tripsService } from './trips.service.js';

const location = z.object({ lat: z.number().min(-90).max(90), lon: z.number().min(-180).max(180) });
const startSchema = z.object({ assignmentId: z.string().uuid().optional(), location: location.optional() }).default({});
const completeSchema = z.object({ location: location.optional() }).default({});

export const tripsRouter = Router();

tripsRouter.post('/trips', requireDriver, asyncHandler(async (req, res) => {
  const body = parseBody(startSchema, req);
  res.status(201).json(await tripsService.start(req.driver!.id, body));
}));
tripsRouter.get('/trips/:tripId', requireDriver, asyncHandler(async (req, res) => {
  res.json(await tripsService.get(req.driver!.id, parseParam(req, 'tripId')));
}));
tripsRouter.post('/trips/:tripId/complete', requireDriver, asyncHandler(async (req, res) => {
  res.json(await tripsService.complete(req.driver!.id, parseParam(req, 'tripId'), parseBody(completeSchema, req).location));
}));
