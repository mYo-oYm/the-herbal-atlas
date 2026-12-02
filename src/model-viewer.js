import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { loadPointGeometry,createPoints } from './point-cloud.js';
import { tr,getLanguage } from './i18n.js';

const disposeObject=object=>{const geometries=new Set(),materials=new Set(),textures=new Set();object.traverse(o=>{if(o.geometry)geometries.add(o.geometry);for(const m of Array.isArray(o.material)?o.material:o.material?[o.material]:[]){materials.add(m);for(const v of Object.values(m))if(v?.isTexture)textures.add(v);}});geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());textures.forEach(t=>{t.source?.data?.close?.();t.dispose();});};

export function createModelViewer(container,record,{display='points',overflow=false}={}){
 container.dataset.scaleRemoved=record.localCleanModel?'true':'false';
 let renderer;
 try{renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});}catch{container.dataset.modelState='error';container.innerHTML='<div class="model-loading" role="alert">当前浏览器无法显示 WebGL。可通过下方原始来源链接查看标本。</div>';return {dispose(){},reset(){},zoom(){},setDisplay(){}};}
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.8));renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.setClearColor(0,0);
 const status=container.querySelector('.model-loading'),canvas=renderer.domElement;
 let portal=null;
 // A transparent top-layer canvas can extend past the paper dialog without clipping.
 // Its camera is offset to retain the exact framing of the original specimen box.
 if(overflow&&HTMLElement.prototype.showPopover){
  portal=document.createElement('div');portal.className='specimen-model-portal';portal.setAttribute('popover','manual');portal.setAttribute('aria-hidden','true');document.body.append(portal);portal.append(canvas);portal.showPopover();
 }else container.append(canvas);
 const expanded=Boolean(portal),input=expanded?container:canvas;
 input.tabIndex=0;input.setAttribute('role','img');input.setAttribute('aria-label',getLanguage()==='en'?`${record.medicinalLatinName} source 3D specimen. Drag to rotate, scroll to zoom; arrow keys rotate, plus and minus zoom, Home resets.`:`${record.name}的真实摄影测量三维标本。拖动旋转、滚轮缩放；键盘方向键旋转，加减号缩放，Home 复位。`);
 if(expanded)canvas.setAttribute('aria-hidden','true');
 const scene=new THREE.Scene();scene.add(new THREE.HemisphereLight('#ffffff','#b9b6aa',2.3));const light=new THREE.DirectionalLight('#ffffff',2);light.position.set(5,8,7);scene.add(light);const fill=new THREE.DirectionalLight('#ffffff',.8);fill.position.set(-5,0,-5);scene.add(fill);
 const camera=new THREE.PerspectiveCamera(35,1,.01,100);camera.position.set(4,2.6,7);
 const controls=new OrbitControls(camera,input);controls.enableDamping=true;controls.enablePan=!expanded;controls.minDistance=2;controls.maxDistance=16;controls.target.set(0,0,0);controls.update();controls.saveState();
 let alive=true,root=null,frame=0,requestedDisplay=display,viewRect=null;
 const roots=new Map(),pending=new Set(),plainMaterial=new THREE.MeshStandardMaterial({color:'#aaa99f',roughness:.84,metalness:0});
 const box=new THREE.Box3(),corners=[],targetScreen=new THREE.Vector3();
 function resize(){
  const b=container.getBoundingClientRect();if(!b.width||!b.height)return;viewRect=b;
  if(expanded){renderer.setSize(innerWidth,innerHeight);camera.setViewOffset(b.width,b.height,-b.left,-b.top,innerWidth,innerHeight);}
  else{renderer.setSize(b.width,b.height);camera.aspect=b.width/b.height;camera.updateProjectionMatrix();}
 }
 const observer=new ResizeObserver(resize);observer.observe(container);window.addEventListener('resize',resize);const sheet=container.closest('dialog');sheet?.addEventListener('scroll',resize,{passive:true});
 function activate(){
  const kind=requestedDisplay==='points'?'points':'surface';root=roots.get(kind)||null;for(const [key,obj] of roots)obj.visible=key===kind;
  container.dataset.renderMode=requestedDisplay;container.dataset.modelState=root?'loaded':'loading';container.dataset.viewOverflow=String(expanded);
  if(!root)return;
  if(kind==='surface')root.traverse(o=>{if(o.isMesh)o.material=requestedDisplay==='solid'?plainMaterial:o.userData.originalMaterial;});
  status?.remove();container.dataset.sourceFile=record.fileId;
  if(kind==='points')container.dataset.pointCount=String(root.geometry.getAttribute('position').count);else delete container.dataset.pointCount;
  box.setFromObject(root);corners.length=0;for(const x of [box.min.x,box.max.x])for(const y of [box.min.y,box.max.y])for(const z of [box.min.z,box.max.z])corners.push(new THREE.Vector3(x,y,z));
 }
 function finish(object,kind){
  pending.delete(kind);if(!alive){disposeObject(object);return;}
  object.updateMatrixWorld(true);const bounds=new THREE.Box3().setFromObject(object),size=bounds.getSize(new THREE.Vector3()),center=bounds.getCenter(new THREE.Vector3()),scale=4/Math.max(size.x,size.y,size.z);
  object.position.copy(center).multiplyScalar(-scale);object.scale.setScalar(scale);object.updateMatrixWorld(true);
  if(kind==='surface')object.traverse(o=>{if(o.isMesh)o.userData.originalMaterial=o.material;});
  roots.set(kind,object);scene.add(object);activate();
 }
 function fail(kind){pending.delete(kind);if(!alive||kind!==(requestedDisplay==='points'?'points':'surface'))return;container.dataset.modelState='error';if(status?.isConnected){status.setAttribute('role','alert');status.innerHTML='<strong>模型未能加载</strong><small>请检查本地模型文件，或打开原始来源。不会以示意模型替代。</small>';}}
 function setDisplay(next){
  requestedDisplay=next==='points'&&record.localPointCloud?'points':next==='solid'?'solid':'surface';activate();const kind=requestedDisplay==='points'?'points':'surface';if(roots.has(kind)||pending.has(kind))return;pending.add(kind);
  if(kind==='points')loadPointGeometry(record).then(g=>finish(createPoints(g,{size:expanded?1.45:1.2,density:expanded?.8:.22,color:'#d8e1bb',textureColor:1,motion:false}),kind)).catch(()=>fail(kind));
  else new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).load(record.localCleanModel||record.localModel,gltf=>finish(gltf.scene,kind),event=>{if(status?.isConnected&&alive&&event.total>0)status.querySelector('strong').textContent=tr('正在载入真实标本…')+` ${Math.round(event.loaded/event.total*100)}%`;},()=>fail(kind));
 }
 const zoom=ratio=>{camera.position.sub(controls.target).multiplyScalar(ratio).clampLength(controls.minDistance,controls.maxDistance).add(controls.target);controls.update();};
 const keydown=event=>{if(event.key==='Home'){event.preventDefault();controls.reset();return;}if(['+','=','-','_'].includes(event.key)){event.preventDefault();zoom(['+','='].includes(event.key)?.85:1.18);return;}if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(event.key))return;event.preventDefault();const offset=camera.position.clone().sub(controls.target),s=new THREE.Spherical().setFromVector3(offset);if(event.key==='ArrowLeft')s.theta+=.14;if(event.key==='ArrowRight')s.theta-=.14;if(event.key==='ArrowUp')s.phi-=.1;if(event.key==='ArrowDown')s.phi+=.1;s.makeSafe();camera.position.copy(controls.target).add(new THREE.Vector3().setFromSpherical(s));controls.update();};input.addEventListener('keydown',keydown);
 function keepWholeModelVisible(){
  if(!expanded||!root||!viewRect)return;const w=innerWidth,h=innerHeight,margin=20;
  if(overflow==='shift'){
   camera.setViewOffset(viewRect.width,viewRect.height,-viewRect.left,-viewRect.top,w,h);
   const bounds=()=>{camera.updateMatrixWorld();const ps=corners.map(p=>p.clone().project(camera));return {left:Math.min(...ps.map(p=>(p.x*.5+.5)*w)),right:Math.max(...ps.map(p=>(p.x*.5+.5)*w)),top:Math.min(...ps.map(p=>(-.5*p.y+.5)*h)),bottom:Math.max(...ps.map(p=>(-.5*p.y+.5)*h))};};
   let b=bounds();const fit=Math.max(1,(b.right-b.left)/(w-2*margin),(b.bottom-b.top)/(h-2*margin));if(fit>1){camera.position.sub(controls.target).multiplyScalar(fit*1.02).add(controls.target);controls.update();b=bounds();}
   const dx=b.left<margin?margin-b.left:b.right>w-margin?w-margin-b.right:0,dy=b.top<margin?margin-b.top:b.bottom>h-margin?h-margin-b.bottom:0;
   camera.setViewOffset(viewRect.width,viewRect.height,-viewRect.left-dx,-viewRect.top-dy,w,h);
  }

  for(let attempt=0;attempt<5;attempt++){
   camera.updateMatrixWorld();targetScreen.copy(controls.target).project(camera);const cx=(targetScreen.x*.5+.5)*w,cy=(-targetScreen.y*.5+.5)*h;let ratio=1;
   for(const point of corners){const p=point.clone().project(camera),dx=(p.x*.5+.5)*w-cx,dy=(-p.y*.5+.5)*h-cy;ratio=Math.max(ratio,Math.abs(dx)/Math.max(30,dx<0?cx-margin:w-margin-cx),Math.abs(dy)/Math.max(30,dy<0?cy-margin:h-margin-cy));}
   if(ratio<=1.001)break;camera.position.sub(controls.target).multiplyScalar(ratio*1.015).add(controls.target);controls.update();
  }
  camera.updateMatrixWorld();let minY=Infinity,maxY=-Infinity,minX=Infinity,maxX=-Infinity;for(const point of corners){const p=point.clone().project(camera),x=(p.x*.5+.5)*w,y=(-p.y*.5+.5)*h;minX=Math.min(minX,x);maxX=Math.max(maxX,x);minY=Math.min(minY,y);maxY=Math.max(maxY,y);}container.dataset.projectedBounds=JSON.stringify({left:minX,right:maxX,top:minY,bottom:maxY});
 }
 let priorBox='';
 function draw(){if(!alive)return;
  if(expanded){const b=container.getBoundingClientRect();const visible=b.width>0&&b.height>0&&b.bottom>0&&b.top<innerHeight&&b.right>0&&b.left<innerWidth;portal.style.visibility=visible?'visible':'hidden';if(!visible){frame=requestAnimationFrame(draw);return;}const signature=[b.left,b.top,b.width,b.height,innerWidth,innerHeight].map(Math.round).join(',');if(signature!==priorBox){priorBox=signature;resize();}}
  controls.update();keepWholeModelVisible();renderer.render(scene,camera);frame=requestAnimationFrame(draw);
 }
 resize();setDisplay(display);draw();
 return {reset(){controls.reset();},zoom,setDisplay,dispose(){alive=false;cancelAnimationFrame(frame);observer.disconnect();window.removeEventListener('resize',resize);sheet?.removeEventListener('scroll',resize);controls.dispose();input.removeEventListener('keydown',keydown);for(const object of roots.values()){object.traverse(o=>{if(o.userData.originalMaterial)o.material=o.userData.originalMaterial;});disposeObject(object);}plainMaterial.dispose();renderer.dispose();renderer.forceContextLoss();canvas.remove();if(portal){portal.hidePopover();portal.remove();}if(expanded){input.removeAttribute('role');input.removeAttribute('tabindex');input.removeAttribute('aria-label');}}};
}
