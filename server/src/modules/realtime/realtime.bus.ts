import { EventEmitter } from 'node:events';

export interface PositionEvent {
  busId: string; tripId: string; routeId: string;
  lat: number; lon: number; speedMps: number | null; headingDeg: number | null;
  observedAt: string; receivedAt: string;
}
export interface TripEndedEvent { tripId: string; busId: string; routeId: string }

/**
 * In-process pub/sub that decouples GPS ingestion/trips from the Socket.IO gateway.
 * If the API is later scaled horizontally, swap this for Redis pub/sub behind the same interface.
 */
class RealtimeBus extends EventEmitter {
  emitPosition(e: PositionEvent) { this.emit('position', e); }
  emitTripEnded(e: TripEndedEvent) { this.emit('trip-ended', e); }
}
export const realtimeBus = new RealtimeBus();
