import * as THREE from 'three';

const cache=new Map();
export async function loadPointGeometry(record){
 if(!record.localPointCloud)throw Error('No reviewed surface point asset');
 if(!cache.has(record.localPointCloud))cache.set(record.localPointCloud,fetch(record.localPointCloud).then(r=>{if(!r.ok)throw Error('Point asset unavailable');return r.arrayBuffer();}).catch(err=>{cache.delete(record.localPointCloud);throw err;}));
 const data=new Float32Array(await cache.get(record.localPointCloud));if(data.length%6!==0)throw Error('Invalid point buffer');
 const p=new Float32Array(data.length/2),c=new Float32Array(data.length/2);for(let i=0;i<data.length/6;i++){p.set(data.subarray(i*6,i*6+3),i*3);const color=new THREE.Color().setRGB(data[i*6+3],data[i*6+4],data[i*6+5],THREE.SRGBColorSpace);c.set([color.r,color.g,color.b],i*3);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('color',new THREE.BufferAttribute(c,3));g.computeBoundingBox();const size=g.boundingBox.getSize(new THREE.Vector3()),center=g.boundingBox.getCenter(new THREE.Vector3());g.translate(-center.x,-center.y,-center.z);g.scale(...Array(3).fill(3/Math.max(size.x,size.y,size.z)));return g;
}

export function createPoints(geometry,{color='#dce4c5',size=1.35,textureColor=.25,motion=true,density=.34}={}){
 const n=geometry.getAttribute('position').count,random=new Float32Array(n*3),phase=new Float32Array(n);
 for(let i=0;i<n;i++){random[i*3]=Math.sin(i*127.1)*3;random[i*3+1]=Math.cos(i*311.7)*2;random[i*3+2]=Math.sin(i*74.7)*3;phase[i]=(i*.6180339887)%1;}
 geometry.setAttribute('aScatter',new THREE.BufferAttribute(random,3));geometry.setAttribute('aPhase',new THREE.BufferAttribute(phase,1));
 if(!geometry.getAttribute('color')){const c=new Float32Array(n*3);c.fill(1);geometry.setAttribute('color',new THREE.BufferAttribute(c,3));}
 const material=new THREE.ShaderMaterial({transparent:true,depthWrite:false,vertexColors:true,uniforms:{uTime:{value:0},uScatter:{value:0},uDrag:{value:new THREE.Vector3()},uSize:{value:size},uDensity:{value:density},uColor:{value:new THREE.Color(color)},uTexture:{value:textureColor},uMotion:{value:motion?.012:0},uOpacity:{value:1}},vertexShader:`attribute vec3 aScatter;attribute float aPhase;uniform float uTime;uniform float uScatter;uniform vec3 uDrag;uniform float uSize;uniform float uMotion;varying vec3 vColor;varying float vPhase;void main(){vColor=color;vPhase=aPhase;vec3 p=position+aScatter*uScatter+uDrag*(.06+.94*pow(aPhase,2.3));p+=sin(uTime*.65+aPhase*6.283)*uMotion;vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;gl_PointSize=clamp(uSize*(8./max(1.,-mv.z)),.65,5.);}`,fragmentShader:`uniform vec3 uColor;uniform float uTexture;uniform float uOpacity;uniform float uDensity;varying vec3 vColor;varying float vPhase;void main(){float d=length(gl_PointCoord-.5);if(d>.5||vPhase>uDensity)discard;float alpha=(1.-smoothstep(.2,.5,d))*uOpacity;gl_FragColor=vec4(mix(uColor,vColor,uTexture),alpha);#include <tonemapping_fragment>\n#include <colorspace_fragment>}`.replace(';#include',';\n#include')});
 return new THREE.Points(geometry,material);
}

export function schematicGeometry(shape,index=0){
 const p=[],count=6000;for(let i=0;i<count;i++){const a=i*2.3999632297,t=(i+.5)/count,z=1-2*t,r=Math.sqrt(Math.max(0,1-z*z));let x=Math.cos(a)*r,y=z,b=Math.sin(a)*r;
  if(shape==='root'){y=z*1.5;x=Math.sin(z*6+index)*.12+Math.cos(a)*(.1+(1-z)*.12);b=Math.sin(a)*.16;}
  else if(shape==='flower'){const radius=.3+.8*Math.pow(Math.abs(Math.sin(a*8)),.5);x=Math.cos(a)*radius*Math.sqrt(t);b=Math.sin(a)*radius*Math.sqrt(t);y=z*.13+.1*Math.cos(a*5);}
  else if(shape==='peel'){const angle=t*Math.PI*1.7;x=Math.cos(angle)*.85;y=z*.45;b=Math.sin(angle)*.55+Math.sin(a)*.07;}
  else{x*=.65*(1+.07*Math.sin(a*8));b*=.65*(1+.07*Math.sin(a*8));y*=1.1;}
  p.push(x,y,b);
 }
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));return g;
}
