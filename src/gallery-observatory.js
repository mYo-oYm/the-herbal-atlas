import * as THREE from 'three';
import {createObservatoryObject} from './observatory-object.js';

// A contemporary seed-and-constellation reading desk; the old gallery keeps its original instrument.
export function createGalleryObservatory(scene){
 const instrument=createObservatoryObject(scene),group=instrument.group;
 group.scale.setScalar(1.3);group.position.set(-1.6,1.25,3.7);
 const brass=new THREE.MeshStandardMaterial({color:'#9b8760',metalness:.72,roughness:.52});
 const timber=new THREE.MeshStandardMaterial({color:'#726b57',roughness:.85});
 const green=new THREE.MeshStandardMaterial({color:'#364a3e',roughness:.85});
 const add=(geometry,material,x,y,z)=>{const m=new THREE.Mesh(geometry,material);m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;group.add(m);return m;};
 add(new THREE.CylinderGeometry(.46,.47,.045,64),timber,0,-.41,0);
 add(new THREE.CylinderGeometry(.435,.435,.009,64),green,0,-.382,0);
 for(const radius of [.375,.423]){const ring=add(new THREE.TorusGeometry(radius,.0025,4,96),brass,0,-.375,0);ring.rotation.x=Math.PI/2;}
 for(let i=0;i<48;i++){const a=i/48*Math.PI*2,r=.402,tick=add(new THREE.BoxGeometry(.002,.002,i%4===0?.025:.011),brass,Math.sin(a)*r,-.374,Math.cos(a)*r);tick.rotation.y=a;}
 for(let i=0;i<3;i++){const a=i*Math.PI*2/3+.3,r=.30;add(new THREE.CylinderGeometry(.014,.024,.54,10),brass,Math.sin(a)*r,-.68,Math.cos(a)*r);}
 const constellation=new THREE.Group();group.add(constellation);
 const stars=[],links=[],starMaterial=new THREE.MeshStandardMaterial({color:'#e5d8b1',emissive:'#c8b27c',emissiveIntensity:.2,roughness:.5});
 for(let i=0;i<18;i++){const a=i*2.399963,y=1-2*(i+.5)/18,r=Math.sqrt(1-y*y),direction=new THREE.Vector3(Math.cos(a)*r,y,Math.sin(a)*r),star=add(new THREE.SphereGeometry(i%4===0?.008:.005,6,5),starMaterial,0,0,0);constellation.add(star);stars.push({star,direction});}
 const lineGeometry=new THREE.BufferGeometry(),lineArray=new Float32Array(18*6);lineGeometry.setAttribute('position',new THREE.BufferAttribute(lineArray,3));
 const lineMaterial=new THREE.LineBasicMaterial({color:'#b6a06c',transparent:true,opacity:.12,depthWrite:false});constellation.add(new THREE.LineSegments(lineGeometry,lineMaterial));
 for(let i=0;i<18;i++)links.push([i,(i+5)%18]);
 let target=0,attention=0,progress=0;
 return {group,get anchor(){return group.localToWorld(new THREE.Vector3(.47,.05,0));},
  setHovered(value){target=value?1:0;instrument.setHovered(value);},setProgress(value){progress=value;},
  update(dt){attention=THREE.MathUtils.damp(attention,target,5,dt);instrument.update(dt*(1+attention*.8+progress*9));const radius=.22+attention*.17+progress*2.8;stars.forEach(({star,direction},i)=>{star.position.copy(direction).multiplyScalar(radius*(1+.12*Math.sin(i*2.1)));});links.forEach(([a,b],i)=>{stars[a].star.position.toArray(lineArray,i*6);stars[b].star.position.toArray(lineArray,i*6+3);});lineGeometry.attributes.position.needsUpdate=true;lineGeometry.computeBoundingSphere();lineMaterial.opacity=.07+attention*.23+progress*.18;starMaterial.emissiveIntensity=.15+attention*.28+progress*.5;constellation.rotation.y+=dt*(.025+attention*.04);}
 };
}
