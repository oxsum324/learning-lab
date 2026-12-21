import {revisedDays,previousAnswers} from './correction-data.js?v=0.49.0';
import {comparisons,classicNotes,revisedChecks} from './correction-notes.js?v=0.49.0';
import {steelLegacyDay} from '../steel-units.js?v=0.49.0';
import {rcGradeDay,rcBarDay,rcDepthDay,rcStrengthDay,rcShearDay,rcCurrentDay,rcLegacyDay,rcText} from '../rc-units.js?v=0.49.0';
import {hasWorkContent} from './state.js?v=0.49.0';
import {hasClassicWork} from '../learning-flow.js?v=0.49.0';

export const classicVersions={'reinforced-concrete':'reinforced-concrete-2026-09-v4','steel-structures':'steel-structures-2026-12-v6','structural-dynamics':'structural-dynamics-2026-12-v5'};
export const correctionSet='audit-0181';
export const classicId=(topic,day)=>topic+'-c'+day;

const dayName=n=>'D'+String(n).padStart(2,'0');
const variant=(topic,day,index)=>topic+'-'+dayName(day).toLowerCase()+'-v'+index;

// Keep courses, individual variants and original short exercises distinct even on the same day.
const checkId=q=>q?.numeric&&q.topic==='reinforced-concrete'&&q.day===2?'rc-d02-numeric':q?.id?.replace(/-tf$/,'');
export const attemptsFor=(r,id)=>(r?.progressive?.attempts??[]).filter(a=>checkId(a.question)===id);
export function submittedKeys(topic,r){
 if(r.studio)return [r.studio.selected];
 const attempts=r.progressive?.attempts??[];
 const keys=new Set(attempts.map(a=>checkId(a.question)).filter(Boolean));
 if(!attempts.length||Object.values(r.values??{}).some(v=>v.trim()))keys.add(classicId(topic,r.day));
 return [...keys];
}

export async function revisedQuestion(group,item,record){
 if(item.id==='rc-d02-numeric'){
  const {numericQuestion,numericQuestionFromParameters}=await import('../graded-numeric.js?v=0.49.0');
  const meta=attemptsFor(record,item.id).at(-1)?.question.numericMeta;
  return meta?numericQuestionFromParameters(group.topic,meta.parameters,meta.seed):numericQuestion(group.topic,'correction-review');
 }
 const rc=group.topic==='reinforced-concrete';
 const bank=rc?await import('../graded-content/reinforced-concrete-extra.js?v=0.49.0'):await import('../graded-content/steel-structures-extra.js?v=0.49.0');
 const q=bank.questions.find(q=>q.day===group.day&&q.id===item.id);
 if(!q)throw Error('找不到對應的原版小題');
 if(!rc)return q;
 const converted=JSON.parse(JSON.stringify(q),(_,v)=>typeof v==='string'?rcText(v):v);
 return {...converted,id:q.id+'-tf',version:q.version+1};
}

export function groupIndex(topic){
 const groups=[];
 for(const [n,[title,before,after,labels]] of Object.entries(revisedChecks[topic]??{})){
  const day=Number(n),prefix=topic==='reinforced-concrete'?'rc':'st';
  const items=Object.entries(labels).map(([suffix,type])=>({id:prefix+'-'+dayName(day).toLowerCase()+'-'+suffix,type,fields:[]}));
  groups.push({id:topic+'-q'+n,kind:'check',title,notes:[before,after],day,label:'原版小題 · '+dayName(day),items,keys:items.map(q=>q.id)});
 }
 for(const [model,days] of Object.entries(revisedDays[topic])){
  for(const day of days){
   if(model==='trends'){
    groups.push({id:day,kind:day.includes('-t')?'warmup':'exam',keys:[day]});
   }else if(model==='classic'){
    const id=classicId(topic,day);
    groups.push({id,day,kind:model,keys:[id]});
   }else{
    const keys=(model==='stability'?[3]:[0,1,2,3,4]).map(i=>variant(topic,day,i));
    groups.push({id:topic+'-s'+day,day,model,kind:'studio',keys});
   }
  }
 }
 return groups;
}

export function subjectSummary(topic,records){
 const groups=groupIndex(topic),done=new Set(records.flatMap(r=>submittedKeys(topic,r)));
 return {total:groups.length,done:groups.filter(g=>g.keys.some(k=>done.has(k))).length};
}

export function correctionCatalog(course,warmups,exams){
 const {topic,lessons}=course;
 return groupIndex(topic).map(g=>{
  if(g.kind==='check')return {...g,topic};
  let title,items,notes,label;
  const lesson=lessons[g.day-1];
  if(g.kind==='classic'){
   const original=topic==='reinforced-concrete'?rcCurrentDay(lesson.original):lesson.examOriginal??lesson.original;
   [title,...notes]=classicNotes[topic][g.day];
   if(topic==='reinforced-concrete'&&[4,7,14].includes(g.day))notes[1]+=' 本次新題另指定混凝土強度 280 與鋼筋應力 4200 kgf/cm²，與舊題的差額也包含材料變動。';
   items=[{...original,id:g.id}];
   label='原版短題 · '+dayName(g.day);
  }else if(g.kind==='studio'){
   items=g.keys.map(id=>lesson.cases.find(c=>c.id===id));
   title=items[0].title;
   notes=comparisons[g.model];
   label='工作室題組 · '+dayName(g.day);
  }else{
   const bank=g.kind==='warmup'?warmups:exams;
   items=[bank.find(t=>t.id===g.id)];
   title=items[0].title;
   label=(g.kind==='warmup'?'暖身例題':'模擬大題')+' · 第 '+(bank.indexOf(items[0])+1)+' 題';
   notes=comparisons[g.id];
  }
  return {...g,topic,title,notes,label,items};
 });
}

