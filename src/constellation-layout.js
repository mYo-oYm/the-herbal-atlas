import {spreadPositions} from './constellation-spacing.js';
const hash=s=>[...s].reduce((n,c)=>(Math.imul(n,31)+c.charCodeAt(0))>>>0,17);
export function vectorComposition(records,width=1100,{spread=true}={}){
 const height=900,anchors=records.map(r=>({id:r.id,position:[170+r.xyz[0]*(width-340),150+(1-r.xyz[1])*(height-300)]}));
 const positions=spreadPositions(anchors,{dimensions:2,minDistance:records.length>120?44:62,maxOffset:spread?130:0});
 const nodes=records.map((r,i)=>({id:r.id,x:positions[i][0],y:positions[i][1],anchor:anchors[i].position,z:r.xyz[2],scale:records.length>120?.78:1,angle:(hash(r.id)%9-4)*.8}));
 return{nodes,sections:[],width,height};
}
// Category areas encode exclusive displayed counts. Multi-category membership remains in metadata/trace links.
export function categoryComposition(records,groups,{field,width=1400}={}){
 const buckets=new Map();for(const r of records){const id=r.groups[field]?.find(id=>groups.some(g=>g.id===id))||'__other__';if(!buckets.has(id))buckets.set(id,[]);buckets.get(id).push(r);}
 const clusters=[...buckets].map(([id,rows])=>({id,rows,radius:46+31*Math.sqrt(rows.length),anchor:[rows.reduce((s,r)=>s+r.xyz[0],0)/rows.length*width,rows.reduce((s,r)=>s+1-r.xyz[1],0)/rows.length*1100]})).sort((a,b)=>b.rows.length-a.rows.length),placed=[];
 for(const cluster of clusters){let best=null;for(let k=0;k<14000;k++){const theta=k*2.399963,rad=Math.sqrt(k)*10,x=cluster.anchor[0]+Math.cos(theta)*rad,y=cluster.anchor[1]+Math.sin(theta)*rad;if(placed.every(p=>Math.hypot(p.x-x,p.y-y)>=p.radius+cluster.radius+42)){best={x,y};break;}}Object.assign(cluster,best||{x:placed.reduce((m,p)=>Math.max(m,p.x+p.radius),0)+cluster.radius+42,y:550});placed.push(cluster);}
 const minX=Math.min(...placed.map(c=>c.x-c.radius),0)-100,minY=Math.min(...placed.map(c=>c.y-c.radius),0)-130,nodes=[],sections=[];
 for(const c of placed){c.x-=minX;c.y-=minY;const group=groups.find(g=>g.id===c.id);sections.push({id:c.id,x:c.x,y:c.y,radius:c.radius,count:c.rows.length,label:group?.label||c.id});c.rows.sort((a,b)=>hash(a.id)-hash(b.id)).forEach((r,i)=>{const theta=i*2.399963,rad=Math.sqrt((i+.5)/c.rows.length)*(c.radius-48);nodes.push({id:r.id,x:c.x+Math.cos(theta)*rad,y:c.y+Math.sin(theta)*rad,anchor:c.anchor,z:r.xyz[2],scale:.9,angle:(hash(r.id)%7-3)*.6});});}
 return {nodes,sections,width:Math.max(1400,...sections.map(c=>c.x+c.radius+100)),height:Math.max(1100,...sections.map(c=>c.y+c.radius+130))};
}
