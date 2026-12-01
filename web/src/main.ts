import './style.css';
import {devices,deviceById,photoReferences,type Device} from './devices';
import wiring from './generated/wiring.json';
import {parseRoute} from './routes.mjs';
import type {ModelViewer} from './viewer';

const e=(value:unknown)=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));
const asset=(path:string)=>`${import.meta.env.BASE_URL}${path}`;
const github='https://github.com/IWIN-FINS/FinsROV-Heavy';
// Identity is clear for these two assemblies. Other locations await annotated photos.
const labels:Record<string,string>=Object.fromEntries(devices.filter(d=>d.marker).map(d=>[d.id,d.short]));labels.equipment='进入设备舱';
const app=document.querySelector<HTMLDivElement>('#app')!;
app.innerHTML=`
 <a class="skip-link" href="#main-content">跳到主要内容</a>
 <header class="topbar">
  <a class="brand" href="#/robot" aria-label="FinsROV 整机首页"><span class="brand-mark">F</span><span>Fins<span class="brand-light">ROV</span><small>HEAVY · OPEN HARDWARE</small></span></a>
  <nav aria-label="主导航"><a href="#/robot" data-nav="robot">整机装配</a><a href="#/equipment" data-nav="equipment">设备舱</a><a href="#/wiring" data-nav="wiring">接线资料</a></nav>
  <a class="repo-link" href="${github}" target="_blank" rel="noopener">GitHub <span aria-hidden="true">↗</span></a>
 </header>
 <main id="main-content" tabindex="-1">
  <div class="page-heading"><div><p class="eyebrow" id="eyebrow"></p><h1 id="page-title"></h1><p id="page-subtitle"></p></div><div class="heading-tag" id="heading-tag">实物三维重建</div></div>
  <div class="workspace">
   <section class="stage-wrap" aria-label="三维模型预览">
    <div class="stage-top"><span><i class="live-dot"></i><span id="scene-label">FinsROV-Heavy</span></span><span class="stage-tag">3D VIEW</span></div>
    <div id="model-host"></div>
    <div class="stage-bottom"><span class="gesture-hint">拖动旋转 · 滚轮缩放 · 方向键旋转 · 0 复位</span><div><button id="toggle-labels" type="button" aria-pressed="true">隐藏标记</button><button id="reset-view" type="button" title="快捷键 0">复位视角</button><a id="overview-link" href="#/equipment" hidden>返回设备舱总览</a></div></div>
    <div class="stage-note">源自实拍视频，细线与遮挡区域可能不完整。接线以有依据的接口资料为准。</div>
   </section>
   <section id="inspector" class="inspector" aria-label="设备与接线详情"></section>
  </div>
 </main>
 <footer><span>FinsROV-Heavy <span class="footer-dot">/</span> 从实物布局到接线依据</span><span>开源资料 · <a href="${github}/tree/main/hardware/electrical" target="_blank" rel="noopener">查看工程文档</a></span></footer>`;
const inspector=document.querySelector<HTMLElement>('#inspector')!;
let viewer:ModelViewer|undefined;
let viewerPromise:Promise<ModelViewer>|undefined;
let generation=0;
let previous:ReturnType<typeof parseRoute>|undefined;
const getViewer=()=>viewerPromise??=import('./viewer').then(({ModelViewer})=>viewer=new ModelViewer(document.querySelector('#model-host')!,id=>{location.hash=id==='equipment'?'#/equipment':`#/device/${id}`;}));

