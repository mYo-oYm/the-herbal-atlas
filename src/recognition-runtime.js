import {learningRuntime,prepareLearningCanvas} from './learning-runtime.js';
export const recognitionModelId='tm-web-20261202';
let pendingModel;
export async function loadRecognitionModel(){
 if(!pendingModel)pendingModel=learningRuntime().then(async({tm})=>{
  const model=await tm.load('/models/learning/tm-web-20261202/model.json','/models/learning/tm-web-20261202/metadata.json');
  if(model.getTotalClasses()!==20)throw Error('Recognition model must contain 20 classes.');
  return model;
 }).catch(error=>{pendingModel=undefined;throw error;});
 return pendingModel;
}
export async function predictRecognitionImage(file){
 if(file.size>8*1024*1024||!file.type.startsWith('image/'))throw Error('请选择 8 MB 内的图片 / Choose an image under 8 MB.');
 const [model,canvas]=await Promise.all([loadRecognitionModel(),prepareLearningCanvas(file)]);
 const results=await model.predict(canvas,false);
 return results.map((result,index)=>({...result,index})).sort((a,b)=>b.probability-a.probability);
}
