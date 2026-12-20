import {TOPICS} from '../topics.js?v=0.38.0';
import {allFormulaCards} from './formulas.js?v=0.38.0';
import {CONCEPTS} from './daily-concepts.js?v=0.38.0';
import {variant,variationCount,compact} from './variant-bank.js?v=0.38.0';
import {firstStep} from './first-step.js?v=0.38.0';
import {designMoment,resultStep,compactionStep,releaseAcceleration,stepTolerance} from './review-step.js?v=0.38.0';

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

// Test the engineering result. Some intermediate steps (e.g. K=1 or
// a released reaction) repeat an input or collapse to a constant.
function eveningStep(item){
 const {model,condition,params:p}=item;
 switch(model){
  case 'rc-flexure':case 'tbeam':return designMoment(item);
  case 'torsion':return resultStep(item,6);
  case 'rc-shear':return resultStep(item,4);
  case 'compaction':return compactionStep(item,true);
  case 'buckling':if(condition)return firstStep(item);break;
  case 'free':if(condition)return releaseAcceleration(item);break;
  case 'propped':if(condition)return resultStep(item,2);break;
  case 'bolt':case 'base-shear':case 'uplift':return resultStep(item,1);
  case 'asdlrfd':{
   const lrfd=resultStep(item),asd=resultStep(item,1);
   return {...lrfd,label:'LRFD 可用容量除以 ASD 可用容量的比值',unit:'',value:lrfd.value/asd.value,
    working:['φRn = '+compact(p.phi)+(condition?' × 0.8':'')+' × '+compact(p.Rn)+' = '+compact(lrfd.value)+' '+lrfd.unit,
     'Rn/Ω = '+compact(p.Rn)+' ÷ '+compact(p.Omega)+' = '+compact(asd.value)+' '+asd.unit],
    expression:compact(lrfd.value)+' ÷ '+compact(asd.value)};
  }
  case 'steel-interaction':{
   const check=resultStep(item);
   return {...check,label:'距互制上限的餘裕 1 − η（超出時為負）',value:1-check.value,
    working:[check.expression],expression:'1 − '+compact(check.value)};
  }
  case 'seepage':{
   const critical=resultStep(item,1),actual=p.i*(condition?1.5:1);
   return {...critical,label:'出口向上滲流力占土柱浮重的百分比',unit:'%',value:100*actual/critical.value,
    working:[critical.expression+' = '+compact(critical.value),'i = '+compact(p.i)+(condition?' × 1.5 = '+compact(actual):'')],
    expression:'i / ic × 100 = '+compact(actual)+' ÷ '+compact(critical.value)+' × 100'};
  }
  case 'two-loads':return {...resultStep(item),working:[item.steps[0]]};
 }
 return resultStep(item);
}

export function dailyExercise(plan,course){
 const lesson=course?.lessons?.[plan.lessonDay-1];
 if(course?.topic!==plan.topic||lesson?.day!==plan.lessonDay)throw Error('課次不符');
 const item=variant(lesson.cases[0],plan.index,plan.condition);
 const [question,answer]=CONCEPTS[item.model];
 return {item,question,answer,givens:item.givens,step:eveningStep(item)};
}

// Keep the same skill and boundary conditions, with disjoint grading ranges.
export function retryExercise(plan,course,previous){
 for(let i=1;i<variationCount;i++){
  const index=(previous.item.index+i)%variationCount;
  const next=dailyExercise({...plan,index},course);
  if(Math.abs(next.step.value-previous.step.value)>stepTolerance(next.step)+stepTolerance(previous.step))return next;
 }
 throw Error('缺少不同答案的同型變題');
}

export const dailyKey=sandbox=>'learning-lab:'+(sandbox?'sandbox:':'')+'daily-points:v1';
const outcomes=['pass','miss','seen'];

// A check-in is a self-rating. A delayed result is the first response on
// a later Taiwan calendar day, retained even if the learner retries.
export function recentRecall(data,today){
 const out={};
 for(let d=today;d>today-7;d--){
  const key=dateKey(d),row=data?.[key];
  if(!Number.isInteger(row?.index)||row.index<0||row.index>=variationCount||
   !Number.isInteger(row.firstDay)||row.firstDay<d||row.firstDay>today||!outcomes.includes(row.first))continue;
  out[key]={index:row.index,firstDay:row.firstDay,first:row.first,
   delayed:row.firstDay<today&&outcomes.includes(row.delayed)?row.delayed:null};
 }
 return out;
}

export function recordRecall(data,today,day,index,outcome){
 const next=recentRecall(data,today),key=dateKey(day);
 if(day>today||day<=today-7||!Number.isInteger(index)||index<0||index>=variationCount||!outcomes.includes(outcome))return next;
 const row=next[key]??={firstDay:today,first:outcome,delayed:null};
 row.index=index;
 if(row.firstDay<today&&!row.delayed)row.delayed=outcome;
 return next;
}

export function recallSummary(data,today){
 const rows=recentRecall(data,today);
 const result={pass:0,miss:0,seen:0,pending:[]};
 for(let day=today-1;day>today-7;day--){
  const row=rows[dateKey(day)];
  if(!row||row.firstDay===today)continue;
  if(row.delayed)result[row.delayed]++;
  else result.pending.push(day);
 }
 return result;
}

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
