import type { RoutePoint, TerrainGrid } from '../domain';
import { sampleTerrain } from '../geography/terrain';
import { angleAt, ease, type CameraAngle } from './cameraAngles';
import { createRouteTimeline } from './routeTimeline';

type Vector = [number, number, number];
const smooth = (t: number) => t * t * (3 - 2 * t);
const mix = (a: Vector, b: Vector, t: number): Vector => a.map((v, i) => v + (b[i] - v) * t) as Vector;

/** Absolute film time also determines the camera: seeking never accumulates drift.
 * Smooth only the camera target, never the geographic route or traveler. */
export function createCameraTimeline(points: readonly RoutePoint[], grid: TerrainGrid) {
  const route = createRouteTimeline(points);
  return (time: number, exaggeration: number, angles: readonly CameraAngle[] = []) => {
    const target: Vector = [0, 0, 0];
    for (let i = -4; i <= 4; i++) {
      const p = route(time + i * 0.08);
      target[0] += (p.projected[0] - grid.meta.origin[0]) / 9;
      target[1] += ((p.elevation - 1000) * exaggeration + 40) / 9;
      target[2] -= (p.projected[1] - grid.meta.origin[1]) / 9;
    }
    const angle = angleAt(time, angles);
    // The final 15% of the ascent closes in on the summit and holds the detail view.
    const summit = ease((time - 22) / 3);
    const distance = angle.distance + (Math.min(angle.distance, 900) - angle.distance) * summit;
    const horizontal = Math.cos(angle.pitch) * distance;
    const position: Vector = [target[0] + Math.sin(angle.yaw) * horizontal,
      target[1] + Math.sin(angle.pitch) * distance * exaggeration,
      target[2] + Math.cos(angle.yaw) * horizontal];
    const approach = smooth(Math.max(0, Math.min(1, time / 5)));
    const overview: Vector = [0, 900 * exaggeration, 150];
    const camera = mix([-7300, overview[1] + 6500, 9950], position, approach);
    const ground = sampleTerrain(grid, [camera[0] + grid.meta.origin[0], grid.meta.origin[1] - camera[2]]);
    if (ground !== null) camera[1] = Math.max(camera[1], (ground - 1000) * exaggeration + 400);
    return { position: camera, target: mix(overview, target, approach) };
  };
}
