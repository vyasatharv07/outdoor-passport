import { useEffect, useRef, useState } from 'react';
import type { Dataset, TerrainGrid } from '../domain';
import { useUnits } from '../preferences/UnitsContext';
import type { UnitSystem } from '../preferences/units';
import sources from '../../public/demo/half-dome/photos/sources.json';

export function ExampleFilm({data,grid,pause}:{data:Dataset;grid:TerrainGrid;pause:()=>void}) {
  const {units} = useUnits();
  const [renderUnits,setRenderUnits]=useState<UnitSystem>('imperial');
  const [resultUnits,setResultUnits]=useState<UnitSystem>('imperial');
  const [progress,setProgress]=useState<number|null>(null);
  const [error,setError]=useState('');
  const [url,setUrl]=useState<string|null>(null);
  const controller=useRef<AbortController|null>(null);
  const download=useRef<string|null>(null);
  useEffect(()=>()=>{controller.current?.abort();if(download.current)URL.revokeObjectURL(download.current);},[]);
  const render=async()=>{
    if(controller.current)return;
    pause();setRenderUnits(units);setProgress(0);setError('');
    const abort=new AbortController();controller.current=abort;
    try {
      const {exportExampleFilm}=await import('../film/exportFilm');
      const blob=await exportExampleFilm(data,grid,abort.signal,setProgress,units);
      if(download.current)URL.revokeObjectURL(download.current);
      download.current=URL.createObjectURL(blob);setUrl(download.current);setResultUnits(units);
    }catch(e){if(!abort.signal.aborted)setError(e instanceof Error?e.message:'Video export failed.');}
    finally{controller.current=null;setProgress(null);}
  };
  return <section className="example-film" aria-label="Finished example film">
    <span className="eyebrow">STEP 03 · THE FIRST FILM</span><h2>Half Dome, in thirty seconds.</h2>
    <p>A complete vertical example with three CC0 photographs, angled terrain tracking, summit detail, mapped statistics and credits.</p>
    <div className="example-photos">{sources.map(p=><figure key={p.id}><img src={p.url} alt={p.title}/><figcaption>{p.title}<br/><a href={p.source} target="_blank" rel="noreferrer">{p.author} · CC0</a></figcaption></figure>)}</div>
    <p>Example photos illustrate landmarks; they do not claim exact capture locations. This export uses the sample photos and default camera path, not your session edits.</p>
    <p>Export units: <strong>{units === 'imperial' ? 'Imperial (mi, ft)' : 'Metric (km, m)'}</strong></p>
    <button className="primary-button" disabled={progress!==null} onClick={()=>void render()}>Render example MP4</button>
    {progress!==null&&<div role="status"><progress value={progress} max={900}/><span> {renderUnits === 'imperial' ? 'Imperial' : 'Metric'} · Rendering {Math.round(progress/9)}% · {progress} / 900 frames</span><button onClick={()=>controller.current?.abort()}>Cancel export</button></div>}
    {error&&<p role="alert">{error}</p>}
    {url&&<div className="example-result"><video src={url} controls playsInline preload="metadata" aria-label="Half Dome example film"/><p>Rendered in {resultUnits === 'imperial' ? 'imperial (mi, ft)' : 'metric (km, m)'} units.{resultUnits !== units && ' Render again to apply the current unit preference.'}</p><a className="primary-button" href={url} download={`half-dome-outdoor-passport-${resultUnits}.mp4`}>Download 30-second MP4</a></div>}
    <p className="photo-privacy">1080 × 1920 · 30 fps · H.264 MP4 · silent · generated locally. Rendering time depends on your computer; the film is always 30 seconds.</p>
    <a href="/demo/half-dome/photos/sources.json" download>Download photo sources & licenses</a>
  </section>;
}
