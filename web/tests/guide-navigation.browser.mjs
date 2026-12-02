// Run after npm run build. Uses Playwright from PLAYWRIGHT_MODULE (or installed
// playwright), optional BROWSER_EXECUTABLE and BROWSER_REPORT_DIR for evidence.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {readFileSync,mkdirSync,writeFileSync} from 'node:fs';
import {createServer} from 'node:http';
import {resolve,extname,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
const require=createRequire(import.meta.url);
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const root=fileURLToPath(new URL('../dist/',import.meta.url));
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.pdf':'application/pdf'};
const server=createServer((req,res)=>{
 const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
 const file=resolve(root,pathname.replace(/^\/FinsROV-Heavy\//,'')||'index.html');
 if(!pathname.startsWith('/FinsROV-Heavy/')||!file.startsWith(resolve(root)+sep)){res.writeHead(404).end();return;}
 try{const data=readFileSync(file);res.writeHead(200,{'Content-Type':mime[extname(file)]||'application/octet-stream'}).end(data);}catch{res.writeHead(404).end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const base=`http://127.0.0.1:${server.address().port}/FinsROV-Heavy/`;
const report=process.env.BROWSER_REPORT_DIR;
if(report)mkdirSync(report,{recursive:true});
const log=[],errors=[];
let browser;
try{
 browser=await chromium.launch({executablePath:process.env.BROWSER_EXECUTABLE||undefined,headless:true,args:['--enable-webgl','--ignore-gpu-blocklist']});
 const page=await browser.newPage({reducedMotion:'no-preference'});
 page.on('pageerror',error=>errors.push(error.message));
 const screenshot=async name=>{if(report)await page.screenshot({path:resolve(report,`guide-return-after-${name}.png`)});};
 const state=()=>page.evaluate(()=>({hash:location.hash,device:document.querySelector('#device-select')?.value,guide:document.querySelector('#device-guide')?.dataset.guide,focus:document.activeElement.id||document.activeElement.tagName,titleTop:document.querySelector('.detail-title h2')?.getBoundingClientRect().top,scrollY,inspectorScroll:document.querySelector('#inspector').scrollTop}));
 async function expectDevice(id){
  await page.waitForFunction(id=>location.hash===`#/device/${id}`&&document.querySelector('#device-select')?.value===id&&!document.querySelector('#device-guide')&&document.activeElement===document.querySelector('.detail-title h2'),id);
  assert.equal(await page.locator('.guide-menu [aria-current]').count(),0);
  const s=await state();assert.ok(s.titleTop>=0&&s.titleTop<await page.evaluate(()=>innerHeight),JSON.stringify(s));return s;
 }
 async function expectGuide(id,guide){
  await page.waitForFunction(({id,guide})=>location.hash===`#/device/${id}/guide/${guide}`&&document.querySelector('#device-select')?.value===id&&document.querySelector('#device-guide')?.dataset.guide===guide&&document.activeElement.id==='device-guide',{id,guide});
  assert.equal(await page.locator('.guide-menu [aria-current="page"]').getAttribute('href'),`#/device/${id}/guide/${guide}`);
 }
 async function returnToDevice(id){await page.locator('.guide-return a').first().click();return expectDevice(id);}
 for(const width of [1440,390]){
  await page.setViewportSize({width,height:width===390?844:1000});
  await page.goto(base);
  for(const [id,guide] of [['nx','jetson-ethernet'],['esc-1','motor-identification'],['terminal-20','terminal-identification'],['rs485','pressure-modbus']]){
   await page.goto(base+'#/device/'+id);await expectDevice(id);
   await page.waitForFunction(()=>document.querySelector('.load-status')?.hidden===true,{},{timeout:60000});
   // Exact reported path: plain device URL -> chapter button -> bottom return.
   await page.locator('[data-scroll="device-guide"]').click();await expectGuide(id,guide);
   for(const img of await page.locator('#device-guide img').all())await img.evaluate(el=>el.decode());
   await screenshot(`${id}-${width}-guide`);
   log.push(JSON.stringify({width,id,path:'plain device -> chapter -> return',returned:await returnToDevice(id)}));
   await screenshot(`${id}-${width}-identification`);
   // Keyboard re-entry, repeated same-hash guide link, then browser history.
   await page.locator('[data-scroll="device-guide"]').focus();await page.keyboard.press('Enter');await expectGuide(id,guide);
   await page.locator('.guide-menu [aria-current="page"]').click();await expectGuide(id,guide);
   await page.goBack();await expectDevice(id);
   await page.goForward();await expectGuide(id,guide);
   await returnToDevice(id);
   // Same-hash position action still restores the heading after scrolling.
   await page.locator('.guide-menu').scrollIntoViewIfNeeded();
   await page.locator('[data-scroll="device-position"]').click();await expectDevice(id);
   // Fresh deep link must return to the same identification and support history.
   await page.goto(base+`#/device/${id}/guide/${guide}`);await expectGuide(id,guide);
   await returnToDevice(id);await page.goBack();await expectGuide(id,guide);
   await page.goForward();await expectDevice(id);
   // Recreate the legacy same-hash return state without altering the live DOM.
   // The return link must work even when hashchange cannot fire.
   await page.locator('[data-scroll="device-guide"]').click();await expectGuide(id,guide);
   await page.evaluate(id=>history.replaceState(null,'',`#/device/${id}`),id);
   await page.locator('.guide-return a').first().focus();await page.keyboard.press('Enter');
   await expectDevice(id);
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  }
  await page.goto(base+'#/device/terminal-20');await expectDevice('terminal-20');
  assert.equal(await page.locator('.guide-menu a').count(),2);
  await page.locator('[data-scroll="device-guide"]').click();await expectGuide('terminal-20','terminal-identification');
  await page.locator('.guide-menu a[href$="pressure-modbus"]').click();await expectGuide('terminal-20','pressure-modbus');
  await screenshot(`terminal-20-${width}-pressure`);
  await page.goBack();await expectGuide('terminal-20','terminal-identification');
  await page.goForward();await expectGuide('terminal-20','pressure-modbus');
  await returnToDevice('terminal-20');
  await page.locator('.guide-menu a[href$="pressure-modbus"]').click();await expectGuide('terminal-20','pressure-modbus');
  await page.locator('[data-scroll="device-position"]').click();await expectDevice('terminal-20');
  await page.locator('#device-select').selectOption('nx');await expectDevice('nx');
  log.push(`${width}px: four tasks, keyboard entry/return, same-hash return fixture, deep links, back/forward, two-guide switch, device switch PASS`);
 }
 // R1 photos remain decoded on identification routes, without adding hotspots.
 for(const id of ['nx','mcu','power','rs485']){
  await page.goto(base+'#/device/'+id);await expectDevice(id);
  await page.locator('.identification-photo img').evaluate(el=>el.decode());
 }
 // Navigation still returns to the actual model bookmark during normal animation.
 await page.setViewportSize({width:1440,height:1000});await page.goto(base+'#/equipment');
 await page.waitForFunction(()=>document.querySelector('.load-status')?.hidden===true);await page.waitForTimeout(800);
 const pins=()=>page.locator('.pin').evaluateAll(es=>es.map(e=>({label:e.textContent,left:parseFloat(e.style.left),top:parseFloat(e.style.top),hidden:e.hidden})));
 const before=await pins();assert.equal(before.length,2);
 for(const id of ['nx','aux-board']){
  await page.locator(`.device-row[href="#/device/${id}"]`).click();await expectDevice(id);
  await page.waitForTimeout(120);await page.locator('#overview-link').click();
  await page.waitForFunction(()=>!document.querySelector('#device-select'));await page.waitForTimeout(800);
  const after=await pins();assert.equal(after.length,before.length);
  for(let i=0;i<before.length;i++){assert.ok(Math.abs(after[i].left-before[i].left)<.15);assert.ok(Math.abs(after[i].top-before[i].top)<.15);assert.equal(after[i].hidden,before[i].hidden);}
  log.push(`R2 ${id}: ${JSON.stringify({before,after})}`);
 }
 await screenshot('model-overview');
 await page.locator('.pin').filter({hasText:'NX'}).click();await expectDevice('nx');
 await page.locator('[data-scroll="device-guide"]').click();await expectGuide('nx','jetson-ethernet');await returnToDevice('nx');
 assert.deepEqual(errors,[]);log.push('R1 photos, R2 normal-motion quick return and NX model hotspot -> chapter -> return PASS; no pageerror');
 console.log(log.join('\n'));
}finally{
 if(report)writeFileSync(resolve(report,'guide-return-after-log.txt'),log.join('\n')+'\n');
 await browser?.close();await new Promise(r=>server.close(r));
}
