import { expect, it } from 'vitest';
import fs from 'node:fs';
import { PerspectiveCamera, Vector3 } from 'three';
import type { Dataset, TerrainGrid } from '../src/domain';
import { createCameraTimeline } from '../src/timeline/cameraTimeline';
import { createRouteTimeline } from '../src/timeline/routeTimeline';
import { drapeSegment, sampleTerrain } from '../src/geography/terrain';

const data: Dataset = JSON.parse(fs.readFileSync('public/demo/half-dome/manifest.json', 'utf8'));
const buffer = fs.readFileSync('public/demo/half-dome/elevation.f32');
const elevations = new Float32Array(buffer.length / 4);
for (let i = 0; i < elevations.length; i++) elevations[i] = buffer.readFloatLE(i * 4);
const grid: TerrainGrid = { meta: data.terrain, elevations };
const evaluate = createCameraTimeline(data.route.points, grid);
const route = createRouteTimeline(data.route.points);

it('zooms toward the route and reproduces the camera after backward seeking', () => {
  const distance = (time: number) => { const p = evaluate(time, 1); return new Vector3(...p.position).distanceTo(new Vector3(...p.target)); };
  expect(distance(5)).toBeLessThan(distance(0) / 3);
  const middle = evaluate(15, 1);
  evaluate(30, 1); evaluate(0, 2);
  expect(evaluate(15, 1)).toEqual(middle);
  expect(distance(25)).toBeLessThan(distance(22));
  expect(distance(30)).toBeCloseTo(distance(25), 5);
});

it('keeps the camera above terrain and the traveler in frame throughout the follow shot', () => {
  for (const exaggeration of [1, 2]) for (const aspect of [0.65, 1.8]) {
    const camera = new PerspectiveCamera(42, aspect, 10, 65000);
    let previous: Vector3 | null = null;
    for (let f = 0; f <= 900; f++) {
      const time = f / 30, pose = evaluate(time, exaggeration);
      camera.position.fromArray(pose.position);
      camera.lookAt(new Vector3(...pose.target)); camera.updateMatrixWorld();
      expect(pose.position.every(Number.isFinite)).toBe(true);
      const height = sampleTerrain(grid, [pose.position[0] + grid.meta.origin[0], grid.meta.origin[1] - pose.position[2]]);
      if (height !== null) expect(pose.position[1] - (height - 1000) * exaggeration).toBeGreaterThanOrEqual(399.99);
      if (previous) expect(camera.position.distanceTo(previous)).toBeLessThan(150);
      previous = camera.position.clone();
      if (time >= 5) {
        const p = route(time);
        const marker = new Vector3(p.projected[0] - grid.meta.origin[0], (p.elevation - 1000) * exaggeration + 35, grid.meta.origin[1] - p.projected[1]).project(camera);
        expect(Math.abs(marker.x)).toBeLessThan(0.9);
        expect(Math.abs(marker.y)).toBeLessThan(0.9);
        expect(marker.z).toBeLessThan(1);
      }
    }
  }
});

it('has a clear terrain sightline to the traveler during the follow shot', () => {
  for (const exaggeration of [1, 2]) for (let time = 5; time <= 30; time += 0.1) {
    const pose = evaluate(time, exaggeration), p = route(time);
    const from: [number, number] = [pose.position[0] + grid.meta.origin[0], grid.meta.origin[1] - pose.position[2]];
    const distance = Math.hypot(p.projected[0] - from[0], p.projected[1] - from[1]);
    for (const point of drapeSegment(grid, from, p.projected)) {
      const fraction = Math.hypot(point[0] - from[0], point[1] - from[1]) / distance;
      const terrain = sampleTerrain(grid, point);
      if (terrain === null) continue;
      const rayHeight = pose.position[1] + ((p.elevation - 1000) * exaggeration + 35 - pose.position[1]) * fraction;
      expect(rayHeight - (terrain - 1000) * exaggeration, `sightline at ${time}`).toBeGreaterThan(0);
    }
  }
});

it('uses saved viewing angles around the moving traveler, independent of seeking order', () => {
  const angles = [{time: 10, yaw: 0.9, pitch: 1.3, distance: 2000}, {time: 20, yaw: -0.3, pitch: 1.3, distance: 2000}];
  const pose = evaluate(15, 1, angles);
  const offset = new Vector3(...pose.position).sub(new Vector3(...pose.target));
  expect(Math.atan2(offset.x, offset.z)).toBeCloseTo(0.3, 6);
  expect(offset.length()).toBeCloseTo(2000, 6);
  evaluate(24, 1, angles); evaluate(5, 1, angles);
  expect(evaluate(15, 1, angles)).toEqual(pose);
  const summit = evaluate(25, 1, angles);
  expect(new Vector3(...summit.position).distanceTo(new Vector3(...summit.target))).toBeLessThan(1100);
});

it('keeps the default follow and summit shots oblique instead of overhead', () => {
  for (let frame = 150; frame <= 900; frame++) {
    const pose = evaluate(frame / 30, 1);
    const offset = new Vector3(...pose.position).sub(new Vector3(...pose.target));
    const pitch = Math.atan2(offset.y, Math.hypot(offset.x, offset.z)) * 180 / Math.PI;
    expect(pitch).toBeGreaterThanOrEqual(39.99);
    expect(pitch).toBeLessThan(50);
  }
});
