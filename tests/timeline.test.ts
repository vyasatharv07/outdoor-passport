import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import type { Dataset, RoutePoint, TerrainGrid } from '../src/domain';
import { createRouteTimeline } from '../src/timeline/routeTimeline';
import { sampleTerrain } from '../src/geography/terrain';

function point(distance: number, elevation = 0): RoutePoint {
  return { coordinates: [0, 0], projected: [distance, 0], distance, elevation };
}
const evaluate = createRouteTimeline([point(0), point(2, 2), point(4, 4), point(24, 24)]);

describe('Distance-based timeline', () => {
  it('interpolates halfway by distance, not point index', () => {
    const middle = evaluate(15);
    expect(middle.progress).toBe(.5);
    expect(middle.distance).toBe(12);
    expect(middle.lowerIndex).toBe(2);
    expect(middle.fraction).toBe(.4);
    expect(middle.projected).toEqual([12, 0]);
    expect(middle.elevation).toBe(12);
  });
  it('holds the endpoints and clamps out-of-range time', () => {
    expect(evaluate(-20)).toEqual(evaluate(0));
    expect(evaluate(4).distance).toBe(0);
    expect(evaluate(5).distance).toBe(0);
    expect(evaluate(25).distance).toBe(24);
    expect(evaluate(30).distance).toBe(24);
    expect(evaluate(100)).toEqual(evaluate(30));
  });
  it('has identical results after sequential playback and backward seeking', () => {
    const target = evaluate(15);
    for (let frame = 0; frame < 900; frame++) evaluate(frame / 30);
    expect(evaluate(15)).toEqual(target);
    evaluate(25); evaluate(5);
    expect(evaluate(15)).toEqual(target);
  });
  it('handles exact source vertices without a jump', () => {
    const atPoint = evaluate(5 + 20 * 4 / 24);
    expect(atPoint.distance).toBeCloseTo(4, 10);
    expect(atPoint.elevation).toBeCloseTo(4, 10);
  });
  it('rejects invalid time and malformed route data', () => {
    expect(() => evaluate(NaN)).toThrow();
    expect(() => evaluate(Infinity)).toThrow();
    expect(() => createRouteTimeline([])).toThrow();
    expect(() => createRouteTimeline([point(0), point(0)])).toThrow();
    expect(() => createRouteTimeline([point(0), point(10), point(5)])).toThrow();
    expect(() => createRouteTimeline([point(1), point(10)])).toThrow();
    expect(() => createRouteTimeline([point(0), point(10, NaN)])).toThrow();
  });
});

describe('Prepared Half Dome route playback', () => {
  it('stays on the exact terrain surface across all 900 planned frame times', () => {
    const data: Dataset = JSON.parse(fs.readFileSync('public/demo/half-dome/manifest.json', 'utf8'));
    const buffer = fs.readFileSync('public/demo/half-dome/elevation.f32');
    const elevations = new Float32Array(buffer.length / 4);
    for (let i = 0; i < elevations.length; i++) elevations[i] = buffer.readFloatLE(i * 4);
    const grid: TerrainGrid = { meta: data.terrain, elevations };
    const route = createRouteTimeline(data.route.points);
    for (let frame = 0; frame < 900; frame++) {
      const state = route(frame / 30);
      const surface = sampleTerrain(grid, state.projected);
      expect(surface).not.toBeNull();
      expect(state.elevation).toBeCloseTo(surface!, 5);
    }
    expect(data.route.timestamps).toBeNull();
    expect(data.route.duration).toBeNull();
  });
});
