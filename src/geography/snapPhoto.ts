import type { RoutePoint, XY } from '../domain';

export interface PhotoPlacement {
  dropped: XY;
  projected: XY;
  elevation: number;
  distance: number;
  offset: number;
}

/** Project onto segments, not just recorded vertices; preserve along-trail distance. */
export function photoSnapOptions(points: readonly RoutePoint[], dropped: XY): PhotoPlacement[] {
  if (points.length < 2 || !dropped.every(Number.isFinite)) throw new Error('A valid route and drop location are required.');
  const candidates: PhotoPlacement[] = [];
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1], b = points[i];
    const dx = b.projected[0] - a.projected[0], dy = b.projected[1] - a.projected[1];
    const lengthSquared = dx * dx + dy * dy;
    if (!lengthSquared) continue;
    const t = Math.max(0, Math.min(1, ((dropped[0] - a.projected[0]) * dx + (dropped[1] - a.projected[1]) * dy) / lengthSquared));
    const projected: XY = [a.projected[0] + t * dx, a.projected[1] + t * dy];
    candidates.push({ dropped: [...dropped], projected,
      elevation: a.elevation + t * (b.elevation - a.elevation),
      distance: a.distance + t * (b.distance - a.distance),
      offset: Math.hypot(projected[0] - dropped[0], projected[1] - dropped[1]) });
  }
  candidates.sort((a, b) => a.offset - b.offset || a.distance - b.distance);
  if (!candidates.length) throw new Error('The route has no usable segments.');
  const choices: PhotoPlacement[] = [];
  for (const candidate of candidates) {
    if (candidate.offset > candidates[0].offset + 30.48) break;
    if (choices.every(p => Math.abs(p.distance - candidate.distance) > 100)) choices.push(candidate);
    if (choices.length === 3) break;
  }
  return choices;
}

export const photoFilmTime = (distance: number, routeLength: number) => 5 + 20 * Math.max(0, Math.min(1, distance / routeLength));

/** Two-second photo moments, deterministic when seeking or playing backward. */
export function activePhotoIndex(photos: readonly { placement?: PhotoPlacement }[], time: number | null, routeLength: number): number {
  if (time === null) return -1;
  let selected = -1, closest = Infinity;
  photos.forEach((photo, index) => {
    if (!photo.placement) return;
    const difference = Math.abs(time - photoFilmTime(photo.placement.distance, routeLength));
    if (difference <= 1 && difference < closest) { selected = index; closest = difference; }
  });
  return selected;
}
