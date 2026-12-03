import './style.css';
import {devices,deviceById,type Device} from './devices';
import guides from './generated/guides.json';
import identification from './identification.json';
import {parseRoute} from './routes.mjs';
import type {ModelViewer} from './viewer';

const e=(value:unknown)=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));
const asset=(path:string)=>`${import.meta.env.BASE_URL}${path}`;
const labels:Record<string,string>=Object.fromEntries(devices.filter(d=>d.marker).map(d=>[d.id,d.short]));labels.equipment='进入设备舱';
const app=document.querySelector<HTMLDivElement>('#app')!;
app.innerHTML=`
 <a class="skip-link" href="#main-content">跳到主要内容</a>
 <header class="topbar">
  <a class="brand" href="#/robot" aria-label="FinsROV 整机首页"><span class="brand-mark">F</span><span>Fins<span class="brand-light">ROV</span><small>HEAVY · OPEN HARDWARE</small></span></a>
  <nav aria-label="主导航"><a href="#/robot" data-nav="robot">整机装配</a><a href="#/equipment" data-nav="equipment">设备舱</a><a href="#/wiring" data-nav="wiring">接线与指南</a></nav>

 </header>
 <main id="main-content" tabindex="-1">
  <div class="page-heading"><div><p class="eyebrow" id="eyebrow"></p><h1 id="page-title"></h1><p id="page-subtitle"></p></div><div class="heading-tag" id="heading-tag">3D 高斯实物导览</div></div>
  <div class="workspace">
   <section class="stage-wrap" aria-label="三维模型预览">
    <div class="stage-top"><span><i class="live-dot"></i><span id="scene-label">FinsROV-Heavy</span></span><span class="stage-tag">3DGS VIEW</span></div>
    <div id="model-host"></div>
    <div class="stage-bottom"><span class="gesture-hint">拖动旋转 · 滚轮缩放 · 方向键旋转 · 0 复位</span><div><button id="toggle-labels" type="button" aria-pressed="true">隐藏标记</button><button id="reset-view" type="button" title="快捷键 0">复位视角</button><a id="overview-link" href="#/equipment" hidden>返回设备舱总览</a></div></div>
    <div class="stage-note">自由旋转缩放查看真实器件摆放与线束走向，点击模型标记或右侧列表查阅对应图文指南。</div>
   </section>
   <section id="inspector" class="inspector" aria-label="器件说明与配置指南"></section>
  </div>
 </main>
 <footer><span>FinsROV-Heavy <span class="footer-dot">/</span> 实物高斯三维布局与走线导览</span><span>3D Gaussian Splatting · Open Hardware</span></footer>`;
const inspector=document.querySelector<HTMLElement>('#inspector')!;
let viewer:ModelViewer|undefined;
let viewerPromise:Promise<ModelViewer>|undefined;
let generation=0;
let previous:ReturnType<typeof parseRoute>|undefined;
const getViewer=()=>viewerPromise??=import('./viewer').then(({ModelViewer})=>viewer=new ModelViewer(document.querySelector('#model-host')!,id=>{location.hash=id==='equipment'?'#/equipment':`#/device/${id}`;}));

