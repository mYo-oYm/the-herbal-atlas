import * as THREE from 'three';
// An interpretive archive object, rather than a claim of a historical medical instrument.
export function createObservatoryObject(scene){
 const group=new THREE.Group();group.scale.setScalar(3.25);group.position.set(0,-3.2+.3875*3.25,-2.2);scene.add(group);
 const bronze=new THREE.MeshStandardMaterial({color:'#8c7855',metalness:.8,roughness:.53}),edge=new THREE.MeshStandardMaterial({color:'#b19b70',metalness:.75,roughness:.4}),stone=new THREE.MeshStandardMaterial({color:'#303e36',roughness:.78}),jade=new THREE.MeshPhysicalMaterial({color:'#43594c',roughness:.42,metalness:.16,clearcoat:.2});
 const mesh=(g,m,parent=group)=>{const o=new THREE.Mesh(g,m);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o;};
 const base=mesh(new THREE.CylinderGeometry(.31,.35,.075,48),stone);base.position.y=-.35;const inset=mesh(new THREE.CylinderGeometry(.302,.302,.008,48),edge);inset.position.y=-.309;
 const stem=mesh(new THREE.CylinderGeometry(.035,.065,.17,20),bronze);stem.position.y=-.23;
 const cradle=mesh(new THREE.TorusGeometry(.30,.019,10,80),bronze);cradle.rotation.x=.35;const orbitA=mesh(new THREE.TorusGeometry(.263,.012,10,80),edge);orbitA.rotation.set(1.08,.52,.25);const orbitB=mesh(new THREE.TorusGeometry(.272,.012,10,80),bronze);orbitB.rotation.set(.2,1.1,.7);
 const sphere=mesh(new THREE.SphereGeometry(.132,28,24),jade);const glow=new THREE.MeshStandardMaterial({color:'#d4c69d',emissive:'#b59d68',emissiveIntensity:.08,roughness:.4,metalness:.45});
 const dots=[];for(let i=0;i<11;i++){const a=i*2.39996,y=1-(i+.5)/11*2,r=Math.sqrt(1-y*y),p=new THREE.Vector3(Math.cos(a)*r,y,Math.sin(a)*r).multiplyScalar(.145);dots.push(p);mesh(new THREE.SphereGeometry(.009,8,6),glow).position.copy(p);}
 const points=[];for(let i=0;i<dots.length;i++){points.push(dots[i],dots[(i+3)%dots.length]);}group.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(points),new THREE.LineBasicMaterial({color:'#c4b68c',transparent:true,opacity:.4})));
 for(let i=0;i<36;i++){const t=i/36*Math.PI*2;const mark=mesh(new THREE.BoxGeometry(.005,i%3===0?.023:.012,.006),edge,cradle);mark.position.set(Math.cos(t)*.296,Math.sin(t)*.296,.011);mark.rotation.z=t-Math.PI/2;}
 const tracks=[cradle,orbitA,orbitB],axes=[new THREE.Vector3(.25,1,.3).normalize(),new THREE.Vector3(1,.3,-.4).normalize(),new THREE.Vector3(-.3,.5,1).normalize()],rates=[.055,-.071,.043];
 return {get anchor(){return group.localToWorld(new THREE.Vector3(0,.245,0));},update(dt){tracks.forEach((track,i)=>track.rotateOnWorldAxis(axes[i],dt*rates[i]));},setHovered(value){glow.emissiveIntensity=value?.5:.08;edge.emissive.set(value?'#302814':'#000000');},group};
}
