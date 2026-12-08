
import {families,questions,byId} from './bank.js';
import {topics,guide} from './topics.js';
import {officialNotes,sourceNotes,sourceContext} from './source-notes.js';
import {diagram} from './diagrams.js';
import {grade,expectedText} from './grading.js';
import {mixed,newSession,isChoice} from './sets.js';
import {questionUrl, linkedQuestion} from './question-link.js';

const main=document.querySelector('main');
const key='emng1001-theory-quiz-v1';
const defaults=()=>({sessions:{},stats:{},last:null});
function read(){
 try{
  const saved=JSON.parse(localStorage.getItem(key));
  if(saved?.sessions&&saved?.stats)return saved;
 }catch{}
 return defaults();
}
let data=read(), page='home', active=null, shared=null;
const names={learn:'Learn',target:'Targeted Practice',mock:'Mock Test',mixed:'Mixed Practice',shared:'Shared Question'};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const button=(action,text,style='',extra='')=>'<button type="button" class="btn '+style+'" data-action="'+action+'" '+extra+'>'+text+'</button>';
const topicOf=id=>topics.find(t=>t.id===id);
const session=()=>shared??data.sessions[active];
const current=()=>byId[session().queue[session().index]];
const freshEntry=()=>({answer:'',scratch:'',checkpoint:'',hints:[],attempts:0});
function entry(q){
 return session().entries[q.id] ?? (session().entries[q.id]=freshEntry());
}
function save(){
 try{localStorage.setItem(key,JSON.stringify(data));}
 catch{document.querySelector('#storage-status').textContent='Browser storage is unavailable. Keep this tab open to retain this session.';}
}
function render(html,focus=true){
 main.innerHTML=html;
 document.querySelectorAll('nav [data-page]').forEach(b=>{
  if(b.dataset.page===page)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');
 });
 if(focus){main.focus();window.scrollTo(0,0);}
}
function callout(title,text,style=''){
 return '<div class="callout '+style+'"><strong>'+title+'</strong><p>'+text+'</p></div>';
}
function pageTitle(title,subtitle){
 return '<header class="page-title"><h1>'+title+'</h1><p>'+subtitle+'</p></header>';
}
function start(mode,queue){
 if(!queue.length)return;
 if(data.sessions[mode]&&!data.sessions[mode].done&&mode!=='learn'){
  data.sessions[mode+'-saved']=data.sessions[mode];
 }
 data.sessions[mode]=newSession(mode,queue);
 open(mode);
}
function open(id){
 leaveShared();
 active=id;data.last=id;page='quiz';save();showQuiz();
}
function leaveShared(){
 shared=null;
 if(location.hash.startsWith('#q='))history.replaceState(null,'',location.pathname+location.search);
}
function openLink(){
 const id=linkedQuestion(location.href);
 if(id && Object.hasOwn(byId,id)){
  shared=newSession('shared',[byId[id]]);
  page='quiz';
  showQuiz();
 }else if(location.hash.startsWith('#q=')){
  leaveShared();
  notice('This question link is unavailable.');
 }else if(shared){
  shared=null;
  navigate('home');
 }
}
async function copyQuestion(){
 const url=questionUrl(location.href,current().id);
 const status=document.querySelector('#share-status');
 try{
  await navigator.clipboard.writeText(url);
  status.textContent='Question link copied.';
 }catch{
  status.textContent='Copy this question link.';
  const field=document.createElement('input');
  field.readOnly=true;
  field.value=url;
  field.setAttribute('aria-label','Question link');
  status.after(field);
  field.focus();
  field.select();
 }
}
function courseRoadmap(){
 return [...new Set(topics.map(t=>t.group))].map(group=>'<section class="group"><h3>'+group+'</h3><ul>'+
 topics.filter(t=>t.group===group).map(t=>{
  const count=questions.filter(q=>q.topic===t.id&&data.stats[q.id]?.correct).length;
  return '<li><button type="button" data-action="topic" data-topic="'+t.id+'"><span>'+esc(t.name)+'</span><span class="topic-tail">'+(count?count+' correct ':'')+'<span aria-hidden="true">↗</span></span></button></li>';
 }).join('')+'</ul></section>').join('');
}
const icon=(path)=>'<svg width="23" height="23" viewBox="0 0 24 24" aria-hidden="true"><path d="'+path+'"/></svg>';
const icons={
 learn:'M3 5h6q3 0 3 3v13q-1-3-4-3H3zm18 0h-6q-3 0-3 3v13q1-3 4-3h5z',
 target:'M12 2v4m0 12v4M2 12h4m12 0h4M12 6a6 6 0 1 0 0 12 6 6 0 0 0 0-12zm0 4a2 2 0 1 0 0 4 2 2 0 0 0 0-4z',
 mock:'M7 4H4v18h16V4h-3m-8 0a3 3 0 0 1 6 0h2v3H7V4zm0 7h10m-10 4h10m-10 4h6'
};
function modeCard(mode,description){
 return '<button class="mode-card" type="button" data-page="'+mode+'"><span class="mode-icon">'+icon(icons[mode])+'</span><span><strong>'+names[mode]+'</strong><small>'+description+'</small></span><span class="card-arrow" aria-hidden="true">↗</span></button>';
}
function heroArt(){
 return '<svg viewBox="0 0 350 230" class="hero-art" aria-hidden="true"><defs><pattern id="grid" width="17" height="17" patternUnits="userSpaceOnUse"><path d="M17 0H0V17"/></pattern></defs><rect width="350" height="230" fill="url(#grid)"/><path class="trace" d="M0 114h53l13-23 15 47 17-47 17 47 17-47 15 23h190 M166 114v-54h106v54 M272 114v54H166v-54 M214 60h20m-10-10v20 M212 168h23"/><circle cx="166" cy="114" r="5"/><circle cx="272" cy="114" r="5"/><circle cx="337" cy="114" r="5"/></svg>';
}
function showHome(){
 const resume=data.sessions[data.last];
 const resumed=resume&&!resume.done&&resume.queue.length;
 const completed=Object.values(data.stats).filter(s=>s.correct).length;
 const touched=new Set(questions.filter(q=>q.id in data.stats).map(q=>q.topic)).size;
 render('<section class="hero">'+heroArt()+'<div class="hero-copy"><p class="eyebrow">EMNG1001 / FULL-COURSE PRACTICE</p><h1>Theory Test Quiz</h1><p>Study from SI units and meters through impedance, AC power, and balanced three-phase circuits.</p><div class="actions">'+
 (resumed?button('resume','Resume '+names[resume.mode],'primary','data-id="'+data.last+'"'):button('learn','Start learning','primary'))+
 button('mixed','Start mixed practice','on-dark')+'</div></div><div class="hero-stats"><div><strong>'+topics.length+'</strong><span>Topics</span></div><div><strong>'+questions.length+'</strong><span>Questions</span></div><div><strong>'+completed+'</strong><span>Answered correctly</span></div></div></section>'+
 '<section class="mode-grid" aria-label="Study modes">'+modeCard('learn','Work through the course in order.')+modeCard('target','Drill a topic, variants, or past mistakes.')+modeCard('mock','Submit the full attempt to get feedback.')+'</section>'+
 '<div class="section-head"><div><h2>Course roadmap</h2><p>'+touched+' of '+topics.length+' topics attempted</p></div>'+button('phasors','Rectangular ↔ polar drill','quiet')+'</div><div class="roadmap">'+courseRoadmap()+'</div>');
}
function showLearn(){
 render(pageTitle('Learn','Start with a foundation question in each family, then practice application and exam-style variants.')+
 '<div class="actions">'+(data.sessions.learn&&!data.sessions.learn.done?button('resume','Resume Learn','primary','data-id="learn"'):button('learn','Start from the beginning','primary'))+'</div><div class="roadmap">'+courseRoadmap()+'</div>');
}
function showTarget(){
 render(pageTitle('Targeted Practice','Choose one topic or build a mixed set. Answers and hints are available question by question.')+
 '<section class="panel config"><h2>Drills</h2><div class="actions">'+button('phasors','Rectangular ↔ polar','primary')+button('mistakes','Review mistakes')+button('mixed','Standard mixed set')+(data.sessions.target&&!data.sessions.target.done?button('resume','Resume targeted practice','','data-id="target"'):'')+
 '</div></section><section class="panel config"><h2>Custom set</h2><form id="custom"><div class="settings"><label>Topic<select name="topic"><option value="all">All 20 topics</option>'+topics.map(t=>'<option value="'+t.id+'">'+esc(t.name)+'</option>').join('')+'</select></label><label>Questions<input type="number" name="count" min="1" max="'+questions.length+'" value="24" required></label><label>Requested multiple choice %<input type="number" name="share" min="0" max="100" value="40" required></label></div><p class="muted">The set uses the closest available mix for your selection. A full-course set of at least 20 questions includes every topic.</p><button class="btn primary">Start custom set</button></form></section>'+
 '<h2 class="section-title">Practice by topic</h2><div class="roadmap">'+courseRoadmap()+'</div>');
}
function showMock(){
 render(pageTitle('Mock Test','Work through the whole attempt before seeing grades, hints, or solutions.')+
 '<section class="panel config"><h2>30-mark practice preset</h2><p>30 original questions, one mark each. This preset uses about 40% multiple choice and includes all 20 topics. Optional checkpoints are scored separately.</p><div class="actions">'+button('mock','Start 30-mark mock','primary')+
 (data.sessions.mock&&!data.sessions.mock.done?button('resume','Resume mock','','data-id="mock"'):'')+
 (data.sessions.mock?.done?button('resume','Review last mock','','data-id="mock"'):'')+
 '</div></section><section class="panel config"><h2>Custom mock</h2><form id="custom-mock"><div class="settings"><label>Questions<input type="number" name="count" min="1" max="'+questions.length+'" value="24" required></label><label>Requested multiple choice %<input type="number" name="share" min="0" max="100" value="40" required></label></div><button class="btn primary">Start custom mock</button></form></section>'+official());
}
function official(){
 return officialNotes?callout(...officialNotes):'';
}
function showProgress(){
 const counts=Object.values(data.stats);
 const rows=topics.map(t=>{
  const qs=questions.filter(q=>q.topic===t.id), tried=qs.filter(q=>q.id in data.stats), correct=tried.filter(q=>data.stats[q.id].correct).length;
  return '<li><button type="button" data-action="topic" data-topic="'+t.id+'"><span>'+esc(t.name)+'</span><span>'+correct+' / '+qs.length+' correct'+(tried.length?' · '+tried.length+' attempted':'')+'</span></button></li>';
 }).join('');
 const saved=Object.entries(data.sessions).filter(([,s])=>s.queue.length).map(([id,s])=>
  button('resume',esc((s.done?'Review ':'Resume ')+names[s.mode]+(id.endsWith('-saved')?' (previous)':'')),'','data-id="'+id+'"')).join('');
 render(pageTitle('Progress','Track questions you have answered correctly and revisit your attempts on this browser.')+
 '<section class="panel config"><h2>'+counts.filter(s=>s.correct).length+' correct across '+counts.length+' attempted</h2><div class="actions">'+button('mistakes','Review mistakes','primary')+saved+'</div></section>'+
 '<section class="group progress-list"><h2>By topic</h2><ul>'+rows+'</ul></section>'+
 '<section class="panel config"><h2>Reset progress</h2><p>Clear saved answers, attempts, and notes from this browser.</p>'+button('reset','Reset progress','quiet')+'</section>');
}
function showSources(){
 render(pageTitle('Sources','Browse the quiz topics and their question families.')+official()+
 sourceNotes+
 '<section class="coverage"><h2>Coverage map</h2>'+topics.map(t=>'<details><summary>'+esc(t.name)+'</summary><h3>Question families and primary references</h3><ul>'+families.filter(f=>f.topic===t.id).map(f=>'<li><strong>'+esc(f.name)+'</strong><br>'+esc(f.reference)+'</li>').join('')+'</ul>'+(t.sources.length?'<h3>Topic references</h3><ul>'+t.sources.map(s=>'<li>'+esc(s)+'</li>').join('')+'</ul>':'')+'</details>').join('')+
 (sourceContext?'<p class="muted">'+esc(sourceContext)+'</p>':'')+'</section>');
}
function reviewLinks(q){
 const t=topicOf(q.topic);
 return '<details class="review"><summary>Where to review</summary><p>'+esc(q.reference)+'</p>'+(guide?'<a href="'+guide+'#lesson/'+t.id+'" target="_blank" rel="noopener">'+esc(t.name)+' lesson (online)</a>':'')+'</details>';
}
function inputField(answer,value,field,locked){
 const disabled=locked?' disabled':'';
 if(answer.type==='choice'){
  const correctIndex=(function(hash){return hash%4;})([...current().id].reduce((n,x)=>n*31+x.charCodeAt(0),0)>>>0);
  const options=[...answer.alternatives];options.splice(correctIndex,0,answer.answer);
  return '<fieldset class="options"'+disabled+'><legend class="sr-only">Choose an answer</legend>'+options.map((option,i)=>
   '<label><input type="radio" name="'+field+'" value="'+esc(option)+'"'+(option===value?' checked':'')+'><span class="letter" aria-hidden="true">'+String.fromCharCode(65+i)+'</span><span>'+esc(option)+'</span></label>').join('')+'</fieldset>';
 }
 if(answer.type==='polar'||answer.type==='rect'){
  const isPolar=answer.type==='polar';
  return '<div class="component-inputs">'+(isPolar?['Magnitude','Angle (degrees)']:['Real part a','Imaginary coefficient b']).map((label,i)=>{
   const part=i?'second':'first';
   return '<label>'+label+'<input type="text" inputmode="decimal" name="'+field+'-'+part+'" value="'+esc(value?.[part])+'"'+disabled+' autocomplete="off"></label>';
  }).join('')+'</div>';
 }
 const label=field==='checkpoint'?'Checkpoint answer':'Your answer';
 const placeholder=answer.type==='number'&&answer.unit?'Number and unit':answer.type==='text'?'Type a short answer':'Type a number';
 return '<label>'+label+'<input type="text" name="'+field+'" value="'+esc(value)+'" placeholder="'+placeholder+'"'+disabled+' autocomplete="off"></label>';
}
function feedback(q,e){
 if(!e.result&&!e.revealed)return '';
 const checkpoint=e.checkedCheckpoint;
 let html='';
 if(e.result)html+=callout(e.result.ok?'Correct':'Incorrect',
  e.result.ok?esc(q.why):esc(e.result.message||q.nudge||q.hints[0]),e.result.ok?'correct':'wrong');
 if(checkpoint)html+=callout(checkpoint.ok?'Checkpoint correct':'Checkpoint needs work',
  checkpoint.ok?'This was scored separately.':esc(checkpoint.message||'Review this intermediate result in the worked solution.'),checkpoint.ok?'correct':'wrong');
 if(e.revealed)html+='<section class="solution"><h3>Worked solution</h3><ol><li>'+esc(q.hints[0])+'</li><li>'+esc(q.hints[1])+'</li><li>'+esc(q.hints[2])+'</li><li>'+esc(q.why)+'</li></ol><p><strong>Answer</strong> '+esc(expectedText(q.answer))+'</p>'+
  (q.checkpoint?'<p><strong>Checkpoint</strong> '+esc(expectedText(q.checkpoint.answer))+'</p>':'')+'<details><summary>Notebook reminder</summary><p>'+esc(q.hints[1])+'</p></details>'+reviewLinks(q)+'</section>';
 return html;
}
function answered(e){
 return typeof e?.answer==='object'?Boolean(e.answer.first?.trim()&&e.answer.second?.trim()):Boolean(e?.answer?.trim());
}
function showQuiz(focus=true){
 const s=session();
 if(s.done){showResults();return;}
 const q=current(),e=entry(q),mock=s.mode==='mock';
 const first=s.index===0,last=s.index===s.queue.length-1;
 const locked=!mock&&Boolean(e.result||e.revealed);
 const rounded=q.answer.places;
 const onlyOne=s.queue.length===1;
 const done=s.queue.filter(id=>answered(s.entries[id])).length;
 render('<div class="quiz-shell"><div class="quiz-top">'+button('exit','← Study','quiet')+
 '<div><span>'+names[s.mode]+'</span><strong>Question '+(s.index+1)+' of '+s.queue.length+'</strong></div><progress aria-label="Question position" value="'+(s.index+1)+'" max="'+s.queue.length+'"></progress></div>'+
 '<article class="panel question"><p class="eyebrow">'+esc(topicOf(q.topic).name)+(mock?'':' · '+q.level)+'</p><h1>'+esc(q.prompt)+'</h1>'+
 (rounded!==undefined?'<p class="format-note">Round the final answer to the nearest '+({1:'tenth',2:'hundredth'}[rounded]??rounded+' decimal places')+'.</p>':'')+
 (q.answer.type==='polar'?'<p class="format-note">Polar form is magnitude ∠ angle. Use degrees.</p>':q.answer.type==='rect'?'<p class="format-note">Rectangular form is a + jb. Include the sign of b.</p>':'')+
 (q.diagram?'<figure class="diagram">'+diagram(q.diagram)+'</figure>':'')+
 '<div class="actions question-share">'+button('copy-question','Copy question link','quiet')+'<span id="share-status" role="status"></span></div>'+
 '<form id="question-form"><div class="answer">'+inputField(q.answer,e.answer,'answer',locked)+'</div><p id="answer-status" role="status"></p>'+
 (q.calculation?'<label class="scratch">Scratch work <span>(optional, for your notes)</span><textarea name="scratch" rows="3" placeholder="Write your setup and intermediate steps.">'+esc(e.scratch)+'</textarea></label>':'')+
 (q.checkpoint?'<section class="checkpoint"><p><strong>Optional checkpoint</strong> · '+esc(q.checkpoint.label)+'</p>'+inputField(q.checkpoint.answer,e.checkpoint,'checkpoint',locked)+'</section>':'')+
 (mock?'<div class="actions">'+button('prev','Previous','',' '+(first?'disabled':''))+(!last?button('next','Next question','primary'):button('mock-finish','Review and submit','primary'))+
 (!last?button('mock-finish','Review and submit','quiet'):'')+'</div><p class="muted">'+done+' of '+s.queue.length+' answered. Answers save as you enter them.</p>':
 '<div class="actions">'+(!locked?'<button class="btn primary">Submit</button>':!e.result?.ok&&!e.revealed?button('retry','Try again','primary'):'')+
 (e.attempts&&!e.revealed?button('solution','Show worked solution'):'')+
 (e.result||e.revealed?button('next',last?'Finish ' + (onlyOne?'question':'set'):'Next question',e.result?.ok||e.revealed?'primary':''):'')+
 (!first?button('prev','Previous','quiet'):'')+
 (!locked?button('skip','Skip question','quiet'):'')+'</div>')+'</form>'+
 (!mock?'<section class="hints" aria-label="Hints"><div class="actions">'+q.hints.map((hint,i)=>button('hint','Hint '+(i+1),'quiet','data-hint="'+i+'" aria-expanded="'+e.hints.includes(i)+'"')).join('')+
 '</div>'+q.hints.map((hint,i)=>e.hints.includes(i)?'<p><strong>Hint '+(i+1)+'</strong> '+esc(hint)+'</p>':'').join('')+'</section><div id="feedback" tabindex="-1" aria-live="polite">'+feedback(q,e)+'</div>'+
 (locked?'<div class="variant actions">'+button('another','Try another version','quiet')+button('family','Practice all variants','quiet')+'</div>':'')+
 (!e.revealed?reviewLinks(q):''):'')+'</article></div>',focus);
}
function record(q,ok){
 if(shared)return;
 const stats=data.stats[q.id]??{correct:false,missed:false,attempts:0};
 stats.correct ||= ok;
 stats.missed ||= !ok;
 stats.attempts++;
 data.stats[q.id]=stats;
}
function submitQuestion(){
 const q=current(),e=entry(q);
 if(e.result||e.revealed)return;
 if(!answered(e)){
  document.querySelector('#answer-status').textContent='Enter an answer before submitting, or skip to the next question.';
  document.querySelector('.answer input')?.focus();
  return;
 }
 e.result=grade(q.answer,e.answer);
 e.attempts++;
 if(String(e.checkpoint).trim()&&q.checkpoint)e.checkedCheckpoint=grade(q.checkpoint.answer,e.checkpoint);
 record(q,e.result.ok);save();showQuiz(false);
 document.querySelector('#feedback')?.focus();
}
function mockFinish(){
 const s=session(),done=s.queue.filter(id=>answered(s.entries[id])).length;
 render(pageTitle('Submit mock test?',done+' of '+s.queue.length+' questions answered.')+
 '<section class="panel config"><p>Submission ends the attempt and reveals feedback. Unanswered or incomplete answers receive zero marks.</p><div class="actions">'+button('mock-grade','Submit full attempt','primary')+button('back-quiz','Return to questions')+'</div></section>');
}
function finish(isMock=false){
 const s=session();
 if(isMock) for(const id of s.queue){
  const q=byId[id],e=entry(q);
  e.result=grade(q.answer,e.answer);
  if(String(e.checkpoint).trim()&&q.checkpoint)e.checkedCheckpoint=grade(q.checkpoint.answer,e.checkpoint);
  if(answered(e))record(q,e.result.ok);
 }
 s.done=true;save();showResults();
}
function displayAnswer(q,e){
 if(!e||!answered(e))return 'Unanswered';
 if(q.answer.type==='polar')return e.answer.first+' ∠ '+e.answer.second;
 if(q.answer.type==='rect')return 'a = '+e.answer.first+', b = '+e.answer.second;
 return e.answer;
}
function showResults(){
 const s=session(),items=s.queue.map(id=>[byId[id],s.entries[id]]);
 const correct=items.filter(([,e])=>e?.result?.ok).length;
 const attempted=items.filter(([,e])=>e?.result).length;
 const checkpoints=items.filter(([,e])=>e?.checkedCheckpoint);
 const choices=items.filter(([q])=>isChoice(q)).length;
 render(pageTitle(names[s.mode]+' results',correct+' of '+items.length+(s.mode==='mock'?' marks':' correct')+' · '+choices+' multiple choice ('+Math.round(100*choices/items.length)+'%)')+
 '<section class="panel config"><p>'+attempted+' answers graded · '+checkpoints.filter(([,e])=>e.checkedCheckpoint.ok).length+' of '+checkpoints.length+' submitted checkpoints correct</p><div class="actions">'+button('missed-set','Practice missed questions','primary')+button('exit','Back to study')+'</div></section>'+
 '<div class="results">'+items.map(([q,e],i)=>'<details><summary><span>'+String(i+1).padStart(2,'0')+' · '+esc(topicOf(q.topic).name)+'</span><strong class="'+(e?.result?.ok?'success':'')+'">'+(e?.result?.ok?'Correct':answered(e)?'Needs review':'Unanswered')+'</strong></summary><section><p><strong>'+esc(q.prompt)+'</strong></p>'+
 (q.diagram?'<figure class="diagram">'+diagram(q.diagram)+'</figure>':'')+'<p><strong>Your answer</strong> '+esc(displayAnswer(q,e))+'</p>'+
 (e?.scratch?'<p class="notes"><strong>Scratch work</strong> '+esc(e.scratch)+'</p>':'')+
 feedback(q,{...e,revealed:true})+'</section></details>').join('')+'</div>');
}
function navigate(next){
 leaveShared();
 page=next;
 ({home:showHome,learn:showLearn,target:showTarget,mock:showMock,progress:showProgress,sources:showSources}[next]??showHome)();
}
function move(step){
 const s=session();
 if(s.index+step>=s.queue.length){finish();return;}
 s.index=Math.max(0,s.index+step);save();showQuiz();
}
function notice(text){
 render('<section class="panel config"><h1>'+esc(text)+'</h1>'+button('exit','Back to study','primary')+'</section>');
}
document.addEventListener('click',event=>{
 const nav=event.target.closest('[data-page]');
 if(nav){navigate(nav.dataset.page);return;}
 const b=event.target.closest('[data-action]');
 if(!b)return;
 const {action,id,topic,hint}=b.dataset;
 switch(action){
 case 'copy-question':void copyQuestion();break;
 case 'exit':navigate('home');break;
 case 'learn':if(data.sessions.learn&&!data.sessions.learn.done)open('learn');else start('learn',questions);break;
 case 'topic':start('target',questions.filter(q=>q.topic===topic));break;
 case 'phasors':start('target',questions.filter(q=>q.topic==='phasors'));break;
 case 'mixed':start('mixed',mixed(24,40));break;
 case 'mock':start('mock',mixed(30,40));break;
 case 'resume':if(data.sessions[id])open(id);break;
 case 'mistakes':{
  const missed=questions.filter(q=>data.stats[q.id]?.missed);
  if(missed.length)start('target',missed);else notice('No mistakes recorded yet.');
  break;
 }
 case 'reset':
  if(window.confirm('Clear all saved quiz answers, notes, and progress from this browser?')){data=defaults();save();navigate('progress');}break;
 case 'next':case 'skip':move(1);break;
 case 'prev':move(-1);break;
 case 'back-quiz':showQuiz();break;
 case 'mock-finish':mockFinish();break;
 case 'mock-grade':finish(true);break;
 case 'hint':{
  const e=entry(current()),i=Number(hint);
  e.hints=e.hints.includes(i)?e.hints.filter(x=>x!==i):[...e.hints,i];
  save();showQuiz(false);document.querySelector('[data-hint="'+i+'"]')?.focus();break;
 }
 case 'retry':{
  const e=entry(current());delete e.result;delete e.checkedCheckpoint;save();showQuiz(false);document.querySelector('.answer input')?.focus();break;
 }
 case 'solution':entry(current()).revealed=true;save();showQuiz(false);document.querySelector('#feedback')?.focus();break;
 case 'another':case 'family':{
  const q=current(),f=families.find(f=>f.id===q.family);
  start('target',action==='family'?f.variants:[f.variants[(f.variants.indexOf(q)+1)%f.variants.length]]);break;
 }
 case 'missed-set':{
  const s=session(),missed=s.queue.filter(id=>!s.entries[id]?.result?.ok).map(id=>byId[id]);
  if(missed.length)start('target',missed);else notice('You answered every question correctly.');
  break;
 }
 }
});
main.addEventListener('input',event=>{
 const el=event.target;
 if(el.form?.id!=='question-form')return;
 const e=entry(current()),[field,part]=el.name.split('-');
 if(!['answer','scratch','checkpoint'].includes(field))return;
 if(part)e[field]={...e[field], [part]:el.value};else e[field]=el.value;
 save();
 if(session().mode==='mock'){
  const status=el.form.querySelector('.muted'),s=session();
  status.textContent=s.queue.filter(id=>answered(s.entries[id])).length+' of '+s.queue.length+' answered. Answers save as you enter them.';
 }
});
main.addEventListener('submit',event=>{
 event.preventDefault();
 if(event.target.id==='custom'){
  const form=new FormData(event.target),topic=form.get('topic');
  start('target',mixed(Number(form.get('count')),Number(form.get('share')),topic==='all'?undefined:[topic]));
 }
 if(event.target.id==='custom-mock'){
  const form=new FormData(event.target);
  start('mock',mixed(Number(form.get('count')),Number(form.get('share'))));
 }
 if(event.target.id==='question-form'&&session().mode!=='mock')submitQuestion();
});
showHome();
openLink();
window.addEventListener('hashchange',openLink);

