import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { herbs } from './data.js';

function labelTexture(name,index){
 const c=document.createElement('canvas');c.width=256;c.height=128;const ctx=c.getContext('2d');
 ctx.fillStyle='#d4c9ab';ctx.fillRect(0,0,256,128);ctx.strokeStyle='#857d64';ctx.lineWidth=2;ctx.strokeRect(9,9,238,110);
 ctx.fillStyle='#344238';ctx.font='38px "Songti SC",serif';ctx.textAlign='center';ctx.fillText(name,128,65);ctx.font='14px monospace';ctx.fillText(`B E N C A O  /  ${String(index+1).padStart(2,'0')}`,128,96);
 const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;return tex;
}

function woodTexture(){
 const c=document.createElement('canvas');c.width=256;c.height=512;const x=c.getContext('2d');x.fillStyle='#49604b';x.fillRect(0,0,256,512);
 for(let i=0;i<160;i++){x.strokeStyle=`rgba(${i%2?'15,28,15':'180,170,125'},${.02+(i%5)*.014})`;x.beginPath();for(let y=0;y<=512;y+=16){const a=i*1.72+Math.sin(y*.012+i)*1.6;y===0?x.moveTo(a,y):x.lineTo(a,y);}x.stroke();}
 const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;return tex;
}

