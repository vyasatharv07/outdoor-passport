import { BufferTarget, CanvasSource, Mp4OutputFormat, Output, Quality, canEncodeVideo } from 'mediabunny';
import type { UnitSystem } from '../preferences/units';
import type { Dataset, TerrainGrid } from '../domain';
import { TerrainScene } from '../rendering/TerrainScene';
import { demoPhotos } from '../photos/demoPhotos';
import { createFilmComposer, FILM, filmPhotoAt } from './composeFilm';

export async function exportExampleFilm(data: Dataset, grid: TerrainGrid, signal: AbortSignal, progress:(frame:number)=>void, units: UnitSystem = 'imperial'): Promise<Blob> {
  if (!await canEncodeVideo('avc',{width:FILM.width,height:FILM.height,frameRate:FILM.fps})) throw new Error('This browser cannot encode 1080p H.264. Try current desktop Chrome or Edge.');
  signal.throwIfAborted();
  const photos=demoPhotos(data);
  const images=await Promise.all(photos.map(async p=>{const image=new Image();image.src=p.url;await image.decode();return image;}));
  signal.throwIfAborted();
  const host=document.createElement('div');
  Object.assign(host.style,{position:'fixed',left:'-20000px',top:'0',width:'1080px',height:'1920px',pointerEvents:'none'});
  host.setAttribute('aria-hidden','true');document.body.appendChild(host);
  let scene:TerrainScene|undefined;
  let output:Output<Mp4OutputFormat,BufferTarget>|undefined;
  try {
    await new Promise<void>((resolve,reject)=>{
      const timeout=setTimeout(()=>{signal.removeEventListener('abort',abort);reject(new Error('Terrain load timed out. Please retry.'));},30000);
      const abort=()=>{clearTimeout(timeout);reject(new DOMException('Export cancelled','AbortError'));};
      signal.addEventListener('abort',abort,{once:true});
      const finish=(message?:string)=>{clearTimeout(timeout);signal.removeEventListener('abort',abort);message?reject(new Error(message)):resolve();};
      try { scene=new TerrainScene(host,grid,data,{mode:'imagery',exaggeration:1,routeVisible:true,labelsVisible:false,routeOffset:3},()=>{},()=>finish(),message=>finish(message),()=>{},()=>{}); }
      catch(e){clearTimeout(timeout);signal.removeEventListener('abort',abort);reject(e);}
    });
    signal.throwIfAborted();
    const composer=createFilmComposer(data,photos,images,units);
    output=new Output({format:new Mp4OutputFormat({fastStart:'in-memory'}),target:new BufferTarget()});
    const video=new CanvasSource(composer.canvas,{codec:'avc',quality:new Quality({bitrate:8_000_000}),keyFrameInterval:2});
    output.addVideoTrack(video,{frameRate:FILM.fps});
    output.setMetadataTags({title:'Half Dome — Outdoor Passport',artist:'Atharv Vyas',comment:'Reconstructed sample route; CC0 illustrative photos. Full credits accompany the film.'});
    await output.start();
    for(let frame=0;frame<FILM.frames;frame++) {
      signal.throwIfAborted();
      const time=frame/FILM.fps;
      const terrain=scene!.renderFilmFrame(time,FILM.width,FILM.height);
      const photo=filmPhotoAt(photos,time);
      composer.draw(terrain,time,photo ? scene!.projectTrailPoint(photo.placement) : undefined);
      await video.add(time,1/FILM.fps);
      if(frame%10===0){progress(frame+1);await new Promise(resolve=>setTimeout(resolve,0));}
    }
    video.close();
    await output.finalize();signal.throwIfAborted();progress(FILM.frames);
    return new Blob([output.target.buffer!],{type:'video/mp4'});
  } catch(error) {
    if(output && output.state!=='finalized' && output.state!=='canceled')await output.cancel();
    throw error;
  } finally { scene?.dispose();host.remove(); }
}
