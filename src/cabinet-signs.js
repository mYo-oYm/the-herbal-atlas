import * as THREE from 'three';
export const signTypography={chineseFont:'Slidefu Cabinet',chineseSize:128,chineseAdvance:140,phraseGap:44,padding:64,height:256,pixelsPerMeter:448,englishSize:80,englishLineHeight:96};
export async function loadCabinetSignFonts(){const [face]=await Promise.all([document.fonts.load('128px "Slidefu Cabinet"'),document.fonts.load('80px "Bencao Text"')]);if(!face.length||face.some(f=>f.status!=='loaded'))throw Error('Requested Slidefu font failed to load');}
export function createCabinetSign(text,{english=false}={}){
 const cfg=signTypography,c=document.createElement('canvas'),probe=document.createElement('canvas').getContext('2d');let lines=[],tokens=[],contentWidth;
 if(english){probe.font=`${cfg.englishSize}px "Bencao Text",Georgia,serif`;let line='';for(const word of text.split(/\s+/)){const next=line?line+' '+word:word;if(probe.measureText(next).width>1120&&line){lines.push(line);line=word;}else line=next;}if(line)lines.push(line);contentWidth=Math.max(...lines.map(l=>probe.measureText(l).width),200);}
 else{for(const [i,phrase]of text.split(/\s*\/\s*/).entries()){if(i)tokens.push({gap:cfg.phraseGap});for(const char of Array.from(phrase.replace(/\s/g,'')))tokens.push({char});}contentWidth=tokens.reduce((s,t)=>s+(t.gap||cfg.chineseAdvance),0);}
 c.width=Math.ceil(contentWidth+cfg.padding*2);c.height=cfg.height;const x=c.getContext('2d');x.fillStyle='#e9dfc6';x.fillRect(0,0,c.width,c.height);x.strokeStyle='#998a6940';x.lineWidth=2;x.strokeRect(9,9,c.width-18,c.height-18);x.fillStyle='#34492d';x.textAlign='center';x.textBaseline='alphabetic';
 const baseline=english?158:171;
 if(english){x.font=`${cfg.englishSize}px "Bencao Text",Georgia,serif`;const first=baseline-(lines.length-1)*cfg.englishLineHeight/2;lines.forEach((line,i)=>x.fillText(line,c.width/2,first+i*cfg.englishLineHeight));}
 else{x.font=`${cfg.chineseSize}px "${cfg.chineseFont}"`;let cursor=cfg.padding;for(const token of tokens){if(token.gap){cursor+=token.gap;continue;}x.fillText(token.char,cursor+cfg.chineseAdvance/2,baseline);cursor+=cfg.chineseAdvance;}}
 const texture=new THREE.CanvasTexture(c);texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=8;return{texture,width:c.width/cfg.pixelsPerMeter,height:c.height/cfg.pixelsPerMeter,metrics:{font:english?'Bencao Text':cfg.chineseFont,fontSize:english?cfg.englishSize:cfg.chineseSize,baseline,advance:english?null:cfg.chineseAdvance,pixelsPerMeter:cfg.pixelsPerMeter,squeezed:false}};
}
