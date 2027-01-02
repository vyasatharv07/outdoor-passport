import { useLayoutEffect, useRef } from 'react';
import type { TerrainScene } from '../rendering/TerrainScene';
import type { PhotoPlacement } from '../geography/snapPhoto';
import { momentLayout, momentReveal } from '../photos/momentLayout';

type MomentPhoto = { name: string; url: string; author?: string; illustrative?: boolean; placement?: PhotoPlacement };
export function PhotoMoment({scene, photo, time, center}: {scene:TerrainScene; photo:MomentPhoto; time:number; center:number}) {
  const root = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLElement>(null);
  const stem = useRef<SVGPathElement>(null);
  const dot = useRef<SVGCircleElement>(null);
  useLayoutEffect(() => {
    const update = () => {
      if (!root.current || !card.current || !photo.placement) return;
      const anchor = scene.projectTrailPoint(photo.placement);
      const reveal = momentReveal(time, center);
      const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
      const host = root.current;
      const layout = momentLayout(anchor, host.clientWidth, host.clientHeight, card.current.offsetWidth, card.current.offsetHeight, reduced ? 1 : reveal);
      host.style.opacity = String(anchor.visible ? reveal : 0);
      card.current.style.transform = `translate(${layout.x}px,${layout.y}px) scale(${reduced ? 1 : layout.scale})`;
      stem.current?.setAttribute('d', `M ${anchor.x} ${anchor.y} Q ${anchor.x} ${layout.endY + 22} ${layout.endX} ${layout.endY}`);
      dot.current?.setAttribute('cx', String(anchor.x)); dot.current?.setAttribute('cy', String(anchor.y));
      host.dataset.anchorX = String(anchor.x); host.dataset.anchorY = String(anchor.y);
    };
    update();
    return scene.subscribeRender(update);
  }, [scene, photo, time, center]);
  return <div className="trail-photo-overlay" ref={root} data-testid="photo-moment">
    <svg className="photo-tether" aria-hidden="true"><path ref={stem}/><circle ref={dot} r="4"/></svg>
    <figure ref={card} className="photo-moment"><img src={photo.url} alt={photo.name}/><figcaption><strong>{photo.name}</strong><span>{photo.illustrative ? `${photo.author} · CC0 · illustrative view` : 'Your trail memory'}</span></figcaption></figure>
  </div>;
}
