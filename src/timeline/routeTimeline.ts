import type { RoutePoint, XY } from '../domain';

// Initial timing study. These are film seconds, never recorded hiking timestamps.
export const FILM_DURATION = 30;
export const ROUTE_START = 5;
export const ROUTE_END = 25;

export interface RouteFrame {
  time: number;
  phase: 'start' | 'ascent' | 'finish';
  progress: number;
  distance: number;
  lowerIndex: number;
  fraction: number;
  projected: XY;
  elevation: number;
}

export function clampFilmTime(time: number): number {
  if (!Number.isFinite(time)) throw new Error('Film time must be finite.');
  return Math.max(0, Math.min(FILM_DURATION, time));
}

/** Validate once, then evaluate arbitrary timestamps with O(log n) distance lookup.
 * No dependence on previous frames, playback speed, React or a graphics engine. */
export function createRouteTimeline(points: readonly RoutePoint[]): (time: number) => RouteFrame {
  if (points.length < 2 || points[0].distance !== 0) throw new Error('A route needs at least two points and must begin at distance zero.');
  for (let i = 0; i < points.length; i++) {
    const p = points[i];
    if (![p.distance, p.elevation, ...p.projected].every(Number.isFinite) || (i > 0 && p.distance <= points[i - 1].distance)) {
      throw new Error('Route distances must be finite and strictly increasing; remove duplicates during ingestion.');
    }
  }
  const length = points.at(-1)!.distance;
  return requestedTime => {
    const time = clampFilmTime(requestedTime);
    const progress = Math.max(0, Math.min(1, (time - ROUTE_START) / (ROUTE_END - ROUTE_START)));
    const distance = progress * length;
    let lo = 1, hi = points.length - 1;
    // Find the first point at or beyond the requested distance.
    while (lo < hi) {
      const middle = (lo + hi) >>> 1;
      if (points[middle].distance < distance) lo = middle + 1;
      else hi = middle;
    }
    const lowerIndex = lo - 1;
    const a = points[lowerIndex], b = points[lo];
    const fraction = (distance - a.distance) / (b.distance - a.distance);
    return {
      time, progress, distance, lowerIndex, fraction,
      phase: time < ROUTE_START ? 'start' : time < ROUTE_END ? 'ascent' : 'finish',
      projected: [a.projected[0] + (b.projected[0] - a.projected[0]) * fraction,
        a.projected[1] + (b.projected[1] - a.projected[1]) * fraction],
      elevation: a.elevation + (b.elevation - a.elevation) * fraction,
    };
  };
}
