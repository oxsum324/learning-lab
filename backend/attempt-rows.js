// Structured view of submissions for coaching queries. The submitted record stays
// the source of truth: anything the platform never recorded is null, not a guess.
import {ATTEMPT_VERSION,UNSET_ERROR,classicQuestion,gradedQuestion,fingerprint,two} from '../site/attempt-model.js';
import {byModel,classifications,topicStats} from '../site/studio/exam-statistics.js';
import {needsReview} from '../site/learning-flow.js';
import {hasDrawing} from '../site/drawing-model.js';
import {identity} from '../site/studio/focus-records.js';
import {DAY_MODELS,FOCUS_CODES,DAY_FOCUS_CODES} from './day-models.js';

const DAY_MS=86400000;
// Due dates are calendar dates in Taiwan. The Worker itself runs in UTC.
export const taiwanDate=ms=>new Date(ms+8*3600000).toISOString().slice(0,10);
const iso=ms=>new Date(ms).toISOString();

const tags=(...items)=>[...new Set(items.filter(t=>typeof t==='string'&&t))];
const modelTags=model=>model?[byModel[model]?.name,model]:[];
const category=(topic,code)=>topicStats[topic]?.[code]?.name;
const positive=n=>Number.isFinite(n)&&n>0?Math.round(n):null;
const whole=n=>Number.isInteger(n)?n:null;
const errorOf=type=>typeof type==='string'&&type&&type!==UNSET_ERROR?type:null;

const row=(topic,values)=>({schema_version:ATTEMPT_VERSION,topic_id:topic,record_id:null,day:null,question_version:null,curriculum_version:null,
 hint_level:null,error_type:null,active_ms:null,confidence:null,correct_count:null,total_count:null,
 retry_due_at:null,retry_source:null,detail:null,...values});

// Same two days as the button that schedules a retry by hand.
function due(scheduled,required,at){
 if(scheduled)return {retry_due_at:scheduled,retry_source:'scheduled'};
 return required?{retry_due_at:taiwanDate(at+2*DAY_MS),retry_source:'rule'}:{};
}

export function recordAttempts(topic,record,note={}){
 const at=Date.parse(record.submittedAt),errorType=note.errorType??record.errorType;
 const review=note.marked===true||needsReview({...record,errorType}),total=whole(record.assessment?.total)||null;
 const common={record_id:record.id,day:record.day,curriculum_version:record.curriculumVersion??null,
  error_updated_at:note.errorAt??iso(at),retry_updated_at:note.knownAt??iso(at)};
 const lesson={...common,id:record.id,exercise_id:topic+'-d'+two(record.day),question_version:record.curriculumVersion??null,
  submitted_at:iso(at),hint_level:whole(record.hint),error_type:errorOf(errorType),
  active_ms:positive(record.activeMs),confidence:whole(record.confidence),
  correct_count:total?whole(record.assessment.correct):null,total_count:total,...due(note.due,review,at)};
 const model=DAY_MODELS[topic][record.day-1];
 if(record.studio){
  const c=record.studio.workspaces[record.studio.selected]?.snapshot;
  return [row(topic,{...lesson,source:'studio',question_id:record.studio.selected,
   concept_tags:tags(...modelTags(c?.model??model)),detail:c?{title:c.title,variant:c.type}:null})];
 }
 const attempts=record.progressive?.version===2?record.progressive.attempts:[];
 const written=!attempts.length||[record.reasoning,record.explanation,record.mistake].some(t=>t?.trim())||
  Object.values(record.values??{}).some(v=>String(v).trim())||hasDrawing(record.drawing);
 const rows=[];
 if(written)rows.push(row(topic,{...lesson,source:'classic',question_id:classicQuestion(topic,record.day),concept_tags:tags(...modelTags(model))}));
 let spent=0;
 for(const a of attempts){
  const q=a.question,done=Date.parse(a.at),id=gradedQuestion(topic,q);
  // The engine stores a running total. Time on written work between questions is included.
  const used=a.activeMs-spent;
  spent=Math.max(spent,a.activeMs);
  rows.push(row(topic,{...common,id:record.id+'/'+a.id,source:'graded',exercise_id:id,question_id:id,question_version:'v'+q.version,
   concept_tags:tags(...modelTags(model),q.skill),hint_level:whole(a.assistance),active_ms:positive(used),
   correct_count:Number(a.result.correct),total_count:1,submitted_at:iso(done),
   ...due(written?null:note.due,!a.result.correct||a.assistance>=2,done),detail:{title:q.model,level:q.level,type:q.type}}));
 }
 return rows;
}

const pastId=/^past-(.+)-(\d{3})-(\d)$/,extraId=/-(exam|day)-(\d+)$/;
export function questionTags(topic,id){
 const past=pastId.exec(id);
 if(past)return tags(...(classifications[topic]?.years[past[2]]?.split(' ')[past[3]-1]?.split('+')??[]).map(code=>category(topic,code)));
 const extra=extraId.exec(id);
 return extra?tags(category(topic,(extra[1]==='day'?DAY_FOCUS_CODES:FOCUS_CODES)[topic][extra[2]-1])):[];
}

// "retests" carries the dates of the platform's own seven-day rule. The browser
// works them out: the rule needs the whole question bank.
export function focusAttempts(book,retests={}){
 const topic=book.topicId,rows=[],latest=new Map(),tally=ok=>({correct_count:ok.filter(Boolean).length,total_count:ok.length});
 const add=(exercise,at,values)=>{
  const day=extraId.exec(exercise);
  const item=row(topic,{source:exercise.startsWith('past-')?'past':'focus',exercise_id:exercise,day:day?.[1]==='day'?Number(day[2]):null,
   concept_tags:questionTags(topic,exercise),submitted_at:iso(at),error_updated_at:iso(at),...values});
  rows.push(item);
  const old=latest.get(exercise);
  if(!old||item.submitted_at>old.submitted_at||item.submitted_at===old.submitted_at&&item.id>old.id)latest.set(exercise,item);
 };
 for(const {question:q,attempts} of book.items){
  const version='h'+fingerprint(identity(q));
  for(const a of attempts)add(q.id,a.at,{id:a.id,question_id:q.id+'-p'+q.part,question_version:version,...tally(a.ok),
   detail:{title:q.title,checks:q.fields.map((f,i)=>({label:f.label,unit:f.unit,expected:f.value,actual:a.values[i],ok:a.ok[i]}))}});
 }
 for(const e of book.reviews??[]){
  // Marks for a retest belong to that retest. Marks for paper work are self-graded, so no count of correct checks.
  if(e.kind==='score'){if(!e.parent)add(e.source,e.at,{id:e.id,question_id:e.source,detail:{kind:'self-marked',marks:e.marks}});}
  else add(e.source,e.at,{id:e.id,question_id:e.source,...tally(e.ok),detail:{kind:e.kind,ok:e.ok,...(e.kind==='test'?{cycle:e.cycle,values:e.values}:{})}});
 }
 // Marking a retest can settle it later than its answer was sent.
 const known=new Map([...latest].map(([id,r])=>[id,r.submitted_at]));
 for(const e of book.reviews??[])if(iso(e.at)>known.get(e.source))known.set(e.source,iso(e.at));
 for(const r of rows)r.retry_updated_at=known.get(r.exercise_id);
 for(const [id,next] of Object.entries(retests)){const r=latest.get(id);if(r)Object.assign(r,{retry_due_at:next,retry_source:'rule'});}
 return rows;
}
