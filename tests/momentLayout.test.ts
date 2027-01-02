import { expect, it } from 'vitest';
import { momentLayout, momentReveal } from '../src/photos/momentLayout';
it('reveals smoothly at film time and reverses deterministically when seeking', () => {
  expect(momentReveal(8,9)).toBe(0);
  expect(momentReveal(9,9)).toBe(1);
  expect(momentReveal(8.2,9)).toBeCloseTo(.5);
  expect(momentReveal(9.8,9)).toBeCloseTo(.5);
  expect(momentReveal(12,9)).toBe(0);
});
it('keeps the card inside portrait and desktop frames with export title/footer clearance', () => {
  for (const [width,height,w,h,top,bottom] of [[390,650,144,145,16,16],[1080,1920,390,338,420,240],[1000,700,190,170,16,16]]) {
    for(const [x,y] of [[5,5],[width-5,height-5],[width/2,height/2]]) {
      const layout=momentLayout({x,y,visible:true},width,height,w,h,1,top,bottom);
      expect(layout.x).toBeGreaterThanOrEqual(12);expect(layout.x+w).toBeLessThanOrEqual(width-12);
      expect(layout.y).toBeGreaterThanOrEqual(top);expect(layout.y+h).toBeLessThanOrEqual(height-bottom);
    }
  }
});
