export const walkBounds={minX:-26,maxX:26,minZ:-22,maxZ:32};
export function canStand(x,z,obstacles,bounds=walkBounds){const r=.32;return x>bounds.minX+r&&x<bounds.maxX-r&&z>bounds.minZ+r&&z<bounds.maxZ-r&&!obstacles.some(b=>!b.disabled&&x>b.minX-r&&x<b.maxX+r&&z>b.minZ-r&&z<b.maxZ+r);}
export function walkingPath(start,end,obstacles,bounds=walkBounds){
 const step=.65,cols=Math.ceil((bounds.maxX-bounds.minX)/step),rows=Math.ceil((bounds.maxZ-bounds.minZ)/step),cell=p=>[Math.max(0,Math.min(cols-1,Math.round((p.x-bounds.minX)/step))),Math.max(0,Math.min(rows-1,Math.round((p.z-bounds.minZ)/step)))],point=([x,z])=>({x:bounds.minX+x*step,z:bounds.minZ+z*step}),key=([x,z])=>z*cols+x;
 if(!canStand(end.x,end.z,obstacles,bounds))return[];const a=cell(start),b=cell(end),open=[a],cost=new Map([[key(a),0]]),from=new Map(),visited=new Set();
 while(open.length){open.sort((u,v)=>(cost.get(key(u))+Math.hypot(u[0]-b[0],u[1]-b[1]))-(cost.get(key(v))+Math.hypot(v[0]-b[0],v[1]-b[1])));const u=open.shift(),id=key(u);if(visited.has(id))continue;visited.add(id);if(u[0]===b[0]&&u[1]===b[1]){const route=[end];let c=u;while(key(c)!==key(a)){route.push(point(c));c=from.get(key(c));if(!c)return[];}return route.reverse();}
 for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){const v=[u[0]+dx,u[1]+dz],p=point(v),k=key(v),n=cost.get(id)+1;if(v[0]<0||v[0]>=cols||v[1]<0||v[1]>=rows||visited.has(k)||!canStand(p.x,p.z,obstacles,bounds))continue;if(n<(cost.get(k)??Infinity)){cost.set(k,n);from.set(k,u);open.push(v);}}
 }return[];
}
export function hasLineOfSight(start,end,boxes,ignore=-1){return !boxes.some((b,i)=>{if(i===ignore||b.disabled)return false;let near=0,far=1;for(const [axis,min,max] of [['x',b.minX,b.maxX],['y',b.minY??0,b.maxY??5],['z',b.minZ,b.maxZ]]){const delta=end[axis]-start[axis];if(Math.abs(delta)<1e-8){if(start[axis]<min||start[axis]>max)return false;continue;}let a=(min-start[axis])/delta,c=(max-start[axis])/delta;if(a>c)[a,c]=[c,a];near=Math.max(near,a);far=Math.min(far,c);if(near>far)return false;}return near<.99&&far>.001;});}
export const galleryCenter={x:0,z:7};
export function composeCabinetField(groups){
 const sorted=groups.slice().sort((a,b)=>a.records.length-b.records.length||a.id.localeCompare(b.id)),opening=['phlegm','exterior'].map(id=>sorted.find(g=>g.id===id)).filter(Boolean),ordered=[...opening,...sorted.filter(g=>!opening.includes(g))],bearings=[-55,55,-90,90,-125,125,-153,153,-35,35,-110,110,-15,15,-72,72,0],placed=[];
 for(const [i,zone]of ordered.entries()){const n=zone.records.length,cols=Math.max(2,Math.ceil(Math.sqrt(n*1.35))),rows=Math.ceil(n/cols),width=cols*.5+.16,base=n<4?.95:n<8?.7:.47,height=base+rows*.37,initial=(zone.id==='other'?180:(bearings[i]??i*137.5))*Math.PI/180,baseRadius=zone.id==='heat'?12.6:8.4+Math.sqrt(n)*.65;let chosen=null;
 for(let ring=0;ring<24&&!chosen;ring++)for(const offset of [0,5,-5,10,-10,15,-15]){const theta=initial+offset*Math.PI/180,radius=baseRadius+ring*.45,x=galleryCenter.x+Math.sin(theta)*radius,z=galleryCenter.z-Math.cos(theta)*radius,angle=Math.atan2(galleryCenter.x-x,galleryCenter.z-z),extentX=Math.abs(Math.cos(angle))*width/2+Math.abs(Math.sin(angle))*.43+.4,extentZ=Math.abs(Math.sin(angle))*width/2+Math.abs(Math.cos(angle))*.43+.4;if(placed.every(p=>Math.abs(p.x-x)>p.extentX+extentX||Math.abs(p.z-z)>p.extentZ+extentZ)){chosen={zone,x,z,angle,cols,rows,width,base,height,radius,extentX,extentZ};break;}}
 if(!chosen)throw Error('No walkable radial cabinet placement');placed.push(chosen);}
 return placed;
}
