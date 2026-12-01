import './style.css';
import {devices,deviceById,type Device} from './devices';
import guideHTML from './generated/motor-guide.html?raw';
import {parseRoute} from './routes.mjs';
import type {ModelViewer} from './viewer';

const e=(value:unknown)=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));
const asset=(path:string)=>`${import.meta.env.BASE_URL}${path}`;
// Identity is clear for these two assemblies. Other locations await annotated photos.
const labels:Record<string,string>=Object.fromEntries(devices.filter(d=>d.marker).map(d=>[d.id,d.short]));labels.equipment='进入设备舱';
const app=document.querySelector<HTMLDivElement>('#app')!;
app.innerHTML=`
 <a class="skip-link" href="#main-content">跳到主要内容</a>
 <header class="topbar">
  <a class="brand" href="#/robot" aria-label="FinsROV 整机首页"><span class="brand-mark">F</span><span>Fins<span class="brand-light">ROV</span><small>HEAVY · OPEN HARDWARE</small></span></a>
  <nav aria-label="主导航"><a href="#/robot" data-nav="robot">整机装配</a><a href="#/equipment" data-nav="equipment">设备舱</a><a href="#/wiring" data-nav="wiring">编号指南</a></nav>

 </header>
 <main id="main-content" tabindex="-1">
  <div class="page-heading"><div><p class="eyebrow" id="eyebrow"></p><h1 id="page-title"></h1><p id="page-subtitle"></p></div><div class="heading-tag" id="heading-tag">实物三维重建</div></div>
  <div class="workspace">
   <section class="stage-wrap" aria-label="三维模型预览">
    <div class="stage-top"><span><i class="live-dot"></i><span id="scene-label">FinsROV-Heavy</span></span><span class="stage-tag">3D VIEW</span></div>
    <div id="model-host"></div>
    <div class="stage-bottom"><span class="gesture-hint">拖动旋转 · 滚轮缩放 · 方向键旋转 · 0 复位</span><div><button id="toggle-labels" type="button" aria-pressed="true">隐藏标记</button><button id="reset-view" type="button" title="快捷键 0">复位视角</button><a id="overview-link" href="#/equipment" hidden>返回设备舱总览</a></div></div>
    <div class="stage-note">实拍重建用于观察设备布局；细线与遮挡区域不具备完整几何细节。</div>
   </section>
   <section id="inspector" class="inspector" aria-label="设备与设备识别"></section>
  </div>
 </main>
 <footer><span>FinsROV-Heavy <span class="footer-dot">/</span> 从实物布局到实拍依据</span><span>作者标注 · 实拍布局</span></footer>`;
const inspector=document.querySelector<HTMLElement>('#inspector')!;
let viewer:ModelViewer|undefined;
let viewerPromise:Promise<ModelViewer>|undefined;
let generation=0;
let previous:ReturnType<typeof parseRoute>|undefined;
const getViewer=()=>viewerPromise??=import('./viewer').then(({ModelViewer})=>viewer=new ModelViewer(document.querySelector('#model-host')!,id=>{location.hash=id==='equipment'?'#/equipment':`#/device/${id}`;}));

