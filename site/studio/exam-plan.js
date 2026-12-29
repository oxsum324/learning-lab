import {classifications,topicStats} from './exam-statistics.js?v=0.63.0';
import {focusCases,dayCase,focusRetest} from './focus-bank.js?v=0.63.0';
import {fullPapers} from './past-papers.js?v=0.63.0';
import {extensions,extendedCase} from './transfer-cases.js?v=0.63.0';
import {localDay,addDays} from './formula-memory.js?v=0.63.0';

// Marks are deliberately separate from official paper weights and numerical checks.
export const sumMarks=marks=>marks.reduce((s,x)=>s+x,0);
const guidance={
 'structural-analysis':['標明支承、釋放、自由度與內力正向。','用平衡或相容建式，說明勁度與邊界條件。','逐列消去並回代，核對節點或整體平衡。','分清 rad、mrad 及長度單位，檢查變形方向。'],
 'reinforced-concrete':['畫配筋、應變分布或截面自由體，標明各力臂。','列材料假設、平衡與控制條件，區分標稱和設計強度。','從尺寸、號數計算斷面性質，核對控制切面。','檢查 kgf、tf 及 cm、m 換算，說明控制破壞。'],
 'steel-structures':['畫傳力路徑、有效長度或破壞截面。','列出適用極限狀態及控制分支的依據。','檢查扣孔、分力或穩定計算，回代核對控制值。','核對應力與力矩單位，判斷強度或穩定性。'],
 'structural-dynamics':['畫自由度、各質量位置及激振方向。','由自由體或能量列運動方程，交代初始與邊界條件。','核對矩陣、振態或反應計算，回代原方程。','區分 Hz、rad/s、g 及位移單位，判讀物理意義。'],
 'soil-foundations':['畫土層、水位、相圖或滑動自由體。','說明排水、有效應力、作用深度及採用模型。','分層列式或逐力取矩，核對水壓、應力與合力。','檢查 kPa、kN/m、時間與長度單位，說明控制條件。']
};
export function rubric(q){
 const total=q.points??25;
 const limits=[.20,.30,.35].map(x=>Math.round(x*total));
 limits.push(total-sumMarks(limits));
 const names=q.fields.length?['受力圖與模型','列式與適用條件','計算與回代','單位與判讀']:['圖示與問題界定','原理與適用條件','推論與佐證','結論與限制'];
 const help=q.fields.length?(guidance[q.topic]??[
  '核對支承、載重、正向或土層、斷面及邊界。','列平衡、相容或控制方程，交代假設與分支。',
  '保留代入、消去與回代過程，確認關鍵數值。','核對量綱、正負號與工程意義。'
 ]):['標出題設與關鍵現象。','說清楚規範或模型的適用範圍。','逐項回答子問並說明因果。','交代判斷依據、結論及例外。'];
 return names.map((name,i)=>({name,help:help[i],max:limits[i]}));
}
export function firstLoss(q,marks){
 const r=rubric(q),i=r.findIndex(({max},i)=>marks[i]<max);
 return i<0?'四項自評滿分':'先補「'+r[i].name+'」 · '+r[i].help;
}
const catalog=new Map();
export function sources(){
 if(catalog.size)return catalog;
 for(const [topic,annual] of Object.entries(fullPapers)){
  const bank=focusCases(topic);
  for(const q of Object.values(annual).flat()){
   const code=classifications[topic].years[q.year].split(' ')[q.no-1].split('+')[0];
   const candidates=bank.filter(t=>t.code===code);
   // Moment diagrams via end-force recovery, seismic joint shear and beam-column interaction.
   const alias={'structural-analysis':{F:2},'reinforced-concrete':{J:2},'steel-structures':{I:2}};
   const index=candidates[(q.year+q.no)%Math.max(candidates.length,1)]?.index??alias[topic]?.[code];
   if(index===undefined&&!extensions[topic]?.[code])throw Error('缺變式 '+q.id);
   catalog.set(q.id,{q,topic,code,index,stat:topicStats[topic][code],seed:(q.year*3+q.no)%7});
  }
  for(const q of [...bank,...Array.from({length:30},(_,i)=>dayCase(topic,i+1))]){
   catalog.set(q.id,{q,topic,code:q.code,index:q.index,stat:q.stat,seed:q.cycle});
  }
 }
 return catalog;
}

export function variant({topic,code,index},cycle){
 return index===undefined?extendedCase(topic,code,cycle):focusRetest(topic,index,cycle);
}

