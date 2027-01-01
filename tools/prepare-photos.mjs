import { execFileSync } from 'node:child_process';
import fs from 'node:fs/promises';
const items = [
  ['vernal','Vernal Fall','Tommy Lisbin','Vernal_falls_(Unsplash).jpg','5/57/Vernal_falls_%28Unsplash%29.jpg/1280px-Vernal_falls_%28Unsplash%29.jpg'],
  ['nevada','Nevada Fall','Matt Thornhill','Nevada_Fall,_United_States_(Unsplash).jpg','3/3f/Nevada_Fall%2C_United_States_%28Unsplash%29.jpg/1280px-Nevada_Fall%2C_United_States_%28Unsplash%29.jpg'],
  ['summit','Half Dome','Christoffer G. Thomsen','Half-dome.jpg','e/e4/Half-dome.jpg/1280px-Half-dome.jpg'],
];
await fs.mkdir('public/demo/half-dome/photos',{recursive:true});
const records=[];
for(const [id,title,author,name,path] of items) {
  const downloadUrl='https://thumb.wikimedia.org/wikipedia/commons/thumb/'+path;
  const content=execFileSync('curl',['-fL','--retry','2','--max-time','60','--silent','--show-error',downloadUrl],{maxBuffer:10000000});
  if(content[0]!==255||content[1]!==216)throw new Error('Not JPEG: '+id);
  await fs.writeFile(`public/demo/half-dome/photos/${id}.jpg`,content);
  records.push({id,title,author,license:'CC0 1.0',licenseUrl:'https://creativecommons.org/publicdomain/zero/1.0/',source:'https://commons.wikimedia.org/wiki/File:'+name,url:`/demo/half-dome/photos/${id}.jpg`,downloadUrl,retrievedAt:new Date().toISOString(),placement:'Illustrative landmark association; not verified camera GPS',changes:'Wikimedia 1280px thumbnail; scaled to fit in film'});
  console.log(id,content.length);
}
await fs.writeFile('public/demo/half-dome/photos/sources.json',JSON.stringify(records,null,2)+'\n');
