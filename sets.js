
import {questions} from './bank.js';
import {topics} from './topics.js';
export const isChoice=q=>q.answer.type==='choice';
export function shuffle(items,random=Math.random) {
 const result=[...items];
 for(let i=result.length-1;i>0;i--){
  const j=Math.floor(random()*(i+1));
  [result[i],result[j]]=[result[j],result[i]];
 }
 return result;
}
export function mixed(count,share,scope=topics.map(t=>t.id),random=Math.random) {
 const eligible=questions.filter(q=>scope.includes(q.topic));
 count=Math.min(count,eligible.length);
 const groups=scope.map(topic=>({topic,pool:shuffle(eligible.filter(q=>q.topic===topic),random),size:0}));
 // Allocate one slot to each topic before adding the dedicated conversion weight.
 for(const group of shuffle(groups,random).slice(0,count))group.size=1;
 let remaining=count-groups.reduce((n,g)=>n+g.size,0);
 const phasors=groups.find(g=>g.topic==='phasors');
 if(phasors) {
  const extra=Math.min(remaining,3,phasors.pool.length-phasors.size);
  phasors.size+=extra;
  remaining-=extra;
 }
 while(remaining){
  for(const g of shuffle(groups,random)) if(remaining&&g.size<g.pool.length){g.size++;remaining--;}
 }
 const stats=groups.map(g=>{
  const choices=g.pool.filter(isChoice),written=g.pool.filter(q=>!isChoice(q));
  const min=Math.max(0,g.size-written.length),max=Math.min(g.size,choices.length);
  return {...g,choices,written,min,max,assigned:min};
 });
 const low=stats.reduce((n,g)=>n+g.min,0),high=stats.reduce((n,g)=>n+g.max,0);
 const target=Math.max(low,Math.min(high,Math.round(count*share/100)));
 for(let needed=target-low;needed>0;needed--){
  const available=stats.filter(g=>g.assigned<g.max);
  available.sort((a,b)=>(a.assigned+1)/a.size-(b.assigned+1)/b.size);
  available[0].assigned++;
 }
 return shuffle(stats.flatMap(g=>[
  ...g.choices.slice(0,g.assigned),...g.written.slice(0,g.size-g.assigned)
 ]),random);
}
export function newSession(mode,queue) {
 return {mode,queue:queue.map(q=>q.id),index:0,entries:{},done:false,created:Date.now()};
}

