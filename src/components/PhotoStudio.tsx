import { useEffect, useMemo, useRef, useState, type PointerEvent } from 'react';
import { useUnits } from '../preferences/UnitsContext';
import { formatDistance, formatHeight, heightToMeters, heightUnit } from '../preferences/units';
import { createPortal } from 'react-dom';
import type { Dataset, XY } from '../domain';
import { activePhotoIndex, photoFilmTime, photoSnapOptions, type PhotoPlacement } from '../geography/snapPhoto';
import { unproject } from '../geography/coordinates';
import { createRouteTimeline } from '../timeline/routeTimeline';
import { demoPhotos } from '../photos/demoPhotos';
import { createLocalPreview } from '../photos/localPhoto';
import '../photos.css';

type Photo = { illustrative?: boolean; author?: string; id: string; name: string; url: string; placement?: PhotoPlacement; previous?: PhotoPlacement };
type Draft = { photoId: string; choices: PhotoPlacement[]; chosen: number };

export function PhotoStudio({ data, time, pause, seek, previewHost }: {
  previewHost: HTMLElement | null;
  data: Dataset; time: number | null; pause: () => void; seek: (time: number) => void;
}) {
  const {units} = useUnits();
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [drag, setDrag] = useState<XY | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const urls = useRef(new Set<string>());
  const alive = useRef(true);
  const svg = useRef<SVGSVGElement>(null);
  const points = data.route.points;
  const length = points.at(-1)!.distance;
  const evaluate = useMemo(() => createRouteTimeline(points), [points]);
  const [west, south, east, north] = data.terrain.bounds;
  const toMap = (p: XY): XY => [(p[0] - west) / (east - west) * 1000, (north - p[1]) / (north - south) * 1000];
  const routePath = useMemo(() => points.map(p => `${(p.projected[0] - west) / (east - west) * 1000},${(north - p.projected[1]) / (north - south) * 1000}`).join(' '), [points, west, east, north, south]);
  const mapLandmarks = useMemo(() => data.landmarks.map(l => {
    const closest = points.reduce((best, p) => Math.hypot(p.coordinates[0] - l.coordinates[0], p.coordinates[1] - l.coordinates[1]) < Math.hypot(best.coordinates[0] - l.coordinates[0], best.coordinates[1] - l.coordinates[1]) ? p : best);
    return { id: l.id, name: l.shortName, x: (closest.projected[0] - west) / (east - west) * 1000, y: (north - closest.projected[1]) / (north - south) * 1000 };
  }), [data.landmarks, points, west, east, north, south]);
  const selected = photos.find(p => p.id === selectedId);
  const proposal = draft?.photoId === selectedId ? draft.choices[draft.chosen] : undefined;
  const pin = drag ?? proposal?.projected ?? selected?.placement?.projected ?? points[0].projected;
  const active = photos[activePhotoIndex(photos, time, length)];
  const [pinX, pinY] = toMap(pin);

  useEffect(() => {
    alive.current = true;
    const owned = urls.current;
    return () => { alive.current = false; owned.forEach(URL.revokeObjectURL); owned.clear(); };
  }, []);
  const propose = (dropped: XY) => {
    if (!selected) return;
    setDraft({ photoId: selected.id, choices: photoSnapOptions(points, dropped), chosen: 0 });
    setError('');
  };
  const pointerPosition = (event: PointerEvent): XY | null => {
    const matrix = svg.current?.getScreenCTM();
    if (!matrix) return null;
    const p = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
    if (p.x < 0 || p.x > 1000 || p.y < 0 || p.y > 1000) return null;
    return [west + p.x / 1000 * (east - west), north - p.y / 1000 * (north - south)];
  };
  const finishDrag = (event: PointerEvent<SVGCircleElement>) => {
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
    event.currentTarget.releasePointerCapture(event.pointerId);
    const dropped = pointerPosition(event);
    if (dropped) propose(dropped);
    else setError('Drop the pin inside the placement map. Your previous placement is unchanged.');
    setDrag(null);
  };
  const importFiles = async (files: File[]) => {
    if (loading) return;
    pause(); setLoading(true); setError('');
    const imported: Photo[] = [], errors: string[] = [];
    for (const file of files.slice(0, Math.max(0, 8 - photos.length))) {
      try {
        const url = await createLocalPreview(file);
        if (!alive.current) { URL.revokeObjectURL(url); break; }
        urls.current.add(url);
        imported.push({ id: crypto.randomUUID(), name: file.name, url });
      } catch (e) { errors.push(e instanceof Error ? e.message : 'Could not open this photo.'); }
    }
    if (!alive.current) return;
    if (files.length + photos.length > 8) errors.push('This prototype supports eight photos at a time.');
    setPhotos(all => [...all, ...imported]);
    if (imported.length) { setSelectedId(imported[0].id); setDraft(null); }
    setError(errors.join(' ')); setLoading(false);
  };
  const confirm = () => {
    if (!proposal || !selected) return;
    setPhotos(all => all.map(p => p.id === selected.id ? { ...p, previous: p.placement, placement: proposal } : p));
    setDraft(null);
  };
  return <section className="photo-studio" aria-label="Photo placement">
    <div className="photo-heading"><div><span className="eyebrow">STEP 03 · PHOTO MOMENTS</span><h2>Place a memory on the trail.</h2></div><label className="photo-import">Add photos<input type="file" accept="image/jpeg,image/png,image/webp" multiple disabled={loading || photos.length >= 8} aria-label="Add photos" onChange={e => { const files = Array.from(e.target.files ?? []); e.target.value = ''; void importFiles(files); }}/></label></div>
    <button className="full-route-button" disabled={loading || photos.length > 5} onClick={() => { pause(); const examples=demoPhotos(data).map(p=>({...p,id:crypto.randomUUID()})); setPhotos(all=>[...all,...examples]); setSelectedId(examples[0].id);setDraft(null); }}>Load example photos</button>
    <p>Choose a photo, then drag its numbered pin on the placement map. It snaps to the trail when you release it. Confirm the proposed location before it appears in playback.</p>
    <p className="photo-privacy">Local session only · no uploads · originals unchanged. Refreshing clears these photos and placements. Up to eight JPEG, PNG, or WebP images.</p>
    {loading && <p role="status">Preparing local previews…</p>}
    {error && <p role="alert">{error}</p>}
    {!!photos.length && <div className="photo-thumbnails" aria-label="Imported photos">{photos.map((p, i) => <div key={p.id}><button aria-pressed={p.id === selectedId} onClick={() => { pause(); setSelectedId(p.id); setDraft(null); setError(''); }}><img src={p.url} alt=""/><span>{i + 1}. {p.name}</span><small>{p.placement ? (p.illustrative ? 'Illustrative landmark photo · CC0' : 'User placed · snapped to trail') : 'Not placed yet'}</small></button><button aria-label={`Remove ${p.name}`} onClick={() => { setPhotos(all => all.filter(other => other.id !== p.id)); if (p.id === selectedId) { setSelectedId(null); setDraft(null); } URL.revokeObjectURL(p.url); urls.current.delete(p.url); }}>Remove</button></div>)}</div>}
    {selected && <div className="photo-placement-grid">
      <div className="photo-map-wrap"><svg ref={svg} viewBox="0 0 1000 1000" className="photo-placement-map" aria-label="Photo placement map" data-testid="photo-map">
        <image href={'/demo/half-dome/' + data.terrain.imageryFile} width="1000" height="1000"/>
        <polyline points={routePath} fill="none" stroke="#f3a356" strokeWidth="4"/>
        {mapLandmarks.map(l => <text key={l.id} x={l.x + 15} y={l.y - 12} className="photo-map-label">{l.name}</text>)}
        {photos.filter(p => p.id !== selectedId && p.placement).map(p => { const [x, y] = toMap(p.placement!.projected); return <circle key={p.id} cx={x} cy={y} r="9" fill="#ffffff"/>; })}
        {proposal && <><line x1={toMap(proposal.dropped)[0]} y1={toMap(proposal.dropped)[1]} x2={pinX} y2={pinY} stroke="white" strokeDasharray="8 6" strokeWidth="3"/><circle cx={toMap(proposal.dropped)[0]} cy={toMap(proposal.dropped)[1]} r="7" fill="none" stroke="white" strokeWidth="3"/></>}
        <circle cx={pinX} cy={pinY} r="22" className="photo-pin" role="button" tabIndex={0} aria-label={`Drag photo pin for ${selected.name}`} onPointerDown={e => { e.preventDefault(); pause(); e.currentTarget.setPointerCapture(e.pointerId); setDrag(pin); }} onPointerMove={e => { if (e.currentTarget.hasPointerCapture(e.pointerId)) { const p = pointerPosition(e); if (p) { setDrag(p); } } }} onPointerUp={finishDrag} onPointerCancel={() => { setDrag(null); }} onKeyDown={e => { const directions: Record<string, XY> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }; const direction = directions[e.key]; if (!direction) return; e.preventDefault(); const base = proposal?.dropped ?? pin; const step = heightToMeters(e.shiftKey ? 10 : 100, units); propose([Math.max(west, Math.min(east, base[0] + direction[0] * step)), Math.max(south, Math.min(north, base[1] + direction[1] * step))]); }}/>
        <text x={pinX} y={pinY + 8} className="photo-pin-number">{photos.indexOf(selected) + 1}</text>
      </svg><small>Placement map · north is up. Drag the pin; arrow keys move 100 {heightUnit(units)}, Shift + arrow moves 10 {heightUnit(units)}.</small></div>
      <div className="photo-proposal"><h3>{selected.name}</h3>
        {!proposal && !selected.placement && <p>The starting pin is only a handle. This photo has no assigned location yet.</p>}
        <label>Adjust along trail<input type="range" aria-label="Photo position along trail" aria-valuetext={formatDistance(proposal?.distance ?? selected?.placement?.distance ?? 0, units, 2)} min="0" max={length} step="1" value={proposal?.distance ?? selected.placement?.distance ?? 0} onChange={e => { pause(); const frame = evaluate(photoFilmTime(Number(e.target.value), length)); const dropped = proposal?.dropped ?? selected.placement?.dropped ?? frame.projected; setDraft({photoId:selected.id, chosen:0, choices:[{dropped, projected:frame.projected, elevation:frame.elevation, distance:frame.distance, offset:Math.hypot(frame.projected[0]-dropped[0],frame.projected[1]-dropped[1])}]}); }}/></label>
        {proposal && <div role="status"><strong>Proposed trail position</strong><p>{formatDistance(proposal.distance, units, 2)} along the hike · {formatHeight(proposal.offset, units)} from your drop.</p>{proposal.offset > 30.48 && <p className="photo-warning">More than {formatHeight(30.48, units, units === 'metric' ? 1 : 0)} from your drop. Check the trail section before confirming.</p>}{draft!.choices.length > 1 && <><p>Nearby trail sections were found. Choose the correct one:</p>{draft!.choices.map((choice, index) => <button key={index} aria-pressed={draft!.chosen === index} onClick={() => setDraft({ ...draft!, chosen: index })}>Option {index + 1}: {formatDistance(choice.distance, units, 2)}</button>)}</>}<button className="primary-button" onClick={confirm}>Confirm placement</button><button onClick={() => setDraft(null)}>Cancel placement</button></div>}
        {selected.placement && <><p data-testid="confirmed-photo-location">{selected.illustrative ? 'Illustrative landmark association' : 'User placed · snapped to trail'}<br/>{unproject(selected.placement.projected).map(n => n.toFixed(5)).join(', ')} · {photoFilmTime(selected.placement.distance, length).toFixed(1)}s in film</p><button onClick={() => { seek(photoFilmTime(selected.placement!.distance, length)); previewHost?.scrollIntoView({block: 'start'}); }}>Preview photo moment</button><button onClick={() => { setPhotos(all => all.map(p => p.id === selected.id ? {...p, placement:p.previous, previous:undefined} : p)); setDraft(null); }}>Undo placement</button></>}
        <p className="photo-privacy">The original drop is retained separately from the snapped pin. Placement is your choice, not verified capture GPS. Use the slider to resolve a switchback.</p>
      </div>
    </div>}
    {active && previewHost && createPortal(<figure className="photo-moment" data-testid="photo-moment" style={{opacity: Math.min(1, (1 - Math.abs(time! - photoFilmTime(active.placement!.distance, length))) / .2)}}><img src={active.url} alt={active.name}/><figcaption>{active.name} · {active.illustrative ? `${active.author} · CC0 · illustrative view` : 'User-placed photo moment'}</figcaption></figure>, previewHost)}
  </section>;
}
