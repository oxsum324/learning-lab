// Per-topic companion to the lesson state. Neither a lesson day nor a part's
// position in a frequency ranking is a stable key for all these exercises.
import {TOPICS} from '../topics.js?v=0.70.0';

export function focusKey(topic,sandbox=false){
 if(!Object.hasOwn(TOPICS,topic))throw Error('無此科目');
 return 'learning-lab:'+(sandbox?'sandbox:':'')+topic+':focus-work:v1';
}

export function snapshot(q,i){
 return {id:q.id,day:q.day,part:i+1,title:q.title,prompt:q.prompt,ask:q.parts[i].ask,
  fields:q.fields.filter(f=>f.part===i).map(({id,label,unit,value})=>({id,label,unit,value}))};
}

// Match the printed question and grading key as well as the ID. A later edit
// can coexist with the old snapshot without applying a new grade to old work.
export function identity(q){
 return JSON.stringify([q.id,q.part,q.prompt,q.ask,q.fields.map(f=>[f.id,f.label,f.unit,f.value])]);
}

const empty=topicId=>({version:1,topicId,items:[]});
const text=(s,max)=>typeof s==='string'&&s.length<=max;
const time=t=>Number.isSafeInteger(t)&&t>0&&t<8640000000000000;
const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);

// A draft is identified by browser and monotonically increasing time. Retain
// the greatest superseded version per browser, so going offline, clearing a
// field or submitting on another device cannot revive the old draft.
const origin=d=>d.by??'legacy-'+d.at;
const deviceId=id=>typeof id==='string'&&/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/.test(id);
const sourceId=id=>deviceId(id)||/^legacy-\d{1,16}$/.test(id);
export const draftsOf=row=>row?.draft?[row.draft,...(row.others??[])]:[];

function retire(row){
 for(const d of draftsOf(row)){
  row.closed??={};
  row.closed[origin(d)]=Math.max(row.closed[origin(d)]??0,d.at);
 }
 row.draft=null;
 delete row.others;
}

function mergeDrafts(dst,src,parallel){
 const closed={...dst.closed};
 for(const [id,at] of Object.entries(src.closed??{}))closed[id]=Math.max(closed[id]??0,at);
 if(Object.keys(closed).length)dst.closed=closed;
 const live=new Map();
 for(const d of [...draftsOf(dst),...draftsOf(src)]){
  if(d.at<=(closed[origin(d)]??0))continue;
  // Pre-sync local JSON files did not track superseded drafts.
  if(!d.by&&!parallel&&d.at<=(dst.attempts.at(-1)?.at??0))continue;
  const key=origin(d)+'/'+d.at;
  if(live.has(key)&&!equal(live.get(key).values,d.values))throw Error('同一小題的草稿不同，未覆蓋原紀錄。');
  live.set(key,d);
 }
 const drafts=[...live.values()];
 if(!parallel&&drafts.length>1&&!dst.others&&!src.others&&drafts.some(d=>!equal(d.values,drafts[0].values))){
  throw Error('同一小題的草稿不同，請先核對目前草稿再合併。');
 }
 // Keep this device's active version first. The form offers an explicit
 // choice for concurrent edits instead of relying on wall-clock order.
 dst.draft=structuredClone(drafts[0]??null);
 if(drafts.length>1)dst.others=structuredClone(drafts.slice(1));
 else delete dst.others;
}

export const hasFocusWork=book=>!!(book.items.length||book.reviews?.length);

// Append-only review events share the existing subject backup and Drive replica.
// A test submission precedes its self-mark, even if the browser closes in between.
function validateReviews(book,topic,invalid){
 const events=book.reviews??[];
 if(!Array.isArray(events))invalid();
 const ids=new Set(),sources=new RegExp('^(past-'+topic+'-1(0[5-9]|1[0-5])-[1-9]|focus-'+topic+'-(exam-[1-5]|day-([1-9]|[12][0-9]|30)))$');
 for(const e of events){
  if(!deviceId(e?.id)||ids.has(e.id)||!time(e.at)||!sources.test(e.source))invalid();
  ids.add(e.id);
  if(e.kind==='score'){
   if(!Array.isArray(e.marks)||e.marks.length!==4||!e.marks.every(n=>Number.isInteger(n)&&n>=0&&n<=45)||
    (e.parent!==undefined&&!deviceId(e.parent)))invalid();
  }else if(e.kind==='numeric'||e.kind==='test'){
   if(!Array.isArray(e.ok)||!e.ok.length||e.ok.length>100||!e.ok.every(x=>typeof x==='boolean'))invalid();
   if(e.kind==='test'&&(!Number.isInteger(e.cycle)||e.cycle<0||e.cycle>6||!Array.isArray(e.values)||
    e.values.length!==e.ok.length||!e.values.every(v=>text(v,100))))invalid();
  }else invalid();
 }
 const tests=new Map(events.filter(e=>e.kind==='test').map(e=>[e.id,e.source]));
 for(const e of events)if(e.parent&&tests.get(e.parent)!==e.source)invalid();
}

