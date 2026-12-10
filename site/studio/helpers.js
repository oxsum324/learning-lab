import {dayStatus,needsReview} from '../learning-flow.js?v=0.17.11';
import {hasDrawing} from '../drawing-model.js?v=0.17.11';
import {lessonInsight} from './insights.js?v=0.17.11';

const hasWorkContent=w=>!!w&&!w.submittedId&&(w.activeMs>0||w.hint>0||w.answerViewed||w.warmups.length>0||w.reasoning.trim()||w.explanation.trim()||w.diagnostic.trim()||Object.values(w.values).some(v=>String(v).trim())||hasDrawing(w.drawing));

export function formatValues(fields,values){
 if(!values||typeof values!=='object')return '未填';
 const list=Array.isArray(fields)&&fields.length?fields:Object.keys(values).map(id=>({id,label:id,unit:''}));
 const parts=list.filter(f=>values[f.id]!==undefined&&String(values[f.id]).trim()!=='').map(f=>`${f.label} = ${values[f.id]}${f.unit?' '+f.unit:''}`);
 return parts.length?parts.join('；'):'未填';
}

export function caseOptionLabel(exercise,draft,records){
 const w=draft?.studio?.workspaces?.[exercise.id];
 const submitted=records.some(r=>r.studio?.selected===exercise.id);
 const hasDraft=hasWorkContent(w);
 const tag=submitted&&hasDraft?'（已提交·有草稿）':submitted?'（已提交）':hasDraft?'（有草稿）':'';
 return exercise.type+tag;
}

export function dayVariantStats(state,day){
 const submittedIds=new Set(state.records.filter(r=>r.day===day&&r.studio?.selected).map(r=>r.studio.selected));
 const workspaces=state.drafts[day]?.studio?.workspaces??{};
 const draftCount=Object.values(workspaces).filter(hasWorkContent).length;
 return {submittedCases:submittedIds.size,draftCases:draftCount};
}

export function filterLesson(state,lesson,query,filter='all'){
 const q=(query||'').trim().toLowerCase();
 if(q&&!('d'+String(lesson.day).padStart(2,'0')+' '+lesson.focus).toLowerCase().includes(q))return false;
 if(filter==='core')return lessonInsight(lesson).tier==='core';
 const info=dayStatus(state,lesson.day);
 if(filter==='draft')return info.draft;
 if(filter==='review')return info.review;
 if(filter==='done')return info.count>0;
 if(filter==='todo')return !info.draft&&info.count===0;
 return true;
}

export function filterRecord(record,filter='all',currentDay=null){
 if(filter==='review')return needsReview(record);
 if(filter==='day')return currentDay!==null&&record.day===currentDay;
 return true;
}

export function warmupProgress(warmups,attempts){
 const answered=new Set((attempts??[]).map(a=>a.id));
 const done=(warmups??[]).filter(q=>answered.has(q.id)).length;
 return {done,total:(warmups??[]).length};
}

export function timerBudgetStatus(activeMs,targetMinutes){
 const sec=Math.floor(Math.max(0,activeMs)/1000);
 const targetSec=Math.max(1,targetMinutes)*60;
 const over=sec>targetSec;
 const remainMin=Math.ceil(Math.max(0,targetSec-sec)/60);
 return {over,text:over?`已超過本次 ${targetMinutes} 分鐘建議時長，可先提交原稿再訂正`:`距本次 ${targetMinutes} 分鐘建議尚餘約 ${remainMin} 分鐘`};
}

const WEEKDAY_NAMES=['週日','週一','週二','週三','週四','週五','週六'];
const SUNDAY_CYCLE=['structural-dynamics','soil-foundations','reinforced-concrete','steel-structures'];
const MODE_B_MAP={1:'reinforced-concrete',2:'steel-structures',3:'structural-dynamics',4:'soil-foundations',5:'reinforced-concrete',6:'steel-structures'};

export function todayRotation(date=new Date()){
 const dow=date.getDay();
 const secondary=dow===0?SUNDAY_CYCLE[Math.floor((date.getDate()-1)/7)%4]:MODE_B_MAP[dow];
 return {weekday:WEEKDAY_NAMES[dow],primary:'structural-analysis',secondary};
}

export function reviewDueState(pending,date=new Date()){
 if(!pending?.due)return null;
 const today=`${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;
 return pending.due<=today?'due':'scheduled';
}

export function initialStageForLesson(isSpecialSession,reviewMode){
 return isSpecialSession||reviewMode==='advanced'?'solve':'warmup';
}
