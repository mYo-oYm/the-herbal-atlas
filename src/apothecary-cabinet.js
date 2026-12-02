import {createObservatoryObject} from './observatory-object.js';
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const seeded=i=>{const v=Math.sin(i*127.1+311.7)*43758.5453;return v-Math.floor(v);};
function roundedBox(w,h,d,r=.025){
 r=Math.min(r,w*.24,h*.24,d*.24);
 const s=new THREE.Shape(),x=-w/2,y=-h/2;s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+h-r);s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);s.lineTo(x+r,y+h);s.quadraticCurveTo(x,y+h,x,y+h-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);
 const g=new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelSize:r*.5,bevelThickness:r*.5,bevelSegments:2,steps:1,curveSegments:3});g.translate(0,0,-d/2);return g;
}
function paperLabel(name,i){
 const c=document.createElement('canvas');c.width=128;c.height=384;const x=c.getContext('2d');
 const b=x.createLinearGradient(0,0,128,384);b.addColorStop(0,'#b9a383');b.addColorStop(.3,'#c9b594');b.addColorStop(1,'#ac9675');x.fillStyle=b;
 x.beginPath();x.moveTo(11,9);x.lineTo(113,6);x.lineTo(119,102);x.lineTo(115,205);x.lineTo(120,318);x.lineTo(109,374);x.lineTo(18,377);x.lineTo(8,353);x.lineTo(12,225);x.lineTo(7,102);x.closePath();x.fill();
 for(let n=0;n<1100;n++){const a=seeded(i*1000+n);x.fillStyle=n%4?'rgba(53,35,19,.035)':'rgba(244,232,200,.12)';x.fillRect(a*128,seeded(n+i*13)*384,1+seeded(n+4)*3,.4+seeded(n+9)*2);}
 const chars=Array.from(name.trim()),font=Math.min(72,Math.floor(322/chars.length));x.fillStyle='#302c25';x.textAlign='center';x.textBaseline='middle';x.font=`${font}px "STKaiti","Kaiti SC","Songti SC",serif`;
 const dy=font*1.12,start=192-(chars.length-1)*dy/2;chars.forEach((c,j)=>{x.save();x.translate(63+seeded(i+j)*3-1.5,start+j*dy);x.rotate((seeded(i*11+j)-.5)*.035);x.fillText(c,0,0);x.restore();});
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;
}

