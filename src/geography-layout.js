// Screen-space perimeter labels; independent of selection, zoom and map pitch.
const hash=s=>[...s].reduce((n,c)=>(Math.imul(n,31)+c.charCodeAt(0))>>>0,7);
export function layoutPeripheralLabels(records,width,height){
 const compact=records.length>30||width<500,cw=compact?56:72,ch=compact?60:80,gap=compact?65:86;
 const sorted=[...records].sort((a,b)=>Math.atan2(a.coordinate[1]-35,a.coordinate[0]-104)-Math.atan2(b.coordinate[1]-35,b.coordinate[0]-104)||a.id.localeCompare(b.id));
 const output=new Map();let cursor=0;
 for(let ring=0;cursor<sorted.length;ring++){
  const inset=ring*(cw+14),left=cw/2+10+inset,right=width-cw/2-10-inset,top=ch/2+14+ring*(ch+14),bottom=height-ch/2-18-ring*(ch+14),slots=[];
  if(right<=left||bottom<=top)break;
  for(let x=left;x<=right;x+=gap)slots.push([x,top,0,-1]);
  for(let y=top+ch+16;y<bottom-ch;y+=ch+12)slots.push([right,y,1,0]);
  for(let x=right-gap;x>=left;x-=gap){if(ring===0&&(x<180||x>width-95))continue;slots.push([x,bottom,0,1]);}
  for(let y=bottom-ch-12;y>top+ch;y-=ch+12)slots.push([left,y,-1,0]);
  if(!slots.length)break;
  // Reserve the lower-left vertical legend, including jitter and thumbnail extents.
  for(let i=slots.length-1;i>=0;i--){const [x,y]=slots[i];if(x-cw/2-18<(width<500?120:145)&&y+ch/2+18>height-220)slots.splice(i,1);}
  if(!slots.length)break;const take=Math.min(slots.length,sorted.length-cursor);
  for(let j=0;j<take;j++){const r=sorted[cursor++],slot=slots[Math.floor(j*slots.length/take)],seed=hash(r.id);const wave=ring===0?seed%29-14:seed%9-4;let x=Math.max(cw/2+6,Math.min(width-cw/2-6,slot[0]+(slot[2]?wave:seed%7-3))),y=Math.max(ch/2+6,Math.min(height-ch/2-6,slot[1]+(slot[3]?wave:(seed>>>4)%7-3)));for(let tries=0;tries<12&&[...output.values()].some(p=>Math.abs(x-p.x)<(cw+p.width)/2+2&&Math.abs(y-p.y)<(ch+p.height)/2+2);tries++){if(slot[2])y=Math.min(height-ch/2-6,y+4);else x=Math.min(width-cw/2-6,x+4);}output.set(r.id,{x,y,width:cw,height:ch,ring});}
 }
 // Very large result sets keep every record accessible in additional edge tracks.
 for(;cursor<sorted.length;cursor++){const r=sorted[cursor],side=cursor%2;output.set(r.id,{x:side?width-cw/2-12:cw/2+12,y:70+(Math.floor(cursor/2)*67)%(height-150),width:cw,height:ch,ring:99});}
 return output;
}
