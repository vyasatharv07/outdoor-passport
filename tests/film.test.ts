import { expect, it } from 'vitest';
import fs from 'node:fs';
import type { Dataset } from '../src/domain';
import { demoPhotos } from '../src/photos/demoPhotos';
import { FILM, filmPhotoAt } from '../src/film/composeFilm';
const data:Dataset=JSON.parse(fs.readFileSync('public/demo/half-dome/manifest.json','utf8'));
const photos=demoPhotos(data);
it('defines exactly 900 frames over thirty seconds',()=>{
 expect(FILM.frames/FILM.fps).toBe(FILM.seconds);
 expect(FILM.width/FILM.height).toBeCloseTo(9/16);
 expect((FILM.frames-1)/FILM.fps+1/FILM.fps).toBeCloseTo(30);
});
it('bundles three credited photos without inventing capture coordinates',()=>{
 expect(photos).toHaveLength(3);
 expect(new Set(photos.map(p=>p.id)).size).toBe(3);
 for(const p of photos){
  expect(p.illustrative).toBe(true);expect(p.license).toBe('CC0 1.0');
  expect(p.author.length).toBeGreaterThan(3);expect(p.source).toMatch(/^https:\/\/commons.wikimedia.org/);
  const image=fs.readFileSync('public'+p.url);expect(image[0]).toBe(255);expect(image[1]).toBe(216);
  expect(p.filmTime).toBeGreaterThanOrEqual(5);expect(p.filmTime).toBeLessThanOrEqual(25);
 }
});
it('shows every photograph around its landmark and is deterministic on backward seeks',()=>{
 for(const p of photos){expect(filmPhotoAt(photos,p.filmTime)?.id).toBe(p.id);}
 expect(filmPhotoAt(photos,0)).toBeUndefined();expect(filmPhotoAt(photos,29)).toBeUndefined();
 filmPhotoAt(photos,25);expect(filmPhotoAt(photos,photos[0].filmTime)?.id).toBe(photos[0].id);
});
