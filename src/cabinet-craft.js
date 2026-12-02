import * as THREE from 'three';
const seeded=i=>{const v=Math.sin(i*127.1+311.7)*43758.5453;return v-Math.floor(v);};
export function roundedBox(w,h,d,r=.025){
 r=Math.min(r,w*.24,h*.24,d*.24);
 const s=new THREE.Shape(),x=-w/2,y=-h/2;s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+h-r);s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);s.lineTo(x+r,y+h);s.quadraticCurveTo(x,y+h,x,y+h-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);
 const g=new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelSize:r*.5,bevelThickness:r*.5,bevelSegments:2,steps:1,curveSegments:3});g.translate(0,0,-d/2);return g;
}
export function paperLabel(name,i){
 const c=document.createElement('canvas');c.width=128;c.height=384;const x=c.getContext('2d');
 const b=x.createLinearGradient(0,0,128,384);b.addColorStop(0,'#b9a383');b.addColorStop(.3,'#c9b594');b.addColorStop(1,'#ac9675');x.fillStyle=b;
 x.beginPath();x.moveTo(11,9);x.lineTo(113,6);x.lineTo(119,102);x.lineTo(115,205);x.lineTo(120,318);x.lineTo(109,374);x.lineTo(18,377);x.lineTo(8,353);x.lineTo(12,225);x.lineTo(7,102);x.closePath();x.fill();
 for(let n=0;n<1100;n++){const a=seeded(i*1000+n);x.fillStyle=n%4?'rgba(53,35,19,.035)':'rgba(244,232,200,.12)';x.fillRect(a*128,seeded(n+i*13)*384,1+seeded(n+4)*3,.4+seeded(n+9)*2);}
 const chars=Array.from(name.trim()),font=Math.min(72,Math.floor(322/chars.length));x.fillStyle='#302c25';x.textAlign='center';x.textBaseline='middle';x.font=`${font}px "STKaiti","Kaiti SC","Songti SC",serif`;
 const dy=font*1.12,start=192-(chars.length-1)*dy/2;chars.forEach((c,j)=>{x.save();x.translate(63+seeded(i+j)*3-1.5,start+j*dy);x.rotate((seeded(i*11+j)-.5)*.035);x.fillText(c,0,0);x.restore();});
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;
}

