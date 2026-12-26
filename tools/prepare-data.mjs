import fs from 'node:fs/promises';
import { fromFile } from 'geotiff';
import { project, unproject, groundDistance, LOCAL_PROJECTION } from '../src/geography/coordinates.ts';
import { sampleTerrain, drapeSegment } from '../src/geography/terrain.ts';

const cache = '.cache/source';
const out = 'public/demo/half-dome';
await fs.mkdir(out, { recursive: true });
const read = async name => JSON.parse(await fs.readFile(`${cache}/${name}`, 'utf8'));
const osm = await read('osm.json');
const exportInfo = await read('elevation-export.json');
const imageryExport = await read('imagery-export.json');
const requests = await read('requests.json');
const elevationCatalog = await read('elevation-catalog.json');
const imageryCatalog = await read('imagery-catalog.json');
const nodes = new Map(osm.elements.filter(e => e.type === 'node').map(n => [n.id, n]));
const ways = osm.elements.filter(e => e.type === 'way' && ['path','footway','steps','pedestrian'].includes(e.tags?.highway) && e.tags?.access !== 'private' && e.tags?.foot !== 'no' && !e.tags?.climbing);
const graph = new Map();
for (const way of ways) {
  for (let i = 1; i < way.nodes.length; i++) {
    const a = nodes.get(way.nodes[i - 1]), b = nodes.get(way.nodes[i]);
    if (!a || !b) throw new Error(`Incomplete OSM way ${way.id}`);
    const weight = groundDistance([a.lon,a.lat], [b.lon,b.lat]);
    for (const [start,end] of [[a.id,b.id],[b.id,a.id]]) {
      if (!graph.has(start)) graph.set(start, []);
      graph.get(start).push({ id:end, weight, way:way.id });
    }
  }
}
// Deliberate via-points select the Mist Trail, not a different shortest approach.
const via = [1742208425, 485155352, 843481246, 842918670, 11770524249];
function shortestPath(start, end) {
  const distances = new Map([[start,0]]), previous = new Map(), pending = new Set([start]), visited = new Set();
  while (pending.size) {
    let current = null, distance = Infinity;
    for (const id of pending) if (distances.get(id) < distance) { current=id; distance=distances.get(id); }
    if (current === end) break;
    pending.delete(current); visited.add(current);
    for (const edge of graph.get(current) ?? []) {
      if (visited.has(edge.id)) continue;
      const candidate = distance + edge.weight;
      if (candidate < (distances.get(edge.id) ?? Infinity)) {
        distances.set(edge.id,candidate); previous.set(edge.id,{id:current,way:edge.way}); pending.add(edge.id);
      }
    }
  }
  if (!previous.has(end)) throw new Error(`No connected trail between ${start} and ${end}. Do not invent a connector.`);
  const ids=[end], usedWays=[];
  while (ids[0] !== start) { const p=previous.get(ids[0]); ids.unshift(p.id); usedWays.unshift(p.way); }
  return {ids,usedWays};
}
let ids=[],usedWays=[];
for (let i=1;i<via.length;i++) {
  const part=shortestPath(via[i-1],via[i]);
  ids.push(...(i===1?part.ids:part.ids.slice(1))); usedWays.push(...part.usedWays);
}
const uniqueWays=[...new Set(usedWays)];
const coordinates=ids.map(id=>{const n=nodes.get(id);return [n.lon,n.lat];});
const tiff=await fromFile(`${cache}/dem.tiff`);
const image=await tiff.getImage();
const elevations=(await image.readRasters())[0];
const bounds=image.getBoundingBox();
if(image.getGeoKeys().ProjectedCSTypeGeoKey!==32611) throw new Error('Unexpected DEM coordinate reference.');
const expected=exportInfo.extent;
if(Math.max(...bounds.map((v,i)=>Math.abs(v-[expected.xmin,expected.ymin,expected.xmax,expected.ymax][i])))>0.01) throw new Error('DEM bounds do not match service metadata.');
const ie=imageryExport.extent;
if(Math.max(...bounds.map((v,i)=>Math.abs(v-[ie.xmin,ie.ymin,ie.xmax,ie.ymax][i])))>0.01) throw new Error('Imagery and terrain extents differ.');
let min=Infinity,max=-Infinity;
for(const h of elevations) { if(!Number.isFinite(h)||h<0||h>5000) throw new Error('DEM contains invalid elevations.'); min=Math.min(min,h);max=Math.max(max,h); }
const terrain={width:image.getWidth(),height:image.getHeight(),bounds,pixelSize:(bounds[2]-bounds[0])/image.getWidth(),minElevation:min,maxElevation:max,verticalDatum:'NAVD88 (meters); USGS source catalog',horizontalCrs:'EPSG:32611 · WGS 84 / UTM zone 11N',projection:LOCAL_PROJECTION,origin:[(bounds[0]+bounds[2])/2,(bounds[1]+bounds[3])/2],elevationFile:'elevation.f32',imageryFile:'imagery.jpg',imagerySize:imageryExport.width};
const grid={meta:terrain,elevations};
const points=[];
let distance=0;
for(let i=1;i<coordinates.length;i++) {
  const a=project(coordinates[i-1]), b=project(coordinates[i]);
  const segment=drapeSegment(grid,a,b);
  for(const p of i===1?segment:segment.slice(1)) {
    const elevation=sampleTerrain(grid,p);
    if(elevation===null) throw new Error('Route leaves prepared terrain.');
    const coordinate=unproject(p);
    if(points.length) distance+=groundDistance(points.at(-1).coordinates,coordinate);
    points.push({coordinates:coordinate,projected:p,elevation,distance});
  }
}
if(distance<9000||distance>16000) throw new Error(`Unexpected one-way route length: ${distance} m. Inspect selected ways.`);
const landmarkDefs=[
  ['trailhead',1742208425,'Happy Isles','Trailhead','Mapped trailhead; the start of the reconstructed route.'],
  ['vernal',243671668,'Vernal Fall','Vernal Fall','Waterfall position from OpenStreetMap. Its map elevation is not a surveyed control point.'],
  ['nevada',243671720,'Nevada Fall','Nevada Fall','A landmark for inspecting imagery and terrain alignment.'],
  ['summit',4338669222,'Half Dome','Half Dome','Mapped summit. The route ends on the summit plateau, near this landmark.'],
];
const landmarks=landmarkDefs.map(([id,nodeId,name,shortName,description])=>{
  const n=nodes.get(nodeId); const coordinates=[n.lon,n.lat];
  return {id,name,shortName,coordinates,osmNode:nodeId,sourceElevation:n.tags?.ele?Number(n.tags.ele):null,elevation:sampleTerrain(grid,project(coordinates)),description};
});
const data={schemaVersion:1,title:'Half Dome',retrievedAt:requests.retrievedAt,terrain,
  route:{provenance:'reconstructed',description:'Happy Isles to Half Dome via the Mist Trail; return retraces the same mapped path. Visualization sample, not a navigation route or recorded activity.',coordinates,osmWayIds:uniqueWays,oneWayDistance:distance,roundTripDistance:distance*2,duration:null,timestamps:null,points},landmarks,
  checks:[
    {name:'Shared coordinate system',status:'pass',detail:'DEM and imagery exported to the same EPSG:32611 bounds; WGS84 route projected with PROJ definitions.'},
    {name:'Raster coverage',status:'pass',detail:`${elevations.length.toLocaleString('en-US')} finite elevation samples; all route vertices are inside the mesh.`},
    {name:'Connected trail geometry',status:'pass',detail:`${coordinates.length} OSM vertices across ${uniqueWays.length} connected ways; Mist Trail via-points enforced.`},
    {name:'Surface placement',status:'pass',detail:'Route split at terrain triangle edges and sampled on the same triangles. A small display lift is adjustable.'},
    {name:'Real-world positional accuracy',status:'review',detail:'Not surveyed. Check landmarks visually; map and imagery dates differ. Bridges, cables and overhangs are not resolved by this heightfield.'},
  ],
  sources:[
    {name:'USGS 3DEP',url:'https://elevation.nationalmap.gov/arcgis/rest/services/3DEPElevation/ImageServer',license:'U.S. public domain',note:'Multi-resolution bare-earth DEM, sampled on a 769 × 769 grid. Grid spacing is not positional accuracy; source catalog retained.'},
    {name:'USDA NAIP / USGS',url:'https://imagery.nationalmap.gov/arcgis/rest/services/USGSNAIPImagery/ImageServer',license:'U.S. public domain',note:'Natural-color aerial imagery, reprojected to match terrain. 4,000 × 4,000 export over 10 km; source catalog retained.'},
    {name:'OpenStreetMap contributors',url:'https://www.openstreetmap.org/copyright',license:'ODbL 1.0',note:'Reconstructed route and landmark locations. The derived geographic data is offered under ODbL, separately from application code.'},
  ]};
