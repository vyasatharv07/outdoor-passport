import { useMemo } from 'react';
import type { RoutePoint } from '../domain';
import { createRouteTimeline, FILM_DURATION } from '../timeline/routeTimeline';
import { usePlayback } from '../timeline/usePlayback';

export function PlaybackControls({ points, playback, ready }: {
  points: RoutePoint[]; playback: ReturnType<typeof usePlayback>; ready: boolean;
}) {
  const evaluate = useMemo(() => createRouteTimeline(points), [points]);
  const state = evaluate(playback.time ?? 0);
  const phase = playback.time === null ? 'Full route · inspection view' : state.phase === 'start' ? 'Approaching the trail' : state.phase === 'ascent' ? 'Following the ascent' : 'Summit pullback';
  return <section className="playback-panel" aria-label="Route animation controls">
    <div className="playback-heading"><div><span className="eyebrow">STEP 03 · TIMING STUDY</span><h2>A path, unfolding.</h2></div><p>Outward route only · illustrative pace<br/>Camera follows the traveler · drag to pause.</p></div>
    <div className="playback-controls">
      <button className="play-toggle" disabled={!ready} onClick={playback.playing ? playback.pause : playback.play} aria-label={playback.playing ? 'Pause route preview' : 'Play route preview'}><span aria-hidden="true">{playback.playing ? 'Ⅱ' : '▶'}</span>{playback.playing ? 'Pause' : playback.time === FILM_DURATION ? 'Replay' : 'Play'}</button>
      <button className="restart-button" disabled={!ready} onClick={() => playback.seek(0)} aria-label="Restart route preview">↶</button>
      <div className="film-slider"><label htmlFor="film-time">Film time <output data-testid="film-time">{(playback.time ?? 0).toFixed(1)} / 30.0 s</output></label><input id="film-time" type="range" min="0" max="30" step="0.1" value={playback.time ?? 0} disabled={!ready} onChange={e => playback.seek(Number(e.target.value))}/><div className="timeline-segments" aria-hidden="true"><span>Start · 5s</span><span>Ascent · 20s</span><span>Finish · 5s</span></div></div>
      <label className="speed-label">Preview speed<select aria-label="Preview speed" value={playback.speed} disabled={!ready} onChange={e => playback.setSpeed(Number(e.target.value))}><option value="0.5">0.5×</option><option value="1">1×</option><option value="2">2×</option></select></label>
      <button className="full-route-button" disabled={!ready} aria-pressed={playback.time === null} onClick={playback.showFullRoute}>Full route</button>
    </div>
    <div className="playback-caption"><span data-testid="playback-phase">{phase}</span><span data-testid="route-progress">{playback.time === null ? 'No autoplay · press Play or scrub to begin' : `${Math.round(state.progress * 100)}% · ${(state.distance / 1000).toFixed(2)} km of ${(points.at(-1)!.distance / 1000).toFixed(2)} km`}</span></div>
  </section>;
}
