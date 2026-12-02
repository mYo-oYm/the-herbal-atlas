import archive from '../public/data/specimen-archive.json';
import { mountApothecary } from './apothecary-cabinet.js';
import { mountWalkthroughGallery } from './walkthrough-gallery.js';
import { catalog,mountOfficialModel } from './models.js';
import { getLanguage,setLanguage,tr } from './i18n.js';
import './specimen-experience.css';
const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const glassFilterMarkup="<svg class=\"glass-filter-defs\" width=\"0\" height=\"0\" aria-hidden=\"true\"><defs><filter id=\"specimen-grain-refraction\" x=\"0\" y=\"0\" width=\"100%\" height=\"100%\" color-interpolation-filters=\"sRGB\"><feTurbulence type=\"fractalNoise\" baseFrequency=\".24\" numOctaves=\"2\" seed=\"23\" result=\"grain\"/><feDisplacementMap in=\"SourceGraphic\" in2=\"grain\" scale=\"16\" xChannelSelector=\"R\" yChannelSelector=\"G\"/></filter></defs></svg>";
export function mountSpecimenExperience(container,{initialRecordId=null,onHome=()=>{},onRelations=()=>{}}={}){
 let viewer=null,dialog=null,active=null,form=null,modelDisplay='surface',disposed=false,photoToken=0,priorOverflow='',priorPadding='';
 const unlock=()=>{document.body.style.overflow=priorOverflow;document.body.style.paddingRight=priorPadding;};
 const records=archive.records;
 let englishLabels=getLanguage()==='en';
 const requestedVersion=new URLSearchParams(location.search).get('gallery');const galleryVersion=['legacy','open'].includes(requestedVersion)?requestedVersion:(localStorage.getItem('bencao-gallery-version')||'open');const useLegacy=galleryVersion==='legacy';container.dataset.galleryVersion=useLegacy?'legacy':'open';
 const cabinet=(useLegacy?mountApothecary:mountWalkthroughGallery)(container,records,{onOpen:open,onRelations,english:englishLabels});
 const navigation=document.createElement('header');navigation.className='apothecary-nav';navigation.dataset.preserveSource='true';container.append(navigation);
 const turns=document.createElement('div');turns.className='room-turn-controls';turns.innerHTML='<button type="button" data-turn="-1" aria-label="Look left">←</button><span aria-hidden="true">◇</span><button type="button" data-turn="1" aria-label="Look right">→</button>';container.append(turns);turns.querySelectorAll('[data-turn]').forEach(b=>b.addEventListener('click',()=>cabinet.turn(Number(b.dataset.turn))));
 function drawNavigation(){const en=getLanguage()==='en';navigation.innerHTML=`<a class="room-brand" href="#home">${en?'BENCAO':'本草之间'}</a><nav aria-label="${en?'Archive directory':'档案目录'}">${[['home','','首页','Home'],['explore','','标本馆','Herbarium'],['reorganize','','知识星图','Relations'],['map','','来源地图','Origins'],['about','','关于','About']].map(([id,n,zh,label])=>`<a href="#${id}" ${id==='explore'?'aria-current="page"':''}><span>${en?label:zh}</span></a>`).join('')}</nav><div class="room-nav-tools"><select class="room-version-select" aria-label="${en?'Herbarium version':'标本馆版本'}"><option value="open" ${!useLegacy?'selected':''}>${en?'Open gallery · New':'开放展场 · 新版'}</option><option value="legacy" ${useLegacy?'selected':''}>${en?'Original cabinet':'围合药阁 · 旧版'}</option></select><a href="#structure" aria-label="${en?'Design studio':'设计工作台'}" class="room-studio">↗</a><button type="button" class="room-label-toggle" aria-label="${englishLabels?'切换中文 / Chinese':'Show English labels'}" aria-pressed="${englishLabels}">${englishLabels?'中':'EN'}</button></div>`;navigation.querySelector('.room-version-select').addEventListener('change',e=>{const version=e.target.value;localStorage.setItem('bencao-gallery-version',version);const url=new URL(location.href);url.searchParams.set('gallery',version);location.assign(url.href);});navigation.querySelector('button').addEventListener('click',()=>{englishLabels=!englishLabels;setLanguage(englishLabels?'en':'zh');document.documentElement.lang=englishLabels?'en':'zh-CN';cabinet.setEnglish(englishLabels);drawNavigation();});}
 drawNavigation();
 const word=(zh,en)=>getLanguage()==='en'?en:zh;
 const formName=f=>({plant:word('原植物','Source plant'),dry:word('干燥形态','Dried material'),slice:word('切片 · 饮片','Prepared form')})[f];
 function modelModeControls(){return `<div class="sheet-model-modes" role="group" aria-label="${word('3D显示方式','3D display mode')}">${[['surface','贴图实体','Textured'],['solid','无贴图','Solid'],['points','点云','Points']].map(([mode,zh,en])=>`<button type="button" data-sheet="model-mode" data-mode="${mode}" aria-pressed="${modelDisplay===mode}">${word(zh,en)}</button>`).join('')}</div>`;}
 const fields=()=>getLanguage()==='en'?active.en:active.zh;
 function close(){if(!dialog)return;viewer?.dispose();viewer=null;photoToken++;const old=dialog;dialog=null;old.close();old.remove();unlock();cabinet.close();}
 function open(record,{origin}={}){if(disposed)return;active=record;form=record.defaultForm;modelDisplay='surface';priorOverflow=document.body.style.overflow;priorPadding=document.body.style.paddingRight;const gutter=innerWidth-document.documentElement.clientWidth;document.body.style.overflow='hidden';if(gutter)document.body.style.paddingRight=gutter+'px';dialog=document.createElement('dialog');dialog.className='specimen-sheet-dialog';dialog.setAttribute('aria-label',word(record.name+' · 标本档案',record.en.pinyin+' · Specimen record'));if(origin){dialog.style.setProperty('--sheet-origin-x',(origin.left+origin.width/2-innerWidth/2)+'px');dialog.style.setProperty('--sheet-origin-y',(origin.top+origin.height/2-innerHeight/2)+'px');}document.body.append(dialog);dialog.addEventListener('click',onSheetAction);dialog.addEventListener('animationend',e=>{if(e.target===dialog)dialog.classList.add('sheet-settled');});dialog.addEventListener('cancel',e=>{e.preventDefault();close();});dialog.addEventListener('click',e=>{if(e.target===dialog)close();});draw();dialog.showModal();}
 function draw(){
  if(!dialog)return;viewer?.dispose();viewer=null;const f=fields(),english=getLanguage()==='en',sourceForm=active.forms[form],isModel=sourceForm.kind==='model';
  document.documentElement.lang=english?'en':'zh-CN';document.documentElement.dataset.language=english?'en':'zh';dialog.classList.toggle('has-real-model',isModel);dialog.lang=english?'en':'zh-CN';dialog.setAttribute('aria-label',english?active.en.pinyin+' · Specimen record':active.name+' · 标本档案');dialog.dataset.preserveSource='true';dialog.dataset.sourceId=active.id;dialog.dataset.form=form;
  const rawTitle=tr(active.name),heading=english?(active.commonNameEn||(rawTitle===active.name?f.pinyin:rawTitle)):active.name;
  dialog.innerHTML=`${isModel?glassFilterMarkup:''}<article class="specimen-sheet"><div class="sheet-double-rule"><header class="sheet-header"><div class="sheet-name" data-preserve-source lang="zh-Hant"><h1 style="--sheet-name-size:${Math.min(37,Math.floor(112/Array.from(active.name).length))}px">${escape(active.name)}</h1></div><div class="sheet-identification"><div class="sheet-top-line"><span>${escape(heading)}</span><div class="sheet-actions"><button type="button" data-sheet="language" data-lang="zh" aria-pressed="${!english}">中</button><span>/</span><button type="button" data-sheet="language" data-lang="en" aria-pressed="${english}">EN</button><button type="button" class="sheet-close" data-sheet="close" aria-label="${word('关闭标本档案','Close specimen record')}">×</button></div></div><div class="sheet-latin" data-preserve-source>${escape(f.latin)}</div><div class="sheet-header-facts"><span>${word('拼音','Pinyin')}：<i data-preserve-source>${escape(f.pinyin||'—')}</i></span><span>${word('药用部位','Part used')}：${escape(f.part||word('原站未著录','Not recorded'))}</span></div>${f.nature||f.meridians?`<div class="sheet-property-line"><span>${word('性味','Nature & flavors')}：${escape(f.nature||'—')}</span><span>${word('归经','Meridian affinity')}：${escape(f.meridians||'—')}</span></div>`:''}</div></header><div class="sheet-source-line"><span data-preserve-source>${escape(f.scientific||'—')}</span><span>${escape(active.id)}</span></div><section class="sheet-stage"><div class="sheet-stage-top"><nav class="sheet-form-tabs" aria-label="${word('标本形态','Specimen forms')}">${['plant','dry','slice'].map((key,i)=>`<button type="button" data-sheet="form" data-form="${key}" aria-pressed="${form===key}" class="${form===key?'active':''}"><span>${formName(key)}</span></button>`).join('')}</nav>${isModel?modelModeControls():''}<span class="sheet-media-kind">${isModel?'3D':word('Placeholder · 占位图','Placeholder · Image')}</span></div><div id="sheet-media" class="sheet-media"></div><div id="sheet-media-caption" class="sheet-media-caption"></div></section><section class="sheet-annotations"><dl class="sheet-facts"><div><dt>${word('科属','Family')}</dt><dd data-preserve-source>${escape(f.family||word('原站未著录','Not recorded'))}</dd></div><div><dt>${word('采集来源','Collection origin')}</dt><dd>${escape(f.origin||word('原站未著录','Not recorded'))}</dd></div>${f.synonym?`<div><dt>${word('别名','Synonym')}</dt><dd data-preserve-source>${escape(f.synonym)}</dd></div>`:''}</dl>${f.traditional?`<div class="sheet-traditional"><span>${word('传统文献记载','Traditional textual record')}</span><p data-preserve-source>${escape(f.traditional)}</p><small data-preserve-source>${escape((f.traditionalCitations||[]).join(' · '))}</small></div>`:''}</section><footer class="sheet-colophon"><div><a href="${escape(active.sourceUrl)}" target="_blank" rel="noopener noreferrer">${word('香港卫生署 · 数码中药标本馆','Department of Health · Digital Herbarium')} ↗</a>${active.supplemental?`<a class="sheet-supplement-link" href="${escape(active.supplemental.url)}" target="_blank" rel="noopener noreferrer">${active.supplemental.formOnly?word('加工形态参考：理大','Processed-form reference: PolyU'):word('性味、归经与参考图：理大','Properties & reference image: PolyU')} ↗</a>`:''}<small>${word('传统功效按文献著录，不等同临床证实。','Traditional uses are attributed records, not clinical confirmation.')}</small></div><button type="button" data-sheet="home">${word('返回云境','Return to orbit')} ↗</button></footer></div></article>`;
  mountMedia(sourceForm);
 }
 function onSheetAction(event){
  if(!dialog)return;const b=event.target.closest('[data-sheet]');if(!b||!dialog.contains(b))return;
  const action=b.dataset.sheet;
  if(action==='close')close();
  else if(action==='home'){close();onHome();}
  else if(action==='language'){const scroll=dialog.scrollTop;setLanguage(b.dataset.lang);englishLabels=b.dataset.lang==='en';cabinet.setEnglish(englishLabels);drawNavigation();draw();dialog.scrollTop=scroll;}
  else if(action==='model-mode'){modelDisplay=b.dataset.mode;viewer?.setDisplay(modelDisplay);dialog.querySelectorAll('[data-sheet="model-mode"]').forEach(v=>v.setAttribute('aria-pressed',String(v.dataset.mode===modelDisplay)));}
  else if(action==='form')switchForm(b.dataset.form);
 }
 function switchForm(next){
  if(next===form)return;
  const scroll=dialog.scrollTop;
  // Enter once per drawer. Changing the material of the content must not restart entry.
  dialog.classList.add('sheet-settled');
  if(!dialog.style.height)dialog.style.height=dialog.getBoundingClientRect().height+'px';
  viewer?.dispose();viewer=null;photoToken++;
  form=next;const resource=active.forms[form],isModel=resource.kind==='model';
  if(isModel&&!dialog.querySelector('.glass-filter-defs'))dialog.insertAdjacentHTML('afterbegin',glassFilterMarkup);
  if(!isModel)dialog.querySelector('.glass-filter-defs')?.remove();
  dialog.classList.toggle('has-real-model',isModel);dialog.dataset.form=form;
  for(const b of dialog.querySelectorAll('[data-sheet="form"]')){const selected=b.dataset.form===form;b.classList.toggle('active',selected);b.setAttribute('aria-pressed',String(selected));}
  dialog.querySelector('.sheet-model-modes')?.remove();const kind=dialog.querySelector('.sheet-media-kind');
  if(isModel)kind.insertAdjacentHTML('beforebegin',modelModeControls());
  kind.textContent=isModel?'3D':word('Placeholder · 占位图','Placeholder · Image');
  const media=dialog.querySelector('#sheet-media');media.replaceChildren();
  for(const key of ['modelState','renderMode','pointCount','sourceFile','viewOverflow','projectedBounds','imageState'])delete media.dataset[key];
  mountMedia(resource);dialog.scrollTop=scroll;
 }
 function mountMedia(resource){
  const media=dialog.querySelector('#sheet-media'),caption=dialog.querySelector('#sheet-media-caption'),token=++photoToken;
  media.dataset.form=form;media.dataset.placeholder=String(resource.kind!=='model');media.dataset.sourceId=resource.sourceId||active.id;
  if(resource.kind==='model'){
   const record=catalog.items.find(m=>m.id===resource.modelId);media.dataset.mediaKind='model';viewer=mountOfficialModel(media,record,{display:modelDisplay,overflow:true});caption.innerHTML=`<span>${word(form==='slice'?'摄影测量标本 · 原站饮片类别':'摄影测量标本 · 原药材',form==='slice'?'Photogrammetric specimen · Source category: prepared material':'Photogrammetric specimen · Dried material')}</span><span>${word('拖动旋转 · 滚轮缩放','Drag to rotate · Scroll to zoom')}</span>`;
  }else{
   const reference=resource.kind==='unavailable',photo=resource.image||resource.referenceImage;media.dataset.mediaKind=reference?'reference-image':'image';
   if(photo){
    const img=document.createElement('img');img.className='sheet-specimen-photo'+(reference?' reference-photo':'');img.alt=photo.alt;img.decoding='async';img.onload=()=>{if(token===photoToken)media.dataset.imageState='loaded';};img.onerror=()=>{if(token!==photoToken)return;media.dataset.imageState='error';img.hidden=true;const p=document.createElement('p');p.className='sheet-image-error';p.textContent=word('影像暂时未能载入，可打开下方原始来源。','The image could not be loaded. Open the original source below.');media.append(p);};media.dataset.imageState='loading';img.src=photo.src;media.append(img);
   }
   const note=photo?.externalSpeciesReference?word('物种参考实拍 · 非同一馆藏实物','Species reference photograph · A different physical specimen'):photo?.referenceType==='decoction-material-gallery'?word('理大饮片／药材外观参考 · 不假定为同一实物或切制状态','PolyU prepared/material gallery reference · Accession and cutting state may differ'):reference?(resource.availability==='not-applicable'?word('非植物来源 · 原植物形态不适用；显示已核实标本的参考影像。','Non-plant source. A plant form does not apply; the recorded specimen is shown for reference.'):word('尚未核实此形态的对应影像；当前显示原站已收录标本的参考图。','A corresponding image for this form has not been verified. The recorded specimen is shown for reference.')):word('原始标本影像','Source specimen photograph');
   caption.innerHTML=`<span><strong class="sheet-placeholder-label">${word('Placeholder／占位图 · 此形态暂无真实源 3D','Placeholder · No real-source 3D for this form')}</strong>${escape(note)}</span>${photo?`<a href="${escape(photo.sourceUrl)}" target="_blank" rel="noopener noreferrer">${escape(photo.sourceId)} ↗</a>`:''}${photo?.credit?`<small class="sheet-photo-credit"><a href="${escape(photo.sourceUrl)}" target="_blank" rel="noopener noreferrer">${escape(photo.credit)}</a> · <a href="${escape(photo.licenseURL)}" target="_blank" rel="noopener noreferrer">${escape(photo.license)}</a></small>`:''}`;
  }
 }
 if(initialRecordId)requestAnimationFrame(()=>cabinet.openById(initialRecordId));
 return {dispose(){disposed=true;viewer?.dispose();photoToken++;if(dialog){dialog.close();dialog.remove();dialog=null;unlock();}navigation.remove();turns.remove();cabinet.dispose();}};
}
