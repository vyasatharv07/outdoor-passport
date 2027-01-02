import { useEffect, useRef, useState } from 'react';
import type { Dataset, TerrainGrid, SceneSettings, Inspection } from '../domain';
import { TerrainScene } from '../rendering/TerrainScene';
import type { CameraAngle } from '../timeline/cameraAngles';
import { Icon } from './Icon';

export type ViewCommand = { type: 'overview' | 'top' | 'summit' | 'landmark' | 'point' | 'save-angle' | 'follow'; value?: string | number; sequence: number };

export function TerrainViewer({ data, grid, settings, command, onInspection, filmTime, onReadyChange, onInteraction, cameraAngles, onSaveAngle, onManualCameraChange, onScene }: {
  data: Dataset; grid: TerrainGrid; settings: SceneSettings; command: ViewCommand;
  onScene: (scene: TerrainScene | null) => void;
  onInspection: (value: Inspection) => void;
  filmTime: number | null;
  cameraAngles: readonly CameraAngle[];
  onSaveAngle: (angle: CameraAngle) => void;
  onInteraction: () => void;
  onManualCameraChange: (manual: boolean) => void;
  onReadyChange: (ready: boolean) => void;
}) {
  const host = useRef<HTMLDivElement>(null);
  const scene = useRef<TerrainScene | null>(null);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    if (!host.current) return;
    try {
      scene.current = new TerrainScene(host.current, grid, data, settings, onInspection,
        () => { setReady(true); onReadyChange(true); },
        message => { setError(message); onReadyChange(false); }, onInteraction, onManualCameraChange);
      onScene(scene.current);
    } catch {
      setError('The 3D viewer could not start. Enable graphics acceleration in a WebGL2-capable browser, then reload.');
    }
    return () => { onScene(null); scene.current?.dispose(); scene.current = null; };
    // Dataset lifetime owns the graphics resources; settings are applied below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, grid, onInspection, onReadyChange, onInteraction, onManualCameraChange]);
  useEffect(() => { scene.current?.update(settings); }, [settings]);
  useEffect(() => { scene.current?.setFilmTime(filmTime); }, [filmTime]);
  useEffect(() => { scene.current?.setCameraAngles(cameraAngles); }, [cameraAngles]);
  useEffect(() => {
    if (command.type === 'follow') scene.current?.resumeCameraPath();
    else if (command.type === 'save-angle') {
      const angle = scene.current?.captureCameraAngle();
      if (angle) onSaveAngle(angle);
    } else if (command.type === 'landmark') scene.current?.focusLandmark(String(command.value));
    else if (command.type === 'point') scene.current?.selectRoutePoint(Number(command.value));
    else scene.current?.setView(command.type);
  }, [command, onSaveAngle]);

  return <div className="terrain-viewer" ref={host} data-testid="terrain-viewer">
    <div className="scene-coordinate"><span className="status-dot"/> LOCAL TERRAIN · YOSEMITE</div>
    <div className="compass" aria-label="North indicator"><span>N</span><Icon name="north" size={28}/></div>
    <div className="scene-guide"><span>Drag to orbit</span><i/><span>Scroll to zoom</span><i/><span>Click to inspect</span></div>
    {!ready && !error && <div className="scene-loading" role="status"><Icon name="mountain" size={32}/><span>Unfolding the landscape…</span><small>Loading local elevation & aerial imagery</small></div>}
    {error && <div className="scene-error" role="alert"><Icon name="info"/><p>{error}</p><button onClick={() => window.location.reload()}>Reload viewer</button></div>}
  </div>;
}
