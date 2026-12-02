import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {catalog} from './models.js';
import {roundedBox} from './cabinet-craft.js';
import {hasLineOfSight} from './walkthrough-navigation.js';

// Every tray references a different authentic source scan. Rear/side additions echo nearby galleries.
const configurations=[
 [-3.2,1.15,4.3,1.4,.8,0],[3.5,1.72,2.9,1.15,.72,1],[-1.7,3.05,-.8,1.4,.85,2],
 [4.3,2.65,-3.1,1.6,.85,3],[-5,2.05,-3,1.25,.78,4],[1.3,3.75,.6,1.5,.9,5],
 [-5.3,3.6,9.3,1.4,.85,6],[5,1.35,9.3,1.2,.75,7],[.8,2.4,12,1.3,.8,8],
 [-3.3,2.4,12.5,1.25,.8,9],[3.2,3.15,12.8,1.35,.85,10],[-1.8,3.8,15,1.2,.78,11],
 [-6.2,2.9,9.6,1.3,.8,12],[-5.7,1.55,11.6,1.15,.78,13],[8.2,2.5,4.3,1.4,.85,14],[7.8,3.5,7.7,1.25,.8,15]
];
export const trayHeightRange={min:1,max:4.3};

export function createSuspendedTrays({scene,camera,canvas,container,obstacles,textures,woodTexture,bronze,paper,felt,w,onGesture}){
 let alive=true,active=null,hovered=null,lastHover=0;
 const group=new THREE.Group();scene.add(group);
 const controls=document.createElement('div');controls.className='tray-controls';container.append(controls);
 const hint=document.createElement('div');hint.className='tray-hint';hint.setAttribute('role','status');hint.hidden=true;container.append(hint);
 const lightWood=new THREE.MeshStandardMaterial({map:woodTexture,color:'#dfd1b5',roughness:.87,bumpMap:woodTexture,bumpScale:.014});
 lightWood.onBeforeCompile=shader=>{shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n float grey=dot(diffuseColor.rgb,vec3(.2126,.7152,.0722)); diffuseColor.rgb=mix(vec3(grey),diffuseColor.rgb,.22)*1.65+vec3(.16,.14,.10);');};
 const proxyMaterial=new THREE.MeshBasicMaterial({visible:false,side:THREE.DoubleSide});
 const ray=new THREE.Raycaster(),pointer=new THREE.Vector2(),targets=[],trays=[];
 const names=['山銀花','枳椇子','紅花','浙貝母','蒼朮','天麻','西紅花','化橘紅','酸棗仁','使君子','金櫻子','大黃','肉桂','肉豆蔻','靈芝','玉竹'];
 const sources=names.map(name=>catalog.items.find(m=>m.name===name&&m.localCleanModel));
 const mesh=(geometry,material,parent)=>{const m=new THREE.Mesh(geometry,material);m.castShadow=m.receiveShadow=true;parent.add(m);return m;};
 function state(){container.dataset.trayHeights=JSON.stringify(trays.map(t=>+t.root.position.y.toFixed(3)));container.dataset.trayRotations=JSON.stringify(trays.map(t=>t.pivot.quaternion.toArray()));container.dataset.trayPositions=JSON.stringify(trays.map(t=>[t.x,+t.root.position.y.toFixed(3),t.z]));container.dataset.collisionBoxes=JSON.stringify(obstacles);}
 function setHeight(tray,height){
  const under=Math.abs(camera.position.x-tray.x)<tray.width/2+.35&&Math.abs(camera.position.z-tray.z)<tray.depth/2+.35;
  tray.root.position.y=THREE.MathUtils.clamp(height,under?2.25:trayHeightRange.min,trayHeightRange.max);
  const length=6-tray.root.position.y;for(const wire of tray.wires){wire.scale.y=length;wire.position.y=length/2;}
  Object.assign(tray.obstacle,{disabled:tray.root.position.y>2.15,minY:tray.root.position.y-.04,maxY:tray.root.position.y+.04});state();
 }
 function label(tray){return w(names[tray.sourceIndex],sources[tray.sourceIndex]?.commonNameEn||sources[tray.sourceIndex]?.medicinalLatinName||names[tray.sourceIndex]);}
 function showHint(tray,mode){hint.textContent=label(tray)+' · '+(mode==='lift'?w('拖动升降','Drag to raise or lower'):w('拖动旋转 · 原位观察','Drag to rotate in place'));hint.hidden=false;}
 function setHover(value){hovered=value;canvas.style.cursor=value?(value.mode==='lift'?'ns-resize':'grab'):'';for(const tray of trays)tray.outline.visible=tray===value?.tray;hint.hidden=!value;if(value)showHint(value.tray,value.mode);}
 configurations.forEach(([x,y,z,width,depth,sourceIndex],index)=>{
  const root=new THREE.Group();root.position.set(x,y,z);group.add(root);
  mesh(roundedBox(width,.028,depth,.012),lightWood,root);
  const face=mesh(new THREE.BoxGeometry(width-.09,.008,depth-.09),index%3===1?paper:felt,root);face.position.y=.018;
  if(index%3!==1){const underside=mesh(new THREE.BoxGeometry(width-.05,.006,depth-.05),felt,root);underside.position.y=-.018;}
  const outlineGeometry=new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-width/2,.025,-depth/2),new THREE.Vector3(width/2,.025,-depth/2),new THREE.Vector3(width/2,.025,depth/2),new THREE.Vector3(-width/2,.025,depth/2)]);
  const outline=new THREE.LineLoop(outlineGeometry,new THREE.LineBasicMaterial({color:'#9c9c62',transparent:true,opacity:.8}));outline.visible=false;root.add(outline);
  const wires=[];for(const sign of [-1,1]){const wire=mesh(new THREE.CylinderGeometry(.004,.004,1,6),bronze,root);wire.position.x=sign*(width/2-.05);wires.push(wire);}
  const pivot=new THREE.Group();pivot.rotation.y=.3+index*.8;root.add(pivot);
  const trayProxy=new THREE.Mesh(new THREE.BoxGeometry(width,.14,depth),proxyMaterial);trayProxy.userData.trayIndex=index;trayProxy.userData.mode='lift';root.add(trayProxy);targets.push(trayProxy);
  const obstacle={minX:x-width/2-.03,maxX:x+width/2+.03,minZ:z-depth/2-.03,maxZ:z+depth/2+.03};const obstacleIndex=obstacles.length;obstacles.push(obstacle);
  const buttons=['lift','spin'].map(mode=>{const b=document.createElement('button');b.type='button';b.className='tray-handle tray-'+mode;b.dataset.trayIndex=index;b.dataset.trayMode=mode;b.innerHTML=mode==='lift'?'<span aria-hidden="true">↕</span>':'<span aria-hidden="true">⟳</span>';controls.append(b);return b;});
  const tray={index,x,z,width,depth,sourceIndex,root,pivot,wires,outline,obstacle,obstacleIndex,buttons,loaded:false};trays.push(tray);setHeight(tray,y);
  buttons.forEach(b=>{b.onfocus=()=>setHover({tray,mode:b.dataset.trayMode});b.onblur=()=>{if(!active)setHover(null);};b.onkeydown=e=>{if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Home'].includes(e.key))return;e.preventDefault();e.stopPropagation();onGesture();if(b.dataset.trayMode==='lift')setHeight(tray,e.key==='Home'?y:root.position.y+(e.key==='ArrowUp'||e.key==='ArrowRight'?.12:-.12));else{const axis=new THREE.Vector3();if(e.key==='Home')pivot.quaternion.setFromEuler(new THREE.Euler(0,.3+index*.8,0));else{axis.set(e.key==='ArrowUp'||e.key==='ArrowDown'?1:0,e.key==='ArrowLeft'||e.key==='ArrowRight'?1:0,0).applyQuaternion(camera.quaternion);pivot.quaternion.premultiply(new THREE.Quaternion().setFromAxisAngle(axis,(e.key==='ArrowUp'||e.key==='ArrowLeft'?1:-1)*Math.PI/12));}state();}};});
 });
 const disposeSource=object=>{object.traverse(o=>{o.geometry?.dispose();for(const m of Array.isArray(o.material)?o.material:o.material?[o.material]:[]){for(const t of Object.values(m))if(t?.isTexture)t.dispose();m.dispose();}});};
 const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);let loaded=0;
 // Keep all original geometry and colour maps; small gallery exhibits use 1024px display copies to bound GPU memory.
 function prepareDisplayTextures(object){const resized=new Map(),seen=new Set(),originalImages=new Set();object.traverse(o=>{for(const m of Array.isArray(o.material)?o.material:o.material?[o.material]:[])for(const texture of Object.values(m)){if(!texture?.isTexture||seen.has(texture))continue;seen.add(texture);const image=texture.image;if(!image||Math.max(image.width,image.height)<=1024)continue;if(!resized.has(image)){const display=document.createElement('canvas'),scale=1024/Math.max(image.width,image.height);display.width=Math.max(1,Math.round(image.width*scale));display.height=Math.max(1,Math.round(image.height*scale));display.getContext('2d').drawImage(image,0,0,display.width,display.height);resized.set(image,display);originalImages.add(image);}texture.image=resized.get(image);texture.needsUpdate=true;}});for(const image of originalImages)image.close?.();}
 async function loadSource(record,sourceIndex){if(!record||!alive)return;try{const gltf=await loader.loadAsync(record.localCleanModel);if(!alive){disposeSource(gltf.scene);return;}prepareDisplayTextures(gltf.scene);const source=gltf.scene,bounds=new THREE.Box3().setFromObject(source),size=bounds.getSize(new THREE.Vector3()),center=bounds.getCenter(new THREE.Vector3());for(const tray of trays.filter(t=>t.sourceIndex===sourceIndex)){const object=source.clone(true),scale=Math.min(.72/Math.max(size.x,size.y,size.z),(tray.depth-.12)/Math.max(size.x,size.z)),radius=size.length()*scale/2;object.scale.setScalar(scale);object.position.copy(center).multiplyScalar(-scale);tray.pivot.add(object);tray.pivot.position.y=.035+radius;const proxy=new THREE.Mesh(new THREE.SphereGeometry(radius,12,8),proxyMaterial);proxy.userData.trayIndex=tray.index;proxy.userData.mode='spin';tray.pivot.add(proxy);targets.push(proxy);tray.loaded=true;object.traverse(o=>{if(o.isMesh){o.castShadow=true;for(const m of Array.isArray(o.material)?o.material:[o.material])for(const t of Object.values(m))if(t?.isTexture&&!textures.includes(t))textures.push(t);}});container.dataset.hangingCount=String(++loaded);}state();}catch{if(alive)container.dataset.hangingError='source-unavailable';}}
 let nextSource=0;async function loadQueue(){while(alive&&nextSource<sources.length){const index=nextSource++;await loadSource(sources[index],index);}}void loadQueue();void loadQueue();

 function hit(e){const rect=canvas.getBoundingClientRect();pointer.set((e.clientX-rect.left)/rect.width*2-1,-(e.clientY-rect.top)/rect.height*2+1);scene.updateMatrixWorld(true);ray.setFromCamera(pointer,camera);for(const hit of ray.intersectObjects(targets,false)){const tray=trays[hit.object.userData.trayIndex];if(hasLineOfSight(camera.position,hit.point,obstacles,tray.obstacleIndex))return {tray,mode:hit.object.userData.mode};}return null;}
 function down(e){if(e.button!==0)return false;const button=e.target.closest('.tray-handle'),value=button?{tray:trays[+button.dataset.trayIndex],mode:button.dataset.trayMode}:hit(e);if(!value)return false;e.preventDefault();active={...value,id:e.pointerId,lastX:e.clientX,lastY:e.clientY,startY:e.clientY,height:value.tray.root.position.y,metersPerPixel:2*camera.position.distanceTo(value.tray.root.position)*Math.tan(THREE.MathUtils.degToRad(camera.fov/2))/canvas.clientHeight};canvas.setPointerCapture(e.pointerId);onGesture();setHover(value);container.dataset.trayInteraction=value.mode;container.dataset.activeTray=String(value.tray.index);canvas.style.cursor=value.mode==='lift'?'ns-resize':'grabbing';return true;}
 function move(e,enabled=true){if(active){if(e.pointerId!==active.id)return true;const dx=e.clientX-active.lastX,dy=e.clientY-active.lastY;active.lastX=e.clientX;active.lastY=e.clientY;if(active.mode==='lift')setHeight(active.tray,active.height+(active.startY-e.clientY)*active.metersPerPixel);else{const right=new THREE.Vector3(1,0,0).applyQuaternion(camera.quaternion),up=new THREE.Vector3(0,1,0).applyQuaternion(camera.quaternion),q=new THREE.Quaternion().setFromAxisAngle(up,dx*.012),v=new THREE.Quaternion().setFromAxisAngle(right,dy*.012);active.tray.pivot.quaternion.premultiply(q).premultiply(v).normalize();state();}return true;}if(!enabled){setHover(null);return false;}if(performance.now()-lastHover<70)return false;lastHover=performance.now();setHover(e.target.closest('.tray-handle')?{tray:trays[+e.target.closest('.tray-handle').dataset.trayIndex],mode:e.target.closest('.tray-handle').dataset.trayMode}:hit(e));return false;}
 function end(e){if(!active||e&&e.pointerId!==undefined&&e.pointerId!==active.id)return false;const id=active.id;active=null;if(canvas.hasPointerCapture(id))canvas.releasePointerCapture(id);onGesture();container.dataset.trayInteraction='';setHover(null);return true;}
 function update(enabled=true){group.updateMatrixWorld(true);for(const tray of trays){const ndc=tray.root.position.clone().project(camera),focused=tray.buttons.includes(document.activeElement),inView=enabled&&(focused||active?.tray===tray||ndc.z>-1&&ndc.z<1&&Math.abs(ndc.x)<1&&Math.abs(ndc.y)<1&&hasLineOfSight(camera.position,tray.root.position,obstacles,tray.obstacleIndex));for(const b of tray.buttons){b.hidden=!inView||b.dataset.trayMode==='spin'&&!tray.loaded;if(b.hidden)continue;const p=tray.root.localToWorld(new THREE.Vector3(b.dataset.trayMode==='lift'?-tray.width*.35:tray.width*.35,-.08,0)).project(camera);b.style.left=THREE.MathUtils.clamp((p.x*.5+.5)*container.clientWidth,24,container.clientWidth-24)+'px';b.style.top=THREE.MathUtils.clamp((-p.y*.5+.5)*container.clientHeight,90,container.clientHeight-65)+'px';const specimen=tray.pivot.getWorldPosition(new THREE.Vector3()).project(camera);b.dataset.modelX=String((specimen.x*.5+.5)*container.clientWidth);b.dataset.modelY=String((-specimen.y*.5+.5)*container.clientHeight);b.setAttribute('aria-label',label(tray)+' · '+(b.dataset.trayMode==='lift'?w('升降托盘；上下方向键调整','Raise or lower tray; use arrow keys'):w('原位旋转；方向键观察各面','Rotate specimen in place; use arrow keys')));}}
  if(!enabled){end();setHover(null);}else if(hovered){const p=hovered.tray.root.position.clone().project(camera);hint.style.left=THREE.MathUtils.clamp((p.x*.5+.5)*container.clientWidth,100,container.clientWidth-100)+'px';hint.style.top=THREE.MathUtils.clamp((-.5*p.y+.5)*container.clientHeight+38,100,container.clientHeight-80)+'px';}}
 container.dataset.suspendedTrays=String(trays.length);container.dataset.suspendedPhotos='0';container.dataset.hangingCount='0';container.dataset.traySpecimens=JSON.stringify(configurations.map(c=>names[c[5]]));container.dataset.traySourceIds=JSON.stringify(configurations.map(c=>sources[c[5]]?.id));container.dataset.trayHeightRange=JSON.stringify(trayHeightRange);state();
 return {down,move,end,update,get dragging(){return Boolean(active);},dispose(){alive=false;end();controls.remove();hint.remove();canvas.style.cursor='';container.dataset.trayInteraction='';}};
}
