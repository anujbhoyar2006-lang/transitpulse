import { Router } from 'express';
import { z } from 'zod';
import { asyncHandler } from '../../shared/asyncHandler.js';
import { parseParam, parseQuery } from '../../shared/validation/validate.js';
import { transportService } from './transport.service.js';

const nearbySchema = z.object({
  lat: z.coerce.number().min(-90).max(90),
  lon: z.coerce.number().min(-180).max(180),
  radius: z.coerce.number().positive().max(10_000).default(1000),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});
const qSchema = z.object({ q: z.string().trim().min(1).max(100).optional() });
const stopSearchSchema = z.object({ q: z.string().trim().min(1).max(100), limit: z.coerce.number().int().min(1).max(50).default(20) });

export const transportRouter = Router();

transportRouter.get('/routes', asyncHandler(async (req, res) => {
  res.json({ routes: await transportService.listRoutes(parseQuery(qSchema, req).q) });
}));
transportRouter.get('/routes/:routeId', asyncHandler(async (req, res) => {
  res.json(await transportService.getRoute(parseParam(req, 'routeId')));
}));
transportRouter.get('/routes/:routeId/stops', asyncHandler(async (req, res) => {
  res.json({ stops: await transportService.getRouteStops(parseParam(req, 'routeId')) });
}));
// NB: registered before /stops/:stopId so "nearby" isn't parsed as an id.
transportRouter.get('/stops/nearby', asyncHandler(async (req, res) => {
  const { lat, lon, radius, limit } = parseQuery(nearbySchema, req);
  res.json({ stops: await transportService.nearbyStops(lat, lon, radius, limit) });
}));
transportRouter.get('/stops', asyncHandler(async (req, res) => {
  const { q, limit } = parseQuery(stopSearchSchema, req);
  res.json({ stops: await transportService.searchStops(q, limit) });
}));
transportRouter.get('/stops/:stopId/routes', asyncHandler(async (req, res) => {
  res.json({ routes: await transportService.routesForStop(parseParam(req, 'stopId')) });
}));
