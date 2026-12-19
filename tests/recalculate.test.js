import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {rcCurrentCourse,rcPreviousCourse,rcLegacyCourse,rcDisplay} from '../site/rc-units.js';
import {practiceCourse} from '../site/studio/applied-practice.js';
import {variant} from '../site/studio/variant-bank.js';
import {workedSteps} from '../site/studio/worked-steps.js';
import {currentSubmission} from '../site/studio/corrections.js';
import {evaluateText} from '../scripts/recalc-prose.mjs';

test('all five subjects match independent solutions, matrices, printed arithmetic and grading',async()=>{
 const {summary,ledger}=await import('../scripts/recalculate.mjs');
 assert.equal(summary.fields,15776);
 assert.equal(summary.matrices,670);
 assert.equal(summary.arithmetic,9153);
 assert.equal(summary.counts['課程'],2052);
 assert.equal(summary.counts['變題'],3484);
 assert.equal(ledger.trimEnd().split('\n').length,summary.fields+1);
 assert.ok(!/undefined|NaN|Infinity/.test(ledger));
 assert.equal(evaluateText('4(6²＋8²)'),400);
 assert.equal(evaluateText('[20×4200×(50−6)]/10⁵'),36.96);
 assert.equal(evaluateText('√(3²＋4²)'),5);
});

test('nominal reinforcement inputs survive every variant while SI and earlier drafts remain intact',()=>{
 const read=name=>JSON.parse(readFileSync(new URL('../site/'+name+'.json',import.meta.url)));
 const source=read('rc-curriculum'),frozen=JSON.stringify(source);
 const old=rcPreviousCourse(source),v1=rcLegacyCourse(source),current=rcCurrentCourse(source);
 assert.equal(JSON.stringify(source),frozen);
 assert.equal(rcDisplay(420,'MPa'),420/.0980665);
 for(const course of [old,v1])assert.match(course.days[1].problem,/4282\.808/);
 assert.match(current.days[1].problem,/fy=4200 kgf\/cm²/);
 assert.notEqual(old.days[1].fields[1].value,current.days[1].fields[1].value);
 assert.doesNotMatch(JSON.stringify(current),/4282\.808|285\.5205/);
 const topic='reinforced-concrete';
 for(const day of [4,7,14]){
  const group={topic,kind:'classic',day};
  assert.ok(!currentSubmission(group,{},{rcUnitSystem:'kgf-tf-v2',correctionSet:'audit-0181'}));
  assert.ok(currentSubmission(group,{},{rcUnitSystem:'kgf-tf-v3'}));
 }
 const course=practiceCourse(read('studio/content/'+topic)),grades=new Set();
 for(const l of course.lessons){
  for(const c of [...l.cases,...Array.from({length:8},(_,i)=>variant(l.cases[0],i%4,i>=4))]){
   if(!('fy' in c.params))continue;
   const v=c.params.fy;
   assert.equal(v,l.day===6?2800:l.day===7?5600:4200);
   grades.add(v);
   assert.ok(c.prompt.includes(String(v)),c.id);
   assert.doesNotMatch(c.prompt+workedSteps(c).join(' '),/4282\.808|285\.5205/);
  }
 }
 assert.deepEqual([...grades].sort(),[2800,4200,5600]);
});
