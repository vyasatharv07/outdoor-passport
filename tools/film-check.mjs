import { chromium, expect } from '@playwright/test';
import fs from 'node:fs/promises';
import { Input, BufferSource, ALL_FORMATS } from 'mediabunny';
const units=process.env.FILM_UNITS === 'metric' ? 'metric' : 'imperial';
const suffix=units === 'metric' ? '-metric' : '';
await fs.mkdir('exports',{recursive:true});await fs.mkdir('test-results',{recursive:true});
const browser=await chromium.launch({channel:'chrome',headless:true});
try {
 const page=await browser.newPage({viewport:{width:1440,height:1000},acceptDownloads:true});
 const errors=[],external=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.on('request',r=>{if(!['http://127.0.0.1:5173','blob:','data:'].some(prefix=>r.url().startsWith(prefix)))external.push(r.url());});
 await page.goto('http://127.0.0.1:5173');
 await page.getByText('Unfolding the landscape…').waitFor({state:'hidden',timeout:60000});
 await page.getByRole('combobox',{name:'Measurement units'}).selectOption(units);
 // Cancel cleanly, then render the full file using the same visible product controls.
 await page.getByRole('button',{name:'Render example MP4',exact:true}).click();
 await expect.poll(async()=>Number(await page.locator('.example-film progress').getAttribute('value')),{timeout:60000}).toBeGreaterThan(0);
 await page.getByRole('button',{name:'Cancel export',exact:true}).click();
 await expect(page.getByRole('button',{name:'Render example MP4',exact:true})).toBeEnabled({timeout:60000});
 await page.getByRole('button',{name:'Render example MP4',exact:true}).click();
 const timer=setInterval(async()=>{try{console.log(await page.locator('.example-film [role="status"]').textContent());}catch{}},10000);
 try { await Promise.race([page.getByRole('link',{name:'Download 30-second MP4',exact:true}).waitFor({timeout:600000}), page.locator('.example-film [role=alert]').waitFor({timeout:600000}).then(async()=>{throw new Error(await page.locator('.example-film [role=alert]').textContent());})]); }finally{clearInterval(timer);}
 const downloadPromise=page.waitForEvent('download');
 await page.getByRole('link',{name:'Download 30-second MP4',exact:true}).click();
 const download=await downloadPromise;await download.saveAs(`exports/half-dome-outdoor-passport${suffix}.mp4`);
 const input=new Input({source:new BufferSource(await fs.readFile(`exports/half-dome-outdoor-passport${suffix}.mp4`)),formats:ALL_FORMATS});
 const videoTrack=await input.getPrimaryVideoTrack();
 const stats=await videoTrack.computePacketStats();
 const metadata={duration:await input.computeDuration(),width:videoTrack.displayWidth,height:videoTrack.displayHeight,codec:videoTrack.codec,audioTracks:(await input.getAudioTracks()).length,...stats};
 expect(metadata.duration).toBeCloseTo(30,4);expect(metadata.width).toBe(1080);expect(metadata.height).toBe(1920);expect(metadata.packetCount).toBe(900);expect(metadata.averagePacketRate).toBeCloseTo(30,4);expect(metadata.codec).toBe('avc');expect(metadata.audioTracks).toBe(0);
 input.dispose();
 const video=page.getByLabel('Half Dome example film',{exact:true});
 const moments=await page.evaluate(async()=>{
  const data=await (await fetch('/demo/half-dome/manifest.json')).json();
  const {demoPhotos}=await import('/src/photos/demoPhotos.ts');return demoPhotos(data).map(p=>p.filmTime);
 });
 for(const time of [2,...moments,20,28]){
  await video.evaluate(async(element,time)=>{element.currentTime=time;await new Promise((resolve,reject)=>{element.addEventListener('seeked',resolve,{once:true});element.addEventListener('error',reject,{once:true});});},time);
  const pixels=await video.evaluate(element=>{const c=document.createElement('canvas');c.width=1080;c.height=1920;const ctx=c.getContext('2d');ctx.drawImage(element,0,0,c.width,c.height);const data=ctx.getImageData(0,0,1080,1920).data;const colors=new Set();for(let i=0;i<data.length;i+=400)colors.add(`${data[i]},${data[i+1]},${data[i+2]}`);return colors.size;});
  expect(pixels).toBeGreaterThan(100);
  // Save the decoded film frame itself at native resolution for visual review.
  const png=await video.evaluate(element=>{const c=document.createElement('canvas');c.width=1080;c.height=1920;c.getContext('2d').drawImage(element,0,0);return c.toDataURL('image/png').split(',')[1];});
  await fs.writeFile(`test-results/film${suffix}-${time.toFixed(1)}.png`,Buffer.from(png,'base64'));
 }
 await video.evaluate(element=>{element.currentTime=0;return element.play();});
 await expect.poll(()=>video.evaluate(element=>element.currentTime)).toBeGreaterThan(.3);
 await video.evaluate(element=>element.pause());
 await page.getByRole('button',{name:'Load example photos',exact:true}).click();
 await expect(page.getByRole('button',{name:/Illustrative landmark photo/})).toHaveCount(3);
 await page.setViewportSize({width:390,height:844});
 expect(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth)).toBe(false);
 expect(errors).toEqual([]);expect(external).toEqual([]);
 await fs.writeFile(`exports/half-dome-validation${suffix}.json`,JSON.stringify({...metadata,units,decodedTimes:[2,...moments,20,28],browser:'Headless Chrome on local computer; not a physical phone test'},null,2)+'\n');
 console.log('Film checks passed:',metadata);
} finally {await browser.close();}
