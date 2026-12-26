import type { Dataset, TerrainGrid } from '../domain';

export async function loadDataset(signal?: AbortSignal): Promise<{ data: Dataset; grid: TerrainGrid }> {
  const response = await fetch('/demo/half-dome/manifest.json', { signal });
  if (!response.ok) throw new Error('The local terrain package is missing. Run npm run data:prepare.');
  const data = await response.json() as Dataset;
  const m = data.terrain;
  if (data.schemaVersion !== 1 || !m || !Number.isInteger(m.width) || m.width < 2 || !Number.isInteger(m.height) || m.height < 2) throw new Error('Unsupported terrain package.');
  const raster = await fetch(`/demo/half-dome/${m.elevationFile}`, { signal });
  if (!raster.ok) throw new Error('The local elevation file could not be loaded.');
  const buffer = await raster.arrayBuffer();
  if (buffer.byteLength !== m.width * m.height * 4) throw new Error('Elevation file is incomplete.');
  const view = new DataView(buffer);
  const elevations = new Float32Array(m.width * m.height);
  for (let i = 0; i < elevations.length; i++) {
    elevations[i] = view.getFloat32(i * 4, true);
    if (!Number.isFinite(elevations[i])) throw new Error('Terrain contains a missing elevation.');
  }
  if (data.route.provenance !== 'reconstructed' || data.route.points.length < 2) throw new Error('The demonstration route is invalid.');
  return { data, grid: { meta: m, elevations } };
}
