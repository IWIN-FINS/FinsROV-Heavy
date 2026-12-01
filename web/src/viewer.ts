import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { SparkRenderer, SplatMesh } from '@sparkjsdev/spark';
import scenes from './generated/scenes.json';
import anchors from './generated/anchors.json';
import { isClick } from './routes.mjs';

type SceneId = keyof typeof scenes;
type Anchor = {scene:string;position:number[];normal:number[];radius:number;viewDirection:number[];backDirection?:number[]};
const positions=anchors as Record<string,Anchor>;
const vec=(a:number[])=>new THREE.Vector3(...a as [number,number,number]);
const asset=(path:string)=>`${import.meta.env.BASE_URL}${path}`;
type Bookmark={position:number[];target:number[]};

export class ModelViewer {
 private renderer?:THREE.WebGLRenderer;
 private world=new THREE.Scene();
 private camera=new THREE.PerspectiveCamera(43,1,.01,1000);
 private controls?:OrbitControls;
 private mesh?:SplatMesh;
 private spark?:SparkRenderer;
 private sceneId?:SceneId;
 private generation=0;
 private abort?:AbortController;
 private observer:ResizeObserver;
 private pins=new Map<string,HTMLButtonElement>();
 private occluded=new Set<string>();
 private bookmarks=new Map<SceneId,Bookmark>();
 private showPins=true;
 private activeDevice?:string;
 private labels:Record<string,string>={};
 private ready=false;
 private retry:HTMLButtonElement;
 private usingPoster=false;
 private transition?:{start:number;fromPosition:THREE.Vector3;fromTarget:THREE.Vector3;position:THREE.Vector3;target:THREE.Vector3};
 private pinLayer:HTMLDivElement;
 private poster:HTMLImageElement;
 private status:HTMLDivElement;
 private pointer?:{x:number;y:number;time:number};
 private pointers=new Set<number>();
 private multiTouch=false;
 constructor(private host:HTMLElement,private onSelect:(id:string)=>void){
  this.poster=document.createElement('img');this.poster.className='scene-poster';this.poster.alt='实物模型预览';
  this.pinLayer=document.createElement('div');this.pinLayer.className='pin-layer';
  this.status=document.createElement('div');this.status.className='load-status';this.status.setAttribute('role','status');
  this.retry=document.createElement('button');this.retry.type='button';this.retry.className='retry-model';this.retry.textContent='重新加载三维模型';this.retry.hidden=true;
  this.retry.addEventListener('click',()=>{if(this.sceneId){const selected=this.activeDevice;void this.setScene(this.sceneId,this.labels).then(()=>{if(selected)this.focus(selected);});}});
  host.append(this.poster,this.pinLayer,this.status,this.retry);
  this.observer=new ResizeObserver(()=>this.resize());this.observer.observe(host);
 }
 private init(){
  if(this.renderer)return;
  const renderer=new THREE.WebGLRenderer({antialias:false,alpha:false,powerPreference:'high-performance'});
  this.renderer=renderer;renderer.setClearColor('#09141d');renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
  renderer.domElement.setAttribute('aria-label','可旋转的三维实物模型；也可通过右侧设备列表访问全部详情');
  renderer.domElement.tabIndex=0;
  this.host.prepend(renderer.domElement);
  this.spark=new SparkRenderer({renderer,enableLod:false});this.world.add(this.spark);
  const canvas=renderer.domElement;
  canvas.addEventListener('pointerdown',event=>{
   this.pointers.add(event.pointerId);
   if(this.pointers.size>1){this.multiTouch=true;this.pointer=undefined;return;}
   this.multiTouch=false;this.pointer=event.button===0?{x:event.clientX,y:event.clientY,time:performance.now()}:undefined;
  });
  canvas.addEventListener('pointercancel',event=>{this.pointers.delete(event.pointerId);this.pointer=undefined;});
  canvas.addEventListener('pointerup',event=>{
   this.pointers.delete(event.pointerId);
   if(this.pointer&&!this.multiTouch&&isClick(this.pointer,{x:event.clientX,y:event.clientY,time:performance.now()}))this.pick(event);
   this.pointer=undefined;
  });
  canvas.addEventListener('keydown',event=>{
   if(event.key==='0'){event.preventDefault();this.reset();}
   if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(event.key)){
    if(!this.controls||!this.ready)return;
    event.preventDefault();this.transition=undefined;const target=this.controls.target;
    const offset=this.camera.position.clone().sub(target);
    const axis=event.key.includes('Left')||event.key.includes('Right')?this.camera.up:new THREE.Vector3(1,0,0).applyQuaternion(this.camera.quaternion);
    offset.applyAxisAngle(axis,(event.key==='ArrowLeft'||event.key==='ArrowUp')?.12:-.12);
    this.camera.position.copy(target).add(offset);this.controls!.update();this.checkOcclusion();
   }
  });
  canvas.addEventListener('webglcontextlost',event=>{event.preventDefault();this.fallback('三维显示暂时中断，可继续查看实物图与设备列表。');});
  canvas.addEventListener('webglcontextrestored',()=>{const selected=this.activeDevice;if(this.sceneId)void this.setScene(this.sceneId,this.labels).then(()=>{if(selected)this.focus(selected);});});
  renderer.setAnimationLoop(()=>{
   if(document.hidden||!this.host.clientWidth||!this.host.clientHeight)return;
   if(this.transition&&this.controls){
    const t=Math.min(1,(performance.now()-this.transition.start)/600),e=1-Math.pow(1-t,3);
    this.camera.position.lerpVectors(this.transition.fromPosition,this.transition.position,e);
    this.controls.target.lerpVectors(this.transition.fromTarget,this.transition.target,e);
    if(t===1){this.transition=undefined;this.checkOcclusion();}
   }
   this.controls?.update();
   if(!this.usingPoster){renderer.render(this.world,this.camera);this.layoutPins();}
  });
  this.resize();
 }
 private configureControls(id:SceneId){
  this.controls?.dispose();
  this.transition=undefined;
  // OrbitControls caches its orbit axis at construction. Set the scene's up
  // direction first, and rebuild controls when switching reconstruction frames.
  this.camera.up.copy(vec(scenes[id].up));
  this.controls=new OrbitControls(this.camera,this.renderer!.domElement);
  this.controls.enableDamping=true;this.controls.dampingFactor=.09;
  this.controls.addEventListener('start',()=>{this.transition=undefined;});
  this.controls.addEventListener('end',()=>{window.setTimeout(()=>this.checkOcclusion(),120);});
 }
 private resize(){
  const width=this.host.clientWidth,height=this.host.clientHeight;
  if(!width||!height||!this.renderer)return;
  this.camera.aspect=width/height;this.camera.updateProjectionMatrix();this.renderer.setSize(width,height);
 }
 async setScene(id:SceneId,labels:Record<string,string>){
  this.labels=labels;
  if(id===this.sceneId&&this.ready){this.makePins();return;}
  const generation=++this.generation;this.abort?.abort();this.abort=new AbortController();
  this.sceneId=id;this.ready=false;this.usingPoster=false;this.occluded.clear();this.pinLayer.replaceChildren();this.pins.clear();
  this.retry.hidden=true;this.host.setAttribute('aria-busy','true');
  this.poster.src=asset(scenes[id].poster);this.poster.hidden=false;this.status.hidden=false;this.status.textContent='正在加载三维模型…';
  if(this.mesh){this.world.remove(this.mesh);this.mesh.dispose();this.mesh=undefined;}
  try{
   if(new URLSearchParams(location.search).has('fallback'))throw new Error('Fallback preview');
   this.init();this.resize();this.configureControls(id);this.fit(id);
   const response=await fetch(asset(scenes[id].asset),{signal:this.abort.signal});
   if(!response.ok)throw new Error(`模型请求失败（HTTP ${response.status}）`);
   const total=Number(response.headers.get('content-length'));let loaded=0;const chunks:Uint8Array[]=[];
   if(response.body){const reader=response.body.getReader();while(true){const {done,value}=await reader.read();if(done)break;chunks.push(value);loaded+=value.length;if(generation!==this.generation)return;this.status.textContent=total?`加载模型 ${Math.min(100,Math.round(loaded/total*100))}%`:`已加载 ${(loaded/1e6).toFixed(1)} MB`;}}
   else{const bytes=new Uint8Array(await response.arrayBuffer());chunks.push(bytes);loaded=bytes.length;}
   if(generation!==this.generation)return;
   const bytes=new Uint8Array(loaded);let offset=0;for(const chunk of chunks){bytes.set(chunk,offset);offset+=chunk.length;}
   this.status.textContent='正在准备三维画面…';
   const mesh=new SplatMesh({fileBytes:bytes,fileName:`${id}.spz`,enableLod:false,raycastable:true});
   await mesh.initialized;
   if(generation!==this.generation){mesh.dispose();return;}
   mesh.maxSh=3;this.mesh=mesh;this.world.add(mesh);this.ready=true;this.makePins();
   this.host.setAttribute('aria-busy','false');
   this.poster.hidden=true;this.status.hidden=true;this.restore(id);this.checkOcclusion();
  }catch(error){if(generation!==this.generation)return;console.warn('Model viewer:',error);const reason=error instanceof Error&&error.message.startsWith('模型请求失败')?error.message:new URLSearchParams(location.search).has('fallback')?'已启用实物预览模式':'三维模型加载失败，请检查网络与浏览器 WebGL 支持';this.fallback(`${reason}。当前显示实物预览图，设备资料仍可访问。`);}
 }
 private fallback(message:string){this.usingPoster=true;this.ready=false;this.transition=undefined;this.host.setAttribute('aria-busy','false');this.poster.hidden=false;this.pinLayer.replaceChildren();this.status.hidden=false;this.status.textContent=message;this.retry.hidden=new URLSearchParams(location.search).has('fallback');}
 private fit(id:SceneId){
  const s=scenes[id];this.camera.up.copy(vec(s.up));
  const half=Math.min(THREE.MathUtils.degToRad(this.camera.fov)/2,Math.atan(Math.tan(THREE.MathUtils.degToRad(this.camera.fov)/2)*this.camera.aspect));
  const distance=s.radius/Math.sin(half)*1.04;
  this.camera.position.copy(vec(s.center).addScaledVector(vec(s.direction),distance));this.controls?.target.copy(vec(s.center));
  if(this.controls){this.controls.minDistance=s.radius*.22;this.controls.maxDistance=s.radius*12;this.controls.update();}
 }
 store(){if(this.sceneId&&this.controls)this.bookmarks.set(this.sceneId,{position:this.camera.position.toArray(),target:this.controls.target.toArray()});}
 restore(id:SceneId){this.transition=undefined;const b=this.bookmarks.get(id);if(b&&this.controls){this.camera.position.copy(vec(b.position));this.controls.target.copy(vec(b.target));this.controls.update();}this.activeDevice=undefined;this.makePins();this.checkOcclusion();}
 reset(){if(!this.sceneId)return;this.transition=undefined;this.bookmarks.delete(this.sceneId);this.fit(this.sceneId);this.checkOcclusion();}
 toggleLabels(){this.showPins=!this.showPins;this.pinLayer.hidden=!this.showPins;return this.showPins;}
 focus(id:string,back=false){
  this.activeDevice=id;this.transition=undefined;this.makePins();const anchor=positions[id];if(!anchor||!this.labels[id]||anchor.scene!==this.sceneId||!this.controls||!this.ready){if(this.sceneId)this.fit(this.sceneId);return;}
  const target=vec(anchor.position);const dir=vec(back&&anchor.backDirection?anchor.backDirection:anchor.viewDirection);
  const distance=Math.max(anchor.radius*9,scenes.equipment.radius*.72);
  const position=target.clone().addScaledVector(dir,distance);
  if(matchMedia('(prefers-reduced-motion: reduce)').matches){this.camera.position.copy(position);this.controls.target.copy(target);this.controls.update();this.checkOcclusion();}
  else this.transition={start:performance.now(),fromPosition:this.camera.position.clone(),fromTarget:this.controls.target.clone(),position,target};
 }
 private makePins(){
  this.pinLayer.replaceChildren();this.pins.clear();
  if(!this.ready||this.usingPoster)return;
  for(const [id,a] of Object.entries(positions)){
   if(a.scene!==this.sceneId || !this.labels[id] || (this.activeDevice&&id!==this.activeDevice))continue;
   const button=document.createElement('button');button.className='pin';button.type='button';button.setAttribute('aria-label',`查看${this.labels[id]||id}`);
   const dot=document.createElement('i');const label=document.createElement('span');label.textContent=this.labels[id]||id;button.append(dot,label);
   button.addEventListener('click',()=>this.onSelect(id));this.pinLayer.append(button);this.pins.set(id,button);
  }
 }
 private layoutPins(){
  if(!this.ready)return;this.camera.updateMatrixWorld();
  for(const [id,button] of this.pins){const a=positions[id],point=vec(a.position);const facing=this.camera.position.clone().sub(point).normalize().dot(vec(a.normal));point.project(this.camera);
   const visible=point.z>-1&&point.z<1&&Math.abs(point.x)<.90&&Math.abs(point.y)<.93&&facing>.10&&!this.occluded.has(id);
   button.hidden=!visible;
   if(visible){button.style.left=`${(point.x*.5+.5)*100}%`;button.style.top=`${(-point.y*.5+.5)*100}%`;button.classList.toggle('pin-left',point.x>.30);}
  }
 }
 private checkOcclusion(){
  if(!this.mesh||!this.ready||this.transition)return;this.occluded.clear();this.camera.updateMatrixWorld();this.mesh.updateMatrixWorld();
  for(const [id] of this.pins){const a=positions[id],target=vec(a.position),direction=target.clone().sub(this.camera.position),distance=direction.length();
   if(direction.clone().normalize().negate().dot(vec(a.normal))<.1)continue;
   const ray=new THREE.Raycaster(this.camera.position,direction.normalize());const hits=ray.intersectObject(this.mesh);
   if(hits[0]&&hits[0].distance<distance-a.radius*.8)this.occluded.add(id);
  }
 }
 private pick(event:PointerEvent){
  if(!this.renderer||!this.mesh||!this.ready||!this.showPins)return;
  const rect=this.renderer.domElement.getBoundingClientRect();const ray=new THREE.Raycaster();ray.setFromCamera(new THREE.Vector2((event.clientX-rect.left)/rect.width*2-1,-(event.clientY-rect.top)/rect.height*2+1),this.camera);
  const candidates=[...this.pins].filter(([id,button])=>!button.hidden&&!this.occluded.has(id)).map(([id])=>({id,a:positions[id]}));
  const hits=candidates.map(({id,a})=>({id,a,point:ray.ray.intersectSphere(new THREE.Sphere(vec(a.position),a.radius),new THREE.Vector3())})).filter(h=>h.point).sort((a,b)=>a.point!.distanceTo(this.camera.position)-b.point!.distanceTo(this.camera.position));
  if(hits[0]){const surface=ray.intersectObject(this.mesh)[0];if(!surface||surface.distance>=hits[0].point!.distanceTo(this.camera.position)-hits[0].a.radius)this.onSelect(hits[0].id);}
 }
}
