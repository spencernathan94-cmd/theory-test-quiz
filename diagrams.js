
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const path=d=>'<path d="'+d+'"/>';
const dot=(x,y)=>'<circle class="node" cx="'+x+'" cy="'+y+'" r="4"/>';
const label=(x,y,s,align='middle')=>'<text x="'+x+'" y="'+y+'" text-anchor="'+align+'">'+esc(s)+'</text>';
const box=(height,desc,body)=>'<svg viewBox="0 0 390 '+height+'" role="img" aria-label="'+esc(desc)+'"><title>'+esc(desc)+'</title>'+body+'</svg>';
const arrow=(x,y,txt)=>path('M'+x+' '+y+' h43 m-8 -5 l8 5 -8 5')+label(x+22,y-12,txt);
function resistor(x,y,vertical=false) {
 const zig=path('M-32 0 h8 l5 -8 7 16 7 -16 7 16 7 -16 7 16 7 -16 5 8 h4');
 return '<g transform="translate('+x+' '+y+')'+(vertical?' rotate(90)':'')+'">'+zig+'</g>';
}
function element(x,y,type,vertical=false){
 if(type==='R')return resistor(x,y,vertical);
 const shape=type==='C'?'M-32 0 h26 m0 -14 v28 m12 -28 v28 m0 -14 h26':'M-32 0 h8 a6 9 0 0 1 12 0 a6 9 0 0 1 12 0 a6 9 0 0 1 12 0 a6 9 0 0 1 12 0 h8';
 return '<g transform="translate('+x+' '+y+')'+(vertical?' rotate(90)':'')+'">'+path(shape)+'</g>';
}
function source(y,value,ac=false){
 return '<circle cx="100" cy="'+y+'" r="22"/>'+
 (ac?path('M86 '+y+' q7 -12 14 0 t14 0'):label(100,y-3,'+')+label(100,y+15,'−'))+label(72,y+5,value,'end');
}
export function diagram(spec){
 if(!spec)return '';
 const [s,a,b,c,d]=spec.args;
 switch(spec.type){
 case 'series':
 case 'acseries': {
  const ac=spec.type==='acseries';
  return box(203,'One loop. Source '+s+', top resistor '+a+', node M at top right, then '+b+' to return.'+(c&&!ac?' Loop current '+c+'.':''),path('M100 87 V56 H173 M237 56 H309 V82 M309 146 V178 H100 V131')+source(109,s,ac)+resistor(205,56)+label(205,84,a)+element(309,114,ac?c:'R',true)+label(320,119,(ac?'X'+c+' ':'')+b,'start')+dot(309,56)+label(310,43,'M')+arrow(107,39,c&&!ac?c:'I TOTAL')+label(203,197,'Return'));
 }
 case 'combo':
 case 'parallel':
 case 'rlc': {
  const combo=spec.type==='combo',rlc=spec.type==='rlc';
  const xs=rlc?[165,235,310]:[215,309];
  const values=combo?[b,c]:rlc?[a,b,c]:[a,b];
  const kinds=rlc?['R','L','C']:['R',combo?'R':d||'R'];
  const first=combo?path('M100 64 H120 M184 64 H309')+resistor(152,64)+label(152,91,a):path('M100 64 H310');
  const branches=xs.map((x,i)=>path('M'+x+' 64 V92 M'+x+' 156 V187')+element(x,124,kinds[i],true)+dot(x,64)+dot(x,187)+label(x+13,129,values[i],'start')).join('');
  return box(213,(combo?'Source '+s+' feeds series '+a+' then node J, with parallel branches '+b+' and '+c:'Source '+s+' across parallel branches '+values.join(', '))+'. Top node connects all branches. Bottom rail is return.',first+path('M100 64 V96 M100 140 V187 H310')+source(118,s,rlc||s.includes('rms'))+arrow(104,41,(!combo&&!rlc&&c)||'I TOTAL')+branches+label(xs[0],52,'J')+label(197,208,'Return'));
 }
 case 'switch':
  return box(205,'Series source '+s+', open switch shown before t = 0, resistor '+a+', '+(c==='C'?'capacitor ':'inductor ')+b+'.',path('M100 87 V58 H119 M158 58 H194 M258 58 H303 V83 M303 147 V177 H100 V131 M119 58 l33 -19')+dot(119,58)+dot(158,58)+source(109,s)+resistor(226,58)+label(225,85,a)+element(303,115,c,true)+label(318,120,b,'start')+label(132,24,'Switch')+label(202,195,'Return'));
 case 'probes':
  return box(160,'Voltmeter red positive lead to node B at +2 V and black COM lead to node A at +7 V.',path('M172 69 H88 V110 M218 69 H305 V110')+'<circle cx="195" cy="69" r="23"/>'+label(195,75,'V')+label(120,60,'Black COM')+label(272,60,'Red +')+dot(88,110)+dot(305,110)+label(88,135,'A  +7 V')+label(305,135,'B  +2 V'));
 case 'wave': {
  const points=Array.from({length:81},(_,i)=>(62+i*3.75)+','+(90-46*Math.sin(i*Math.PI/20)));
  return box(176,'A sinewave swings from +17 V to −17 V about zero.',path('M61 30 V148 M52 90 H371')+'<polyline class="signal" points="'+points.join(' ')+'"/>'+label(50,49,'+17 V','end')+label(50,95,'0','end')+label(50,142,'−17 V','end')+label(351,110,'Time')+label(68,21,'v(t)'));
 }
 case 'delta':
  return box(240,'Delta with side AB '+s+', BC '+a+', and CA '+b+'.',path('M196 42 L149 104 M111 154 L72 205 M72 205 H164 M228 205 H320 M320 205 L280 154 M242 104 L196 42')+
  '<g transform="translate(130 129) rotate(-53)">'+resistor(0,0)+'</g><g transform="translate(261 129) rotate(53)">'+resistor(0,0)+'</g>'+resistor(196,205)+dot(196,42)+dot(72,205)+dot(320,205)+label(196,30,'A')+label(62,226,'B')+label(330,226,'C')+label(98,118,s)+label(196,188,a)+label(293,118,b));
 default:return '';
 }
}