const deviceList=()=>['计算与控制','供电与驱动','信号与接口'].map(group=>`<div class="device-group"><h3>${group}</h3>${devices.filter(d=>d.category===group).map(d=>`<a class="device-row" href="#/device/${d.id}"><span class="device-symbol">${d.id.startsWith('esc')?'D':d.id==='nx'?'N':d.id.startsWith('terminal')?'T':d.id==='aux-board'?'I':'E'}</span><span><strong>${e(d.short)}</strong><small>${e(d.bom)}</small></span><span class="row-open" aria-hidden="true">↗</span></a>`).join('')}</div>`).join('');
const list=(items:string[])=>`<ul class="prose-list">${items.map(item=>`<li>${e(item)}</li>`).join('')}</ul>`;
function connections(d?:Device){return d?wiring.connections.filter(row=>d.harnesses.includes(row.harness)):wiring.connections;}
function connectionTable(d?:Device){const rows=connections(d);return `<div class="table-scroll"><table><caption>${d?e(d.short):'系统'}的连接记录 · ${rows.length} 条</caption><thead><tr><th>信号 / 编号</th><th>起点</th><th>终点</th><th>依据及待核</th></tr></thead><tbody>${rows.map(row=>`<tr data-connection-id="${row.id}"><td><strong>${e(row.signal)}</strong><code>${e(row.id)}</code></td><td>${e(row.from)}</td><td>${e(row.to)}</td><td><span class="status-badge ${row.status==='待核'?'pending':''}">${e(row.status)}</span><p>${e(row.missing)}</p><small>来源 ${e(row.sources)}</small></td></tr>`).join('')}</tbody></table></div>`;}
function sourceLinks(d:Device){const sources=wiring.sources as Record<string,{path:string;url:string}>;return d.sources.filter(id=>sources[id]).map(id=>`<a class="source-link" href="${asset(sources[id].url)}" download><span>${e(id)}</span>${e(sources[id].path.split('/').at(-1))}<span aria-hidden="true">↓</span></a>`).join('');}
function interfaceTable(d:Device){
 const terminal=d.id.startsWith('terminal-');
 const rows=terminal?wiring.terminals.filter(row=>String(row[1]).startsWith(`${d.id.slice(9)}P`)):wiring.mcu.filter(row=>d.id==='mcu'||(d.id==='nx'&&row[0].startsWith('NX'))||(d.id==='aux-board'&&row[0].startsWith('H30'))||(d.id==='rs485'&&row[1].includes('UART8')));
 if(!rows.length)return '';
 const headers=terminal?wiring.terminalHeaders:wiring.mcuHeaders;
 return `<h3>接口对照</h3><div class="table-scroll"><table><thead><tr>${headers.map(h=>`<th>${e(h)}</th>`).join('')}</tr></thead><tbody>${rows.map(row=>`<tr>${row.map(cell=>`<td>${e(cell)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}
function motorTable(d:Device){if(!d.id.startsWith('esc-'))return '';const esc=Number(d.id.at(-1));return `<h3>电机与 DShot 对照</h3><div class="table-scroll"><table><thead><tr><th>电机</th><th>输出组</th><th>DShot 通道</th><th>MCU GPIO</th></tr></thead><tbody>${wiring.motors.filter(m=>m[1]===esc).map(m=>`<tr><td>M${m[0]}</td><td>${m[2]}</td><td>${m[3]}</td><td>${m[4]}</td></tr>`).join('')}</tbody></table></div><p class="small-note">输出组与软件通道不是同一种编号；GPIO 也不是接插件针号。</p>`;}
function renderDevice(d:Device){
 inspector.innerHTML=`<div class="detail-top"><a href="#/equipment" class="back-link">返回设备舱</a><span class="category-chip">${e(d.category)}</span></div>
  <label class="device-switch">当前设备<select id="device-select">${devices.map(device=>`<option value="${device.id}" ${device.id===d.id?'selected':''}>${e(device.short)}</option>`).join('')}</select></label>
  <div class="detail-title"><p class="eyebrow">${e(d.bom)}</p><h2 tabindex="-1">${e(d.name)}</h2><p>${e(d.description)}</p></div>
  <div class="section-nav" aria-label="详情章节"><button data-scroll="device-position">位置</button><button data-scroll="device-wiring">接线</button><button data-scroll="device-documents">图纸</button></div>
  <section class="detail-section" id="device-position"><h3>位置与实物</h3><p>${d.marker?e(d.position):'通过下方作者标注照片与接口资料查看设备。'}</p>
  ${d.id==='aux-board'?'<div class="face-tabs" role="group" aria-label="安装板观察面"><button data-face="front" aria-pressed="true">正面 · 端子与无线烧写器</button><button data-face="back" aria-pressed="false">背面 · IMU</button></div>':''}
  <a class="photo-link" id="device-photo-link" href="${asset(`media/${d.id}-photo.jpg`)}" target="_blank" rel="noopener"><img id="device-photo" src="${asset(`media/${d.id}-photo.jpg`)}" alt="${e(d.name)}所在实拍视频帧" loading="lazy"><span>查看实拍原图 ↗</span></a>
  ${d.locationNote?`<p class="location-note">${e(d.locationNote)}</p>`:''}
  <h3>作者标注照片与说明</h3><div class="source-list">${(photoReferences[d.id]??[]).map(ref=>`<a class="source-link" href="${asset(ref.image)}" target="_blank" rel="noopener"><span>照片</span>${e(ref.label)}<span aria-hidden="true">↗</span></a><a class="source-link" href="${asset(ref.notes)}" download><span>说明</span>${e(ref.label)}的依据与待核项<span aria-hidden="true">↓</span></a>`).join('')}</div></section>
  <section class="detail-section" id="device-wiring"><h3>供电与信号连接</h3>${list(d.known)}${motorTable(d)}${connectionTable(d)}${interfaceTable(d)}<p class="small-note">数据来自 ${e(wiring.revision)}。功能确认和源码映射不等于已完成实机导通验证。</p></section>
  <section class="detail-section" id="device-documents"><h3>图纸与来源</h3>${d.diagrams.map(name=>`<a class="diagram" href="${asset(`reference/hardware/electrical/diagrams/${name}`)}" target="_blank" rel="noopener"><img src="${asset(`reference/hardware/electrical/diagrams/${name}`)}" alt="${e(name)} 接线图" loading="lazy"><span>打开完整图纸 ↗</span></a>`).join('')}<div class="source-list">${sourceLinks(d)}</div></section>`;
 inspector.querySelector<HTMLSelectElement>('#device-select')!.addEventListener('change',event=>{location.hash=`#/device/${(event.target as HTMLSelectElement).value}`;});
 inspector.querySelectorAll<HTMLButtonElement>('[data-scroll]').forEach(button=>button.addEventListener('click',()=>{
  const section=inspector.querySelector<HTMLElement>(`#${button.dataset.scroll}`);
  if(section){section.tabIndex=-1;section.focus({preventScroll:true});section.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'});}
 }));
 inspector.querySelectorAll<HTMLButtonElement>('[data-face]').forEach(button=>button.addEventListener('click',()=>{
  const back=button.dataset.face==='back';inspector.querySelectorAll('[data-face]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
  viewer?.focus(d.id,back);const path=asset(back?'media/aux-board-back.jpg':`media/${d.id}-photo.jpg`);
  (document.querySelector('#device-photo') as HTMLImageElement).src=path;(document.querySelector('#device-photo') as HTMLImageElement).alt=back?'蓝色安装板背面所在实拍视角，IMU型号与逐针连接待核':'蓝色安装板正面，接线端子与无线烧写器';
  (document.querySelector('#device-photo-link') as HTMLAnchorElement).href=path;
 }));
}
function renderOverview(scene:string){
 if(scene==='robot')inspector.innerHTML=`<div class="overview-intro"><p class="eyebrow">从整机开始</p><h2>探索水下机器人</h2><p>旋转实物模型了解装配布局，进入设备舱查看板卡与线束的连接关系。</p></div>
 <a class="feature-card" href="#/equipment"><span class="feature-kicker">下一站 · 舱内装配</span><h3>进入设备舱</h3><p>NX、主控、电调、端子与 IMU</p><img src="${asset('media/equipment-poster.jpg')}" alt="设备舱主体三维预览"><span class="feature-button">探索舱内设备 <span aria-hidden="true">↗</span></span></a>
 <div class="overview-note"><h3>带着依据看接线</h3><p>每台设备的详情都关联原始接线台账和图纸，并保留实物待核项。</p><a class="text-link" href="#/wiring">浏览系统接线资料</a></div>`;
 else inspector.innerHTML=`<div class="overview-intro"><p class="eyebrow">设备舱 / 设备目录</p><h2>选择要了解的设备</h2><p>点击模型标记或下方设备。看不到背面器件时，使用列表查看设备资料。</p></div>${deviceList()}<div class="overview-note"><p>NX 与蓝色辅助安装板可通过模型标记进入，全部设备资料也可通过目录访问。</p></div>`;
}
function renderWiring(){
 inspector.innerHTML=`<div class="wiring-intro"><div><p class="eyebrow">${e(wiring.revision)} · ${e(wiring.date)}</p><h2>连接关系，保留依据</h2><p>${wiring.connections.length} 条连接记录与原工程台账对应。可搜索信号、设备名或连接编号。</p></div><a class="download-button" href="${asset('reference/hardware/electrical/diagrams/system-wiring.pdf')}" target="_blank" rel="noopener">打开系统接线图册</a></div><label class="search-label">查找连接<input id="wiring-search" type="search" placeholder="例如 NX、485、W-SYS-012" autocomplete="off"></label><p id="search-count" aria-live="polite">共 ${wiring.connections.length} 条连接</p>${connectionTable()}`;
 inspector.querySelector<HTMLInputElement>('#wiring-search')!.addEventListener('input',event=>{const term=(event.target as HTMLInputElement).value.trim().toLowerCase();let count=0;inspector.querySelectorAll<HTMLTableRowElement>('tbody tr').forEach(row=>{row.hidden=!row.textContent!.toLowerCase().includes(term);if(!row.hidden)count++;});document.querySelector('#search-count')!.textContent=`找到 ${count} 条连接`;});
}
async function render(){
 const ticket=++generation;let route:ReturnType<typeof parseRoute>;try{route=parseRoute(location.hash);}catch{route={page:'missing',scene:'robot'};}
 if(previous?.page==='scene')viewer?.store();
 const d=route.page==='device'?deviceById.get(route.device!):undefined;if(route.page==='device'&&!d)route={page:'missing',scene:'robot'};
 app.classList.toggle('detail-mode',route.page==='device');app.classList.toggle('wiring-mode',route.page==='wiring'||route.page==='missing');
 const scene=route.scene as 'robot'|'equipment';
 document.querySelectorAll<HTMLAnchorElement>('[data-nav]').forEach(a=>{const active=a.dataset.nav===(route.page==='wiring'?'wiring':scene);a.classList.toggle('active',active);if(active)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});
 document.querySelector('#eyebrow')!.textContent=route.page==='device'?'设备舱 / 接线详情':route.page==='wiring'?'FINSROV / WIRING REGISTER':'FINSROV-HEAVY / 实物三维';
 const title=d?d.short:route.page==='wiring'?'系统接线资料':route.page==='missing'?'没有找到这个页面':scene==='robot'?'整机装配':'走进设备舱';
 document.querySelector('#page-title')!.textContent=title;document.title=`${title} · FinsROV`;
 document.querySelector('#page-subtitle')!.textContent=d?'在实物位置与接线依据之间对应查看。':route.page==='wiring'?'功能关系、来源和待核项，一处查阅。':scene==='robot'?'从外部框架到内部设备，逐层了解 FinsROV-Heavy。':'找到设备，了解它与其他模块如何连接。';
 document.querySelector('#heading-tag')!.textContent=route.page==='device'?'实物位置 + 接线依据':route.page==='wiring'?`${wiring.connections.length} 条连接记录`:'可旋转 · 可缩放 · 可点击';
 document.querySelector('#scene-label')!.textContent=scene==='robot'?'FinsROV-Heavy / 整机':'Equipment enclosure / 设备舱';
 if(d)renderDevice(d);else if(route.page==='wiring')renderWiring();else if(route.page==='missing')inspector.innerHTML='<h2>链接可能已变更</h2><p><a href="#/equipment">返回设备舱目录</a></p>';else renderOverview(scene);
 const returningToModel=previous?.page==='device'&&route.page==='scene';
 inspector.scrollTop=0;previous=route;
 document.querySelector<HTMLAnchorElement>('#overview-link')!.hidden=!d;
 if(d){const heading=inspector.querySelector<HTMLElement>('h2')!;heading.focus({preventScroll:true});if(matchMedia('(max-width:760px)').matches)inspector.scrollIntoView({block:'start'});}
 else if(returningToModel){const title=document.querySelector<HTMLElement>('#page-title')!;title.tabIndex=-1;title.focus({preventScroll:true});document.querySelector('.stage-wrap')!.scrollIntoView({block:'start'});}
 if(route.page==='wiring'||route.page==='missing')return;
 let v:ModelViewer;try{v=await getViewer();}catch{viewerPromise=undefined;const host=document.querySelector<HTMLElement>('#model-host')!;host.textContent='三维查看器未能启动，请刷新页面重试。设备列表与接线资料仍可访问。';host.setAttribute('role','status');return;}if(ticket!==generation)return;
 await v.setScene(scene,labels);if(ticket!==generation)return;
 if(d)v.focus(d.id);else v.restore(scene);
}
document.querySelector('#reset-view')!.addEventListener('click',()=>viewer?.reset());
document.querySelector<HTMLButtonElement>('#toggle-labels')!.addEventListener('click',event=>{const showing=viewer?.toggleLabels()??true;const button=event.currentTarget as HTMLButtonElement;button.textContent=showing?'隐藏标记':'显示标记';button.setAttribute('aria-pressed',String(showing));});
document.querySelector('.skip-link')!.addEventListener('click',event=>{event.preventDefault();document.querySelector<HTMLElement>('#main-content')!.focus();});
window.addEventListener('hashchange',()=>void render());
void render();