const deviceList=()=>['计算与控制','供电与驱动','信号与接口'].map(group=>`<div class="device-group"><h3>${group}</h3>${devices.filter(d=>d.category===group).map(d=>`<a class="device-row" href="#/device/${d.id}"><span class="device-symbol">${d.id.startsWith('esc')?'D':d.id==='nx'?'N':d.id.startsWith('terminal')?'T':d.id==='aux-board'?'I':'E'}</span><span><strong>${e(d.short)}</strong><small>${e(d.bom)}</small></span><span class="row-open" aria-hidden="true">↗</span></a>`).join('')}</div>`).join('');
const list=(items:string[])=>`<ul class="prose-list">${items.map(item=>`<li>${e(item)}</li>`).join('')}</ul>`;
const guideContent=(html:string)=>html.replace(new RegExp('(href|src)="guide/','g'),(_,attr)=>`${attr}="${asset('guide/')}`);
// Re-selecting the current route must restore its content and keyboard focus too.
function navigate(hash:string){if(location.hash===hash)void render();else location.hash=hash;}
function renderDevice(d:Device,guideId?:string){
 const available=guides.filter(g=>g.device_ids.includes(d.id));
 const selected=available.find(g=>g.id===guideId);
 const chapter=selected??available[0];
 inspector.innerHTML=`<div class="detail-top"><a href="#/equipment" class="back-link">返回设备舱</a><span class="category-chip">${e(d.category)}</span></div>
  <label class="device-switch">当前器件<select id="device-select">${devices.map(device=>`<option value="${device.id}" ${device.id===d.id?'selected':''}>${e(device.short)}</option>`).join('')}</select></label>
  <div class="detail-title"><p class="eyebrow">${e(d.bom)}</p><h2 tabindex="-1">${e(d.name)}</h2><p>${e(d.description)}</p></div>
  <div class="section-nav" aria-label="详情章节"><button data-scroll="device-position">位置与实拍</button>${chapter?`<button data-scroll="device-guide">${e(chapter.title)}</button>`:''}</div>
  <section class="detail-section" id="device-position"><h3>器件位置与要点</h3><p>${e(d.position)}</p>${list(d.known)}
  ${d.id==='aux-board'?'<div class="face-tabs" role="group" aria-label="安装板观察面"><button data-face="front" aria-pressed="true">正面 · 端子与无线烧写器</button><button data-face="back" aria-pressed="false">背面 · IMU</button></div>':''}
  ${d.marker?`<a class="photo-link" id="device-photo-link" href="${asset(`media/${d.id}-photo.jpg`)}" target="_blank" rel="noopener"><img id="device-photo" src="${asset(`media/${d.id}-photo.jpg`)}" alt="${e(d.name)}实拍视角"><span>查看实拍原图 ↗</span></a>`:''}
  ${identification.filter(photo=>photo.device===d.id).map(photo=>`<figure class="identification-photo"><a href="${asset(photo.image)}" target="_blank" rel="noopener"><img src="${asset(photo.image)}" alt="${e(photo.caption)}" loading="lazy"></a><figcaption>${e(photo.caption)}</figcaption></figure>`).join('')}</section>
  ${available.length?`<nav class="guide-menu" aria-label="配套指南">${available.map(g=>`<a href="#/device/${d.id}/guide/${g.id}" ${g.id===selected?.id?'aria-current="page"':''}>${e(g.title)}</a>`).join('')}</nav>`:''}
  ${selected?`<section class="detail-section motor-guide" id="device-guide" data-guide="${selected.id}">${guideContent(selected.html)}<div class="guide-return"><a class="back-link" href="#/device/${d.id}">返回器件概览</a><a class="back-link" href="#/equipment">返回设备舱模型</a>${d.id==='rs485'?'<a class="back-link" href="#/device/terminal-20/guide/terminal-identification">上下排端子说明</a>':''}</div></section>`:''}

`;
 inspector.querySelector<HTMLSelectElement>('#device-select')!.addEventListener('change',event=>{location.hash=`#/device/${(event.target as HTMLSelectElement).value}`;});
 inspector.querySelectorAll<HTMLButtonElement>('[data-scroll]').forEach(button=>button.addEventListener('click',()=>{
  navigate(button.dataset.scroll==='device-guide'&&chapter?`#/device/${d.id}/guide/${chapter.id}`:`#/device/${d.id}`);
 }));
 inspector.querySelectorAll<HTMLButtonElement>('[data-face]').forEach(button=>button.addEventListener('click',()=>{
  const back=button.dataset.face==='back';inspector.querySelectorAll('[data-face]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
  viewer?.focus(d.id,back);const path=asset(back?'media/aux-board-back.jpg':`media/${d.id}-photo.jpg`);
  (document.querySelector('#device-photo') as HTMLImageElement).src=path;(document.querySelector('#device-photo') as HTMLImageElement).alt=back?'蓝色安装板背面实拍视角':'蓝色安装板正面，接线端子与无线烧写器';
  (document.querySelector('#device-photo-link') as HTMLAnchorElement).href=path;
 }));
}
function renderOverview(scene:string){
 if(scene==='robot')inspector.innerHTML=`<div class="overview-intro"><p class="eyebrow">从整机开始</p><h2>探索 FinsROV-Heavy</h2><p>旋转 3D 高斯重建模型了解整机外观与外设布局，点击进入电子舱查看内部板卡与线束走线。</p></div>
 <a class="feature-card" href="#/equipment"><span class="feature-kicker">下一站 · 电子舱内部</span><h3>进入设备舱</h3><p>Jetson Orin NX、RoboMaster A、双电调、端子排与 IMU</p><img src="${asset('media/equipment-poster.jpg')}" alt="设备舱主体三维预览"><span class="feature-button">探索舱内器件与走线 <span aria-hidden="true">↗</span></span></a>
 <div class="overview-note"><h3>配套图文教程</h3><p>直接查看电机编号分组、上下排端子说明、压力传感器 Modbus 与 Jetson 联调指南。</p><a class="text-link" href="#/wiring">打开接线与配置指南</a></div>`;
 else inspector.innerHTML=`<div class="overview-intro"><p class="eyebrow">设备舱 / 器件目录</p><h2>选择要查看的器件</h2><p>点击三维模型上的标记或下方目录，对照实拍细节与配套接线教程。</p></div>${deviceList()}<div class="overview-note"><p>可直接点击模型中的 NX 与蓝色辅助安装板标记，也可通过上方列表浏览全部舱内器件。</p></div>`;
}
function renderWiring(){
 inspector.innerHTML=`<div class="overview-intro"><h2>接线与配置指南</h2><p>结合三维布局与实拍标注图，逐步完成电机编号、端子接线、压力传感器配置与 Jetson 联调。</p>${guides.map(g=>`<div class="guide-card"><h3>${e(g.title)}</h3>${g.device_ids.map(id=>`<a class="device-row" href="#/device/${id}/guide/${g.id}">${e(deviceById.get(id)?.short)} → ${e(g.title)}</a>`).join('')}</div>`).join('')}<a class="back-link" href="#/equipment">返回设备舱模型</a></div>`;
}
async function render(){
 const ticket=++generation;let route:ReturnType<typeof parseRoute>;try{route=parseRoute(location.hash);}catch{route={page:'missing',scene:'robot'};}
 if(previous?.page==='scene')viewer?.store();
 let d=route.page==='device'?deviceById.get(route.device!):undefined;if(route.page==='device'&&(!d||(route.guide&&!guides.some(g=>g.id===route.guide&&g.device_ids.includes(d!.id))))){route={page:'missing',scene:'robot'};d=undefined;}
 app.classList.toggle('detail-mode',route.page==='device');app.classList.toggle('wiring-mode',route.page==='wiring'||route.page==='missing');
 const scene=route.scene as 'robot'|'equipment';
 document.querySelectorAll<HTMLAnchorElement>('[data-nav]').forEach(a=>{const active=a.dataset.nav===(route.page==='wiring'?'wiring':scene);a.classList.toggle('active',active);if(active)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});
 document.querySelector('#eyebrow')!.textContent=route.page==='device'?'设备舱 / 器件详情':route.page==='wiring'?'FINSROV / BUILD GUIDES':'FINSROV-HEAVY / 3D 高斯重建';
 const title=d?d.short:route.page==='wiring'?'接线与配置指南':route.page==='missing'?'没有找到这个页面':scene==='robot'?'整机装配':'走进设备舱';
 document.querySelector('#page-title')!.textContent=title;document.title=`${title} · FinsROV`;
 document.querySelector('#page-subtitle')!.textContent=d?'对照三维位置、实拍细节与配套配置教程。':route.page==='wiring'?'电机编号、上下排端子、压力 Modbus 与 Jetson 联调指南。':scene==='robot'?'从外部框架到内部电子舱，直观查看 FinsROV-Heavy 的真实装配布局。':'旋转观察板卡摆放与走线，点击任意器件查看详细说明。';
 document.querySelector('#heading-tag')!.textContent=route.page==='device'?'三维布局 + 实拍细节':route.page==='wiring'?'图文联动指南':'可旋转 · 可缩放 · 可点击';
 document.querySelector('#scene-label')!.textContent=scene==='robot'?'FinsROV-Heavy / 整机':'Equipment enclosure / 设备舱';
 if(d)renderDevice(d,route.guide);else if(route.page==='wiring')renderWiring();else if(route.page==='missing')inspector.innerHTML='<h2>页面不存在</h2><p><a href="#/equipment">返回设备舱目录</a></p>';else renderOverview(scene);
 const returningToModel=previous?.page==='device'&&route.page==='scene';
 inspector.scrollTop=0;previous=route;
 document.querySelector<HTMLAnchorElement>('#overview-link')!.hidden=!d;
 if(d){const target=inspector.querySelector<HTMLElement>(route.guide?'#device-guide':'h2')!;target.tabIndex=-1;target.focus({preventScroll:true});if(route.guide)target.scrollIntoView({block:'start'});else if(matchMedia('(max-width:760px)').matches)inspector.scrollIntoView({block:'start'});}
 else if(returningToModel){const title=document.querySelector<HTMLElement>('#page-title')!;title.tabIndex=-1;title.focus({preventScroll:true});document.querySelector('.stage-wrap')!.scrollIntoView({block:'start'});}
 if(route.page==='wiring'||route.page==='missing')return;
 let v:ModelViewer;try{v=await getViewer();}catch{viewerPromise=undefined;const host=document.querySelector<HTMLElement>('#model-host')!;host.textContent='三维查看器未能启动，请刷新页面重试。器件目录与图文指南仍可正常访问。';host.setAttribute('role','status');return;}if(ticket!==generation)return;
 await v.setScene(scene,labels);if(ticket!==generation)return;
 if(d)v.focus(d.id);else v.restore(scene);
}
document.querySelector('#reset-view')!.addEventListener('click',()=>viewer?.reset());
document.querySelector<HTMLButtonElement>('#toggle-labels')!.addEventListener('click',event=>{const showing=viewer?.toggleLabels()??true;const button=event.currentTarget as HTMLButtonElement;button.textContent=showing?'隐藏标记':'显示标记';button.setAttribute('aria-pressed',String(showing));});
document.querySelector('.skip-link')!.addEventListener('click',event=>{event.preventDefault();document.querySelector<HTMLElement>('#main-content')!.focus();});
app.addEventListener('click',event=>{
 const link=(event.target as Element).closest<HTMLAnchorElement>('a[href]');
 if(event.defaultPrevented||event.button!==0||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey||!link||link.target||link.hasAttribute('download'))return;
 const hash=link.getAttribute('href')!;
 if(hash===location.hash&&parseRoute(hash).page==='device'){event.preventDefault();navigate(hash);}
});
window.addEventListener('hashchange',()=>void render());
void render();
