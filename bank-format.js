
export const hypot = Math.hypot;
export const angle = (x,y) => Math.atan2(y,x)*180/Math.PI;
export const exp = Math.exp;
export const round = (x,d=2) => Number(x.toFixed(d));
export const parallel = (...r) => 1/r.reduce((sum,x)=>sum+1/x,0);
export const D = (type,...args) => ({type,args});
export const C = (answer,...alternatives) => ({type:'choice',answer,alternatives});
export const N = (value,unit='',places,required=false) => ({type:'number',value,unit,places,required});
export const T = (...answers) => ({type:'text',answers});
export const P = (x,y) => ({type:'polar',magnitude:hypot(x,y),angle:x||y?angle(x,y):null});
export const R = (m,a) => ({type:'rect',x:m*Math.cos(a*Math.PI/180),y:m*Math.sin(a*Math.PI/180)});
export const K = (label,answer) => ({label,answer});
export function Q(prompt, answer, look, rule, setup, why, options={}) {
 return {prompt,answer,hints:[look,rule,setup],why,...options};
}
export const F = (topic,name,...variants) => ({topic,name,variants});

