import type { TerrainGrid, XY } from '../domain.ts';

/** The raster describes pixel AREAS. Mesh vertices sit at their centers. */
export function gridPosition(grid: TerrainGrid, column: number, row: number): XY {
  const { bounds, width, height } = grid.meta;
  return [bounds[0] + (column + 0.5) * (bounds[2] - bounds[0]) / width,
    bounds[3] - (row + 0.5) * (bounds[3] - bounds[1]) / height];
}

export function gridCoordinate(grid: TerrainGrid, point: XY): XY {
  const { bounds, width, height } = grid.meta;
  return [(point[0] - bounds[0]) / (bounds[2] - bounds[0]) * width - 0.5,
    (bounds[3] - point[1]) / (bounds[3] - bounds[1]) * height - 0.5];
}

/** Barycentric interpolation on the EXACT diagonal used in the rendered mesh. */
export function sampleTerrain(grid: TerrainGrid, point: XY): number | null {
  const { width, height } = grid.meta;
  const [gx, gy] = gridCoordinate(grid, point);
  const epsilon = 1e-7;
  if (gx < -epsilon || gy < -epsilon || gx > width - 1 + epsilon || gy > height - 1 + epsilon) return null;
  const x = Math.max(0, Math.min(width - 1, gx));
  const y = Math.max(0, Math.min(height - 1, gy));
  const col = Math.min(width - 2, Math.floor(x));
  const row = Math.min(height - 2, Math.floor(y));
  const u = x - col, v = y - row;
  const a = grid.elevations[row * width + col];
  const b = grid.elevations[row * width + col + 1];
  const c = grid.elevations[(row + 1) * width + col];
  const d = grid.elevations[(row + 1) * width + col + 1];
  if (![a, b, c, d].every(Number.isFinite)) return null;
  return u + v <= 1 ? a + (b - a) * u + (c - a) * v : d + (c - d) * (1 - u) + (b - d) * (1 - v);
}

/** Split at all crossed triangle edges so connecting route vertices cannot cut
 * through a ridge between samples. No GPS snapping or geometry smoothing. */
export function drapeSegment(grid: TerrainGrid, a: XY, b: XY): XY[] {
  const ga = gridCoordinate(grid, a), gb = gridCoordinate(grid, b);
  const cuts = new Set([0, 1]);
  for (const [start, end] of [[ga[0], gb[0]], [ga[1], gb[1]], [ga[0] + ga[1], gb[0] + gb[1]]]) {
    if (Math.abs(end - start) < 1e-10) continue;
    for (let edge = Math.ceil(Math.min(start, end)); edge < Math.max(start, end); edge++) {
      const t = (edge - start) / (end - start);
      if (t > 1e-8 && t < 1 - 1e-8) cuts.add(t);
    }
  }
  return [...cuts].sort((x, y) => x - y).map(t => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
}
