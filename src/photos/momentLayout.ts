/** Film-time easing keeps playback, scrubbing and exports in agreement. */
export function momentReveal(time: number, center: number, halfWindow = 1) {
  const t = Math.max(0, Math.min(1, (halfWindow - Math.abs(time - center)) / .4));
  return t * t * (3 - 2 * t);
}
export type ScreenAnchor = { x: number; y: number; visible: boolean };
export function momentLayout(anchor: ScreenAnchor, width: number, height: number, cardWidth: number, cardHeight: number, reveal: number, top = 16, bottom = 16) {
  const gap = cardWidth * .2;
  const x = Math.max(12, Math.min(width - cardWidth - 12, anchor.x - cardWidth - gap));
  const y = Math.max(top, Math.min(height - cardHeight - bottom, anchor.y - cardHeight - gap));
  const scale = .78 + .22 * reveal;
  return { x, y: y + (1 - reveal) * 24, scale,
    endX: x + cardWidth * .85, endY: y + cardHeight - 4 };
}
