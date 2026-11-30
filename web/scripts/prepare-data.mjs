import {readFile,writeFile,mkdir,copyFile,readdir} from 'node:fs/promises';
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
const files=new Set([ ...Object.values(register.sources).map(s=>s.path), 'hardware/electrical/system-wiring.json', 'hardware/electrical/system-wiring.zh-CN.md',
 'hardware/electrical/diagrams/system-power.svg','hardware/electrical/diagrams/system-signals.svg','hardware/electrical/diagrams/system-terminal-allocation.svg',
 'hardware/electrical/diagrams/equipment-panel.svg','hardware/electrical/diagrams/equipment-circuits.svg','hardware/electrical/diagrams/equipment-terminals.svg',
 'hardware/electrical/diagrams/system-wiring.pdf','hardware/electrical/diagrams/equipment-wiring.pdf']);
// Keep the original attachments beside their source notes, including relative links.
async function includeDirectory(directory){
 for(const entry of await readdir(resolve(root,directory),{withFileTypes:true})){
  const path=`${directory}/${entry.name}`;
  if(entry.isDirectory())await includeDirectory(path);
  else if(entry.isFile())files.add(path);
 }
}
for(const directory of ['hardware/electrical/references','hardware/pcb/esc-adapter'])await includeDirectory(directory);
for(const file of files){const out=resolve(site,'public/reference',file);await mkdir(dirname(out),{recursive:true});await copyFile(resolve(root,file),out);}
const notices=await Promise.all(['@sparkjsdev/spark','three'].map(async name=>`${name}\n\n${await readFile(resolve(site,'node_modules',name,'LICENSE'),'utf8')}`));
await writeFile(resolve(site,'public/third-party-notices.txt'),notices.join('\n\n--------------------\n\n'));
console.log(`Prepared ${records.length} source-backed connections and ${files.size} local references.`);
