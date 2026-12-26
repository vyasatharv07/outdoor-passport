import { useMemo, useState } from 'react';
import type { RoutePoint } from '../domain';

export function ElevationProfile({ points, onSelect }: { points: RoutePoint[]; onSelect: (index: number) => void }) {
  const [selected, setSelected] = useState<number | null>(null);
  const chart = useMemo(() => {
    const low = Math.floor(Math.min(...points.map(p => p.elevation)) / 500) * 500;
    const high = Math.ceil(Math.max(...points.map(p => p.elevation)) / 500) * 500;
    const distance = points.at(-1)!.distance;
    const x = (p: RoutePoint) => 42 + p.distance / distance * 740;
    const y = (p: RoutePoint) => 94 - (p.elevation - low) / (high - low) * 78;
    const sampled = points.filter((_, i) => i % 4 === 0 || i === points.length - 1);
    const line = sampled.map((p, i) => `${i === 0 ? 'M' : 'L'}${x(p).toFixed(1)},${y(p).toFixed(1)}`).join(' ');
    return { line, area: `${line} L782,98 L42,98 Z`, low, high, distance, x, y };
  }, [points]);
  const select = (fraction: number) => {
    const distance = Math.max(0, Math.min(1, fraction)) * chart.distance;
    let lo = 0, hi = points.length - 1;
    while (lo < hi) { const mid = (lo + hi) >>> 1; if (points[mid].distance < distance) lo = mid + 1; else hi = mid; }
    setSelected(lo); onSelect(lo);
  };
  return <section className="profile" aria-label="Terrain elevation along the outward route">
    <div className="profile-header"><div><span className="eyebrow">THE ASCENT</span><h2>Reading the landscape</h2></div><p>{selected === null ? 'Terrain-derived elevation · outward route' : `${(points[selected].distance / 1000).toFixed(2)} km along route · ${Math.round(points[selected].elevation).toLocaleString()} m`}</p></div>
    <svg viewBox="0 0 800 120" role="img" aria-label="Elevation profile from Happy Isles to Half Dome" onClick={event => {
      const rect = event.currentTarget.getBoundingClientRect(); select(((event.clientX - rect.left) / rect.width * 800 - 42) / 740);
    }}>
      <defs><linearGradient id="elevation-fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#668c76" stopOpacity=".3"/><stop offset="100%" stopColor="#668c76" stopOpacity=".03"/></linearGradient></defs>
      {[18, 57, 96].map((y, i) => <g key={y}><line x1="42" x2="782" y1={y} y2={y} stroke="#d8dace" strokeDasharray="3 5"/><text x="0" y={y + 4} className="profile-label">{Math.round(chart.high - i * (chart.high - chart.low) / 2)}</text></g>)}
      <path d={chart.area} fill="url(#elevation-fill)"/><path d={chart.line} fill="none" stroke="#446d56" strokeWidth="1.8" strokeLinejoin="round"/>
      {selected !== null && <g><line x1={chart.x(points[selected])} x2={chart.x(points[selected])} y1="12" y2="98" stroke="#bd733d" strokeDasharray="3 3"/><circle cx={chart.x(points[selected])} cy={chart.y(points[selected])} r="4" fill="#e68a48" stroke="#fff" strokeWidth="2"/></g>}
      <text x="42" y="116" className="profile-label">0 km</text><text x="412" y="116" textAnchor="middle" className="profile-label">{(chart.distance / 2000).toFixed(1)} km</text><text x="782" y="116" textAnchor="end" className="profile-label">{(chart.distance / 1000).toFixed(1)} km</text>
    </svg>
    <input className="profile-scrubber" type="range" aria-label="Inspect distance along the outward route" min="0" max="1000" value={selected === null ? 0 : Math.round(points[selected].distance / chart.distance * 1000)} onChange={e => select(Number(e.target.value) / 1000)}/>
  </section>;
}
