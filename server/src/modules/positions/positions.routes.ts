import { Router } from 'express';
import { asyncHandler } from '../../shared/asyncHandler.js';
import { parseParam } from '../../shared/validation/validate.js';
import { positionsService } from './positions.service.js';

export const positionsRouter = Router();
positionsRouter.get('/routes/:routeId/vehicles', asyncHandler(async (req, res) => {
  res.json({ vehicles: await positionsService.getRouteVehicles(parseParam(req, 'routeId')), serverTime: new Date().toISOString() });
}));
positionsRouter.get('/buses/:busId/position', asyncHandler(async (req, res) => {
  res.json({ ...(await positionsService.getBusPosition(parseParam(req, 'busId'))), serverTime: new Date().toISOString() });
}));
