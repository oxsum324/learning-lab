import {TOPICS} from '../topics.js?v=0.22.2';
import {allFormulaCards} from './formulas.js?v=0.22.2';
import {CONCEPTS} from './daily-concepts.js?v=0.22.2';
import {variant} from './variant-bank.js?v=0.22.2';
import {firstStep} from './first-step.js?v=0.22.2';

const subjects=Object.keys(TOPICS);
const dayMs=86400000,epoch=Date.UTC(2026,11,15)/dayMs;
const clock=new Intl.DateTimeFormat('en-GB',{
 timeZone:'Asia/Taipei',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',hourCycle:'h23'
});
const mod=(n,d)=>((n%d)+d)%d;
export function dailyTime(date=new Date()){
 const parts=Object.fromEntries(clock.formatToParts(date).map(p=>[p.type,Number(p.value)]));
 return {day:Date.UTC(parts.year,parts.month-1,parts.day)/dayMs,slot:parts.hour<12?0:parts.hour<18?1:2};
}
export const dateKey=day=>new Date(day*dayMs).toISOString().slice(0,10);

// 17 and 11 are coprime to 40 and 30. Each five-day round advances one
// full step per subject. Switching the current course never rerolls a day.
export function dailyPlan(day){
 const n=day-epoch,round=Math.floor(n/subjects.length);
 const formulaTopic=subjects[mod(n,subjects.length)],topic=subjects[mod(n+2,subjects.length)];
 const cards=allFormulaCards(formulaTopic);
 const card=cards[mod(17*round+1,cards.length)];
 const lessonDay=mod(11*round+5,30)+1;
 // Mix both types of variations immediately, advancing each lesson once
 // on each return. All eight variants per lesson appear before repeating.
 const set=mod(4+3*mod(n,150)+Math.floor(n/150),8);
 return {day,formulaTopic,card,topic,lessonDay,index:set%4,condition:set>=4};
}

export function dailyExercise(plan,course){
 const lesson=course?.lessons?.[plan.lessonDay-1];
 if(course?.topic!==plan.topic||lesson?.day!==plan.lessonDay)throw Error('課次不符');
 const item=variant(lesson.cases[0],plan.index,plan.condition);
 const [question,answer]=CONCEPTS[item.model];
 return {item,question,answer,givens:item.givens,step:firstStep(item)};
}

export const dailyKey=sandbox=>'learning-lab:'+(sandbox?'sandbox:':'')+'daily-points:v1';
export function recentMarks(value,today){
 const out={};
 if(!value||typeof value!=='object'||Array.isArray(value))return out;
 for(let d=today;d>today-7;d--){
  const k=dateKey(d),row=value[k];
  if(Array.isArray(row))out[k]=[0,1,2].map(i=>['known','review'].includes(row[i])?row[i]:null);
 }
 return out;
}
export function markPoint(marks,today,day,slot,mark){
 const next=recentMarks(marks,today),key=dateKey(day);
 if(day>today||day<=today-7||![0,1,2].includes(slot)||!['known','review',null].includes(mark))return next;
 const row=next[key]??=[null,null,null];
 row[slot]=mark;
 return next;
}
