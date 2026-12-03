import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,readdir,stat} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {renderGuide,guideAssets,guideLinks,assetPath} from '../scripts/render-guide.mjs';
import {devices} from '../src/devices.ts';
const file=p=>new URL(p,import.meta.url),read=p=>readFile(file(p),'utf8');
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
test('all four approved tasks retain source content and their own resources',async()=>{
 const map=JSON.parse(await read('../../docs/build/device-guide-map.json')).guides;
 const guides=JSON.parse(await read('../src/generated/guides.json'));
 assert.deepEqual(guides.map(({html,...metadata})=>metadata),map);
 for(const g of guides){
  assert.equal(g.html,renderGuide(await read(`../../${g.path}`)));
  for(const [,href] of g.html.matchAll(/(?:href|src)="([^"]+)"/g))assert.ok(Object.values(guideLinks).includes(href),href);
 }
 assert.equal((guides[0].html.match(/<img /g)||[]).length,4);
 const pressure=guides.find(g=>g.id==='pressure-modbus').html;
 assert.match(pressure,/单位与小数位寄存器均为只读/);assert.match(pressure,/01 03 00 16 00 02 25 CF/);assert.match(pressure,/02 06 00 0F 00 00 B9 FA/);
 assert.match(pressure,/仅有一个主站/);assert.match(pressure,/0x0016<\/code>（2 寄存器）/);
 const nx=guides.find(g=>g.id==='jetson-ethernet').html;
 assert.match(nx,/<pre><code>ping 192.168.0.2/);assert.match(nx,/<pre><code>cat \/etc\/os-release/);assert.equal((nx.match(/<img /g)||[]).length,9);
 assert.doesNotMatch(guides.map(g=>g.html).join(''),/href="[^" ]*(04-thrusters|说明.txt|sys-01-original|software\/|development\/)/);
});
test('published allowlist bytes and identification evidence match originals',async()=>{
 for(const source of Object.values(guideAssets))assert.deepEqual(await readFile(file(`../public/${assetPath(source)}`)),await readFile(file(`../../${source}`)));
 for(const path of ['device-guides','terminal-guides']){
  const manifest=JSON.parse(await read(`../../docs/assets/${path}/manifest.json`));
  for(const photo of manifest.images){
   assert.equal(hash(await readFile(file(`../../${photo.source}`))),photo.source_sha256);
   assert.equal(hash(await readFile(file(`../../${photo.path}`))),photo.sha256);
  }
 }
 const photos=JSON.parse(await read('../public/identification/manifest.json'));
 assert.deepEqual(photos.map(p=>p.device),['nx','mcu','power','rs485']);
 for(const p of photos){assert.equal(hash(await readFile(file(`../public/${p.image}`))),p.sha256);assert.equal(hash(await readFile(file(`../../${p.source}`))),p.sha256);}
 async function walk(directory){return (await Promise.all((await readdir(file(directory),{withFileTypes:true})).map(async e=>e.isDirectory()?walk(`${directory}/${e.name}`):`${directory}/${e.name}`))).flat();}
 assert.deepEqual((await walk('../public/guide')).map(p=>p.slice('../public/'.length)).sort(),Object.values(guideAssets).map(assetPath).sort());
});
test('unverified wiring remains isolated and hotspot eligibility is unchanged',async()=>{
 assert.deepEqual(devices.filter(d=>d.marker).map(d=>d.id),['nx','aux-board']);
 const guides=JSON.parse(await read('../src/generated/guides.json'));
 assert.deepEqual([...new Set(guides.flatMap(g=>g.device_ids))].sort(),['esc-1','esc-2','nx','rs485','terminal-18','terminal-20'].sort());
 const main=await read('../src/main.ts');assert.doesNotMatch(main,/generated\/wiring|connectionTable|interfaceTable|photoReferences|system-wiring\.pdf|github.com/);
 await assert.rejects(stat(file('../public/reference')),/ENOENT/);
 const original=await read('../../hardware/electrical/system-wiring.json');
 assert.equal(JSON.parse(await read('../src/generated/wiring.json')).sourceSha256,hash(Buffer.from(original)));
});
test('renderer escapes code and rejects unknown images without widening links',()=>{
 assert.match(renderGuide('```bash\ncat <file>\n```'),/cat &lt;file&gt;/);
 assert.throws(()=>renderGuide('![unknown](https://example.com/a.png)'),/Unreviewed guide image/);
 assert.equal(renderGuide('[test](javascript:alert)'),'<p>test</p>');
});
