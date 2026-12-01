import {readFile,writeFile,mkdir,copyFile,rm} from 'node:fs/promises';
import {renderGuide,guideAssets,assetPath} from './render-guide.mjs';
import {resolve,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'../..');
const site=resolve(root,'web');
const input=resolve(root,'hardware/electrical/system-wiring.json');
const text=await readFile(input,'utf8');
const register=JSON.parse(text);
const records=register.connections.map(row=>Object.fromEntries(['id','harness','signal','from','to','status','sources','missing'].map((key,i)=>[key,row[i]])));
const sources=Object.fromEntries(Object.entries(register.sources).map(([id,source])=>[id,{...source,url:`reference/${source.path}`} ]));
await mkdir(resolve(site,'src/generated'),{recursive:true});
await writeFile(resolve(site,'src/generated/wiring.json'),JSON.stringify({revision:register.revision,date:register.date,sourceSha256:createHash('sha256').update(text).digest('hex'),connections:records,motors:register.motors,mcu:register.mcu,mcuHeaders:register.headers.mcu,terminals:register.terminals,terminalHeaders:register.headers.terminals,sources},null,2)+'\n');
// Delete only the resolved retired export inside this site's public directory.
const retired=resolve(site,'public/reference');
if(retired!==resolve(root,'web/public/reference'))throw Error('Unexpected reference directory');
await rm(retired,{recursive:true,force:true});
for(const directory of ['guide','identification']){
 const target=resolve(site,'public',directory);
 if(dirname(target)!==resolve(site,'public'))throw Error('Unexpected generated directory');
 await rm(target,{recursive:true,force:true});
}
for(const source of Object.values(guideAssets)){
 const target=resolve(site,'public',assetPath(source));await mkdir(dirname(target),{recursive:true});await copyFile(resolve(root,source),target);
}
const identification=JSON.parse(await readFile(resolve(site,'src/identification.json'),'utf8'));
for(const photo of identification){
 const bytes=await readFile(resolve(root,photo.source));
 const target=resolve(site,'public',photo.image);await mkdir(dirname(target),{recursive:true});await writeFile(target,bytes);
 photo.sha256=createHash('sha256').update(bytes).digest('hex');
}
await writeFile(resolve(site,'public/identification/manifest.json'),JSON.stringify(identification,null,2)+'\n');
const guideMap=JSON.parse(await readFile(resolve(root,'docs/build/device-guide-map.json'),'utf8'));
const guides=await Promise.all(guideMap.guides.map(async guide=>({...guide,html:renderGuide(await readFile(resolve(root,guide.path),'utf8'))})));
await writeFile(resolve(site,'src/generated/guides.json'),JSON.stringify(guides,null,2)+'\n');
await rm(resolve(site,'src/generated/motor-guide.html'),{force:true});
const notices=await Promise.all(['@sparkjsdev/spark','three'].map(async name=>`${name}\n\n${await readFile(resolve(site,'node_modules',name,'LICENSE'),'utf8')}`));
await writeFile(resolve(site,'public/third-party-notices.txt'),notices.join('\n\n--------------------\n\n'));
console.log(`Prepared ${records.length} internal connection records, ${guides.length} reviewed guides and ${Object.keys(guideAssets).length} public resources.`);
