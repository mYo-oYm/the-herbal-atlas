// Labels describe measured tendencies or exemplar images; latent units are never assigned invented meanings.
const traits={aspect:[['形体细长','Slender form'],['形体宽展','Broad form']],occupancy:[['轮廓疏展','Open, spreading outline'],['轮廓饱满','Full, compact outline']],compactness:[['轮廓细碎','Fragmented contour'],['轮廓连贯','Continuous contour']],texture:[['纹理较平缓','Subtle surface texture'],['纹理起伏较强','Pronounced surface texture']]};
export function nameShapeGroups(shape,w=(a,b)=>a){return shape.centers.map((center,i)=>{const strongest=center.map((value,j)=>({value,key:shape.fields[j]})).sort((a,b)=>Math.abs(b.value)-Math.abs(a.value)).slice(0,2);return{id:'shape-'+i,label:strongest.map(({key,value})=>w(...traits[key][value>=0?1:0])).join(' · ')};});}
export function describeAxes(view,{mode,records,w=(a,b)=>a}){
 if(mode==='color')return [{negative:w('较暗','Darker'),positive:w('较亮','Lighter')},{negative:w('偏绿','Greener'),positive:w('偏红','Redder')},{negative:w('偏蓝','Bluer'),positive:w('偏黄','Yellower')}];
 return view.axes.map((axis,i)=>{
  if(mode==='shape'){
   const entries=[...(axis.positive||[]),...(axis.negative||[])].filter(x=>traits[x.feature]).sort((a,b)=>Math.abs(b.loading)-Math.abs(a.loading)).slice(0,2);
   const end=sign=>entries.map(x=>w(...traits[x.feature][x.loading*sign>=0?1:0])).join(' · ');
   return{negative:end(-1),positive:end(1)};
  }
  if(['part','family','traditional'].includes(mode)){
   const groups=view.groups.filter(g=>g.count>=2&&!/other|unknown|unclassified/i.test(g.id)).sort((a,b)=>a.xyz[i]-b.xyz[i]);
   if(groups.length>=2&&groups.at(-1).xyz[i]-groups[0].xyz[i]>.025){const end=gs=>w('偏向 ','Toward ')+gs.map(g=>w(g.zh,mode==='family'?g.en.split(' / ')[0]:g.en)).join(' · ');return{negative:end(groups.slice(0,2)),positive:end(groups.slice(-2).reverse())};}
  }
  // Examples are a faithful interpretation of an otherwise uninterpretable learned direction.
  const byId=new Map(records.map(r=>[r.id,r])),sorted=view.records.slice().sort((a,b)=>a.xyz[i]-b.xyz[i]);
  const end=rs=>w('近 ','Like ')+rs.map(r=>{const a=byId.get(r.id);return w(a?.name,a?.nameEn||a?.name);}).join(' · ')+w('的影像',' images');
  return{negative:end(sorted.slice(0,2)),positive:end(sorted.slice(-2).reverse())};
 });
}
export function modelExplanation(embedding,w){return embedding==='base'?{title:w('通用图像观察','General image features'),body:w('MobileNet 预训练基座提取 256 维特征，按通用图像中的轮廓、颜色与纹理模式寻找近邻；没有针对这批中药果实训练。','The pretrained MobileNet backbone extracts 256 features to compare general image patterns, including contours, colors and textures. It was not trained specifically on this herb-fruit dataset.')}: {title:w('果实样本训练后的观察','Fruit-trained image features'),body:w('在同一基座后，用 3,360 张、20 类中药果实／种子图像训练了 64 维特征层，更偏向区分这些类别。它会改变谁与谁相似；用于根、叶等其他药材时尚未验证。','A 64-feature layer after the same backbone was trained on 3,360 images from 20 medicinal fruit/seed classes. It changes which images are neighbors, favoring distinctions learned from those classes. Transfer to roots, leaves and other herbs is unvalidated.')};}
