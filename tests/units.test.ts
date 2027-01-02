import { expect, it, vi } from 'vitest';
import fs from 'node:fs';
import { distanceValue, heightValue, heightToMeters, formatDistance, formatHeight, parseUnits } from '../src/preferences/units';
import { createFilmComposer } from '../src/film/composeFilm';
import { demoPhotos } from '../src/photos/demoPhotos';
import type { Dataset } from '../src/domain';
it('converts exact mile and foot definitions without altering source values',()=>{
 expect(distanceValue(1609.344,'imperial')).toBe(1);
 expect(heightValue(.3048,'imperial')).toBe(1);
 expect(heightToMeters(100,'imperial')).toBe(30.48);
 expect(distanceValue(1000,'metric')).toBe(1);
 expect(heightValue(100,'metric')).toBe(100);
 expect(heightToMeters(heightValue(2678.35,'imperial'),'imperial')).toBeCloseTo(2678.35,9);
});
it('formats distance, altitude, signed differences and small measurements',()=>{
 expect(formatDistance(22997.566,'imperial')).toBe('14.3 mi');
 expect(formatDistance(22997.566,'metric')).toBe('23.0 km');
 expect(formatHeight(304.8,'imperial')).toBe('1,000 ft');
 expect(formatHeight(-.3048,'imperial',1)).toBe('-1.0 ft');
 expect(formatHeight(2.5,'imperial',1)).toBe('8.2 ft');
 expect(formatHeight(30.48,'metric',1)).toBe('30.5 m');
});
it('defaults to imperial and restores only valid preferences',()=>{
 expect(parseUnits(null)).toBe('imperial');expect(parseUnits('invalid')).toBe('imperial');
 expect(parseUnits('imperial')).toBe('imperial');expect(parseUnits('metric')).toBe('metric');
});
it('uses the requested units for opening, progress, elevation and closing film captions',()=>{
 const data:Dataset=JSON.parse(fs.readFileSync('public/demo/half-dome/manifest.json','utf8'));
 const photos=demoPhotos(data), texts:string[]=[];
 const context={globalAlpha:1,fillStyle:'',font:'',drawImage:()=>{},fillRect:()=>{},fillText:(text:string)=>texts.push(text),createLinearGradient:()=>({addColorStop:()=>{}})};
 vi.stubGlobal('document',{createElement:()=>({width:0,height:0,getContext:()=>context})});
 try {
  const imperial=createFilmComposer(data,photos,[]);
  imperial.draw({} as HTMLCanvasElement,2);imperial.draw({} as HTMLCanvasElement,20);imperial.draw({} as HTMLCanvasElement,28);
  expect(texts).toContain('7.1 mi');expect(texts.some(t=>t.includes('ft · DEM elevation'))).toBe(true);
  expect(texts).toContain('7.1 mi outward · 14.3 mi mapped round trip');
  expect(texts.some(t=>/\bkm\b|\bm · DEM/.test(t))).toBe(false);
  texts.length=0;
  const metric=createFilmComposer(data,photos,[],'metric');
  metric.draw({} as HTMLCanvasElement,2);metric.draw({} as HTMLCanvasElement,20);metric.draw({} as HTMLCanvasElement,28);
  expect(texts).toContain('11.5 km');expect(texts.some(t=>t.includes('m · DEM elevation'))).toBe(true);
  expect(texts).toContain('11.5 km outward · 23.0 km mapped round trip');
  expect(texts.some(t=>/\bmi\b|\bft\b/.test(t))).toBe(false);
 }finally{vi.unstubAllGlobals();}
});
