import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {TOPICS} from '../site/topics.js';
import {dailyTime,dateKey,dailyPlan,dailyExercise,recentMarks,markPoint,dailyKey} from '../site/studio/daily-plan.js';
import {cardId} from '../site/studio/formula-memory.js';
import {CONCEPTS} from '../site/studio/daily-concepts.js';

const topics=Object.keys(TOPICS);
const courses=Object.fromEntries(topics.map(t=>[t,JSON.parse(readFileSync(new URL('../site/studio/content/'+t+'.json',import.meta.url)))]));
const day=dailyTime(new Date('2026-12-15T00:00:00Z')).day;

test('Taiwan local dates roll at midnight, periods switch at noon and 18:00',()=>{
 for(const [stamp,expected,slot] of [
  ['2026-12-14T15:59:59Z','2026-12-14',2],['2026-12-14T16:00:00Z','2026-12-15',0],
  ['2026-12-15T03:59:59Z','2026-12-15',0],['2026-12-15T04:00:00Z','2026-12-15',1],
  ['2026-12-15T09:59:59Z','2026-12-15',1],['2026-12-15T10:00:00Z','2026-12-15',2],
  ['2026-12-31T16:00:00Z','2027-01-01',0],['2028-02-28T16:00:00Z','2028-02-29',0]
 ]){
  const time=dailyTime(new Date(stamp));
  assert.equal(dateKey(time.day),expected);assert.equal(time.slot,slot);
 }
});
test('each 200-day window recalls all cards, each 150-day window covers all lessons and all 85 concepts',()=>{
 for(const start of [day-77,day,day+333]){
  const cards=new Set(),lessons=new Set(),concepts=new Set();
  const list=Array.from({length:200},(_,i)=>dailyPlan(start+i));
  for(const [i,p] of list.entries()){
   assert.deepEqual(dailyPlan(p.day),p);assert.notEqual(p.formulaTopic,p.topic);
   assert.ok(p.card.name&&p.card.formula&&p.card.note&&p.card.mnemonic);
   cards.add(p.formulaTopic+':'+cardId(p.card));
   if(i<150){lessons.add(p.topic+':'+p.lessonDay);concepts.add(dailyExercise(p,courses[p.topic]).item.model);}
   if(i%5===4){
    for(const prop of ['topic','formulaTopic'])assert.equal(new Set(list.slice(i-4,i+1).map(plan=>plan[prop])).size,5);
   }
  }
  assert.equal(cards.size,200);assert.equal(lessons.size,150);
  assert.equal(concepts.size,85);assert.deepEqual(concepts,new Set(Object.keys(CONCEPTS)));
 }
});
test('morning recall and paired explanations remain separate from the 1,200 distinct evening cases',()=>{
 const original=JSON.stringify(courses),variants=new Set();
 for(let i=0;i<1200;i++){
  const p=dailyPlan(day+i),{item,step,givens,question,answer}=dailyExercise(p,courses[p.topic]);
  assert.ok(question.endsWith('？')&&answer.length>12,item.model);
  assert.ok(givens&&step.label&&step.rule&&Number.isFinite(step.value));
  assert.doesNotMatch([question,answer,givens,step.expression].join(' '),/undefined|NaN|Infinity/);
  assert.ok(item.prompt.startsWith(givens+'\n求'));
  variants.add(item.prompt);
 }
 assert.equal(variants.size,1200);
 assert.equal(JSON.stringify(courses),original);
 assert.throws(()=>dailyExercise(dailyPlan(day),courses[topics[0]]),/課次/);
 const steel=dailyExercise(dailyPlan(day),courses['steel-structures']);
 assert.equal(steel.item.model,'buckling');assert.equal(steel.step.value,2*297);
});
test('local check-ins are reversible, limited to seven dates and isolated from sandbox and course progress',()=>{
 assert.notEqual(dailyKey(false),dailyKey(true));
 const old=markPoint({},day,day,1,'known');
 const more=markPoint(old,day,day,0,'review');
 assert.deepEqual(old[dateKey(day)],[null,'known',null]);
 assert.deepEqual(more[dateKey(day)],['review','known',null]);
 assert.deepEqual(markPoint(more,day,day,0,null),old);
 assert.deepEqual(markPoint(more,day,day-7,2,'known'),more);
 assert.deepEqual(markPoint(more,day,day+1,2,'known'),more);
 assert.deepEqual(markPoint(more,day,day,3,'other'),more);
 assert.deepEqual(recentMarks(more,day+6),more);assert.deepEqual(recentMarks(more,day+7),{});
 assert.deepEqual(recentMarks({[dateKey(day)]:['weird',45,'review',42]},day),{[dateKey(day)]:[null,null,'review']});
});
