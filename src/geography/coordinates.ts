import proj4 from 'proj4';
import type { LngLat, XY } from '../domain.ts';

export const LOCAL_PROJECTION = '+proj=utm +zone=11 +datum=WGS84 +units=m +no_defs';

export function project(coordinates: LngLat): XY {
  const [lon, lat] = coordinates;
  if (!Number.isFinite(lon) || !Number.isFinite(lat) || lon < -180 || lon > 180 || lat < -90 || lat > 90) {
    throw new Error('Invalid longitude/latitude. Coordinates must be [longitude, latitude].');
  }
  return proj4('EPSG:4326', LOCAL_PROJECTION, coordinates) as XY;
}
export function unproject(point: XY): LngLat {
  return proj4(LOCAL_PROJECTION, 'EPSG:4326', point) as LngLat;
}

/** Spherical ground distance; deliberately independent of display exaggeration. */
export function groundDistance(a: LngLat, b: LngLat): number {
  const rad = Math.PI / 180;
  const dLat = (b[1] - a[1]) * rad;
  const dLon = (b[0] - a[0]) * rad;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a[1] * rad) * Math.cos(b[1] * rad) * Math.sin(dLon / 2) ** 2;
  return 6371008.8 * 2 * Math.atan2(Math.sqrt(Math.min(1, h)), Math.sqrt(Math.max(0, 1 - h)));
}