const deviceList=()=>['计算与控制','供电与驱动','信号与接口'].map(group=>`<div class="device-group"><h3>${group}</h3>${devices.filter(d=>d.category===group).map(d=>`<a class="device-row" href="#/device/${d.id}"><span class="device-symbol">${d.id.startsWith('esc')?'D':d.id==='nx'?'N':d.id.startsWith('terminal')?'T':d.id==='aux-board'?'I':'E'}</span><span><strong>${e(d.short)}</strong><small>${e(d.bom)}</small></span><span class="row-open" aria-hidden="true">↗</span></a>`).join('')}</div>`).join('');
const list=(items:string[])=>`<ul class="prose-list">${items.map(item=>`<li>${e(item)}</li>`).join('')}</ul>`;
const motorGuide=()=>guideHTML.replace(new RegExp('(href|src)="guide/','g'),(_,attr)=>`${attr}="${asset('guide/')}`);
function renderDevice(d:Device){
 inspector.innerHTML=`<div class="detail-top"><a href="#/equipment" class="back-link">返回设备舱</a><span class="category-chip">${e(d.category)}</span></div>
  <label class="device-switch">当前设备<select id="device-select">${devices.map(device=>`<option value="${device.id}" ${device.id===d.id?'selected':''}>${e(device.short)}</option>`).join('')}</select></label>
  <div class="detail-title"><p class="eyebrow">${e(d.bom)}</p><h2 tabindex="-1">${e(d.name)}</h2><p>${e(d.description)}</p></div>
  <div class="section-nav" aria-label="详情章节"><button data-scroll="device-position">位置</button>${d.guide?'<button data-scroll="device-guide">编号指南</button>':''}</div>
  <section class="detail-section" id="device-position"><h3>设备识别</h3><p>${e(d.position)}</p>${list(d.known)}
  ${d.id==='aux-board'?'<div class="face-tabs" role="group" aria-label="安装板观察面"><button data-face="front" aria-pressed="true">正面 · 端子与无线烧写器</button><button data-face="back" aria-pressed="false">背面 · IMU</button></div>':''}
  ${d.marker?`<a class="photo-link" id="device-photo-link" href="${asset(`media/${d.id}-photo.jpg`)}" target="_blank" rel="noopener"><img id="device-photo" src="${asset(`media/${d.id}-photo.jpg`)}" alt="${e(d.name)}实拍视角"><span>查看实拍原图 ↗</span></a>`:''}
  ${d.illustration?`<figure class="terminal-illustration"><a href="${asset(d.illustration)}" target="_blank" rel="noopener"><img src="${asset(d.illustration)}" alt="${e(d.name)}用途示意图" loading="lazy"></a><figcaption>${e(d.name)}用途示意图 · 作者提供</figcaption></figure>`:''}</section>
  ${d.guide?`<section class="detail-section motor-guide" id="device-guide">${motorGuide()}<a class="back-link" href="#/equipment">返回设备舱模型</a></section>`:''}
`;
 inspector.querySelector<HTMLSelectElement>('#device-select')!.addEventListener('change',event=>{location.hash=`#/device/${(event.target as HTMLSelectElement).value}`;});
 inspector.querySelectorAll<HTMLButtonElement>('[data-scroll]').forEach(button=>button.addEventListener('click',()=>{
  const section=inspector.querySelector<HTMLElement>(`#${button.dataset.scroll}`);
  if(section){section.tabIndex=-1;section.focus({preventScroll:true});section.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'});}
 }));
 inspector.querySelectorAll<HTMLButtonElement>('[data-face]').forEach(button=>button.addEventListener('click',()=>{
  const back=button.dataset.face==='back';inspector.querySelectorAll('[data-face]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
  viewer?.focus(d.id,back);const path=asset(back?'media/aux-board-back.jpg':`media/${d.id}-photo.jpg`);
  (document.querySelector('#device-photo') as HTMLImageElement).src=path;(document.querySelector('#device-photo') as HTMLImageElement).alt=back?'蓝色安装板背面实拍视角':'蓝色安装板正面，接线端子与无线烧写器';
  (document.querySelector('#device-photo-link') as HTMLAnchorElement).href=path;
 }));
}
function renderOverview(scene:string){
 if(scene==='robot')inspector.innerHTML=`<div class="overview-intro"><p class="eyebrow">从整机开始</p><h2>探索水下机器人</h2><p>旋转实物模型了解装配布局，进入设备舱查看板卡与线束的连接关系。</p></div>
 <a class="feature-card" href="#/equipment"><span class="feature-kicker">下一站 · 舱内装配</span><h3>进入设备舱</h3><p>NX、主控、电调、端子与 IMU</p><img src="${asset('media/equipment-poster.jpg')}" alt="设备舱主体三维预览"><span class="feature-button">探索舱内设备 <span aria-hidden="true">↗</span></span></a>
 <div class="overview-note"><h3>核对电机编号</h3><p>按作者标注照片完成断电状态下的电机编号与分组记录。</p><a class="text-link" href="#/wiring">打开编号指南</a></div>`;
 else inspector.innerHTML=`<div class="overview-intro"><p class="eyebrow">设备舱 / 设备目录</p><h2>选择要了解的设备</h2><p>点击模型标记或下方设备。看不到背面器件时，使用列表查看设备资料。</p></div>${deviceList()}<div class="overview-note"><p>NX 与蓝色辅助安装板可通过模型标记进入，全部设备资料也可通过目录访问。</p></div>`;
}
function renderWiring(){
 inspector.innerHTML='<div class="overview-intro"><h2>电机编号与分组核对</h2><p>断开电池，按作者标注照片核对八台电机、穿舱出线和两块电调的输出组。</p><a class="device-row" href="#/device/esc-1">电调 1 · M2 / M3 / M6 / M7 → 编号指南</a><a class="device-row" href="#/device/esc-2">电调 2 · M1 / M4 / M5 / M8 → 编号指南</a><a class="back-link" href="#/equipment">返回设备舱模型</a></div>';
}
async function render(){
 const ticket=++generation;let route:ReturnType<typeof parseRoute>;try{route=parseRoute(location.hash);}catch{route={page:'missing',scene:'robot'};}
 if(previous?.page==='scene')viewer?.store();
 const d=route.page==='device'?deviceById.get(route.device!):undefined;if(route.page==='device'&&!d)route={page:'missing',scene:'robot'};
 app.classList.toggle('detail-mode',route.page==='device');app.classList.toggle('wiring-mode',route.page==='wiring'||route.page==='missing');
 const scene=route.scene as 'robot'|'equipment';
 document.querySelectorAll<HTMLAnchorElement>('[data-nav]').forEach(a=>{const active=a.dataset.nav===(route.page==='wiring'?'wiring':scene);a.classList.toggle('active',active);if(active)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});
 document.querySelector('#eyebrow')!.textContent=route.page==='device'?'设备舱 / 设备识别':route.page==='wiring'?'FINSROV / WIRING REGISTER':'FINSROV-HEAVY / 实物三维';
 const title=d?d.short:route.page==='wiring'?'系统编号指南':route.page==='missing'?'没有找到这个页面':scene==='robot'?'整机装配':'走进设备舱';
 document.querySelector('#page-title')!.textContent=title;document.title=`${title} · FinsROV`;
 document.querySelector('#page-subtitle')!.textContent=d?'在实物位置与实拍依据之间对应查看。':route.page==='wiring'?'从整机编号到电调输出组，按图核对。':scene==='robot'?'从外部框架到内部设备，逐层了解 FinsROV-Heavy。':'找到设备，了解它与其他模块如何连接。';
 document.querySelector('#heading-tag')!.textContent=route.page==='device'?'实物位置 + 实拍依据':route.page==='wiring'?'断电编号核对':'可旋转 · 可缩放 · 可点击';
 document.querySelector('#scene-label')!.textContent=scene==='robot'?'FinsROV-Heavy / 整机':'Equipment enclosure / 设备舱';
 if(d)renderDevice(d);else if(route.page==='wiring')renderWiring();else if(route.page==='missing')inspector.innerHTML='<h2>页面不存在</h2><p><a href="#/equipment">返回设备舱目录</a></p>';else renderOverview(scene);
 const returningToModel=previous?.page==='device'&&route.page==='scene';
 inspector.scrollTop=0;previous=route;
 document.querySelector<HTMLAnchorElement>('#overview-link')!.hidden=!d;
 if(d){const heading=inspector.querySelector<HTMLElement>('h2')!;heading.focus({preventScroll:true});if(matchMedia('(max-width:760px)').matches)inspector.scrollIntoView({block:'start'});}
 else if(returningToModel){const title=document.querySelector<HTMLElement>('#page-title')!;title.tabIndex=-1;title.focus({preventScroll:true});document.querySelector('.stage-wrap')!.scrollIntoView({block:'start'});}
 if(route.page==='wiring'||route.page==='missing')return;
 let v:ModelViewer;try{v=await getViewer();}catch{viewerPromise=undefined;const host=document.querySelector<HTMLElement>('#model-host')!;host.textContent='三维查看器未能启动，请刷新页面重试。设备列表与编号指南仍可访问。';host.setAttribute('role','status');return;}if(ticket!==generation)return;
 await v.setScene(scene,labels);if(ticket!==generation)return;
 if(d)v.focus(d.id);else v.restore(scene);
}
document.querySelector('#reset-view')!.addEventListener('click',()=>viewer?.reset());
document.querySelector<HTMLButtonElement>('#toggle-labels')!.addEventListener('click',event=>{const showing=viewer?.toggleLabels()??true;const button=event.currentTarget as HTMLButtonElement;button.textContent=showing?'隐藏标记':'显示标记';button.setAttribute('aria-pressed',String(showing));});
document.querySelector('.skip-link')!.addEventListener('click',event=>{event.preventDefault();document.querySelector<HTMLElement>('#main-content')!.focus();});
window.addEventListener('hashchange',()=>void render());
void render();
