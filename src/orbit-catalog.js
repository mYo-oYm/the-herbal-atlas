export const getOrbitPool=models=>models.filter(m=>m.localCleanModel&&m.localPointCloud&&m.reviewStatus==='approved');
export function randomOrder(items,random=Math.random){
 const shuffled=[...items];for(let i=shuffled.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[shuffled[i],shuffled[j]]=[shuffled[j],shuffled[i]];}return shuffled;
}
export function createOrbitSession(pool=[],random=Math.random,previous=[]){
 if(new Set(pool.map(m=>m.id)).size!==pool.length)throw Error('Duplicate model IDs in source pool');
 let models=randomOrder(pool,random).slice(0,8);
 // Avoid an unchanged visible order on an explicit shuffle when more than one asset is available.
 if(models.length>1&&models.map(m=>m.id).join(',')===previous.map(m=>m.id).join(','))models=[...models.slice(1),models[0]];
 const placements=models.map(()=>({rotation:random()*Math.PI*2,speed:(.10+random()*.13)*(random()<.5?-1:1),tilt:(random()-.5)*.2}));
 return {models,placements,initial:models.length?Math.floor(random()*models.length):0,poolSize:pool.length};
}
