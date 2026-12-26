import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import { project, unproject, groundDistance } from '../src/geography/coordinates.ts';
import { sampleTerrain } from '../src/geography/terrain.ts';

const folder='public/demo/half-dome';
const data=JSON.parse(await fs.readFile(`${folder}/manifest.json`,'utf8'));
const buffer=await fs.readFile(`${folder}/elevation.f32`);
assert.equal(buffer.length,data.terrain.width*data.terrain.height*4);
const elevations=new Float32Array(buffer.length/4);
for(let i=0;i<elevations.length;i++){elevations[i]=buffer.readFloatLE(i*4);assert.ok(Number.isFinite(elevations[i]));}
const grid={meta:data.terrain,elevations};
assert.equal(data.route.provenance,'reconstructed');
assert.equal(data.route.duration,null);assert.equal(data.route.timestamps,null);
assert.ok(data.route.coordinates.length>500);
let maximumSurfaceError=0,maximumRoundtripError=0,maximumSegment=0;
for(let i=0;i<data.route.points.length;i++) {
  const p=data.route.points[i];
  const height=sampleTerrain(grid,p.projected);
  assert.notEqual(height,null);assert.ok(Math.abs(p.elevation-height)<1e-4);
  const restored=unproject(project(p.coordinates));
  maximumRoundtripError=Math.max(maximumRoundtripError,groundDistance(restored,p.coordinates));
  if(i>0){
    const previous=data.route.points[i-1];
    assert.ok(p.distance>previous.distance);
    maximumSegment=Math.max(maximumSegment,p.distance-previous.distance);
    for(const f of [.25,.5,.75]) {
      const midpoint=p.projected.map((v,k)=>previous.projected[k]+(v-previous.projected[k])*f);
      const surface=sampleTerrain(grid,midpoint);
      const interpolated=previous.elevation+(p.elevation-previous.elevation)*f;
      maximumSurfaceError=Math.max(maximumSurfaceError,Math.abs(surface-interpolated));
    }
  }
}
assert.ok(maximumSurfaceError<0.001,`Route cuts through mesh: ${maximumSurfaceError}m`);
assert.ok(maximumRoundtripError<0.001);
assert.ok(maximumSegment<30,`Unexpected draped route gap ${maximumSegment}m`);
assert.ok(data.route.oneWayDistance>9000 && data.route.oneWayDistance<16000);
assert.equal(data.route.roundTripDistance,2*data.route.oneWayDistance);
const gpx=await fs.readFile(`${folder}/half-dome-reconstructed.gpx`,'utf8');
assert.ok(!gpx.includes('<time>'));assert.ok(!gpx.includes('<ele>'));
assert.ok(gpx.includes('reconstructed'));assert.ok(gpx.includes('ODbL'));
const source=JSON.parse(await fs.readFile(`${folder}/osm-source.json`,'utf8'));
const sourceNodes=new Map(source.nodes.map(n=>[n.id,n]));
const edges=new Set(source.ways.flatMap(w=>w.nodes.slice(1).flatMap((n,i)=>[`${w.nodes[i]},${n}`,`${n},${w.nodes[i]}`])));
const coordsToId=new Map(source.nodes.map(n=>[`${n.lon},${n.lat}`,n.id]));
for(let i=1;i<data.route.coordinates.length;i++){
  const a=coordsToId.get(data.route.coordinates[i-1].join(',')),b=coordsToId.get(data.route.coordinates[i].join(','));
  assert.ok(sourceNodes.has(a)&&sourceNodes.has(b));assert.ok(edges.has(`${a},${b}`),'Invented route connector');
}
console.log(JSON.stringify({status:'pass',elevationSamples:elevations.length,routeVertices:data.route.points.length,maximumSurfaceErrorMeters:maximumSurfaceError,coordinateRoundtripErrorMeters:maximumRoundtripError,maximumRouteSegmentMeters:maximumSegment,notes:'Numerical consistency checked. No surveyed ground-truth accuracy claim.'},null,2));
