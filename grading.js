
const prefixes={p:1e-12,n:1e-9,u:1e-6,m:1e-3,k:1e3,M:1e6,G:1e9};
const bases=['Ω','Hz','Ah','Wh','VA','var','V','A','F','H','W','J','C','S','s','°','h'];
const normalizeSigns = s => String(s??'').trim().replace(/[−–]/g,'-');
const cleanUnit = s => s.normalize('NFKC').replace(/\s+/g,'').replace(/[µμ]/g,'u')
 .replace(/ohms?/gi,'Ω').replace(/degrees?|deg/i,'°').replace(/vars$/i,'var')
 .replace(/^(?:(?:sec(?:ond)?s?))$/i,'s').replace(/^hours?$/i,'h');
function parseUnit(text) {
 const unit=cleanUnit(text);
 if(bases.includes(unit)) return {unit,base:unit,scale:1};
 const prefix=unit[0],base=unit.slice(1);
 if(Object.hasOwn(prefixes,prefix)&&bases.includes(base)&&!['°','h'].includes(base)) return {unit,base,scale:prefixes[prefix]};
 return null;
}
const digit='[+-]?(?:\\d+(?:[.,]\\d+)?|[.,]\\d+)(?:[eE][+-]?\\d+)?';
const notation=new RegExp('^('+digit+')(?:\\s*(?:[×*x]\\s*10\\s*\\^?\\s*([+-]?\\d+)|/\\s*('+digit+')))?\\s*(.*)$','u');
function valueAndUnit(input) {
 const original=normalizeSigns(input).replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺]+/g,part=>
  '^'+[...part].map(c=>'0123456789-+'['⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺'.indexOf(c)]).join(''));
 // Treat commas in standard thousands groups as separators. Smaller values such as 0,020 use a decimal comma.
 const cleaned=original.replace(/^[+-]?[1-9]\d{0,2}(?:[, \u202F]\d{3})+(?=\s|[.a-zA-ZµμΩΩ°]|$)/,part=>part.replace(/[, \u202F]/g,''));
 const match=cleaned.match(notation);
 if(!match)return null;
 const toNumber=s=>Number(s.replace(',','.'));
 let value=toNumber(match[1]);
 if(match[2]!==undefined)value*=10**Number(match[2]);
 if(match[3]!==undefined)value/=toNumber(match[3]);
 return Number.isFinite(value)?{value,unit:match[4].trim()}:null;
}
const verdict=(ok,message='')=>({ok,message});
const near=(a,b,t)=>Math.abs(a-b)<=t+1e-12;
const normalizeText=s=>normalizeSigns(s).toLowerCase().replace(/[.!?]+$/,'').replace(/\s+/g,' ');
export function grade(answer,input) {
 if(answer.type==='choice') return verdict(input===answer.answer);
 if(answer.type==='text') return verdict(answer.answers.some(x=>normalizeText(x)===normalizeText(input)));
 if(answer.type==='number') {
  const actual=valueAndUnit(input);
  if(!actual)return verdict(false,'Enter a number, with its unit where applicable.');
  const expectedUnit=answer.unit?parseUnit(answer.unit):null;
  const actualUnit=actual.unit?parseUnit(actual.unit):null;
  if(expectedUnit&&(!actualUnit||actualUnit.base!==expectedUnit.base))return verdict(false,'Check the unit. Include a compatible unit with the number.');
  if(!expectedUnit&&actual.unit)return verdict(false,'This result is a number without a unit.');
  if(answer.required&&expectedUnit.unit!==actualUnit.unit)return verdict(false,'Use '+answer.unit+' for this question. The requested unit is part of the answer.');
  const result=expectedUnit?actual.value*(actualUnit.scale/expectedUnit.scale):actual.value;
  if(answer.places!==undefined) {
   const rounded=Number(answer.value.toFixed(answer.places));
   return verdict(near(result,rounded,Math.max(1,Math.abs(rounded))*1e-10),'Check that you rounded the final value as requested.');
  }
  return verdict(near(result,answer.value,Math.max(Math.abs(answer.value)*0.001,1e-9)));
 }
 const first=valueAndUnit(input?.first),second=valueAndUnit(input?.second);
 if(!first||first.unit)return verdict(false,'Enter the first component as a plain number.');
 if(answer.type==='rect') {
  if(!second||second.unit)return verdict(false,'Enter both rectangular components as plain signed numbers.');
  return verdict(near(first.value,answer.x,.02)&&near(second.value,answer.y,.02),'Check the real and imaginary components separately.');
 }
 if(answer.magnitude===0) {
  return verdict(near(first.value,0,1e-9),'A zero vector has magnitude zero and no unique angle.');
 }
 if(!second||(second.unit&&cleanUnit(second.unit)!=='°'))return verdict(false,'Enter the angle in degrees.');
 const delta=((second.value-answer.angle+180)%360+360)%360-180;
 return verdict(first.value>=0&&near(first.value,answer.magnitude,.02)&&near(delta,0,.02),'Check the magnitude and the quadrant of the angle.');
}
export function expectedText(answer) {
 if(answer.type==='choice')return answer.answer;
 if(answer.type==='text')return answer.answers[0];
 if(answer.type==='polar')return answer.angle===null?'0 (phase undefined)':answer.magnitude.toFixed(2)+' ∠ '+answer.angle.toFixed(2)+'°';
 if(answer.type==='rect')return (Math.abs(answer.x)<1e-10?0:answer.x).toFixed(2)+' '+(answer.y< -1e-10?'−':'+')+' j'+Math.abs(answer.y).toFixed(2);
 return (answer.places===undefined?Number(answer.value.toPrecision(8)):answer.value.toFixed(answer.places))+(answer.unit?' '+answer.unit:'');
}

