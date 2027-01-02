import { useUnits } from '../preferences/UnitsContext';
import { formatDistance } from '../preferences/units';
import { useMemo } from 'react';
import type { CameraAngle } from '../timeline/cameraAngles';
import type { RoutePoint } from '../domain';
import { createRouteTimeline, FILM_DURATION } from '../timeline/routeTimeline';
import { usePlayback } from '../timeline/usePlayback';

export function PlaybackControls({ points, playback, ready, cameraAngles, onSaveAngle, onRemoveAngle, angleStorageFailed, manualCamera, onResumeCamera }: {
  manualCamera: boolean; onResumeCamera: () => void;
  cameraAngles: readonly CameraAngle[]; onSaveAngle: () => void; onRemoveAngle: (time: number) => void; angleStorageFailed: boolean;
  points: RoutePoint[]; playback: ReturnType<typeof usePlayback>; ready: boolean;
}) {
  const {units} = useUnits();
  const evaluate = useMemo(() => createRouteTimeline(points), [points]);
  const state = evaluate(playback.time ?? 0);
  const phase = playback.time === null ? 'Full route · inspection view' : state.phase === 'start' ? 'Approaching the trail' : state.phase === 'ascent' ? 'Following the ascent' : 'Summit close-up';
  return <section className="playback-panel" aria-label="Route animation controls">
    <div className="playback-heading"><div><span className="eyebrow">STEP 03 · TIMING STUDY</span><h2>A path, unfolding.</h2></div><p>Outward route only · illustrative pace<br/>Drag, pan or zoom while the route keeps playing.</p></div>
    <div className="playback-controls">
      <button className="play-toggle" disabled={!ready} onClick={playback.playing ? playback.pause : playback.play} aria-label={playback.playing ? 'Pause route preview' : 'Play route preview'}><span aria-hidden="true">{playback.playing ? 'Ⅱ' : '▶'}</span>{playback.playing ? 'Pause' : playback.time === FILM_DURATION ? 'Replay' : 'Play'}</button>
      <button className="restart-button" disabled={!ready} onClick={() => playback.seek(0)} aria-label="Restart route preview">↶</button>
      <div className="film-slider"><label htmlFor="film-time">Film time <output data-testid="film-time">{(playback.time ?? 0).toFixed(1)} / 30.0 s</output></label><input id="film-time" type="range" min="0" max="30" step="0.1" value={playback.time ?? 0} disabled={!ready} onChange={e => playback.seek(Number(e.target.value))}/><div className="timeline-segments" aria-hidden="true"><span>Start · 5s</span><span>Ascent · 20s</span><span>Finish · 5s</span></div></div>
      <label className="speed-label">Preview speed<select aria-label="Preview speed" value={playback.speed} disabled={!ready} onChange={e => playback.setSpeed(Number(e.target.value))}><option value="0.5">0.5×</option><option value="1">1×</option><option value="2">2×</option></select></label>
      <button className="full-route-button" disabled={!ready} aria-pressed={playback.time === null} onClick={playback.showFullRoute}>Full route</button>
    </div>
    <div className="camera-editor">
      {manualCamera && <button className="full-route-button" onClick={onResumeCamera}>Resume camera path</button>}
      <div><strong>Shape the camera path</strong><p>Pause or scrub to a point, drag to choose an angle, then save. Playback blends between saved views while following the trail. The saved camera path zooms in at the summit.</p></div>
      <button className="full-route-button" disabled={!ready || playback.time === null || playback.playing} onClick={onSaveAngle}>Save angle here</button>
      <div className="camera-angle-list" aria-label="Saved camera angles">{cameraAngles.map(angle => <span key={angle.time}><button onClick={() => playback.seek(angle.time)} aria-label={`Visit angle at ${angle.time.toFixed(1)} seconds`}>{angle.time.toFixed(1)}s · {Math.round((angle.time - 5) / 20 * 100)}%</button><button onClick={() => onRemoveAngle(angle.time)} aria-label={`Remove angle at ${angle.time.toFixed(1)} seconds`}>×</button></span>)}</div>
      <small role="status">{angleStorageFailed ? 'Angles are kept for this session only; browser storage is unavailable.' : `${cameraAngles.length} saved ${cameraAngles.length === 1 ? 'angle' : 'angles'} · stored in this browser.`} Opening angles attach to 5s; summit angles attach to 25s.</small>
    </div>
    <div className="playback-caption"><span data-testid="playback-phase">{phase}{manualCamera ? ' · Your view is tracking' : ''}</span><span data-testid="route-progress">{playback.time === null ? 'No autoplay · press Play or scrub to begin' : `${Math.round(state.progress * 100)}% · ${formatDistance(state.distance, units, 2)} of ${formatDistance(points.at(-1)!.distance, units, 2)}`}</span></div>
  </section>;
}