export function validateFocus(book,topic){
 const invalid=()=>{throw Error('特訓或加練紀錄格式有誤，請保留原始備份。');};
 if(book?.version!==1||book.topicId!==topic||!Array.isArray(book.items))invalid();
 validateReviews(book,topic,invalid);
 const entries=new Set(),ids=new Set();
 const allowed=new RegExp('^focus-'+topic+'-(exam-[1-5]|day-([1-9]|[12][0-9]|30))$');
 for(const row of book.items){
  const q=row?.question;
  const match=typeof q?.id==='string'&&allowed.exec(q.id);
  if(!match||q.day!==Number(match[2]||0)||![1,2,3].includes(q.part)||
   !text(q.title,300)||!text(q.prompt,4000)||!text(q.ask,1000)||
   !Array.isArray(q.fields)||!q.fields.length||q.fields.length>12||
   !q.fields.every((f,i)=>f?.id==='p'+(q.part-1)+'_'+i&&text(f.label,150)&&text(f.unit,60)&&Number.isFinite(f.value)))invalid();
  const key=identity(q);
  if(entries.has(key))invalid();
  entries.add(key);
  const valid=entry=>time(entry?.at)&&Array.isArray(entry.values)&&entry.values.length===q.fields.length&&entry.values.every(v=>text(v,100));
  if(row.closed!==undefined&&(!row.closed||typeof row.closed!=='object'||Array.isArray(row.closed)||
   !Object.entries(row.closed).every(([id,at])=>sourceId(id)&&time(at))))invalid();
  if(!Array.isArray(row.attempts)||(!row.attempts.length&&!row.draft&&!Object.keys(row.closed??{}).length))invalid();
  let last=0;
  for(const a of row.attempts){
   if(!valid(a)||!text(a.id,100)||!a.id||ids.has(a.id)||a.at<last||
    !Array.isArray(a.ok)||a.ok.length!==q.fields.length||!a.ok.every(flag=>typeof flag==='boolean'))invalid();
   ids.add(a.id);last=a.at;
  }
  if(row.others!==undefined&&(!row.draft||!Array.isArray(row.others)))invalid();
  if(row.draft!=null&&!valid(row.draft))invalid();
  for(const d of draftsOf(row)){
   if(!valid(d)||(d.by!==undefined&&!deviceId(d.by))||d.at<=(row.closed?.[origin(d)]??0))invalid();
  }
 }
 return book;
}

export function mergeFocus(local,incoming,{parallel=false}={}){
 const topic=local.topicId;
 const result=structuredClone(validateFocus(local,topic));
 const rows=new Map(result.items.map(r=>[identity(r.question),r]));
 for(const src of validateFocus(incoming,topic).items){
  const dst=rows.get(identity(src.question));
  if(!dst){result.items.push(structuredClone(src));continue;}
  const attempts=new Map(dst.attempts.map(a=>[a.id,a]));
  for(const answer of src.attempts){
   const old=attempts.get(answer.id);
   if(old&&!equal(answer,old))throw Error('特訓或加練的作答編號衝突，請保留兩份備份。');
   if(!old)attempts.set(answer.id,structuredClone(answer));
  }
  dst.attempts=[...attempts.values()].sort((a,b)=>a.at-b.at||a.id.localeCompare(b.id));
  mergeDrafts(dst,src,parallel);
 }
 if(incoming.reviews?.length){
  const events=new Map((result.reviews??[]).map(e=>[e.id,e]));
  for(const event of incoming.reviews){
   const prev=events.get(event.id);
   if(prev&&!equal(prev,event))throw Error('自評紀錄編號衝突，已保留本機版本。');
   events.set(event.id,structuredClone(event));
  }
  result.reviews=[...events.values()].sort((a,b)=>a.at-b.at||a.id.localeCompare(b.id));
 }
 return validateFocus(result,topic);
}

const wrong=answer=>answer?.ok.includes(false);
export const needsRetry=row=>!!wrong(row?.attempts.at(-1));
export function pendingParts(book){
 return book.items.filter(needsRetry).sort((a,b)=>b.attempts.at(-1).at-a.attempts.at(-1).at);
}

export function focusDays(book){
 const days=new Map();
 for(const row of book.items){
  const {day}=row.question;
  if(!day||(!row.draft&&!row.attempts.length))continue;
  const info=days.get(day)??{started:true,review:false,draft:false};
  info.review||=needsRetry(row);
  info.draft||=!!row.draft;
  days.set(day,info);
 }
 return days;
}