export function changedFields(item){
 const before=previousAnswers[item.id]??{};
 return item.fields.filter(f=>Object.hasOwn(before,f.id)).map(f=>({...f,before:before[f.id]}));
}

// Only mark a current submission when the question version can be established.
export function currentSubmission(group,item,record){
 if(group.kind==='studio'&&(item.model==='torsion'||item.fields?.some(f=>f.id==='s5'))){
  const snapshot=record.studio?.workspaces?.[item.id]?.snapshot;
  return !!snapshot&&snapshot.prompt===item.prompt&&JSON.stringify(snapshot.fields)===JSON.stringify(item.fields);
 }
 if(record.correctionSet===correctionSet&&(group.topic!=='reinforced-concrete'||group.kind!=='classic'))return true;
 if(group.kind==='classic'){
  if(group.topic==='reinforced-concrete'){
   if(record.rcUnitSystem==='kgf-tf-v8')return true;
   if(group.day===14)return false;
   if(record.rcUnitSystem==='kgf-tf-v7')return true;
   if(record.rcUnitSystem==='kgf-tf-v6')return group.day!==6;
   if([2,3,4,6,7,14,23].includes(group.day))return false;
   return ['kgf-tf-v3','kgf-tf-v4','kgf-tf-v5'].includes(record.rcUnitSystem)||(group.day===5&&record.rcUnitSystem==='kgf-tf-v2');
  }
  if(group.topic==='steel-structures')return record.steelUnitSystem==='exam-cm-v3';
  return record.curriculumVersion==='structural-dynamics-2026-12-v5';
 }
 const s=record.studio?.workspaces?.[item.id]?.snapshot;
 return !!s&&!!previousAnswers[item.id]&&s.prompt===item.prompt&&JSON.stringify(s.fields)===JSON.stringify(item.fields);
}

export function entriesFor(groups,state,{done=false,answers=false}={}){
 const history=new Map();
 for(const r of [...state.records].sort((a,b)=>Date.parse(b.submittedAt)-Date.parse(a.submittedAt))){
  for(const id of submittedKeys(state.topicId,r)){
   if(!history.has(id))history.set(id,[]);
   history.get(id).push(r);
  }
 }
 return groups.map(group=>{
  const d=state.drafts[group.day];
  const entries=group.items.map(item=>{
   const records=history.get(item.id)??[],changes=changedFields(item);
   const draft=group.kind==='classic'?hasClassicWork(d):group.kind==='check'?!!d&&!!attemptsFor(d,item.id).length:hasWorkContent(d?.studio?.workspaces[item.id]);
   const updated=records.some(r=>currentSubmission(group,item,r));
   const priority=(records.length?(updated?2:0):4)+(changes.length?0:1);
   return {item,records,changes,draft,updated,priority};
  }).filter(e=>(!done||e.records.length)&&(!answers||e.changes.length));
  const priority=Math.min(...entries.map(e=>e.priority));
  return {...group,entries,priority};
 }).filter(g=>g.entries.length).sort((a,b)=>a.priority-b.priority||(a.day??31)-(b.day??31));
}

export function personalFields(record,lesson){
 const snap=record.studio?.workspaces?.[record.studio.selected]?.snapshot;
 // Use the archived units, never append a current unit to a legacy SI value.
 let fields=snap?.fields??lesson.original.fields;
 if(!snap&&['kgf-tf-v1','kgf-tf-v2'].includes(record.rcUnitSystem))fields=rcLegacyDay(lesson.original).fields;
 if(!snap&&record.rcUnitSystem==='kgf-tf-v3')fields=rcGradeDay(lesson.original).fields;
 if(!snap&&record.rcUnitSystem==='kgf-tf-v4')fields=rcBarDay(lesson.original).fields;
 if(!snap&&record.rcUnitSystem==='kgf-tf-v5')fields=rcDepthDay(lesson.original).fields;
 if(!snap&&record.rcUnitSystem==='kgf-tf-v6')fields=rcStrengthDay(lesson.original).fields;
 if(!snap&&record.rcUnitSystem==='kgf-tf-v7')fields=rcShearDay(lesson.original).fields;
 if(!snap&&record.rcUnitSystem==='kgf-tf-v8')fields=rcCurrentDay(lesson.original).fields;
 if(!snap&&record.steelUnitSystem==='tf-cm2-v1')fields=steelLegacyDay(lesson.original).fields;
 if(!snap&&lesson.examOriginal&&['exam-cm-v2','exam-cm-v3'].includes(record.steelUnitSystem))fields=lesson.examOriginal.fields;
 const checks=Array.isArray(record.assessment.checks)?record.assessment.checks:[];
 return fields.flatMap((f,i)=>{
  const value=record.values?.[f.id];
  if(value===undefined||!String(value).trim())return [];
  const check=checks[i];
  return [{label:check?.label??f.label,value,unit:check?.unit??f.unit}];
 });
}

// An in-progress solution must survive opening a fresh copy. A submitted workspace
// can be reset only if its matching archive is still present.
export function protectedWork(work,records){
 if(!work)return false;
 if(!work.submittedId)return hasWorkContent(work)||!!work.startedAt||!!work.firstValues;
 const archive=records.find(r=>r.id===work.submittedId&&r.studio?.selected===work.caseId);
 const saved=archive?.studio.workspaces?.[work.caseId];
 if(!saved||JSON.stringify(work.warmups)!==JSON.stringify(saved.warmups)||work.hint!==saved.hint)return true;
 return work.activeMs>0||JSON.stringify(work.values)!==JSON.stringify(archive.values)||
  work.reasoning!==archive.reasoning||work.explanation!==archive.explanation||work.diagnostic!==archive.mistake||
  JSON.stringify(work.drawing)!==JSON.stringify(archive.drawing);
}
