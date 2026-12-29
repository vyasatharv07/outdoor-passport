export interface CameraAngle { time: number; yaw: number; pitch: number; distance: number }
export const DEFAULT_ANGLE: CameraAngle = { time: 5, yaw: Math.atan2(-400, 500), pitch: Math.atan2(1800, Math.hypot(400, 500)), distance: Math.hypot(400, 1800, 500) };
export const ease = (t: number) => { const x = Math.max(0, Math.min(1, t)); return x * x * (3 - 2 * x); };
export function validAngle(value: unknown): value is CameraAngle {
  if (!value || typeof value !== 'object') return false;
  const p = value as CameraAngle;
  return [p.time, p.yaw, p.pitch, p.distance].every(Number.isFinite) && p.time >= 5 && p.time <= 25 && p.pitch >= 0.07 && p.pitch <= Math.PI / 2 && p.distance >= 450 && p.distance <= 23000;
}
export function saveAngle(angles: readonly CameraAngle[], angle: CameraAngle): CameraAngle[] {
  return [...angles.filter(p => p.time !== angle.time), angle].sort((a, b) => a.time - b.time);
}
/** Ease between saved orientations along the shorter arc, holding the last view. */
export function angleAt(time: number, angles: readonly CameraAngle[]): CameraAngle {
  const keys = angles[0]?.time === 5 ? angles : [DEFAULT_ANGLE, ...angles];
  if (time <= keys[0].time) return keys[0];
  const next = keys.findIndex(p => p.time > time);
  if (next === -1) return keys.at(-1)!;
  const a = keys[next - 1], b = keys[next], t = ease((time - a.time) / (b.time - a.time));
  const turn = Math.atan2(Math.sin(b.yaw - a.yaw), Math.cos(b.yaw - a.yaw));
  return { time, yaw: a.yaw + turn * t, pitch: a.pitch + (b.pitch - a.pitch) * t, distance: a.distance + (b.distance - a.distance) * t };
}
