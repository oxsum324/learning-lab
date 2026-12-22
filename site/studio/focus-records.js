// Local-only companion to the lesson state. Neither a lesson day nor a part's
// position in a frequency ranking is a stable key for all these exercises.
import {TOPICS} from '../topics.js?v=0.52.0';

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

export function validateFocus(book,topic){
 const invalid=()=>{throw Error('特訓或加練紀錄格式有誤，請保留原始備份。');};
 if(book?.version!==1||book.topicId!==topic||!Array.isArray(book.items))invalid();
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
  if(!Array.isArray(row.attempts)||(!row.attempts.length&&!row.draft))invalid();
  let last=0;
  for(const a of row.attempts){
   if(!valid(a)||!text(a.id,100)||!a.id||ids.has(a.id)||a.at<last||
    !Array.isArray(a.ok)||a.ok.length!==q.fields.length||!a.ok.every(flag=>typeof flag==='boolean'))invalid();
   ids.add(a.id);last=a.at;
  }
  if(row.draft!=null&&(!valid(row.draft)||row.draft.at<=last))invalid();
 }
 return book;
}

export function mergeFocus(local,incoming){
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
  const last=dst.attempts.at(-1)?.at??0;
  const drafts=[dst.draft,src.draft].filter(d=>d&&d.at>last);
  if(drafts.length===2&&!equal(drafts[0].values,drafts[1].values))throw Error('同一小題的加練或特訓草稿不同，請先核對目前草稿再合併。');
  dst.draft=structuredClone(drafts.sort((a,b)=>b.at-a.at)[0]??null);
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
  if(!day)continue;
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
 const index=new Map();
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
  const at=Math.max(Date.now(),(latest?.at??0)+1,(row.draft?.at??0)+1);
  if(checks){
   // Repeated clicks on unchanged results are not new attempts.
   if(row.draft||!latest||!equal(latest.values,values)){
    row.attempts.push({id:crypto.randomUUID(),at,values:[...values],ok:checks.map(c=>c.ok)});
   }
   row.draft=null;
  }else if(!latest&&!values.some(Boolean)){
   index.delete(id);book.items.splice(book.items.indexOf(row),1);
  }else row.draft={at,values:[...values]};
  try{write(book);}catch{saved=false;}
 }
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
 return {key,update,withImport,refresh,book:()=>book,get:q=>index.get(identity(q)),
  saved:()=>saved,readable:()=>readable,
  backup(){
   refresh();
   return book.items.length?{localFocusWork:structuredClone(book)}:{};
  }
 };
}
