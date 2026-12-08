
import {dc} from './bank-dc.js';
import {ac} from './bank-ac.js';
import {topics} from './topics.js';
import {primaryReference} from './coverage.js';
export const families = [...dc,...ac].map((family,i)=>{
 const id=family.topic+'-'+(i+1);
 const reference=primaryReference(topics.find(topic=>topic.id===family.topic),i);
 return {...family,id,reference,variants:family.variants.map((question,j)=>({
  ...question, id:id+'-'+(j+1),family:id,topic:family.topic,
  level:['Foundation','Application','Exam-style','Exam-style'][j],
  calculation:question.calculation ?? ['number','polar','rect'].includes(question.answer.type),
  reference
 }))};
});
export const questions=families.flatMap(f=>f.variants);
export const byId=Object.fromEntries(questions.map(q=>[q.id,q]));

