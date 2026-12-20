import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {TOPICS} from '../site/topics.js';
import {assess} from '../site/core.js';
import {evaluate,invert} from '../site/studio/models.js';
import {variant} from '../site/studio/variant-bank.js';
import {appliedCase,practiceCourse,visibleNumbers} from '../site/studio/applied-practice.js';
import {appliedTrend,trendReference} from '../site/studio/applied-trends.js';
import {relatedFormulas} from '../site/studio/formula-review.js';
import {followUp} from '../site/studio/follow-up.js';
import {recordWarmup,staleExercise,prepareWork,useCurrentExercise} from '../site/studio/state.js';
import {TREND_CASES} from '../site/studio/trends.js';
import {EXAM_CASES} from '../site/studio/exam-bank.js';
import {EXTRA_CASES} from '../site/studio/extra-bank.js';

const topics=Object.keys(TOPICS);
const raw=topics.map(t=>JSON.parse(readFileSync(new URL('../site/studio/content/'+t+'.json',import.meta.url))));
const courses=raw.map(practiceCourse);
const cases=courses.flatMap(c=>c.lessons.flatMap(l=>l.cases));
const near=(a,b)=>assert.ok(Math.abs(a-b)<=1e-6*Math.max(1,Math.abs(b)),a+' vs '+b);
const verify=(item,extra=[])=>{
 const visible=[item.title,item.prompt,...(item.parts??[]).map(p=>p.ask),...item.fields.map(f=>f.label)].join(' ');
 assert.doesNotMatch(visible+JSON.stringify(item.steps??item.parts),/NaN|Infinity|undefined|\uFFFD/);
 const numbers=[0,...visibleNumbers(visible),...extra];
 const fields=item.fields;
 assert.ok(fields.length>=2&&fields.length<=10,item.id);
 assert.equal(new Set(fields.map(f=>f.id)).size,fields.length);
 for(const f of fields){
  assert.ok(Number.isFinite(f.value),item.id);
  for(const n of numbers){
   for(const v of [n,-n]){
    assert.equal(assess([f],{[f.id]:v}).correct,0,[item.id??item.model,f.label,n].join(' '));
   }
  }
  numbers.push(f.value);
 }
 const result=assess(fields,Object.fromEntries(fields.map(f=>[f.id,Number(f.value.toPrecision(6))])));
 assert.equal(result.correct,fields.length,item.id);
};
test('150 lessons retain five engineering tasks, inverse answers are independent and verifiable',()=>{
 assert.equal(new Set(cases.map(c=>c.prompt)).size,750);
 assert.equal(new Set(cases.map(c=>c.model)).size,85);
 for(const course of courses){
  assert.equal(course.lessons.length,30);
  for(const lesson of course.lessons){
   assert.equal(lesson.cases.length,5);
   for(const c of lesson.cases){
    assert.equal(c.contentRevision,5);
    assert.ok(c.fields.some(f=>f.id==='s7'));
    assert.match(c.prompt,/延伸驗算/);
    assert.ok(relatedFormulas(c).includes(c.application));
    assert.ok(c.fields.every(f=>/^s\d$/.test(f.id)));
    assert.ok(c.steps.length<=20&&JSON.stringify(c).length<30000);
    assert.equal(appliedCase(c,lesson.day),c);
    checkSketch(c);
   }
   const [base,,,inv]=lesson.cases,k=inv.unknown;
   assert.notEqual(inv.params[k],base.params[k]);
   assert.equal(inv.fields[0].unit,inv.units[k]);
   near(inv.fields[0].value,inv.params[k]);
   near(evaluate(inv.model,inv.params)[0].value,inv.target.value);
   near(invert(inv.model,inv.params,inv.target.value,false,k),inv.params[k]);
  }
 }
});
function checkSketch(c){
 const changed=c.condition&&c.model==='steel-interaction'?[1.5*c.params.Mr]:
  c.condition&&c.model==='seepage'?[1.5*c.params.i]:[];
 verify(c,changed);
}
test('all 1200 supplemental forms use actual geometry and changed conditions',()=>{
 let n=0;
 for(const course of courses)for(const l of course.lessons){
  for(const h of [false,true])for(let i=0;i<4;i++){
   const item=appliedCase(variant(l.cases[0],i,h),l.day);
   checkSketch(item);
   n++;
  }
 }
 assert.equal(n,1200);
});
test('warmups require mechanism selection and direct numerical work, preserving attempts',()=>{
 let numeric=0;
 for(const l of courses.flatMap(c=>c.lessons)){
  assert.equal(l.warmups.length,3);
  const work={values:{},hint:0,warmups:[]};
  const at='2026-12-17T16:00:00Z';
  for(const q of l.warmups){
   assert.ok(q.prompt.length<=2000);
   assert.doesNotMatch(q.prompt,/應使用哪個單位/);
   if(q.numeric){
    numeric++;
    assert.throws(()=>recordWarmup(work,q,NaN,at));
    assert.equal(recordWarmup(work,q,0,at).correct,false);
    assert.equal(recordWarmup(work,q,q.numeric.value,at).correct,true);
    assert.equal(work.warmups.at(-2).choice,'0');
    for(const n of visibleNumbers(q.prompt))assert.equal(assess([{...q.numeric,id:'s'}],{s:n}).correct,0,q.prompt);
   }else{
    assert.equal(new Set(q.options).size,3);
    assert.equal(recordWarmup(work,q,q.answer,at).correct,true);
   }
  }
 }
 assert.equal(numeric,298);
});
test('all 55 trend problems retain paper tasks, genuine independent fields and formula review',()=>{
 for(const t of topics)for(const [bank,size] of [[EXAM_CASES,5],[EXTRA_CASES,1],[TREND_CASES,5]]){
  assert.equal(bank[t].length,size);
  for(const source of bank[t]){
   const saved=structuredClone(source),c=appliedTrend(source);
   assert.deepEqual(saved,source);
   assert.ok(trendReference(c.id)?.length>20,c.id);
   verify(c);
   if(c.parts){
    assert.equal(c.parts.length,3);
    assert.equal(c.parts.reduce((n,p)=>n+p.points,0),25);
    for(const i of [0,1,2])assert.ok(c.fields.some(f=>f.part===i));
   }else{
    assert.ok(c.fields.some(f=>f.id==='application'),c.id);
    assert.match(c.prompt,/延伸驗算/);
   }
   if(c.id==='sd-t1')assert.doesNotMatch(c.prompt,/0\.38197|2\.61803/);
   if(c.id==='sa-t1')assert.doesNotMatch(c.prompt,/θ = P/);
   if(c.id==='sd-x1')assert.ok(!c.fields.some(f=>f.value===780));
  }
 }
});
test('independent mechanics spot checks on changes in all five subjects',()=>{
 const result=(id,h=false)=>followUp(cases.find(c=>c.model===id&&c.index===(h?2:0)));
 near(result('udl').value,10*36/8+13*6/4);
 near(result('udl',true).value,10*36/2+13*3);
 const p=cases.find(c=>c.model==='propped').params;
 near(result('propped').value,(p.q*p.L**4/(8*p.EI)-.0016)/(p.L**3/(3*p.EI)));
 const rc=cases.find(c=>c.model==='prestress').params;
 near(result('prestress').value,rc.P*1000/(rc.A/100)+(rc.P*rc.e/1000-9.3)*1e5/(rc.Z/1000));
 near(result('buckling').value,Math.PI**2*2040*(800-480)/330**2);
 near(result('period',true).value,2*.041*Math.sqrt(8000*2*186.39/9.81));
 near(result('darcy').value,5*.32/(.000106*2/5)/3600);
 for(const h of [false,true]){
  const t=cases.find(c=>c.model==='triaxial'&&c.condition===h);
  const theta=followUp(t).value*Math.PI/180;
  near(t.params.q/2,(t.params.s3-(h?0:t.params.u)+t.params.q/2)*Math.sin(theta)+13*Math.cos(theta));
 }
});
test('an existing calculation stays bound to its saved prompt and grading values',()=>{
 const original=raw[0].lessons[0].cases[0],next=cases[0],studio={workspaces:{}};
 assert.equal(original.fields.length,2);
 const w=prepareWork(studio,original,{});
 w.values.s0='45';
 assert.ok(staleExercise(w,next));
 assert.ok(prepareWork(studio,next,{}).snapshot.prompt===original.prompt);
 assert.throws(()=>useCurrentExercise(studio,next,new Set()));
 assert.equal(w.values.s0,'45');
});
