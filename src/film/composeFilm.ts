import { formatDistance, formatHeight, distanceValue, distanceUnit, type UnitSystem } from '../preferences/units';
import { momentLayout, momentReveal, type ScreenAnchor } from '../photos/momentLayout';
import type { Dataset } from '../domain';
import type { DemoPhoto } from '../photos/demoPhotos';
import { createRouteTimeline } from '../timeline/routeTimeline';
export const FILM = { width: 1080, height: 1920, fps: 30, seconds: 30, frames: 900 } as const;
export function filmPhotoAt(photos: readonly DemoPhoto[], time: number) {
  return photos.filter(p => Math.abs(time - p.filmTime) <= 1.5).sort((a,b) => Math.abs(time-a.filmTime)-Math.abs(time-b.filmTime))[0];
}

export function createFilmComposer(data: Dataset, photos: readonly DemoPhoto[], images: readonly HTMLImageElement[], units: UnitSystem = 'imperial') {
  const canvas = document.createElement('canvas'); canvas.width=FILM.width; canvas.height=FILM.height;
  const ctx=canvas.getContext('2d', {alpha:false});
  if (!ctx) throw new Error('The video canvas could not start.');
  const route = createRouteTimeline(data.route.points);
  const text=(value:string,x:number,y:number,size:number,color='#fff8e8',serif=false) => {
    ctx.fillStyle=color;ctx.font=`${size}px ${serif?'Georgia':'Arial'}`;ctx.fillText(value,x,y);
  };
  return {canvas, draw(terrain: HTMLCanvasElement, time:number, anchor?: ScreenAnchor) {
    const frame=route(time);
    ctx.globalAlpha=1;ctx.drawImage(terrain,0,0);
    const top=ctx.createLinearGradient(0,0,0,640);top.addColorStop(0,'#102c23f5');top.addColorStop(1,'#102c2300');ctx.fillStyle=top;ctx.fillRect(0,0,1080,640);
    const bottom=ctx.createLinearGradient(0,1280,0,1920);bottom.addColorStop(0,'#102c2300');bottom.addColorStop(1,'#102c23ff');ctx.fillStyle=bottom;ctx.fillRect(0,1280,1080,640);
    text('OUTDOOR PASSPORT  /  FIELD STUDY 01',72,100,26);
    text('Half Dome',66,240,time<5?126:96,'#fff8e8',true);
    text('From the valley floor to the granite skyline.',72,310,29);
    text('YOSEMITE  ·  MIST TRAIL  ·  RECONSTRUCTED EXAMPLE',72,365,21,'#dfd9bf');
    if (time<4.5) {
      ctx.fillStyle='#f8f5e9e8';ctx.fillRect(72,1350,936,250);
      text(formatDistance(data.route.oneWayDistance, units),108,1440,72,'#193c2e',true);
      text('MAPPED OUTWARD ROUTE',108,1485,23,'#193c2e');
      text('30 seconds',575,1440,65,'#193c2e',true);
      text('A CINEMATIC PREVIEW',575,1485,23,'#193c2e');
      text('Sample photos · illustrative landmark associations',108,1550,24,'#45604f');
    }
    const photo=filmPhotoAt(photos,time);
    if(photo && time<27 && anchor?.visible) {
      const img=images[photos.indexOf(photo)];
      const reveal=momentReveal(time,photo.filmTime,1.5);
      const w=390, imageHeight=235, h=338;
      const layout=momentLayout(anchor,1080,1920,w,h,reveal,420,240);
      ctx.save();ctx.globalAlpha=reveal;
      ctx.strokeStyle='#fff8e8';ctx.lineWidth=3;
      ctx.beginPath();ctx.moveTo(anchor.x,anchor.y);
      ctx.quadraticCurveTo(anchor.x,layout.endY+40,layout.endX,layout.endY);ctx.stroke();
      ctx.beginPath();ctx.arc(anchor.x,anchor.y,8,0,Math.PI*2);ctx.fillStyle='#edb678';ctx.fill();ctx.stroke();
      ctx.translate(layout.x+w*.85,layout.y+h);ctx.scale(layout.scale,layout.scale);ctx.translate(-w*.85,-h);
      ctx.shadowColor='#102b2355';ctx.shadowBlur=24;ctx.shadowOffsetY=10;
      ctx.fillStyle='#fff8ee';ctx.beginPath();ctx.roundRect(0,0,w,h,12);ctx.fill();
      ctx.shadowColor='transparent';
      const scale=Math.max((w-16)/img.width,imageHeight/img.height);
      ctx.save();ctx.beginPath();ctx.roundRect(8,8,w-16,imageHeight,5);ctx.clip();
      ctx.drawImage(img,8+(w-16-img.width*scale)/2,8+(imageHeight-img.height*scale)/2,img.width*scale,img.height*scale);ctx.restore();
      text(photo.title,16,imageHeight+40,30,'#193c2e',true);
      text(`${photo.author} · CC0`,16,imageHeight+68,18,'#45604f');
      text('Illustrative landmark view',16,imageHeight+90,17,'#45604f');
      ctx.restore();
    }
    text(`${distanceValue(frame.distance, units).toFixed(1)} / ${distanceValue(data.route.oneWayDistance, units).toFixed(1)} ${distanceUnit(units)}`,72,1780,34);
    text(`${formatHeight(frame.elevation, units)} · DEM elevation`,570,1780,28);
    ctx.fillStyle='#ffffff45';ctx.fillRect(72,1812,936,5);ctx.fillStyle='#efac68';ctx.fillRect(72,1812,936*frame.progress,5);
    text('USGS 3DEP · USDA NAIP · © OpenStreetMap contributors',72,1865,21);
    if(time>=27) {
      ctx.fillStyle='#f4f1e5';ctx.fillRect(0,0,1080,1920);
      text('OUTDOOR PASSPORT',72,150,29,'#31523f');
      text('A closer look.',72,290,100,'#193c2e',true);
      text('Half Dome · Yosemite',72,370,40,'#31523f',true);
      text(`${formatDistance(data.route.oneWayDistance, units)} outward · ${formatDistance(data.route.roundTripDistance, units)} mapped round trip`,72,500,32,'#193c2e');
      text('Reconstructed route. No recorded hiking duration.',72,558,28,'#31523f');
      text('SAMPLE PHOTOGRAPHY',72,730,27,'#31523f');
      photos.forEach((p,i)=>{text(`${p.title} — ${p.author}`,72,800+i*95,29,'#193c2e');text('CC0 1.0 · Wikimedia Commons',72,837+i*95,23,'#31523f');});
      text('creativecommons.org/publicdomain/zero/1.0/',72,1130,24,'#31523f');
      text('TERRAIN & ROUTE',72,1280,27,'#31523f');
      text('Elevation: USGS 3DEP · Imagery: USDA NAIP / USGS',72,1350,26,'#193c2e');
      text('© OpenStreetMap contributors · ODbL 1.0',72,1410,26,'#193c2e');
      text('openstreetmap.org/copyright',72,1460,25,'#31523f');
      text('Photos illustrate landmarks, not exact capture positions.',72,1590,26,'#31523f');
      text('Source links and credits accompany the download.',72,1640,26,'#31523f');
      text('Created by Atharv Vyas · 30 s · 1080 × 1920 · 30 fps',72,1810,26,'#193c2e');
    }
  }};
}
