import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,readdir,stat} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {renderGuide,photoIds} from '../scripts/render-guide.mjs';
import {devices} from '../src/devices.ts';
const file=p=>new URL(p,import.meta.url);
const read=p=>readFile(file(p),'utf8');
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
test('approved guide retains all steps and four source-verified images',async()=>{
 const source=await read('../../docs/build/motor-identification.zh-CN.md');
 const html=await read('../src/generated/motor-guide.html');
 assert.equal(html,renderGuide(source));
 for(let n=1;n<=5;n++)assert.match(html,new RegExp(`<h4>${n}\\.`));
 assert.match(html,/全程断开电池/);assert.match(html,/不能当作单根线的针号/);
 assert.equal((html.match(/<img /g)||[]).length,4);
 const manifest=JSON.parse(await read('../public/guide/manifest.json'));
 for(const image of manifest.images){
  assert.equal(hash(await readFile(file(`../public/guide/${image.id}.jpg`))),image.sha256);
  assert.equal(hash(await readFile(file(`../../${image.source}`))),image.source_sha256);
 }
 assert.deepEqual((await readdir(file('../public/guide'))).sort(),[...photoIds.map(id=>`${id}.jpg`),'manifest.json'].sort());
});
test('public operation routes exclude unverified wiring and downloads',async()=>{
 assert.deepEqual(devices.filter(d=>d.guide).map(d=>d.id),['esc-1','esc-2']);
 assert.deepEqual(devices.filter(d=>d.marker).map(d=>d.id),['nx','aux-board']);
 const html=await read('../src/generated/motor-guide.html');
 for(const [,href] of html.matchAll(/href="([^"]+)"/g))assert.ok(/^guide\/(motor-[a-z]+\.jpg|manifest\.json)$/.test(href),href);
 assert.doesNotMatch(html,/href="[^" ]*(04-thrusters|说明|reference)/);
 assert.doesNotMatch(JSON.stringify(devices),/12V|5V|25\.2|RX 接|针 1|PCM300Y|DShot/);
 assert.match(devices.find(d=>d.id==='rs485').known.join(' '),/默认.*115200/);
 for(const [id,source] of [['terminal-18','lighting/图片2.png'],['terminal-20','pressure-rs485/图片5.png']]){
  const device=devices.find(d=>d.id===id);
  assert.equal(device.marker,undefined);
  assert.deepEqual(await readFile(file(`../public/${device.illustration}`)),await readFile(file(`../../hardware/electrical/references/${source}`)));
 }
 const main=await read('../src/main.ts');
 assert.doesNotMatch(main,/generated\/wiring|connectionTable|interfaceTable|photoReferences|system-wiring\.pdf|github.com/);
 await assert.rejects(stat(file('../public/reference')),/ENOENT/);
 const original=await read('../../hardware/electrical/system-wiring.json');
 const generated=JSON.parse(await read('../src/generated/wiring.json'));
 assert.equal(generated.sourceSha256,hash(Buffer.from(original)));
});
