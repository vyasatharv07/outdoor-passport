import fs from 'node:fs/promises';
import path from 'node:path';
import proj4 from 'proj4';

const UTM = '+proj=utm +zone=11 +datum=WGS84 +units=m +no_defs';
const center = proj4('EPSG:4326', UTM, [-119.535, 37.741]);
// A square 10 km patch. Reproject both services to the identical UTM bounds.
const bounds = [center[0] - 5000, center[1] - 5000, center[0] + 5000, center[1] + 5000];
const cache = '.cache/source';
await fs.mkdir(cache, { recursive: true });
const services = {
  elevation: 'https://elevation.nationalmap.gov/arcgis/rest/services/3DEPElevation/ImageServer',
  imagery: 'https://imagery.nationalmap.gov/arcgis/rest/services/USGSNAIPImagery/ImageServer',
};
async function get(url, name, binary = false) {
  const target = path.join(cache, name);
  try { return binary ? await fs.readFile(target) : JSON.parse(await fs.readFile(target, 'utf8')); } catch {}
  console.log(`Downloading ${name}`);
  const response = await fetch(url, { signal: AbortSignal.timeout(180000) });
  if (!response.ok) throw new Error(`${name}: HTTP ${response.status}`);
  const buffer = Buffer.from(await response.arrayBuffer());
  if (!binary) {
    const json = JSON.parse(buffer.toString());
    if (json.error) throw new Error(JSON.stringify(json.error));
    await fs.writeFile(target, buffer);
    return json;
  }
  if (buffer.length < 1000 || response.headers.get('content-type')?.includes('json')) throw new Error(`Unexpected raster response: ${buffer.toString().slice(0,300)}`);
  await fs.writeFile(target, buffer);
  return buffer;
}
const requests = {};
for (const [kind, base] of Object.entries(services)) {
  const size = kind === 'elevation' ? 769 : 4000;
  const params = new URLSearchParams({
    bbox: bounds.join(','), bboxSR: '32611', imageSR: '32611', size: `${size},${size}`,
    format: kind === 'elevation' ? 'tiff' : 'jpg',
    pixelType: kind === 'elevation' ? 'F32' : 'U8',
    interpolation: 'RSP_BilinearInterpolation',
    renderingRule: JSON.stringify({ rasterFunction: kind === 'elevation' ? 'None' : 'NaturalColor' }),
    adjustAspectRatio: 'false', f: 'json',
  });
  requests[kind] = `${base}/exportImage?${params}`;
  const exported = await get(requests[kind], `${kind}-export.json`);
  await get(exported.href, kind === 'elevation' ? 'dem.tiff' : 'imagery.jpg', true);
  const fields = kind === 'elevation'
    ? 'OBJECTID,Name,ProductName,VerticalDatum,Source,Resolution_X,Resolution_Y,AcquisitionDate,URL,title'
    : 'OBJECTID,Name,Year,acquisition_date,resolution_value,resolution_units,agency,download_url';
  const query = new URLSearchParams({geometry: JSON.stringify({xmin:bounds[0],ymin:bounds[1],xmax:bounds[2],ymax:bounds[3],spatialReference:{wkid:32611}}), geometryType:'esriGeometryEnvelope',inSR:'32611',spatialRel:'esriSpatialRelIntersects',outFields:fields,returnGeometry:'false',f:'json'});
  await get(`${base}/query?${query}`, `${kind}-catalog.json`);
}
await fs.writeFile(path.join(cache, 'requests.json'), JSON.stringify({retrievedAt:new Date().toISOString(),crs:'EPSG:32611',projection:UTM,bounds,requests}, null, 2));
console.log('Public terrain and imagery cached. No personal data was transmitted.');
