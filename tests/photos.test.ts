import { expect, it } from 'vitest';
import type { RoutePoint } from '../src/domain';
import { activePhotoIndex, photoFilmTime, photoSnapOptions } from '../src/geography/snapPhoto';
const point = (x: number, y: number, distance: number, elevation = 0): RoutePoint => ({coordinates:[0,0],projected:[x,y],distance,elevation});

it('snaps to the inside of a segment and preserves the original drop', () => {
  const drop: [number, number] = [25, 20];
  const result = photoSnapOptions([point(0,0,0,10),point(100,0,100,30)], drop)[0];
  expect(result.projected).toEqual([25,0]);
  expect(result.distance).toBe(25);
  expect(result.elevation).toBe(15);
  expect(result.offset).toBe(20);
  expect(result.dropped).toEqual([25,20]);
  drop[0] = 999;
  expect(result.dropped).toEqual([25,20]);
});
it('clamps endpoint drops and rejects a route without usable segments', () => {
  expect(photoSnapOptions([point(0,0,0),point(100,0,100)],[-20,0])[0].distance).toBe(0);
  expect(photoSnapOptions([point(0,0,0),point(100,0,100)],[150,0])[0].distance).toBe(100);
  expect(() => photoSnapOptions([point(0,0,0),point(0,0,1)],[0,0])).toThrow();
  expect(() => photoSnapOptions([], [0,0])).toThrow();
  expect(() => photoSnapOptions([point(0,0,0),point(100,0,100)],[NaN,0])).toThrow();
});
it('offers distinct nearby trail sections at a switchback', () => {
  const choices = photoSnapOptions([point(0,0,0),point(100,0,100),point(100,10,110),point(0,10,210)],[10,5]);
  expect(choices).toHaveLength(2);
  expect(choices.map(p => p.distance)).toEqual([10,200]);
  expect(choices.map(p => p.offset)).toEqual([5,5]);
});
it('uses confirmed distance to show a deterministic photo moment', () => {
  const placement = photoSnapOptions([point(0,0,0),point(100,0,100)],[50,1])[0];
  const photos = [{}, {placement}];
  expect(photoFilmTime(50,100)).toBe(15);
  expect(activePhotoIndex(photos,null,100)).toBe(-1);
  expect(activePhotoIndex(photos,12,100)).toBe(-1);
  expect(activePhotoIndex(photos,15,100)).toBe(1);
  activePhotoIndex(photos,25,100);
  expect(activePhotoIndex(photos,15,100)).toBe(1);
  expect(activePhotoIndex([{placement},{placement}],15,100)).toBe(0);
});
