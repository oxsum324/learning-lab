// Shared vocabulary of the structured submission log: question ids, error types
// and the two annotations that accompany a record. Rows are derived in the Worker.
import {pendingReview} from './practice-notes.js?v=0.73.0';

// Raise this when a column changes meaning. Browsers then send every record again.
export const ATTEMPT_VERSION=1;
export const UNSET_ERROR='未判定';
const COMMON_ERRORS=[UNSET_ERROR,'無明顯錯誤','受力模型','符號','方程','積分','單位','變形相容','方法選擇'];
const APPLIED_ERRORS=['排水條件','規範版本','參數選擇','時間分配'];
export const errorTypes=topic=>topic==='structural-analysis'?COMMON_ERRORS:[...COMMON_ERRORS,...APPLIED_ERRORS];

export const PREFIX={'structural-analysis':'sa','reinforced-concrete':'rc','steel-structures':'st','structural-dynamics':'dy','soil-foundations':'so'};
export const two=day=>String(day).padStart(2,'0');
export const classicQuestion=(topic,day)=>topic+'-c'+day;
// Generated number sets share one id. The seed and values stay in the record.
export const gradedQuestion=(topic,q)=>q.numeric?PREFIX[topic]+'-d'+two(q.day)+'-numeric':q.id.replace(/-tf$/,'');

export function fingerprint(text){
 let n=2166136261;
 for(let i=0;i<text.length;i++)n=Math.imul(n^text.charCodeAt(i),16777619);
 return (n>>>0).toString(16).padStart(8,'0');
}

// Notes stay on the device except for these enumerated values and their times.
// "marked" only says that a correction note exists, as the platform's own retry list does.
// The times let a later annotation win when two devices send the same record.
export function recordNotes(state,notes){
 const latest=new Map(),out={};
 for(const r of state.records){
  const old=latest.get(r.day),at=Date.parse(r.submittedAt);
  if(!old||at>old.at||at===old.at&&r.id>old.id)latest.set(r.day,{at,id:r.id});
 }
 for(const r of state.records){
  const error=notes?.errors&&Object.hasOwn(notes.errors,r.id)?notes.errors[r.id]:null;
  const {at,id}=latest.get(r.day),planned=notes&&id===r.id?pendingReview(notes,state,r.day):null;
  const mistake=id===r.id&&notes?.mistakes&&Object.hasOwn(notes.mistakes,r.id)&&notes.mistakes[r.id].mistake?.trim()?notes.mistakes[r.id]:null;
  const known=Math.max(at,...[error?.updatedAt,planned?.scheduledAt,mistake?.updatedAt].filter(Boolean).map(Date.parse));
  out[r.id]={knownAt:new Date(known).toISOString(),...(error?{errorType:error.type,errorAt:new Date(error.updatedAt).toISOString()}:{}),...(planned?{due:planned.due}:{}),...(mistake?{marked:true}:{})};
 }
 return out;
}

const calendarDate=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&!Number.isNaN(Date.parse(s));
const timestamp=s=>typeof s==='string'&&s.length<=30&&!Number.isNaN(Date.parse(s))&&new Date(s).toISOString()===s;
export function validateNotes(notes,records,topic){
 const invalid=()=>{throw Error('同步註記格式無效。');};
 if(!notes||typeof notes!=='object'||Array.isArray(notes))invalid();
 const ids=new Set(records.map(r=>r.id)),allowed=errorTypes(topic);
 for(const [id,note] of Object.entries(notes)){
  if(!ids.has(id)||!note||typeof note!=='object'||Object.keys(note).some(k=>!['knownAt','errorType','errorAt','due','marked'].includes(k))||note.marked!==undefined&&note.marked!==true||
   !timestamp(note.knownAt)||(note.errorType===undefined)!==(note.errorAt===undefined)||
   note.errorType!==undefined&&(!allowed.includes(note.errorType)||!timestamp(note.errorAt))||note.due!==undefined&&!calendarDate(note.due))invalid();
 }
 return notes;
}

export function validateRetests(retests,book){
 const ids=new Set([...book.items.map(row=>row.question.id),...(book.reviews??[]).map(e=>e.source)]);
 if(!retests||typeof retests!=='object'||Array.isArray(retests)||!Object.entries(retests).every(([id,date])=>ids.has(id)&&calendarDate(date)))throw Error('重測日期格式無效。');
 return retests;
}
