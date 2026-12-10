import { Router } from 'express';
import { asyncHandler } from '../../shared/asyncHandler.js';
import { requireDriver } from '../../middleware/auth.js';
import { gpsLimiter } from '../../middleware/rateLimit.js';
import { parseBody, parseParam } from '../../shared/validation/validate.js';
import { batchEnvelopeSchema } from './gps.validation.js';
import { gpsService } from './gps.service.js';

export const gpsRouter = Router();

gpsRouter.post('/trips/:tripId/gps-batches', requireDriver, gpsLimiter, asyncHandler(async (req, res) => {
  const tripId = parseParam(req, 'tripId');
  const { clientBatchId, points } = parseBody(batchEnvelopeSchema, req);
  res.json(await gpsService.ingest(req.driver!.id, tripId, clientBatchId, points));
}));
