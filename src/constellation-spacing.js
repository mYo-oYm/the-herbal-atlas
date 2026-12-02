const hash=s=>[...s].reduce((n,c)=>(Math.imul(n,31)+c.charCodeAt(0))>>>0,17);
// Bounded circular / spherical display offsets. Original vectors and neighbor metrics are untouched.
export function spreadPositions(rows,{dimensions=3,minDistance=.48,maxOffset=1.45,iterations=100}={}){
 const anchors=rows.map(r=>r.position.slice()),positions=anchors.map(p=>p.slice());if(!maxOffset)return positions;
 for(let pass=0;pass<iterations;pass++){
  for(let i=0;i<rows.length;i++)for(let j=i+1;j<rows.length;j++){
   let delta=positions[j].map((x,k)=>x-positions[i][k]),distance=Math.hypot(...delta);
   if(distance>=minDistance)continue;
   if(distance<.0001){const angle=(hash(rows[i].id+'/'+rows[j].id)%65536)/65536*Math.PI*2;delta=dimensions===3?[Math.cos(angle),Math.sin(angle),Math.cos(angle*1.79)]:[Math.cos(angle),Math.sin(angle)];distance=Math.hypot(...delta);delta=delta.map(x=>x/distance*.001);distance=.001;}
   const force=(minDistance-distance)*.25;for(let k=0;k<dimensions;k++){positions[i][k]-=delta[k]/distance*force;positions[j][k]+=delta[k]/distance*force;}
  }
  const drift=Array.from({length:dimensions},(_,k)=>positions.reduce((s,p,i)=>s+p[k]-anchors[i][k],0)/Math.max(1,rows.length));
  positions.forEach((p,i)=>{for(let k=0;k<dimensions;k++)p[k]-=drift[k];const offset=p.map((x,k)=>x-anchors[i][k]),d=Math.hypot(...offset);if(d>maxOffset)for(let k=0;k<dimensions;k++)p[k]=anchors[i][k]+offset[k]/d*maxOffset;});
 }
 return positions;
}