const dayOf=e=>localDay(new Date(e.at));
const numericLoss=e=>e.ok.filter(x=>!x).length/e.ok.length;
const byTime=(a,b)=>a.at-b.at||a.id.localeCompare(b.id);
export function reviewState(books,today=localDay()){
 const history=new Map(),losses=new Map(),attempted=new Set(),completed=new Set(),pending=[],passed=[];
 const used=new Map(),model=src=>src.topic+'/'+(src.index??src.code);
 function track(id,e){
  const src=sources().get(id);
  if(!src||dayOf(e)>today)return;
  if(!history.has(id))history.set(id,[]);
  history.get(id).push(e);
  if(e.kind==='test'){
   const key=model(src);
   if(!used.has(key))used.set(key,Array(7).fill(0));
   const last=used.get(key);
   last[e.cycle]=Math.max(last[e.cycle],e.at);
  }
 }
 for(const book of books){
  for(const e of book.reviews??[])track(e.source,e);
  // Treat a complete focus question as one exercise even when it has three submissions.
  for(const row of book.items)for(const a of row.attempts)track(row.question.id,{...a,kind:'numeric'});
 }
 for(const [id,events] of history){
  const src=sources().get(id),key=src.topic+'/'+src.code;
  const days=new Map(),grades=new Map();
  events.sort(byTime);
  for(const e of events)if(e.kind==='score'){
   const bounds=rubric(e.parent?{fields:[{}]}:src.q);
   if(e.marks.some((x,i)=>x>bounds[i].max))continue;
   grades.set(e.parent??e.id,e);
  }
  let next=null,pastTest=null,count=0,done=false;
  for(const e of events){
   const day=dayOf(e);
   if(e.kind==='score'&&(e.parent||!grades.has(e.id)))continue;
   if(e.kind==='test'){
    const grade=grades.get(e.id),points=grade?sumMarks(grade.marks):null;
    const success=e.ok.every(Boolean)&&points===25;
    pastTest={event:e,grade,success};count++;
    next=success?null:grade?addDays(day,7):day;
    done=success;
    if(grade)days.set(day,Math.max(numericLoss(e),1-points/25));
   }else{
    const loss=e.kind==='score'?1-sumMarks(e.marks)/(src.q.points??25):numericLoss(e);
    const prev=days.get(day);
    // Keep the first error signal even after an immediate correction.
    days.set(day,Math.max(prev??0,loss));
    if(!next&&(!done||loss>0)){next=addDays(day,7);done=false;}
   }
  }
  if(!losses.has(key))losses.set(key,[]);
  const rated=losses.get(key);
  for(const [day,loss] of days){
   if(day===today)completed.add(id);
   else {rated.push({day,loss});attempted.add(id);}
  }
  const last=used.get(model(src));
  let cycle=(src.seed+count)%7;
  // Prefer unseen conditions even when different papers share a model.
  if(last){
   const options=Array.from({length:7},(_,i)=>(cycle+i)%7);
   cycle=options.filter(i=>i!==pastTest?.event.cycle).sort((a,b)=>last[a]-last[b])[0];
  }
  if(pastTest&&!pastTest.grade)cycle=pastTest.event.cycle;
  const item={...src,next,cycle,pastTest};
  if(next)pending.push(item);
  else if(done)passed.push(item);
 }
 function rank(src){
  const ratings=(losses.get(src.topic+'/'+src.code)??[]).sort((a,b)=>b.day.localeCompare(a.day)).slice(0,3);
  const loss=ratings.length?ratings.reduce((s,r)=>s+r.loss,0)/ratings.length:null;
  return {...src,loss,weight:src.stat.freq*(.2+(loss??0))};
 }
 return {pending:pending.map(rank).sort((a,b)=>a.next.localeCompare(b.next)||b.weight-a.weight||a.q.id.localeCompare(b.q.id)),passed,attempted,completed,rank};
}

// Freeze ranking as of local midnight. Checking an answer must not replace today's assignment.
export function dailyThree(books,today=localDay(),topic=''){
 const earlier=books.map(book=>({...book,reviews:book.reviews?.filter(e=>dayOf(e)<today),
  items:book.items.map(row=>({...row,attempts:row.attempts.filter(e=>dayOf(e)<today)}))}));
 const {pending,attempted,rank}=reviewState(earlier,today);
 const current=reviewState(books,today);
 const accept=s=>!topic||s.topic===topic;
 const due=pending.filter(s=>accept(s)&&s.next<=today);
 const waiting=new Set(pending.map(s=>s.q.id));
 const order=Object.keys(fullPapers);
 const rotation=Math.floor(Date.parse(today)/86400000);
 const subject=s=>(order.indexOf(s.topic)+rotation)%order.length;
 const pool=[...sources().values()].filter(s=>s.q.year&&accept(s)&&!waiting.has(s.q.id)).map(rank);
 pool.sort((a,b)=>Number(attempted.has(a.q.id))-Number(attempted.has(b.q.id))||
  b.weight-a.weight||subject(a)-subject(b)||b.stat.recent-a.stat.recent||
  ((a.q.year+a.q.no+rotation)%11)-((b.q.year+b.q.no+rotation)%11));
 const picks=due.slice(0,3).map(s=>({...s,retest:true}));
 if(!topic&&picks.length<3){
  const rotated=pool.find(s=>subject(s)===0);
  if(rotated&&!picks.some(p=>p.topic===rotated.topic))picks.push(rotated);
 }
 // Rotate the five subjects for cold starts without displacing overdue work.
 for(const distinct of [true,false])for(const item of pool){
  if(picks.length===3)break;
  if(picks.some(s=>s.q.id===item.q.id||distinct&&(topic?s.code===item.code:s.topic===item.topic)))continue;
  picks.push(item);
 }
 return picks.map(s=>({...s,complete:s.retest?
  books.some(book=>book.reviews?.some(e=>e.kind==='test'&&e.source===s.q.id&&
    book.reviews.some(g=>g.parent===e.id&&dayOf(g)===today))):current.completed.has(s.q.id)}));
}