export function mountScene(container,{kind='cabinet',herb=herbs[0],form='dry',compare=null,onSelect=()=>{},onAnnotation=()=>{}}={}){
 let renderer;
 try{renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:'low-power'});}catch{
  container.innerHTML='<div class="scene-fallback"><span class="serif">草木之柜</span><p>当前浏览器无法显示 WebGL。请使用下方的药材清单进入档案。</p></div>';return {dispose(){},reset(){},zoom(){}};
 }
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.75));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.setClearColor(0,0);
 container.append(renderer.domElement);renderer.domElement.setAttribute('aria-label',kind==='cabinet'?'可拖动旋转的三维药柜，下方提供药材按钮':'程序化药材形态示意，可拖动旋转，下方提供视图与标注按钮');renderer.domElement.setAttribute('role','img');
 const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(36,1,.1,80);camera.position.set(kind==='cabinet'?6:5,kind==='cabinet'?3.5:4,kind==='cabinet'?12:8.5);
 const controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=true;controls.enablePan=false;controls.minDistance=kind==='cabinet'?9:4;controls.maxDistance=kind==='cabinet'?20:17;controls.maxPolarAngle=Math.PI*.58;controls.target.set(0,kind==='cabinet'?.1:0,0);controls.update();controls.saveState();
 scene.add(new THREE.HemisphereLight('#fff3d7','#485a43',3));const key=new THREE.DirectionalLight('#fff2d8',4);key.position.set(-5,10,8);key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.camera.left=-8;key.shadow.camera.right=8;key.shadow.camera.top=8;key.shadow.camera.bottom=-8;key.shadow.bias=-.002;scene.add(key);
 const fill=new THREE.DirectionalLight('#cadfc4',1.5);fill.position.set(8,2,-4);scene.add(fill);
 const floor=new THREE.Mesh(new THREE.PlaneGeometry(50,50),new THREE.ShadowMaterial({opacity:.16}));floor.rotation.x=-Math.PI/2;floor.position.y=kind==='cabinet'?-3.05:-1.8;floor.receiveShadow=true;scene.add(floor);
 const root=new THREE.Group();scene.add(root);const drawers=[],targets=[],annotations=[];let active=-1,frame,alive=true;
 const brass=new THREE.MeshStandardMaterial({color:'#a9955f',metalness:.65,roughness:.4});
 const box=(w,h,d,mat,x,y,z,parent=root)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;};
 if(kind==='cabinet'){
  const timber=new THREE.MeshStandardMaterial({map:woodTexture(),roughness:.78,color:'#9da389'}),edge=new THREE.MeshStandardMaterial({color:'#233e30',roughness:.85});
  box(6.5,5.65,1.6,edge,0,0,0);box(6.85,.27,1.9,timber,0,2.9,.03);box(6.9,.17,1.95,edge,0,3.09,.04);box(6.8,.32,1.9,timber,0,-2.8,.05);
  box(.32,.52,1.4,edge,-2.9,-3.04,0);box(.32,.52,1.4,edge,2.9,-3.04,0);
  for(let r=0;r<4;r++)for(let c=0;c<4;c++){
   const index=r*4+c,hb=herbs[index%herbs.length],g=new THREE.Group();g.position.set((c-1.5)*1.57,1.98-r*1.32,.84);root.add(g);drawers.push(g);
   const face=box(1.46,1.2,.21,timber,0,0,0,g);face.userData.index=index;targets.push(face);
   box(1.22,.96,.025,edge,0,0,.117,g);
   const plaque=new THREE.Mesh(new THREE.PlaneGeometry(.88,.44),new THREE.MeshStandardMaterial({map:labelTexture(hb.name,index),roughness:.85}));plaque.position.set(0,.13,.135);g.add(plaque);plaque.userData.index=index;targets.push(plaque);
   const handle=new THREE.Mesh(new THREE.TorusGeometry(.115,.022,8,24,Math.PI),brass);handle.rotation.z=Math.PI;handle.position.set(0,-.25,.21);g.add(handle);
   for(const x of [-.12,.12]){const stud=new THREE.Mesh(new THREE.SphereGeometry(.045,12,8),brass);stud.position.set(x,-.25,.16);g.add(stud);}
   box(1.42,.1,1,timber,0,-.55,-.43,g);
  }
 }else{
  const addSpecimen=(h,x)=>{
   const specimen=new THREE.Group();specimen.position.x=x;root.add(specimen);const mat=new THREE.MeshStandardMaterial({color:form==='plant'?'#6f8650':h.color,roughness:.82});
   const sphere=(a,b,c,sx,sy,sz,m=mat)=>{const p=new THREE.Mesh(new THREE.SphereGeometry(1,32,20),m);p.position.set(a,b,c);p.scale.set(sx,sy,sz);p.castShadow=true;specimen.add(p);return p;};
   if(form==='slice'){
    const disk=new THREE.Mesh(new THREE.CylinderGeometry(1.1,1.05,.22,64),mat);disk.rotation.set(.3,0,.3);disk.castShadow=true;specimen.add(disk);
    for(let i=1;i<=5;i++){const ring=new THREE.Mesh(new THREE.TorusGeometry(i*.17,.012,6,64),new THREE.MeshStandardMaterial({color:'#795c34',roughness:1}));ring.rotation.x=Math.PI/2;ring.position.y=.13;disk.add(ring);}
   }else if(form==='plant'){
    const points=[new THREE.Vector3(0,-1.5,0),new THREE.Vector3(-.12,0,0),new THREE.Vector3(.2,1.7,0)];specimen.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),24,.035,8,false),mat));
    for(let i=0;i<7;i++){const side=i%2?-1:1;const leaf=sphere(side*.43,-.9+i*.37,0,.6,.15,.23);leaf.rotation.z=side*.55;}
    sphere(.2,1.72,0,.28,.28,.28,new THREE.MeshStandardMaterial({color:'#dfd2a8'}));
   }else if(h.shape==='root'){
    for(let i=0;i<6;i++){const pts=[new THREE.Vector3(0,1.4,0),new THREE.Vector3((i-2.5)*.14,.4,Math.sin(i)*.13),new THREE.Vector3((i-2.5)*.25,-1.3-(i%2)*.3,Math.cos(i)*.3)];const m=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),30,.09+(i%2)*.04,12,false),mat);m.castShadow=true;specimen.add(m);}
   }else if(h.shape==='flower'){
    for(let i=0;i<18;i++){const angle=i/18*Math.PI*2;const p=sphere(Math.cos(angle)*.7,0,Math.sin(angle)*.7,.58,.11,.14);p.rotation.y=-angle;}sphere(0,.08,0,.4,.2,.4);
   }else if(h.shape==='peel'){
    for(let i=0;i<3;i++){const geo=new THREE.SphereGeometry(1.15,40,24,i*2.1,1.4,.6,1.7);const p=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({color:h.color,side:THREE.DoubleSide,roughness:.9}));p.rotation.z=.2;p.castShadow=true;specimen.add(p);}
   }else{
    const geo=new THREE.SphereGeometry(1,64,40);const pos=geo.attributes.position;for(let i=0;i<pos.count;i++){const a=Math.atan2(pos.getZ(i),pos.getX(i)),f=1+.065*Math.cos(a*8);pos.setXYZ(i,pos.getX(i)*f*.78,pos.getY(i)*1.35,pos.getZ(i)*f*.78);}geo.computeVertexNormals();const m=new THREE.Mesh(geo,mat);m.castShadow=true;specimen.add(m);
    const stem=new THREE.Mesh(new THREE.CylinderGeometry(.06,.1,.4,8),new THREE.MeshStandardMaterial({color:'#605137'}));stem.position.y=1.4;specimen.add(stem);
   }
   specimen.rotation.set(.08,0,-.2);
   return specimen;
  };
  addSpecimen(herb,compare?-1.6:0);if(compare)addSpecimen(compare,1.6);
  if(!compare){for(const [i,point] of [new THREE.Vector3(.5,.8,0),new THREE.Vector3(-.6,-.6,.1)].entries()){
   const b=document.createElement('button');b.className='annotation';b.textContent=String(i+1).padStart(2,'0');b.setAttribute('aria-label',`查看形态标注 ${i+1}`);b.addEventListener('click',()=>onAnnotation(i));container.append(b);annotations.push({button:b,point});
  }}
 }
 const raycaster=new THREE.Raycaster(),mouse=new THREE.Vector2();let down=null;
 const hit=e=>{const b=renderer.domElement.getBoundingClientRect();mouse.set((e.clientX-b.left)/b.width*2-1,-(e.clientY-b.top)/b.height*2+1);raycaster.setFromCamera(mouse,camera);return raycaster.intersectObjects(targets)[0]?.object.userData.index??-1;};
 const move=e=>{if(kind!=='cabinet')return;active=hit(e);renderer.domElement.style.cursor=active>=0?'pointer':'grab';};
 const pointerdown=e=>{down={x:e.clientX,y:e.clientY};};
 const pointerup=e=>{if(down&&Math.hypot(e.clientX-down.x,e.clientY-down.y)<6){const i=hit(e);if(i>=0)onSelect(herbs[i%herbs.length]);}down=null;};
 renderer.domElement.addEventListener('pointermove',move);renderer.domElement.addEventListener('pointerdown',pointerdown);renderer.domElement.addEventListener('pointerup',pointerup);renderer.domElement.addEventListener('pointerleave',()=>active=-1);
 const observer=new ResizeObserver(()=>{const {width,height}=container.getBoundingClientRect();renderer.setSize(width,height);camera.aspect=width/height;camera.updateProjectionMatrix();});observer.observe(container);
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 function draw(){if(!alive)return;controls.update();drawers.forEach((g,i)=>{const to=active===i?.45:.0;g.position.z=reduced?.84+to:g.position.z+(.84+to-g.position.z)*.13;});renderer.render(scene,camera);for(const a of annotations){const p=a.point.clone().project(camera);a.button.style.left=`${(p.x*.5+.5)*container.clientWidth}px`;a.button.style.top=`${(-p.y*.5+.5)*container.clientHeight}px`;}frame=requestAnimationFrame(draw);}draw();
 return {reset(){controls.reset();},zoom(d){camera.position.sub(controls.target).multiplyScalar(d).clampLength(controls.minDistance,controls.maxDistance).add(controls.target);controls.update();},dispose(){alive=false;cancelAnimationFrame(frame);observer.disconnect();controls.dispose();const textures=new Set(),geometries=new Set(),materials=new Set();scene.traverse(o=>{if(o.geometry)geometries.add(o.geometry);for(const m of Array.isArray(o.material)?o.material:o.material?[o.material]:[]){materials.add(m);if(m.map)textures.add(m.map);}});textures.forEach(t=>t.dispose());geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());renderer.dispose();renderer.domElement.remove();annotations.forEach(a=>a.button.remove());}};
}
