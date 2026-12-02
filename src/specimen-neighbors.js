// Metadata relationships are separate from the learned image embedding.
// Missing and catch-all categories do not establish a relationship.
const usable=(record,field)=>(record.groups?.[field]||[]).filter(id=>!['other','nonplant','unrecorded','unknown'].includes(id));
const shared=(a,b)=>a.filter(id=>b.includes(id));
// Bundled visual vectors store cosine distance (1 - cosine); saved training results store similarity.
export function cosineNeighborSimilarity(neighbor){
 const value=Number.isFinite(neighbor.similarity)?neighbor.similarity:Number.isFinite(neighbor.distance)?1-neighbor.distance:null;
 return value===null?null:Math.max(-1,Math.min(1,value));
}
export function buildMetadataNeighbors(records,limit=6){
 const traditional=new Map(),taxonomy=new Map();
 for(const record of records){
  const functions=usable(record,'traditional'),genera=usable(record,'genus'),families=usable(record,'family'),functionHits=[],taxonHits=[];
  for(const other of records){
   if(other.id===record.id)continue;
   const otherFunctions=usable(other,'traditional'),common=shared(functions,otherFunctions);
   if(common.length)functionHits.push({id:other.id,shared:common,similarity:common.length/new Set([...functions,...otherFunctions]).size});
   const commonGenera=shared(genera,usable(other,'genus')),commonFamilies=shared(families,usable(other,'family'));
   if(commonGenera.length||commonFamilies.length)taxonHits.push({id:other.id,level:commonGenera.length?'genus':'family',shared:commonGenera.length?commonGenera:commonFamilies});
  }
  functionHits.sort((a,b)=>b.similarity-a.similarity||b.shared.length-a.shared.length||a.id.localeCompare(b.id));
  taxonHits.sort((a,b)=>(a.level==='genus'?0:1)-(b.level==='genus'?0:1)||a.id.localeCompare(b.id));
  traditional.set(record.id,functionHits.slice(0,limit));taxonomy.set(record.id,taxonHits.slice(0,limit));
 }
 return {traditional,taxonomy};
}
