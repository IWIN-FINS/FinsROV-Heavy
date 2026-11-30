import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,stat} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {gunzipSync} from 'node:zlib';
import {parseRoute,isClick} from '../src/routes.mjs';
import {devices,photoReferences} from '../src/devices.ts';

const file=path=>new URL(path,import.meta.url);
const json=async path=>JSON.parse(await readFile(file(path),'utf8'));
test('shareable routes and malformed hashes resolve without exceptions',()=>{
 assert.deepEqual(parseRoute(''),{page:'scene',scene:'robot'});
 assert.equal(parseRoute('#/equipment').scene,'equipment');
 assert.equal(parseRoute('#/device/aux-board').device,'aux-board');
 for(const hash of ['#/device','#/device/%ZZ','#/robot/unexpected','#/missing'])assert.equal(parseRoute(hash).page,'missing');
 for(const d of devices)assert.equal(parseRoute(`#/device/${d.id}`).device,d.id);
});
test('dragging and long presses do not open device details',()=>{
 const start={x:20,y:30,time:100};
 assert.ok(isClick(start,{x:22,y:31,time:300}));
 assert.ok(!isClick(start,{x:30,y:30,time:300}));
 assert.ok(!isClick(start,{x:20,y:30,time:750}));
});
test('website connection records retain every source field and evidence status',async()=>{
 const original=await json('../../hardware/electrical/system-wiring.json');
 const rendered=await json('../src/generated/wiring.json');
 assert.equal(rendered.revision,original.revision);
 const columns=['id','harness','signal','from','to','status','sources','missing'];
 assert.deepEqual(rendered.connections.map(row=>columns.map(key=>row[key])),original.connections);
 assert.deepEqual(rendered.motors,original.motors);
 assert.deepEqual(rendered.mcu,original.mcu);
 assert.deepEqual(rendered.terminals,original.terminals);
 for(const source of Object.values(rendered.sources)){
  assert.deepEqual(await readFile(file(`../public/${source.url}`)),await readFile(file(`../../${source.path}`)));
 }
});
test('all device content links and scene assets are shipped with the site',async()=>{
 const scenes=await json('../src/generated/scenes.json');
 const anchors=await json('../src/generated/anchors.json');
 const wiring=await json('../src/generated/wiring.json');
 assert.equal(new Set(devices.map(d=>d.id)).size,devices.length);
 for(const d of devices){
  assert.ok(anchors[d.id],`Missing location ${d.id}`);
  assert.ok(d.harnesses.every(h=>wiring.connections.some(c=>c.harness===h)),`Unknown harness for ${d.id}`);
  assert.ok(d.sources.every(s=>wiring.sources[s]),`Unknown source for ${d.id}`);
  for(const path of [`media/${d.id}-photo.jpg`,...d.diagrams.map(p=>`reference/hardware/electrical/diagrams/${p}`)])assert.ok((await stat(file(`../public/${path}`))).size>0);
  for(const ref of photoReferences[d.id]??[])for(const path of [ref.image,ref.notes])assert.deepEqual(await readFile(file(`../public/${path}`)),await readFile(file(`../../${path.slice('reference/'.length)}`)));
 }
 for(const scene of Object.values(scenes)){
  for(const path of [scene.asset,scene.poster])assert.ok((await stat(file(`../public/${path}`))).size>0);
  assert.ok(scene.radius>0);
  assert.ok(Math.abs(Math.hypot(...scene.up)-1)<.001);
 }
 assert.ok(anchors['aux-board'].backDirection);
 assert.ok((await stat(file('../public/media/aux-board-back.jpg'))).size>0);
});
test('compressed models retain Gaussian counts and third-order SH with verified hashes',async()=>{
 for(const model of await json('../public/models/provenance.json')){
  const data=await readFile(file(`../public/${model.asset}`)),header=gunzipSync(data);
  assert.equal(createHash('sha256').update(data).digest('hex'),model.sha256);
  assert.equal(data.length,model.bytes);
  assert.equal(header.readUInt32LE(8),model.splats);
  assert.equal(header[12],3);
 }
});
