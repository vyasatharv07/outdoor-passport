import { describe, expect, it } from 'vitest';
import { project, unproject, groundDistance } from '../src/geography/coordinates';
import { gridPosition, gridCoordinate, sampleTerrain, drapeSegment } from '../src/geography/terrain';
import type { TerrainGrid } from '../src/domain';

function grid(values = [0, 0, 0, 10]): TerrainGrid {
  return { meta: { width: 2, height: 2, bounds: [0, 0, 2, 2], pixelSize: 1, origin: [1, 1], minElevation: 0, maxElevation: 10, verticalDatum: 'test', horizontalCrs: 'test', projection: '', elevationFile: '', imageryFile: '', imagerySize: 2 }, elevations: new Float32Array(values) };
}
describe('Coordinate conversion', () => {
  it('preserves a known geographic point through UTM conversion', () => {
    const original: [number, number] = [-119.5332525, 37.7460015];
    const p = project(original);
    expect(p[0]).toBeGreaterThan(270000); expect(p[0]).toBeLessThan(285000);
    expect(p[1]).toBeGreaterThan(4170000); expect(p[1]).toBeLessThan(4190000);
    const restored = unproject(p);
    expect(restored[0]).toBeCloseTo(original[0], 8); expect(restored[1]).toBeCloseTo(original[1], 8);
  });
  it('rejects swapped Yosemite coordinates and nonfinite input', () => {
    expect(() => project([37.7, -119.5])).toThrow();
    expect(() => project([NaN, 37.7])).toThrow();
  });
  it('computes spherical distances and handles duplicates', () => {
    expect(groundDistance([0, 0], [1, 0])).toBeCloseTo(111195.08, 1);
    expect(groundDistance([-119, 37], [-119, 37])).toBe(0);
  });
});
describe('Raster alignment and mesh sampling', () => {
  it('uses pixel centers rather than pixel boundaries', () => {
    expect(gridPosition(grid(), 0, 0)).toEqual([0.5, 1.5]);
    expect(gridCoordinate(grid(), [0.5, 1.5])).toEqual([0, 0]);
  });
  it('matches triangle interpolation, not bilinear interpolation', () => {
    // u=v=.75: triangular height = 5, bilinear height would be 5.625.
    expect(sampleTerrain(grid(), [1.25, 0.75])).toBeCloseTo(5, 8);
    expect(sampleTerrain(grid(), [0.75, 1.25])).toBe(0);
    expect(sampleTerrain(grid(), [1.5, 0.5])).toBe(10);
  });
  it('does not clamp outside points onto the edge', () => {
    expect(sampleTerrain(grid(), [0, 1])).toBeNull();
    expect(sampleTerrain(grid(), [2, 1])).toBeNull();
  });
  it('rejects missing height samples', () => {
    expect(sampleTerrain(grid([0, NaN, 0, 10]), [1, 1])).toBeNull();
  });
  it('splits a route crossing the mesh diagonal', () => {
    const g = grid();
    const points = drapeSegment(g, [0.5, 1.5], [1.5, 0.5]);
    expect(points).toHaveLength(3);
    expect(points[1]).toEqual([1, 1]);
    for (let i = 1; i < points.length; i++) {
      const a = points[i - 1], b = points[i];
      const midpoint: [number, number] = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      expect(sampleTerrain(g, midpoint)).toBeCloseTo((sampleTerrain(g, a)! + sampleTerrain(g, b)!) / 2, 8);
    }
  });
});
