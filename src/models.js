import {tr} from './i18n.js';
import catalog from '../public/data/dhcm-catalog.json';
export { catalog };
export const installedModels=catalog.items.filter(m=>m.localModel);
export const modelForHerb=id=>installedModels.find(m=>m.herbId===id);

// Import the actual model renderer only when a real asset is opened.
export function mountOfficialModel(container,record,options={}){
 let disposed=false,viewer=null,pendingDisplay=options.display;
 container.innerHTML='<div class="model-loading" role="status"><span class="loading-line"></span><strong>'+tr('正在载入真实标本…')+'</strong><small>原始摄影测量模型 · 本地 GLB</small></div>';
 container.dataset.modelState='loading';
 import('./model-viewer.js').then(({createModelViewer})=>{
  if(!disposed)viewer=createModelViewer(container,record,{...options,display:pendingDisplay});
 }).catch(()=>{if(!disposed){container.dataset.modelState='error';container.innerHTML='<div class="model-loading" role="alert">查看器加载失败，请刷新重试。</div>';}});
 return {setDisplay(mode){pendingDisplay=mode;viewer?.setDisplay(mode);},dispose(){disposed=true;viewer?.dispose();},reset(){viewer?.reset();},zoom(d){viewer?.zoom(d);}};
}
