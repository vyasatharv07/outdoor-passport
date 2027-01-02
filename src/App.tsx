import { useCallback, useEffect, useRef, useState } from 'react';
import type { Dataset, TerrainGrid, SceneSettings, Inspection, SurfaceMode } from './domain';
import { loadDataset } from './geography/load';
import { TerrainViewer, type ViewCommand } from './components/TerrainViewer';
import { ElevationProfile } from './components/ElevationProfile';
import { Icon } from './components/Icon';
import { useUnits } from './preferences/UnitsContext';
import { distanceValue, distanceUnit, heightValue, heightUnit, formatDistance, formatHeight } from './preferences/units';
import { ExampleFilm } from './components/ExampleFilm';
import type { TerrainScene } from './rendering/TerrainScene';
import { PhotoStudio } from './components/PhotoStudio';
import { PlaybackControls } from './components/PlaybackControls';
import { saveAngle, validAngle, type CameraAngle } from './timeline/cameraAngles';
import { usePlayback } from './timeline/usePlayback';

const initialSettings: SceneSettings = { mode: 'imagery', exaggeration: 1, routeVisible: true, labelsVisible: true, routeOffset: 3 };

export default function App() {
  const {units,setUnits,storageFailed} = useUnits();
  const [dataset, setDataset] = useState<{ data: Dataset; grid: TerrainGrid } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [settings, setSettings] = useState(initialSettings);
  const playback = usePlayback();
  const [manualCamera, setManualCamera] = useState(false);
  const [cameraAngles, setCameraAngles] = useState<CameraAngle[]>(() => {
    try {
      const stored: unknown = JSON.parse(localStorage.getItem('half-dome-camera-angles-v1') ?? '[]');
      return Array.isArray(stored) ? stored.filter(validAngle).reduce((all, angle) => saveAngle(all, angle), [] as CameraAngle[]) : [];
    } catch { return []; }
  });
  const [angleStorageFailed, setAngleStorageFailed] = useState(false);
  const onSaveAngle = useCallback((angle: CameraAngle) => setCameraAngles(all => saveAngle(all, angle)), []);
  useEffect(() => {
    try { localStorage.setItem('half-dome-camera-angles-v1', JSON.stringify(cameraAngles)); setAngleStorageFailed(false); }
    catch { setAngleStorageFailed(true); }
  }, [cameraAngles]);
  const [scene, setScene] = useState<TerrainScene | null>(null);
  const [sceneReady, setSceneReady] = useState(false);
  const [inspection, setInspection] = useState<Inspection | null>(null);
  const [command, setCommand] = useState<ViewCommand>({ type: 'overview', sequence: 0 });
  const [dialog, setDialog] = useState<'sources' | 'checks' | 'lesson' | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const mapHost = useRef<HTMLElement>(null);
  const previousFocus = useRef<HTMLElement | null>(null);
  const onInspection = useCallback((value: Inspection) => setInspection(value), []);
  const sendView = useCallback((type: ViewCommand['type'], value?: string | number) => setCommand(c => ({ type, value, sequence: c.sequence + 1 })), []);
  useEffect(() => {
    const controller = new AbortController();
    loadDataset(controller.signal).then(setDataset).catch(e => { if (e.name !== 'AbortError') setError(e.message); });
    return () => controller.abort();
  }, []);
  useEffect(() => {
    if (dialog) {
      previousFocus.current = document.activeElement as HTMLElement;
      dialogRef.current?.showModal();
    } else {
      dialogRef.current?.close();
      previousFocus.current?.focus();
    }
  }, [dialog]);
  const data = dataset?.data;
  useEffect(() => { if (!sceneReady || dialog) playback.pause(); }, [sceneReady, dialog, playback.pause]);
  const update = <K extends keyof SceneSettings>(key: K, value: SceneSettings[K]) => setSettings(s => ({ ...s, [key]: value }));

  return <div className="app-shell">
    <header className="topbar">
      <a href="#main" className="brand"><span className="brand-mark"><Icon name="mountain" size={28}/></span><span>OUTDOOR<span className="brand-second">PASSPORT</span></span></a>
      <div className="chapter"><span>FIELD STUDY</span><span className="chapter-line"/><strong>03</strong><span>Route timing & playback</span></div>
      <label className="units-control">Units<select aria-label="Measurement units" value={units} onChange={e => setUnits(e.target.value === 'metric' ? 'metric' : 'imperial')}><option value="imperial">Imperial (mi, ft)</option><option value="metric">Metric (km, m)</option></select>{storageFailed && <small role="status">Session only</small>}</label>
      <button className="quiet-button lesson-button" onClick={() => setDialog('lesson')}>The field notes <Icon name="arrow" size={16}/></button>
    </header>

    <main id="main" className="workspace">
      <aside className="sidebar">
        <div className="place-heading"><p className="eyebrow"><span className="tiny-square"/> YOSEMITE NATIONAL PARK</p><h1>Half<br/><em>Dome.</em></h1><p className="intro">From the valley floor<br/>to the granite skyline.</p></div>
        <div className="sample-tag"><span className="status-dot"/> RECONSTRUCTED SAMPLE</div>
        <div className="route-stats"><div><strong>{data ? distanceValue(data.route.roundTripDistance, units).toFixed(1) : '—'}<small>{distanceUnit(units)}</small></strong><span>Mapped round trip</span></div><div><strong>{data ? Math.round(heightValue(data.terrain.pixelSize, units)) : '—'}<small>{heightUnit(units)}</small></strong><span>Terrain grid spacing</span></div></div>
        <div className="route-section"><div className="section-heading"><h2>The route</h2><span>OUT & BACK</span></div><ol className="landmark-list">{(data?.landmarks ?? []).map((landmark, i) => <li key={landmark.id}><button onClick={() => sendView('landmark', landmark.id)}><span className={`landmark-number ${i === 3 ? 'summit-number' : ''}`}>{String(i + 1).padStart(2, '0')}</span><span><strong>{landmark.name}</strong><small>{i === 0 ? 'The starting point' : i === 3 ? 'The summit plateau' : 'Along the Mist Trail'}</small></span><Icon name="arrow" size={15}/></button></li>)}</ol></div>
        <div className="sidebar-note"><Icon name="info" size={18}/><p>A mapped path, not a recorded hike.<br/>No measured duration or GPS timestamps.</p></div>
        <a className="download-link" href="/demo/half-dome/half-dome-reconstructed.gpx" download><Icon name="download" size={16}/> Download sample GPX <span>↗</span></a>
        <div className="sidebar-bottom"><span className="edition">THE FIRST EXPEDITION</span><p>One place. A closer look.</p><svg viewBox="0 0 180 42" aria-hidden="true"><path d="M0 36 18 30 28 32 43 16 58 24 71 6 87 24 102 13 122 30 144 24 159 33 180 29M0 41h180M8 36l19 1 18-13 14 7 12-14 15 13 17-7 18 14" fill="none" stroke="currentColor" strokeWidth="1"/></svg></div>
      </aside>

      <div className="study-area">
        <section ref={mapHost} className="map-section" aria-label="Terrain study">
          {dataset ? <TerrainViewer onScene={setScene} data={dataset.data} grid={dataset.grid} settings={settings} command={command} onInspection={onInspection} filmTime={playback.time} onInteraction={playback.pause} onReadyChange={setSceneReady} cameraAngles={cameraAngles} onSaveAngle={onSaveAngle} onManualCameraChange={setManualCamera}/> : <div className="dataset-status" role={error ? 'alert' : 'status'}><Icon name="mountain" size={40}/><p>{error ?? 'Preparing your terrain study…'}</p>{error && <button className="primary-button" onClick={() => location.reload()}>Try again</button>}</div>}
          <div className="view-toolbar" aria-label="Camera views"><button onClick={() => sendView('overview')} title="Fit the terrain"><Icon name="expand" size={17}/>Overview</button><button onClick={() => sendView('top')} title="Look straight down"><Icon name="layers" size={17}/>Top down</button><button onClick={() => sendView('summit')} title="Inspect Half Dome"><Icon name="mountain" size={18}/>Summit</button></div>
          <div className="layer-panel"><div className="panel-heading"><Icon name="layers" size={16}/><h2>Field layers</h2></div><div className="surface-options" role="group" aria-label="Terrain surface">{(['imagery', 'relief', 'mesh'] as SurfaceMode[]).map(mode => <button key={mode} aria-pressed={settings.mode === mode} onClick={() => update('mode', mode)}>{mode === 'imagery' ? 'Aerial' : mode === 'relief' ? 'Relief' : 'Mesh'}</button>)}</div>
            <label className="toggle-row"><span>Trail route</span><input type="checkbox" checked={settings.routeVisible} onChange={e => update('routeVisible', e.target.checked)}/><span className="toggle" aria-hidden="true"/></label>
            <label className="toggle-row"><span>Landmarks</span><input type="checkbox" checked={settings.labelsVisible} onChange={e => update('labelsVisible', e.target.checked)}/><span className="toggle" aria-hidden="true"/></label>
            <div className="slider-field"><label htmlFor="exaggeration">Vertical scale <output>{settings.exaggeration.toFixed(1)}×</output></label><input id="exaggeration" type="range" min="1" max="2" step="0.1" value={settings.exaggeration} onChange={e => update('exaggeration', Number(e.target.value))}/><small>{settings.exaggeration === 1 ? `True scale · heights in ${units === 'imperial' ? 'feet' : 'meters'}` : 'Exaggerated display · measurements unchanged'}</small></div>
            <div className="slider-field route-lift"><label htmlFor="route-offset">Route lift <output>{formatHeight(settings.routeOffset, units, 1)}</output></label><input id="route-offset" aria-valuetext={formatHeight(settings.routeOffset, units, 1)} type="range" min="0" max="12" step="1" value={settings.routeOffset} onChange={e => update('routeOffset', Number(e.target.value))}/><small>Display clearance above the surface</small></div>
          </div>
          <div className="inspection-panel" aria-live="polite"><Icon name="crosshair" size={20}/><div><span className="eyebrow">{inspection ? 'TERRAIN INSPECTION' : 'LOOK A LITTLE CLOSER'}</span>{inspection ? <><strong>{heightValue(inspection.elevation, units).toLocaleString('en-US', {maximumFractionDigits:0})} <small>{heightUnit(units)} · DEM elevation</small></strong><p>{inspection.coordinates[1].toFixed(5)}° N &nbsp; {Math.abs(inspection.coordinates[0]).toFixed(5)}° W</p></> : <><strong>Every point has a place.</strong><p>Click the landscape to read its coordinates and height.</p></>}</div></div>
          <div className="map-credit">Elevation: USGS 3DEP · Imagery: USDA NAIP / USGS · <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">© OpenStreetMap contributors</a></div>
        </section>

        {data && <PlaybackControls points={data.route.points} playback={playback} ready={sceneReady} cameraAngles={cameraAngles} onSaveAngle={() => { playback.pause(); sendView('save-angle'); }} onRemoveAngle={time => setCameraAngles(all => all.filter(a => a.time !== time))} angleStorageFailed={angleStorageFailed} manualCamera={manualCamera} onResumeCamera={() => sendView('follow')}/>}
        {dataset && <ExampleFilm data={dataset.data} grid={dataset.grid} pause={playback.pause}/>}
        {data && <PhotoStudio scene={scene} data={data} time={playback.time} pause={playback.pause} seek={playback.seek} previewHost={mapHost.current}/>}
        <div className="below-map">{data && <ElevationProfile points={data.route.points} onSelect={index => { playback.pause(); sendView('point', index); }}/>}<section className="validation-summary"><span className="eyebrow">GROUND CHECK</span><h2>Aligned. Ready to inspect.</h2><p>Common coordinates. Connected trail.<br/>Real-world accuracy still needs review.</p><button onClick={() => setDialog('checks')}>View accuracy checks <Icon name="arrow" size={17}/></button></section></div>
        <footer className="study-footer"><span><span className="status-dot"/> LOCAL ASSETS · NO LIVE MAP REQUESTS</span><button onClick={() => setDialog('sources')}>Sources & limitations <Icon name="info" size={14}/></button><span className="footer-step">STEP 03 / 12</span></footer>
      </div>
    </main>

    <dialog ref={dialogRef} className="detail-dialog" aria-labelledby="dialog-title" onCancel={() => setDialog(null)} onClick={e => { if (e.target === e.currentTarget) setDialog(null); }}>
      <div className="dialog-header"><span className="eyebrow">OUTDOOR PASSPORT / FIELD NOTES</span><button className="icon-button" aria-label="Close dialog" onClick={() => setDialog(null)}><Icon name="close"/></button></div>
      <h2 id="dialog-title">{dialog === 'sources' ? 'Know your sources.' : dialog === 'checks' ? 'Accuracy is a question.' : 'A scene at any second.'}</h2>
      {dialog === 'sources' && <><p className="dialog-intro">This is a local geographic visualization sample, not a navigation tool. The trail is reconstructed; it does not establish current access, trail conditions, or a completed hike.</p>{data?.sources.map(source => <article className="source-item" key={source.name}><h3>{source.name}<span>{source.license}</span></h3><p>{source.note.replace('10 km', formatDistance(10000, units))}</p><a href={source.url} target="_blank" rel="noreferrer">Official source ↗</a></article>)}<div className="technical-note"><strong>Coordinate references</strong><p>{data?.terrain.horizontalCrs}<br/>{data?.terrain.verticalDatum}</p><p>2022 imagery in the source catalog. A {data ? formatHeight(data.terrain.pixelSize, units, 2) : '—'} terrain grid and {formatHeight(2.5, units, 1)} image pixels are display sampling resolutions, not accuracy guarantees. Bare-earth terrain cannot resolve bridges or overhangs.</p><p>Public source downloads reveal the requested area to the provider. The prepared viewer makes no remote map requests.</p></div><a className="text-link" href="/demo/half-dome/source-catalog.json" download>Download source catalog ↗</a></>}
      {dialog === 'checks' && <><p className="dialog-intro">Passing a geometric check establishes consistency. It does not prove the map is a surveyed representation of the trail.</p>{data?.checks.map(check => <article className="check-item" key={check.name}><span className={check.status === 'pass' ? 'check-circle' : 'review-circle'}><Icon name={check.status === 'pass' ? 'check' : 'info'} size={15}/></span><div><h3>{check.name}<small>{check.status === 'pass' ? 'CHECKED' : 'NEEDS REVIEW'}</small></h3><p>{check.detail}</p></div></article>)}<h3 className="comparison-heading">Landmark comparison</h3><p className="muted">OSM heights have an unspecified vertical reference and are not survey controls. Differences flag questions, not automatic corrections.</p><table><thead><tr><th>Landmark</th><th>DEM</th><th>OSM tag</th><th>Difference</th></tr></thead><tbody>{data?.landmarks.map(l => <tr key={l.id}><td>{l.name}</td><td>{formatHeight(l.elevation, units)}</td><td>{l.sourceElevation === null ? 'Unknown' : formatHeight(l.sourceElevation, units)}</td><td>{l.sourceElevation === null ? '—' : formatHeight(l.elevation - l.sourceElevation, units, 1)}</td></tr>)}</tbody></table></>}
      {dialog === 'lesson' && <><p className="dialog-intro">Step 03 begins with timing. This preview reveals the outward route over 30 film seconds. The camera approaches the trail, follows the traveler, then zooms in on the summit. Saved camera angles blend smoothly while tracking. Dragging, panning, and zooming change the view while the route keeps playing. Resume camera path restores the saved cinematic views. Local photos can be placed on the trail and previewed during playback. The finished example can be exported locally as a 30-second vertical MP4.</p><ol className="lesson-list"><li><strong>Time determines the scene.</strong><p>Seconds 0–5 hold at the start, 5–25 reveal the ascent, and 25–30 hold at the summit. Scrub to any time to reproduce the same route position.</p></li><li><strong>Distance determines the position.</strong><p>Point spacing varies. We find the distance reached along the route, then interpolate between its neighboring samples. We do not advance one point per frame.</p></li><li><strong>Playback speed is not hiking speed.</strong><p>The sample has no recorded times. The speed selector changes preview playback only. It does not create activity timestamps or change the 30-second timeline.</p></li></ol><div className="lesson-question"><span className="eyebrow">YOUR TURN</span><p>Seek to 15 seconds. Why is the marker halfway along the outward route even though the map points are unevenly spaced?</p><p>At 2× preview speed, does the planned film become shorter, or do you simply watch its timeline faster?</p></div></>}

      <button className="primary-button" onClick={() => setDialog(null)}>Back to the landscape <Icon name="arrow" size={17}/></button>
    </dialog>
  </div>;
}
