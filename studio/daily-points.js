import {mountChallenge,recallStore,recallCaption,pendingCaption} from './daily-challenge.js?v=0.59.6';
import {dailyPlan,dailyTime,dateKey,dailyKey,markPoint,recentMarks} from './daily-plan.js?v=0.59.6';
import {cardId} from './formula-memory.js?v=0.59.6';
import {TOPICS} from '../topics.js?v=0.59.6';

const labels=['早 · 公式','午 · 觀念','晚 · 試算'];
const shortNames={'structural-dynamics':'結構動力','soil-foundations':'大地工程'};
function el(tag,text='',cls=''){
 const n=document.createElement(tag);n.className=cls;n.textContent=text;
 if(tag==='button')n.type='button';
 return n;
}
const action=(text,cls,onclick)=>Object.assign(el('button',text,cls),{onclick});
const pressed=(b,on)=>b.setAttribute('aria-pressed',String(on));
const textStatus=mark=>mark==='known'?'已記住':mark==='review'?'再複習':'待學';
const dayCaption=d=>dateKey(d).slice(5).replace('-','/')+' · 週'+'日一二三四五六'[new Date(dateKey(d)).getUTCDay()];

export function mountDailyPoints(root,{sandbox,course,pause,formulaDetails}){
 const storeKey=dailyKey(sandbox);
 const passed=[false,false,false];
 const recall=recallStore(storeKey,()=>{storageNote.textContent='無法存取本機複測資料，暫存於本頁。';});
 let clock=dailyTime(),day=clock.day,slot=clock.slot,plan=dailyPlan(day);
 let marks={},canSave=true,touched=false;
 const body=el('div','','dp-body'),header=el('div','','dp-header');
 const heading=el('h2','每天必學知識點'),count=el('span','','dp-count');
 const fold=action('收合','dp-fold',()=>{body.hidden=!body.hidden;updateFold();});
 heading.id='dp-heading';root.setAttribute('aria-labelledby',heading.id);
 body.id='dp-body';fold.setAttribute('aria-controls',body.id);
 function updateFold(){
  fold.textContent=body.hidden?'展開':'收合';
  fold.setAttribute('aria-expanded',String(!body.hidden));
 }
 header.append(heading,count,fold);
 const meta=el('div','','dp-meta'),date=el('select'),storageNote=el('p','','dp-warning');
 date.setAttribute('aria-label','近七天知識點');storageNote.setAttribute('role','status');
 meta.append(date,el('span','台灣時間 · 首次答對才可標記記住了'));
 const tabs=el('div','','dp-tabs'),content=el('div','','dp-content');
 tabs.setAttribute('role','group');tabs.setAttribute('aria-label','選擇知識點時段');
 content.id='dp-content';
 const buttons=labels.map((name,i)=>{
  const b=action('','dp-tab',()=>select(i));
  b.setAttribute('aria-controls',content.id);
  b.append(el('strong',name),el('span'),el('i'));tabs.append(b);return b;
 });
 const foot=el('div','','dp-foot');
 foot.append(el('small','可回看近 7 天的本機自評，不計入課次、分數或練習時數。'));
 const report=el('div','','dp-meta'),caption=el('span'),retest=el('button','','dp-quiet');
 report.append(caption,retest);
 body.append(meta,report,tabs,content,foot,storageNote);
 root.replaceChildren(header,body);
 function interact(){touched=true;pause();}
 root.addEventListener('click',interact,true);
 root.addEventListener('focusin',interact);
 root.addEventListener('input',interact);
 function readMarks(){
  recall.read(clock.day);
  if(!canSave)return;
  try{
   const data=JSON.parse(localStorage.getItem(storeKey)??'{}');
   if(!data||typeof data!=='object'||Array.isArray(data))throw Error();
   marks=recentMarks(data,clock.day);
  }catch{unsaved();}
 }
 function unsaved(){
  canSave=false;
  storageNote.textContent='無法存取本機進度，自評只在目前頁面保留。';
 }
 const row=()=>marks[dateKey(day)]??[];
 function record(i,value){
  if(dailyTime().day!==clock.day){refresh();return;}
  readMarks();
  if(value==='known'&&!passed[i]&&row()[i]!==value)return;
  marks=markPoint(marks,clock.day,day,i,row()[i]===value?null:value);
  if(canSave)try{localStorage.setItem(storeKey,JSON.stringify(marks));}catch{unsaved();}
  paint();
 }
 function paint(){
  count.textContent=row().filter(Boolean).length+' / 3';
  count.setAttribute('aria-label','已自評 '+count.textContent+' 則');
  for(const [i,b] of buttons.entries()){
   const t=i===0?plan.formulaTopic:plan.topic;
   const mark=row()[i];
   b.children[1].textContent=shortNames[t]??TOPICS[t].name;
   b.children[2].textContent=mark==='review'?'↻':mark==='known'?'✓':'';
   b.dataset.mark=mark??'';
   b.setAttribute('aria-label',labels[i]+'，'+TOPICS[t].name+'，'+textStatus(mark));
   pressed(b,i===slot);
  }
  for(const b of content.querySelectorAll('[data-rate]')){
   const selected=row()[slot]===b.dataset.rate;
   pressed(b,selected);
   if(b.dataset.rate==='known'){
    b.disabled=!passed[slot]&&!selected;
    b.textContent=selected?'撤銷「記住了」':'記住了';
   }
  }
  const summary=recall.summary(clock.day),{pending}=summary;
  caption.textContent=recallCaption(summary);
  retest.hidden=!pending.length;
  if(pending.length){
   retest.textContent=pendingCaption(pending);
   retest.onclick=()=>{
    if(day!==pending[0].day)changeDate(pending[0].day);
    go(pending[0].slot);
   };
  }
  for(const option of date.options){
   const d=Number(option.value),items=marks[dateKey(d)]??[];
   const review=items.filter(v=>v==='review').length;
   option.textContent=(d===clock.day?'今天 ':'')+dayCaption(d)+(review?' · 複習 '+review:'');
  }
 }
 function rebuildDates(){
  date.replaceChildren();
  for(let d=clock.day;d>clock.day-7;d--)date.add(new Option(dayCaption(d),String(d)));
  date.value=String(day);
 }
 function changeDate(d){
  day=d;plan=dailyPlan(d);
  passed.fill(false);panels.clear();date.value=String(day);
  const review=row().indexOf('review');
  select(day===clock.day?clock.slot:review>=0?review:0);
 }
 date.onchange=()=>changeDate(Number(date.value));
 // Only fetch the second subject if the learner opens a lesson-based card.
 // All input and revealed answers live in these three DOM nodes for this date.
 const panels=new Map();
 let pending;
 async function lessonFor(p){
  if(course?.topic===p.topic)return course;
  if(pending?.topic!==p.topic){
   const url=new URL('./content/'+p.topic+'.json?v=0.59.6',import.meta.url);
   const data=fetch(url).then(r=>{if(!r.ok)throw Error('課程尚未載入');return r.json();});
   pending={topic:p.topic,data};
  }
  return pending.data;
 }
 function studyLink(text,params){
  const a=el('a',text,'dp-link'),url=new URL('./',import.meta.url);
  if(sandbox)params.sandbox='1';
  url.search=new URLSearchParams(params);a.href=url.href;
  return a;
 }
 async function fill(panel,i,p){
  let loaded;
  if(i!==0){
   panel.replaceChildren(el('p','正在準備本課知識點…'));
   try{loaded=await lessonFor(p);}
   catch{
    if(pending?.topic===p.topic)pending=null;
    panel.replaceChildren(el('p','課程暫時無法載入，仍可先練習早上的公式應用題。'),
     action('重新載入','dp-quiet',()=>fill(panel,i,p)));
    return;
   }
  }
  if(plan!==p)return;
  const host=el('div','','dp-question'),results=el('div','','dp-rating');
  for(const [key,text]of [['known','記住了'],['review','再複習']]){
   const b=action(text,'dp-quiet',()=>record(i,key));
   b.dataset.rate=key;results.append(b);
  }
  results.append(action(i<2?'下一則 →':'回到早卡','dp-inline',()=>go((i+1)%3)));
  const library=studyLink('複習公式與圖解 →',{topic:i===0?p.formulaTopic:p.topic,view:'formulas'});
  panel.replaceChildren(host,results,library);
  mountChallenge(host,{slot:i,plan:p,course:loaded,store:recall,today:clock.day,formulaDetails,
   onChange(ok){passed[i]=ok;paint();},onExpired:refresh,
   appendLinks(solution){
    if(i===0)solution.append(studyLink('開啟公式圖卡 →',{topic:p.formulaTopic,view:'formulas',card:cardId(p.card)}));
    if(i===1)solution.append(action('接著試算同題型 →','dp-inline',()=>go(2)));
    if(i===2)solution.append(studyLink('前往'+TOPICS[p.topic].name+' D'+String(p.lessonDay).padStart(2,'0')+' 完整練習 →',{topic:p.topic,view:'practice',day:String(p.lessonDay)}));
   }
  });
 }
 function go(i){
  select(i);buttons[i].focus({preventScroll:true});
  tabs.scrollIntoView({block:'nearest'});
 }
 function select(i){
  slot=i;
  if(!panels.has(i)){
   const panel=el('div');panels.set(i,panel);fill(panel,i,plan);
  }
  content.replaceChildren(panels.get(i));paint();
 }
 function refresh(){
  if(document.hidden)return;
  const next=dailyTime(),changed=next.day!==clock.day,period=next.slot!==clock.slot;
  clock=next;
  readMarks();
  if(changed){touched=false;rebuildDates();changeDate(clock.day);body.hidden=false;updateFold();}
  else if(period&&!touched)select(clock.slot);
  else paint();
 }
 readMarks();rebuildDates();
 body.hidden=row().filter(Boolean).length===3||new URLSearchParams(location.search).has('day');
 updateFold();select(slot);root.hidden=false;
 document.addEventListener('visibilitychange',refresh);
 window.addEventListener('pageshow',refresh);
 window.addEventListener('storage',ev=>{if(ev.key===null||ev.key===storeKey||ev.key.startsWith(storeKey+':'))refresh();});
 setInterval(()=>{
  if(document.hidden)return;
  const now=dailyTime();
  if(now.day!==clock.day||now.slot!==clock.slot)refresh();
 },30000);
}