const binary=Buffer.alloc(elevations.length*4);
for(let i=0;i<elevations.length;i++) binary.writeFloatLE(elevations[i],i*4);
await fs.writeFile(`${out}/elevation.f32`,binary);
await fs.copyFile(`${cache}/imagery.jpg`,`${out}/imagery.jpg`);
await fs.writeFile(`${out}/manifest.json`,JSON.stringify(data));
await fs.writeFile(`${out}/source-catalog.json`,JSON.stringify({requests,elevation: elevationCatalog.features.map(f=>f.attributes),imagery:imageryCatalog.features.map(f=>f.attributes)},null,2));
const sourceWays=ways.filter(w=>uniqueWays.includes(w.id)).map(({id,nodes,tags,version})=>({id,nodes,tags,version}));
const nodeIds=new Set(sourceWays.flatMap(w=>w.nodes));
const sourceNodes=[...nodeIds].map(id=>{const n=nodes.get(id);return {id,lon:n.lon,lat:n.lat};});
await fs.writeFile(`${out}/osm-source.json`,JSON.stringify({license:'ODbL-1.0',attribution:'© OpenStreetMap contributors',url:'https://www.openstreetmap.org/copyright',via,ways:sourceWays,nodes:sourceNodes}));
const roundTrip=[...coordinates,...coordinates.slice(0,-1).reverse()];
const gpx=`<?xml version="1.0" encoding="UTF-8"?>\n<gpx version="1.1" creator="Outdoor Passport" xmlns="http://www.topografix.com/GPX/1/1/"><metadata><name>Half Dome — reconstructed demonstration</name><desc>Mapped OSM route, not a GPS recording. No recorded timestamps or activity duration. Visualization only. © OpenStreetMap contributors; ODbL 1.0.</desc><link href="https://www.openstreetmap.org/copyright" /></metadata><rte><name>Happy Isles to Half Dome and return via Mist Trail</name><type>reconstructed</type>${roundTrip.map(([lon,lat])=>`<rtept lat="${lat}" lon="${lon}" />`).join('')}</rte></gpx>\n`;
await fs.writeFile(`${out}/half-dome-reconstructed.gpx`,gpx);
await tiff.close();
console.log(JSON.stringify({oneWayKm:distance/1000,roundTripKm:distance*2/1000,sourceVertices:coordinates.length,drapedVertices:points.length,ways:uniqueWays,landmarks:landmarks.map(l=>({name:l.name,dem:l.elevation,osm:l.sourceElevation}))},null,2));
