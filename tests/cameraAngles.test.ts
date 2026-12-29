import { expect, it } from 'vitest';
import { angleAt, DEFAULT_ANGLE, saveAngle, validAngle } from '../src/timeline/cameraAngles';

it('arrives at saved angles, holds the last, and replaces an existing time', () => {
  const a = { time: 10, yaw: 1, pitch: 0.8, distance: 2000 };
  const b = { time: 20, yaw: 2, pitch: 1, distance: 1200 };
  let keys = saveAngle(saveAngle([], b), a);
  expect(keys.map(p => p.time)).toEqual([10, 20]);
  expect(angleAt(5, keys)).toEqual(DEFAULT_ANGLE);
  expect(angleAt(10, keys)).toEqual(a);
  expect(angleAt(20, keys)).toEqual(b);
  expect(angleAt(30, keys)).toEqual(b);
  expect(angleAt(15, keys)).toEqual({time: 15, yaw: 1.5, pitch: 0.9, distance: 1600});
  keys = saveAngle(keys, {...a, yaw: 0});
  expect(keys).toHaveLength(2);
  expect(angleAt(10, keys).yaw).toBe(0);
});

it('takes the short turn across the 180-degree boundary', () => {
  const radians = Math.PI / 180;
  const keys = [{...DEFAULT_ANGLE, yaw: 170 * radians}, {...DEFAULT_ANGLE, time: 15, yaw: -170 * radians}];
  expect(angleAt(10, keys).yaw).toBeCloseTo(Math.PI);
  const delta = angleAt(14.999, keys).yaw - angleAt(15, keys).yaw;
  expect(Math.atan2(Math.sin(delta), Math.cos(delta))).toBeCloseTo(0, 5);
});

it('rejects corrupt local camera preferences', () => {
  for (const value of [null, {}, {...DEFAULT_ANGLE, time: -1}, {...DEFAULT_ANGLE, pitch: NaN}, {...DEFAULT_ANGLE, distance: -5}]) expect(validAngle(value)).toBe(false);
  expect(validAngle(DEFAULT_ANGLE)).toBe(true);
});