export function mountApothecary(container,records,{onOpen=()=>{},onRelations=()=>{},english=false}={}){
 const count=records.length,buttons=[],labels=[],textures=[],meshes=[],positions=Array(count).fill(0),banks=7,columns=6,rows=6,radius=10.05,step=Math.PI/5,layouts=[];
 let alive=true,frame=0,running=false,woodReady=false,opened=-1,hovered=-1,yaw=0,targetYaw=0,pitch=0,targetPitch=0,lastTime=0,lastGesture=-1000,suppressClickUntil=0;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const layer=document.createElement('div');layer.className='cabinet-drawer-controls';container.append(layer);
 let requestDraw=()=>{},renderNow=()=>{},renderer;
 const clamp=v=>THREE.MathUtils.clamp(v,-step*3.05,step*3.05);
 // Keep the reviewed collection around the forward-facing cabinet, then wrap to the side banks.
 const bankOrder=[3,2,4,1,5,0,6];
 for(let i=0;i<count;i++){
  const bank=bankOrder[Math.floor(i/36)],angle=(bank-3)*step,local=i%36;
  const matrix=new THREE.Matrix4().compose(new THREE.Vector3(Math.sin(angle)*radius,0,-Math.cos(angle)*radius),new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),-angle),new THREE.Vector3(1,1,1));
  layouts.push({bank,angle,matrix,x:local%columns-2.5,y:2.17-Math.floor(local/columns)*.855});
 }
 const choose=i=>{if(opened>=0||performance.now()<suppressClickUntil)return;opened=i;container.dataset.activeDrawer=records[i].id;requestDraw();onOpen(records[i],{origin:buttons[i].getBoundingClientRect()});};
 const reveal=(i,instant=false)=>{targetYaw=layouts[i].angle;if(instant||reduced){yaw=targetYaw;renderNow();}requestDraw();};
 for(const [i,record] of records.entries()){
  const b=document.createElement('button');b.type='button';b.className='cabinet-drawer';b.dataset.herbId=record.id;b.setAttribute('aria-label',record.name);b.lang='zh-Hant';
  const overlay=document.createElement('span');overlay.className='drawer-english';overlay.lang='en';overlay.textContent=record.commonNameEn||record.en.pinyin||record.en.latin;overlay.setAttribute('aria-hidden','true');b.append(overlay);
  b.addEventListener('pointerenter',()=>{hovered=i;requestDraw();});b.addEventListener('pointerleave',()=>{hovered=-1;requestDraw();});
  b.addEventListener('focus',()=>{hovered=i;if(!renderer)return;const p=projectCenter(i);if(!p||Math.abs(p.x)>.85||Math.abs(layouts[i].angle-yaw)>.65)reveal(i,true);requestDraw();});b.addEventListener('blur',()=>{hovered=-1;requestDraw();});b.addEventListener('click',()=>choose(i));layer.append(b);buttons.push(b);
 }
 try{renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});}catch{
  container.dataset.cabinetState='fallback';container.classList.add('cabinet-fallback');buttons.forEach((b,i)=>{b.prepend(records[i].name);b.style.position='static';});
  return {close(){opened=-1;},setEnglish(v){container.classList.toggle('show-english',v);},openById(id){const i=records.findIndex(r=>r.id===id);if(i>=0)choose(i);},turn(){},dispose(){alive=false;layer.remove();}};
 }
 container.prepend(renderer.domElement);renderer.domElement.setAttribute('aria-hidden','true');renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.32;renderer.setClearColor('#7c8972');renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
 const scene=new THREE.Scene();scene.fog=new THREE.Fog('#8e9e83',14,36);const camera=new THREE.PerspectiveCamera(55,1,.1,80);camera.position.set(0,.08,1.15);
 const room=new RoomEnvironment(),pmrem=new THREE.PMREMGenerator(renderer),env=pmrem.fromScene(room,.07);scene.environment=env.texture;scene.environmentIntensity=.42;room.dispose();pmrem.dispose();
 scene.add(new THREE.HemisphereLight('#f1f2e5','#827766',1.7));
 const key=new THREE.DirectionalLight('#fff3df',2.8);key.position.set(-6,8,5);key.castShadow=true;key.shadow.mapSize.set(2048,2048);key.shadow.camera.left=-15;key.shadow.camera.right=15;key.shadow.camera.top=12;key.shadow.camera.bottom=-12;key.shadow.camera.far=45;key.shadow.normalBias=.025;scene.add(key);
 const fill=new THREE.DirectionalLight('#d3e2e6',1.05);fill.position.set(7,3,2);scene.add(fill);
 const woodMap=new THREE.TextureLoader().load('/materials/cabinet/aged-rosewood-albedo.png',()=>{woodReady=true;requestDraw();},undefined,()=>{woodReady=true;requestDraw();});woodMap.colorSpace=THREE.SRGBColorSpace;woodMap.wrapS=woodMap.wrapT=THREE.RepeatWrapping;woodMap.repeat.set(.55,.55);woodMap.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());textures.push(woodMap);
 const timber=new THREE.MeshPhysicalMaterial({color:'#e2dccd',map:woodMap,bumpMap:woodMap,bumpScale:.055,roughness:.91,clearcoat:.015,clearcoatRoughness:.94,envMapIntensity:.24});
 const edge=new THREE.MeshStandardMaterial({color:'#c9c2b2',map:woodMap,bumpMap:woodMap,bumpScale:.06,roughness:.94});
 const inner=new THREE.MeshStandardMaterial({color:'#261a11',map:woodMap,roughness:.92});
 const iron=new THREE.MeshStandardMaterial({color:'#48463b',metalness:.82,roughness:.52});const brass=new THREE.MeshStandardMaterial({color:'#857452',metalness:.74,roughness:.46});
 const countG=roundedBox(.948,.784,.105,.027),offsets=new Float32Array(count*2);for(let i=0;i<count;i++){offsets[i*2]=seeded(i*17);offsets[i*2+1]=seeded(i*19+6);}countG.setAttribute('aWoodOffset',new THREE.InstancedBufferAttribute(offsets,2));
 const liftWood=shader=>{shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\nfloat grainL = dot(diffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722));\ndiffuseColor.rgb = mix(vec3(grainL), diffuseColor.rgb, 0.30) * 1.85 + vec3(0.047, 0.042, 0.033);');};edge.onBeforeCompile=liftWood;
 timber.onBeforeCompile=shader=>{liftWood(shader);shader.vertexShader='attribute vec2 aWoodOffset;\n'+shader.vertexShader;shader.vertexShader=shader.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\n#ifdef USE_MAP\nvMapUv += aWoodOffset;\n#endif\n#ifdef USE_BUMPMAP\nvBumpMapUv += aWoodOffset;\n#endif');};
 function inst(g,m,n=count){const o=new THREE.InstancedMesh(g,m,n);o.castShadow=true;o.receiveShadow=true;scene.add(o);meshes.push(o);return o;}
 const fronts=inst(countG,timber),rings=inst(new THREE.TorusGeometry(.067,.012,8,24),iron),bosses=inst(new THREE.SphereGeometry(.042,12,8),iron),bottoms=inst(new THREE.BoxGeometry(.91,.035,.88),inner),sides=inst(new THREE.BoxGeometry(.027,.69,.9),edge,count*2);
 const helper=new THREE.Object3D(),color=new THREE.Color(),matrix=new THREE.Matrix4();
 for(let i=0;i<count;i++){
  fronts.setColorAt(i,color.setRGB(.78+seeded(i)*.22,.75+seeded(i)*.22,.70+seeded(i)*.24));const map=paperLabel(records[i].name,i);textures.push(map);const paper=new THREE.Mesh(new THREE.PlaneGeometry(.20,.625),new THREE.MeshStandardMaterial({map,transparent:true,roughness:.94,depthWrite:false}));paper.receiveShadow=true;scene.add(paper);labels.push(paper);
 }
 function mesh(g,m,parent=scene){const o=new THREE.Mesh(g,m);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o;}
 function box(parent,w,h,d,x,y,z,mat=edge){const o=mesh(roundedBox(w,h,d,.018),mat,parent);o.position.set(x,y,z);return o;}
 const porcelain=new THREE.MeshPhysicalMaterial({color:'#bcc4b6',roughness:.23,clearcoat:.8,metalness:0});
 const roofMat=new THREE.MeshStandardMaterial({color:'#343d39',roughness:.78,metalness:.12});
 for(let bank=0;bank<banks;bank++){
  const angle=(bank-3)*step,group=new THREE.Group();group.position.set(Math.sin(angle)*radius,0,-Math.cos(angle)*radius);group.rotation.y=-angle;scene.add(group);
  box(group,6.5,7.3,.17,0,.25,-.86,inner);
  for(let c=0;c<=6;c++)box(group,c===0||c===6?.16:.045,5.3,.96,c-3,0,-.24);
  for(let r=0;r<=6;r++)box(group,6.15,.048,.96,0,2.5975-r*.855,-.23);
  box(group,6.4,.19,1.12,0,2.78,-.20);box(group,6.6,.10,1.28,0,2.95,-.20);box(group,6.4,.18,1.16,0,-2.78,-.20);box(group,6.65,.12,1.34,0,-2.96,-.20);
  box(group,6.18,.024,.025,0,2.78,.373,brass);box(group,6.18,.018,.025,0,-2.78,.393,brass);
  // Upper pierced lattice and a recessed porcelain niche, framed by carved pilasters.
  for(const x of [-3.13,3.13]){
   box(group,.18,6.3,1.12,x,.07,-.15);box(group,.25,.10,1.20,x,3.12,-.15);box(group,.25,.14,1.20,x,-3.05,-.15);
  }
  for(const x of [-2.12,2.12]){
   box(group,1.65,.74,.11,x,3.48,-.64);box(group,1.8,.065,.15,x,3.9,-.55);box(group,1.8,.065,.15,x,3.05,-.55);
   for(let n=0;n<8;n++){const bar=box(group,.025,.82,.06,x-.69+n*.20,3.48,-.44,brass);bar.rotation.z=n%2?.28:-.28;}
   box(group,1.62,.025,.05,x,3.48,-.40,brass);
  }
  box(group,2.1,.07,.9,0,3.08,-.31);box(group,2.1,.07,.9,0,3.94,-.31);
  const points=[new THREE.Vector2(.12,0),new THREE.Vector2(.22,.08),new THREE.Vector2(.24,.25),new THREE.Vector2(.18,.44),new THREE.Vector2(.085,.55),new THREE.Vector2(.075,.70),new THREE.Vector2(.11,.72)];
  for(const x of bank===3?[]:[-.57,.57]){const vase=mesh(new THREE.LatheGeometry(points,24),porcelain,group);vase.position.set(x,3.13,-.22);const band=mesh(new THREE.TorusGeometry(.19,.008,6,32),brass,group);band.rotation.x=Math.PI/2;band.position.set(x,3.50,-.22);}
  // A projecting tiled eave, layered fascia and restrained upturned ends.
  box(group,6.80,.12,1.8,0,4.06,-.25);box(group,6.95,.07,1.94,0,4.16,-.25);
  for(let t=0;t<30;t++){const tile=mesh(new THREE.CylinderGeometry(.08,.08,1.75,8,1,false,0,Math.PI),roofMat,group);tile.rotation.x=Math.PI/2;tile.position.set(-3.36+t*.232,4.23,-.28);}
  for(const side of [-1,1]){const curve=new THREE.CatmullRomCurve3([new THREE.Vector3(side*2.5,4.15,.71),new THREE.Vector3(side*3.25,4.23,.71),new THREE.Vector3(side*3.65,4.52,.71)]);mesh(new THREE.TubeGeometry(curve,12,.055,7,false),edge,group);}
  const accent=new THREE.PointLight('#f8db9b',1.8,6,2);accent.position.set(0,3.65,.30);group.add(accent);
 }
 const observatory=createObservatoryObject(scene);
 const oracleButton=document.createElement('button');oracleButton.type='button';oracleButton.className='room-oracle-trigger';oracleButton.dataset.roomObject='observatory';oracleButton.innerHTML='<span class="oracle-focus-ring" aria-hidden="true"></span><span class="oracle-caption"></span>';layer.append(oracleButton);
 function oracleLanguage(en){oracleButton.setAttribute('aria-label',en?'Herbal armillary · Explore relationships':'本草观象仪 · 探索知识星图');oracleButton.querySelector('.oracle-caption').textContent=en?'Observe relationships ↗':'观象 · 探索关联 ↗';}
 oracleLanguage(english);oracleButton.addEventListener('pointerenter',()=>{observatory.setHovered(true);requestDraw();});oracleButton.addEventListener('pointerleave',()=>{observatory.setHovered(false);requestDraw();});oracleButton.addEventListener('focus',()=>{targetYaw=0;targetPitch=0;observatory.setHovered(true);requestDraw();});oracleButton.addEventListener('blur',()=>{observatory.setHovered(false);requestDraw();});oracleButton.addEventListener('click',()=>{if(opened<0&&performance.now()>=suppressClickUntil)onRelations();});
 const stoneCanvas=document.createElement('canvas');stoneCanvas.width=stoneCanvas.height=256;const stoneContext=stoneCanvas.getContext('2d'),stonePixels=stoneContext.createImageData(256,256);for(let i=0;i<256*256;i++){const grain=seeded(i)*14+Math.sin(i%256*.07)*2;stonePixels.data[i*4]=119+grain;stonePixels.data[i*4+1]=116+grain;stonePixels.data[i*4+2]=105+grain;stonePixels.data[i*4+3]=255;}stoneContext.putImageData(stonePixels,0,0);const stoneMap=new THREE.CanvasTexture(stoneCanvas);stoneMap.colorSpace=THREE.SRGBColorSpace;stoneMap.wrapS=stoneMap.wrapT=THREE.RepeatWrapping;stoneMap.repeat.set(17,17);textures.push(stoneMap);
 const floor=mesh(new THREE.CylinderGeometry(19,19,.2,10),new THREE.MeshStandardMaterial({color:'#d3cec0',map:stoneMap,bumpMap:stoneMap,bumpScale:.009,roughness:.72,metalness:.06}));floor.position.y=-3.3;
 const stoneSeam=new THREE.MeshStandardMaterial({color:'#69665b',roughness:.9});const seams=new THREE.Group();scene.add(seams);for(let i=-10;i<=10;i++){box(seams,.009,.003,32,i*1.5,-3.192,-2,stoneSeam);box(seams,32,.003,.009,0,-3.192,i*1.5,stoneSeam);}
 // Partial timber canopy: a visible framed soffit, with open slots for bamboo crowns.
 for(let bank=0;bank<banks;bank++){
  const angle=(bank-3)*step,roof=new THREE.Group();roof.position.set(Math.sin(angle)*radius,0,-Math.cos(angle)*radius);roof.rotation.y=-angle;scene.add(roof);
  box(roof,6.7,.17,.20,0,5.12,1.35);box(roof,6.7,.15,.18,0,5.29,-.75);
  for(const x of [-3.15,-1.05,1.05,3.15])box(roof,.12,.18,2.25,x,5.20,.30);
  for(const x of [-2.1,0,2.1])box(roof,1.15,.09,1.95,x,5.32,.22);
 }
 container.dataset.roof='partial-timber-slat-canopy';
 // Decorative plants are part of the architecture, never substitute herb specimens.
 const moss=new THREE.MeshStandardMaterial({color:'#526340',roughness:1}),bambooMat=new THREE.MeshStandardMaterial({color:'#6f864c',roughness:.86}),nodeMat=new THREE.MeshStandardMaterial({color:'#8a9c64',roughness:.92}),leafMat=new THREE.MeshStandardMaterial({color:'#587343',roughness:.78,side:THREE.DoubleSide});
 function branch(parent,a,b,width,mat){const delta=b.clone().sub(a),o=mesh(new THREE.CylinderGeometry(width*.62,width,delta.length(),7),mat,parent);o.position.copy(a).add(b).multiplyScalar(.5);o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),delta.normalize());return o;}
 const plantHelper=new THREE.Object3D(),understoryLeaves=[];
 // Low forest-floor planting stays beyond the cabinet ends, away from its drawers.
 for(const side of [-1,1]){
  const patch=new THREE.Group();patch.position.set(Math.sin(side*2.28)*11.5,-3.18,-Math.cos(side*2.28)*11.5);patch.rotation.y=-side*2.28;scene.add(patch);
  for(let j=0;j<18;j++){const mound=mesh(new THREE.SphereGeometry(.28+seeded(j+side)*.32,18,10),moss,patch);mound.scale.set(1,.12+seeded(j*3)*.13,.7);mound.position.set((seeded(j*7+side)-.5)*3.3,.05,(seeded(j*11)-.5)*2.0);}
  for(let fern=0;fern<30;fern++){
   const origin=new THREE.Vector3((seeded(fern*13+side)-.5)*3.4,.04,(seeded(fern*19+side)-.5)*2.1);
   for(let frond=0;frond<7;frond++){
    const az=frond*Math.PI*2/7+seeded(fern),length=.48+seeded(fern*17+frond)*.30;
    const points=[origin.clone(),origin.clone().add(new THREE.Vector3(Math.sin(az)*length*.25,.36,Math.cos(az)*length*.25)),origin.clone().add(new THREE.Vector3(Math.sin(az)*length,.24,Math.cos(az)*length))];
    const curve=new THREE.CatmullRomCurve3(points);mesh(new THREE.TubeGeometry(curve,6,.006,3,false),nodeMat,patch);
    for(let pair=1;pair<8;pair++){const t=pair/8,point=curve.getPoint(t),scale=.16+Math.sin(t*Math.PI)*.25;for(const dir of [-1,1])understoryLeaves.push({g:patch,pos:point.clone(),rotation:new THREE.Euler(.72,az+dir*1.05,dir*.70),scale});}
   }
  }
 }
 const leafShape=new THREE.Shape();leafShape.moveTo(0,0);leafShape.quadraticCurveTo(.09,.30,0,.66);leafShape.quadraticCurveTo(-.08,.24,0,0);const leafGeometry=new THREE.ShapeGeometry(leafShape,5),bambooLeaves=[];
 // Behind the cabinet line and at its open ends, keeping the drawer faces unobstructed.
 const leafPositions=leafGeometry.getAttribute('position');for(let i=0;i<leafPositions.count;i++){const y=leafPositions.getY(i);leafPositions.setZ(i,Math.sin(y/.66*Math.PI)*.045);}leafGeometry.computeVertexNormals();
 const bambooAngles=[-2.30,-1.85,-1.12,-.48,0,.48,1.12,1.85,2.30,...Array.from({length:9},(_,i)=>1.90+i*.115),...Array.from({length:9},(_,i)=>-1.90-i*.115)];
 const layeredBamboo=[...bambooAngles.map(angle=>({angle,r:12})),...Array.from({length:22},(_,i)=>({angle:(i%2?1:-1)*(.10+Math.floor(i/2)*.25),r:i%3?16.2:20.5}))];
 for(const [cluster,{angle,r}] of layeredBamboo.entries()){
  const g=new THREE.Group();g.position.set(Math.sin(angle)*(r+(seeded(cluster*17)-.5)*1.8),-3.2,-Math.cos(angle)*(r+(seeded(cluster*17)-.5)*1.8));g.rotation.y=-angle;scene.add(g);
  const stalkCount=cluster>=27?5:cluster>=9?8:6;
  for(let stalk=0;stalk<stalkCount;stalk++){
   const x=(stalk-(stalkCount-1)/2)*.28,z=(seeded(stalk+cluster*9)-.5)*.65,height=7.0+seeded(cluster*21+stalk)*7.0+(r>15?2:0),lean=(seeded(stalk*9+cluster)-.5)*.72;
   const start=new THREE.Vector3(x,0,z),end=new THREE.Vector3(x+lean,height,z+.08);const stalkRadius=.065+seeded(stalk+cluster)*.04;branch(g,start,end,stalkRadius,bambooMat);
   for(let y=.4;y<height;y+=.48){const node=mesh(new THREE.TorusGeometry(stalkRadius*(1-.38*y/height)+.004,.009,4,10),nodeMat,g);node.rotation.x=Math.PI/2;node.position.set(x+lean*y/height,y,z+.08*y/height);}
   const branchCount=13+Math.floor(seeded(cluster*7+stalk*3)*10);
   for(let k=0;k<branchCount;k++){
    const y=1.1+seeded(stalk*37+k*19+cluster*13)*(height-1.5),from=new THREE.Vector3(x+lean*y/height,y,z),direction=k%2?1:-1,to=from.clone().add(new THREE.Vector3(direction*(.42+seeded(k+cluster)*.48),.06,.22));branch(g,from,to,.007,nodeMat);
    for(let n=0;n<11;n++)bambooLeaves.push({g,pos:from.clone().lerp(to,.08+n*.085).add(new THREE.Vector3((seeded(n*23+stalk)-.5)*.2,(seeded(n*7+k)-.5)*.25,(seeded(n*13+cluster)-.5)*.3)),rotation:new THREE.Euler(.2+seeded(n*3+stalk)*1.2,seeded(n*17+cluster*13+stalk)*Math.PI*2,direction*(1.1+seeded(n+stalk*13+k)*1.4))});
   }
  }
 }
 // Clumped, overhanging crowns close the visible top edge without a flat backdrop.
 const canopy=new THREE.Group();scene.add(canopy);
 for(let crown=0;crown<250;crown++){
  const az=(crown/250)*Math.PI*2,r=10.2+seeded(crown*31)*8.0,y=5.5+seeded(crown*43)*4.0;
  const center=new THREE.Vector3(Math.sin(az)*r,y,-Math.cos(az)*r);
  for(let n=0;n<150;n++){
   const phi=seeded(crown*113+n)*Math.PI*2,spread=Math.sqrt(seeded(crown*97+n*3));
   bambooLeaves.push({g:canopy,pos:center.clone().add(new THREE.Vector3(Math.cos(phi)*spread*1.8,(seeded(n*17+crown)-.5)*1.6,Math.sin(phi)*spread*1.5)),scale:.55+seeded(crown+n*7)*.55,rotation:new THREE.Euler(seeded(n*7+crown)*2.3,seeded(crown*19+n*11)*Math.PI*2,1.2+seeded(crown*23+n)*1.6)});
  }
 }
 container.dataset.canopy='full-upper-view';container.dataset.bambooHeightRange='7-16';
 scene.updateMatrixWorld(true);const foliage=new THREE.InstancedMesh(leafGeometry,leafMat,bambooLeaves.length);scene.add(foliage);bambooLeaves.forEach(({g,pos,rotation},i)=>{plantHelper.position.copy(pos);plantHelper.rotation.copy(rotation);plantHelper.scale.setScalar(bambooLeaves[i].scale||(.35+seeded(i)*.45));foliage.setColorAt(i,color.setRGB(.60+seeded(i)*.45,.66+seeded(i*3)*.40,.50+seeded(i*7)*.44));plantHelper.updateMatrix();matrix.multiplyMatrices(g.matrixWorld,plantHelper.matrix);foliage.setMatrixAt(i,matrix);});
 const ferns=new THREE.InstancedMesh(leafGeometry,leafMat,understoryLeaves.length);scene.add(ferns);scene.updateMatrixWorld(true);understoryLeaves.forEach(({g,pos,rotation,scale},i)=>{plantHelper.position.copy(pos);plantHelper.rotation.copy(rotation);plantHelper.scale.set(scale,scale,scale);plantHelper.updateMatrix();matrix.multiplyMatrices(g.matrixWorld,plantHelper.matrix);ferns.setMatrixAt(i,matrix);ferns.setColorAt(i,color.setRGB(.65+seeded(i)*.30,.75+seeded(i*3)*.25,.55+seeded(i*7)*.30));});
 container.dataset.decor='low-fern-understory-49-layered-bamboo-clusters';container.dataset.pinePlacement='removed-replaced-by-low-understory';container.dataset.woodRoughness=String(timber.roughness);container.dataset.forestLayers='12,16.2,20.5';
 // Batch the immobile architectural details by material; keep drawers and labels independent.
 scene.updateMatrixWorld(true);const batches=new Map(),staticMeshes=[];scene.traverse(o=>{if(o.isMesh&&!o.isInstancedMesh&&!labels.includes(o)&&!observatory.group.getObjectById(o.id)){const list=batches.get(o.material)||[];const source=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();const g=source.applyMatrix4(o.matrixWorld);list.push(g);batches.set(o.material,list);staticMeshes.push(o);}});for(const o of staticMeshes){o.removeFromParent();o.geometry.dispose();}for(const [material,geometries] of batches){const merged=mergeGeometries(geometries);geometries.forEach(g=>g.dispose());if(merged){const o=mesh(merged,material);if(material===stoneSeam){o.castShadow=false;o.receiveShadow=false;}}}
 function put(o,i,recordIndex,x,y,z,sx=1,sy=1,sz=1,rx=0){helper.position.set(x,y,z);helper.rotation.set(rx,0,0);helper.scale.set(sx,sy,sz);helper.updateMatrix();matrix.multiplyMatrices(layouts[recordIndex].matrix,helper.matrix);o.setMatrixAt(i,matrix);}
 function setDrawer(i,amount){const p=layouts[i],z=.20+amount*.85;put(fronts,i,i,p.x,p.y,z);put(rings,i,i,p.x+.105,p.y-.035,z+.105,1,1,1,amount*.1);put(bosses,i,i,p.x+.105,p.y+.038,z+.077,1,.94,.4);put(bottoms,i,i,p.x,p.y-.367,z-.48);put(sides,i*2,i,p.x-.452,p.y,z-.48);put(sides,i*2+1,i,p.x+.452,p.y,z-.48);helper.position.set(p.x-.255,p.y+.012,z+.077);helper.rotation.set(0,0,(seeded(i*4)-.5)*.035);helper.scale.set(1,1,1);helper.updateMatrix();matrix.multiplyMatrices(p.matrix,helper.matrix);matrix.decompose(labels[i].position,labels[i].quaternion,labels[i].scale);}
 function projectCenter(i){if(!camera)return null;const p=layouts[i];return new THREE.Vector3(p.x,p.y,.3).applyMatrix4(p.matrix).project(camera);}
 function updateButtons(){
  const w=container.clientWidth,h=container.clientHeight;
  const anchor=observatory.anchor.clone().project(camera),visible=anchor.z>-1&&anchor.z<1&&Math.abs(anchor.x)<.96&&Math.abs(anchor.y)<.96;oracleButton.hidden=!visible;oracleButton.dataset.inView=String(visible);oracleButton.style.left=(anchor.x*.5+.5)*w+'px';oracleButton.style.top=(-.5*anchor.y+.5)*h+'px';
  for(let i=0;i<count;i++){
   const p=layouts[i],center=projectCenter(i),b=buttons[i],visible=center.z<1&&center.z>-1&&Math.abs(center.x)<1.12&&Math.abs(center.y)<1.12;
   b.style.opacity=visible?'1':'0';b.style.pointerEvents=visible?'auto':'none';b.dataset.inView=String(visible);
   if(!visible){b.style.left='-200px';b.style.top='-200px';continue;}
   const corners=[[-.47,.39],[.47,.39],[.47,-.39],[-.47,-.39]].map(([x,y])=>new THREE.Vector3(p.x+x,p.y+y,.28+positions[i]*.85).applyMatrix4(p.matrix).project(camera)).map(v=>({x:(v.x*.5+.5)*w,y:(-.5*v.y+.5)*h}));
   const minX=Math.min(...corners.map(c=>c.x)),minY=Math.min(...corners.map(c=>c.y)),bw=Math.max(...corners.map(c=>c.x))-minX,bh=Math.max(...corners.map(c=>c.y))-minY;
   b.style.left=minX+'px';b.style.top=minY+'px';b.style.width=bw+'px';b.style.height=bh+'px';b.style.clipPath=`polygon(${corners.map(c=>`${(c.x-minX)/bw*100}% ${(c.y-minY)/bh*100}%`).join(',')})`;
  }
 }
 function view(){camera.lookAt(Math.sin(yaw)*10,.65+Math.tan(pitch)*10,-Math.cos(yaw)*10);camera.updateMatrixWorld();container.dataset.yaw=yaw.toFixed(4);container.dataset.pitch=pitch.toFixed(4);container.dataset.gesture='two-finger-damped';}
 renderNow=()=>{view();for(let i=0;i<count;i++)setDrawer(i,positions[i]);for(const o of meshes)o.instanceMatrix.needsUpdate=true;updateButtons();renderer.render(scene,camera);};
 function draw(now){if(!alive)return;running=false;const dt=Math.min((now-lastTime)/1000||.016,.05);lastTime=now;let moving=false;
  if(opened<0&&Math.abs(targetYaw-yaw)>.0001){yaw=reduced?targetYaw:THREE.MathUtils.lerp(yaw,targetYaw,1-Math.exp(-5.2*dt));moving=true;}
  if(opened<0&&Math.abs(targetPitch-pitch)>.00002){pitch=reduced?targetPitch:THREE.MathUtils.lerp(pitch,targetPitch,1-Math.exp(-5.2*dt));moving=true;}
  for(let i=0;i<count;i++){const to=opened===i?1:hovered===i&&opened<0?.055:0,d=to-positions[i];if(Math.abs(d)>.001){positions[i]=reduced?to:positions[i]+d*(1-Math.exp(-12*dt));moving=true;}else positions[i]=to;}
  if(!reduced){observatory.update(dt);if(opened<0&&!document.hidden)moving=true;}container.dataset.observatoryPosition=JSON.stringify(observatory.group.position.toArray());container.dataset.observatoryRotation=JSON.stringify(observatory.group.children.filter(o=>o.geometry?.type==='TorusGeometry').map(o=>o.quaternion.toArray()));
  renderNow();container.dataset.cabinetState=woodReady?'ready':'loading';container.dataset.drawerCount=String(count);container.dataset.camera='perspective-fixed-position-yaw';container.dataset.banks='7';if(moving)requestDraw();
 }
 requestDraw=()=>{if(!running&&alive){running=true;frame=requestAnimationFrame(draw);}};
 function resize(){const w=container.clientWidth,h=container.clientHeight;if(!w||!h)return;renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));renderer.setSize(w,h);camera.aspect=w/h;camera.fov=w<650?62:55;observatory.group.position.z=w<650?-2.2:-2.65;camera.updateProjectionMatrix();renderNow();requestDraw();}
 const observer=new ResizeObserver(resize);observer.observe(container);
 // Trackpads deliver two-finger scroll as wheel events; the scene consumes those deltas.
 // Pointer motion and primary-button dragging deliberately do not steer the view.
 const steer=(dx,dy)=>{targetYaw=clamp(targetYaw+dx*.00088);targetPitch=THREE.MathUtils.clamp(targetPitch-dy*.00012,-.037,.037);lastGesture=performance.now();suppressClickUntil=lastGesture+180;requestDraw();};
 const wheel=e=>{if(opened>=0||e.ctrlKey||e.target.closest('.apothecary-nav,.room-turn-controls'))return;e.preventDefault();const unit=e.deltaMode===1?16:e.deltaMode===2?container.clientHeight:1;steer((e.shiftKey&&!e.deltaX?e.deltaY:e.deltaX)*unit,(e.shiftKey?0:e.deltaY)*unit);};
 let touchCenter=null;
 const center=touches=>({x:(touches[0].clientX+touches[1].clientX)/2,y:(touches[0].clientY+touches[1].clientY)/2});
 const touchstart=e=>{if(opened>=0||e.target.closest('.apothecary-nav,.room-turn-controls'))return;if(e.touches.length===2){e.preventDefault();touchCenter=center(e.touches);suppressClickUntil=performance.now()+250;}};
 const touchmove=e=>{if(opened>=0||e.touches.length!==2||!touchCenter)return;e.preventDefault();const next=center(e.touches);steer((touchCenter.x-next.x)*1.25,(touchCenter.y-next.y)*1.25);touchCenter=next;};
 const touchend=e=>{if(e.touches.length<2)touchCenter=null;};
 const keydown=e=>{if(opened>=0||!['ArrowLeft','ArrowRight','Home'].includes(e.key))return;e.preventDefault();targetYaw=e.key==='Home'?0:clamp(targetYaw+(e.key==='ArrowRight'?1:-1)*step);if(e.key==='Home')targetPitch=0;requestDraw();};
 container.addEventListener('wheel',wheel,{passive:false});container.addEventListener('touchstart',touchstart,{passive:false});container.addEventListener('touchmove',touchmove,{passive:false});container.addEventListener('touchend',touchend);container.addEventListener('touchcancel',touchend);window.addEventListener('keydown',keydown);
 container.classList.toggle('show-english',english);resize();
 return {close(){const prior=opened;opened=-1;hovered=-1;container.dataset.activeDrawer='';requestDraw();buttons[prior]?.focus({preventScroll:true});},setEnglish(value){oracleLanguage(value);container.classList.toggle('show-english',value);},turn(direction){targetYaw=clamp(targetYaw+direction*step);requestDraw();},openById(id){const i=records.findIndex(r=>r.id===id);if(i>=0){reveal(i,true);choose(i);}},dispose(){alive=false;cancelAnimationFrame(frame);observer.disconnect();container.removeEventListener('wheel',wheel);container.removeEventListener('touchstart',touchstart);container.removeEventListener('touchmove',touchmove);container.removeEventListener('touchend',touchend);container.removeEventListener('touchcancel',touchend);window.removeEventListener('keydown',keydown);const geos=new Set(),mats=new Set();scene.traverse(o=>{if(o.geometry)geos.add(o.geometry);for(const m of Array.isArray(o.material)?o.material:o.material?[o.material]:[])mats.add(m);});geos.forEach(g=>g.dispose());mats.forEach(m=>m.dispose());textures.forEach(t=>t.dispose());env.dispose();renderer.dispose();renderer.forceContextLoss();renderer.domElement.remove();layer.remove();}};
}