export function focusHistory(book,filter='all',day){
 const rows=[];
 for(const item of book.items){
  if(filter==='day'&&item.question.day!==day)continue;
  const last=item.attempts.at(-1);
  if(filter!=='review'&&item.draft)rows.push({item,answer:item.draft,draft:true});
  for(const answer of item.attempts){
   const pending=answer===last&&needsRetry(item);
   if(filter!=='review'||pending)rows.push({item,answer,pending});
  }
 }
 return rows.sort((a,b)=>b.answer.at-a.answer.at);
}

export function focusStore(topic,sandbox,getStorage=()=>localStorage){
 const key=focusKey(topic,sandbox);
 let book=empty(topic),expected=null,readable=true,saved=true;
 const index=new Map(),listeners=new Set();
 const notify=immediate=>{for(const fn of listeners)fn(immediate);};
 let device;
 function browserId(){
  if(device)return device;
  try{
   const storage=getStorage(),name=key+':browser';
   const existing=storage.getItem(name);
   if(deviceId(existing))return device=existing;
   device=crypto.randomUUID();
   storage.setItem(name,device);
  }catch{device??=crypto.randomUUID();}
  return device;
 }
 function replace(next){
  book=next;
  index.clear();
  for(const row of book.items)index.set(identity(row.question),row);
 }
 function read(raw){
  return raw===null?empty(topic):validateFocus(JSON.parse(raw),topic);
 }
 try{expected=getStorage().getItem(key);replace(read(expected));}
 catch{readable=false;saved=false;}

 function write(next){
  if(!readable)throw Error('原特訓紀錄無法讀取，已停止覆寫。');
  const storage=getStorage();
  if(storage.getItem(key)!==expected)throw Error('另一分頁已變更特訓紀錄，請先備份再重新整理。');
  const value=JSON.stringify(next);
  storage.setItem(key,value);expected=value;
  saved=true;
 }
 function update(question,values,checks){
  const id=identity(question);
  let row=index.get(id);
  if(!row){
   if(!checks&&!values.some(Boolean))return;
   row={question,draft:null,attempts:[]};
   book.items.push(row);index.set(id,row);
  }
  const latest=row.attempts.at(-1);
  const by=browserId();
  let at=Math.max(Date.now(),(latest?.at??0)+1,(row.closed?.[by]??0)+1);
  for(const draft of draftsOf(row))at=Math.max(at,draft.at+1);
  if(checks){
   // Repeated clicks on unchanged results are not new attempts.
   if(row.draft||!latest||!equal(latest.values,values)){
    row.attempts.push({id:crypto.randomUUID(),at,values:[...values],ok:checks.map(c=>c.ok)});
   }
   retire(row);
  }else{
   retire(row);
   if(latest||values.some(Boolean))row.draft={at,by,values:[...values]};
  }
  try{write(book);}catch{saved=false;}
  notify(!!checks);
 }
 function addReview(data){
  if(!saved||!readable)throw Error('紀錄尚未安全保存，請先備份並重新整理。');
  refresh();
  const event={...data,id:crypto.randomUUID(),at:Date.now()};
  const next={...book,reviews:[...(book.reviews??[]),event]};
  write(validateFocus(next,topic));
  book=next;
  notify(true);
  return event;
 }
 function syncMerge(books){
  if(!saved||!readable)throw Error('本機紀錄尚未安全保存，請先備份再重試。');
  const changed=refresh();
  if(!saved)throw Error('無法讀取本機特訓與加練紀錄。');
  const merged=books.reduce((acc,remote)=>mergeFocus(acc,remote,{parallel:true}),book);
  if(equal(book,merged))return changed;
  write(merged);
  replace(merged);
  return true;
 }
 function subscribe(fn){listeners.add(fn);return ()=>listeners.delete(fn);}
 // A JSON import must either update both stores or leave both untouched.
 // Validate and merge before touching the existing lesson backup.
 function withImport(data,saveLesson){
  if(data===undefined)return saveLesson();
  const merged=mergeFocus(book,data);
  const before=expected,wasSaved=saved;
  write(merged);
  try{
   const result=saveLesson();
   replace(merged);
   notify(true);
   return result;
  }catch(err){
   const store=getStorage();
   if(store.getItem(key)===expected){
    if(before===null)store.removeItem(key);else store.setItem(key,before);
    expected=before;saved=wasSaved;
   }
   throw err;
  }
 }
 function refresh(){
  if(!saved)return false;
  try{
   const current=getStorage().getItem(key);
   if(current===expected)return false;
   replace(read(current));expected=current;
   return true;
  }catch{readable=false;saved=false;return false;}
 }
 return {key,update,addReview,withImport,refresh,browserId,syncMerge,subscribe,book:()=>book,get(q){
   const row=index.get(identity(q));
   return row?.draft||row?.attempts.length?row:undefined;
  },
  saved:()=>saved,readable:()=>readable,
  backup(){
   refresh();
   return hasFocusWork(book)?{localFocusWork:structuredClone(book)}:{};
  }
 };
}
