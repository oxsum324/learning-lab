import test from 'node:test';
import assert from 'node:assert/strict';
import {auditTransfer} from '../scripts/recalc-transfer.mjs';
import {reviewState,rubric,sumMarks,firstLoss,sources,variant,dailyThree} from '../site/studio/exam-plan.js';
import {focusStore,validateFocus,mergeFocus,snapshot} from '../site/studio/focus-records.js';
import {TOPICS} from '../site/topics.js';
import {dayCase} from '../site/studio/focus-bank.js';
import {addDays} from '../site/studio/formula-memory.js';

const topics=Object.keys(TOPICS);
const q='past-structural-analysis-115-1';
const at=day=>new Date(day+'T12:00:00').getTime();
const event=(date,data={},source=q)=>({id:crypto.randomUUID(),source,at:at(date),kind:'score',marks:[5,8,9,3],...data});
const book=(events=[],topic=topics[0])=>({version:1,items:[],topicId:topic,reviews:events});
const start='2026-12-27',due='2027-01-03',again='2027-01-10';
const first=event(start,{marks:[5,4,8,3]});
const submitted=event(due,{kind:'test',marks:undefined,values:['12','42'],ok:[true,true],cycle:0});
const grade=event(due,{parent:submitted.id});
const status=(events,date=due)=>reviewState([book(events)],date);

test('222 originals and 175 practice questions retain their weight and map to 7 closed-book cases each',()=>{
 const all=[...sources().values()];
 assert.equal(all.filter(s=>s.q.year).length,222);
 assert.equal(all.filter(s=>s.q.day).length,150);
 assert.equal(all.length,397);
 const prompts=new Set();
 for(const src of all){
  const r=rubric(src.q);
  assert.equal(sumMarks(r.map(v=>v.max)),src.q.points??25);
  assert.ok(r.every(v=>v.max>0));
  const group=new Set();
  for(let i=0;i<7;i++){
   const v=variant(src,i);
   assert.equal(v.parts.length,3);
   assert.equal(v.parts.reduce((n,x)=>n+x.points,0),25);
   assert.ok(v.fields.length>=6&&v.parts.every(p=>p.steps.length>=4));
   assert.ok(v.prompt!==src.q.prompt);
   assert.doesNotMatch(v.prompt,/undefined|NaN|Infinity/);
   assert.ok(v.fields.every(field=>Number.isFinite(field.value)&&!v.prompt.includes(field.label+'＝'+field.value)));
   group.add(v.prompt);prompts.add(v.prompt);
  }
  assert.equal(group.size,7,src.q.id);
 }
 assert.equal(prompts.size,294);
 assert.match(firstLoss(sources().get(q).q,first.marks),/列式/);
 assert.match(rubric({fields:[],points:20})[2].name,/推論/);
});

test('294 cases: independent checks on printed prompts, equation results and grading',()=>{
 const {cards,fields}=auditTransfer();
 assert.deepEqual([cards,fields],[294,1848]);
 const a=sources().get('focus-structural-analysis-exam-3'),c=sources().get('focus-reinforced-concrete-exam-2');
 assert.match(variant(a,0).prompt,/C 固定/);assert.match(variant(a,1).prompt,/C 鉸支/);
 assert.match(variant(c,0).parts[2].steps.join(''),/拉力控制/);
 assert.match(variant(c,3).parts[2].steps.join(''),/過渡區/);
});

test('seven local calendar days across New Year, no postponement on correction, no numerical-only mastery',()=>{
 const corrected=event('2026-12-29');
 const base=[first,corrected];
 assert.equal(status(base).pending[0].next,due);
 assert.ok(dailyThree([book(base)],'2027-01-02').every(s=>!s.retest));
 assert.equal(dailyThree([book(base)],due)[0].q.id,q);
 assert.equal(status([...base,submitted]).pending[0].pastTest.grade,undefined);
 assert.equal(status([...base,submitted,grade]).passed.length,1);
 for(const pair of [[{...submitted,ok:[false,true]},grade],[submitted,{...grade,marks:[5,7,9,3]}]]){
  const result=status([...base,...pair]);
  assert.equal(result.passed.length,0);
  assert.equal(result.pending[0].next,again);
  assert.notEqual(result.pending[0].cycle,status(base).pending[0].cycle);
 }
 const picks=dailyThree([book([...base,submitted,grade])],due);
 assert.equal(picks[0].q.id,q);
 assert.ok(picks[0].complete);
});

test('cold rotation reaches five subjects, per-subject filters give three distinct papers and actual losses increase priority',()=>{
 const subjects=new Set();
 for(let i=0;i<5;i++){
  const d=addDays(start,i),p=dailyThree([],d);
  assert.equal(p.length,3);
  for(const s of p)subjects.add(s.topic);
  for(const t of topics){
   const picks=dailyThree([],d,t);
   assert.equal(new Set(picks.map(s=>s.q.id)).size,3);
   assert.ok(picks.every(s=>s.topic===t&&s.stat.freq>0));
  }
 }
 assert.equal(subjects.size,5);
 const src=sources().get(q),withLoss=status([first]);
 assert.equal(withLoss.rank(src).loss,1-20/25);
 assert.ok(withLoss.rank(src).weight>status([]).rank(src).weight);
 const current=event(due);
 const ids=events=>dailyThree([book(events)],due).map(s=>s.q.id);
 assert.deepEqual(ids([]),ids([current]));
});

test('subject-safe score and test merges, backup even with no trend items, conflicting copies rejected',()=>{
 const data=new Map(),storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
 const log=focusStore(topics[0],true,()=>storage);
 log.addReview({source:q,kind:'score',marks:first.marks});
 assert.equal(log.backup().localFocusWork.reviews.length,1);
 const a=book([first]),b=book([submitted,grade]);
 const merged=mergeFocus(a,b,{parallel:true});
 assert.equal(merged.reviews.length,3);
 assert.deepEqual(mergeFocus(merged,b),merged);
 assert.throws(()=>mergeFocus(a,book([{...first,marks:grade.marks}])));
 assert.throws(()=>validateFocus(book([first],topics[1]),topics[1]));
 assert.throws(()=>validateFocus(book([grade]),topics[0]));
 assert.throws(()=>validateFocus(book([{...first,marks:[-1,0,0,0]}]),topics[0]));
});

test('historical focus attempts enter the same retest queue, drafts alone do not',()=>{
 for(const t of topics){
  const src=dayCase(t,7),state=book([],t);
  state.items=src.parts.map((_,i)=>({question:snapshot(src,i),attempts:[]}));
  assert.equal(reviewState([state],due).pending.length,0);
  for(const item of state.items)item.attempts.push({id:crypto.randomUUID(),at:at(start),ok:[true,false]});
  const p=reviewState([state],due).pending;
  assert.equal(p.length,1);assert.equal(p[0].q.id,src.id);assert.equal(p[0].next,due);
 }
});
