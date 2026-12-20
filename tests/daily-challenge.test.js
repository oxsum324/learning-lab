import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {TOPICS} from '../site/topics.js';
import {dailyPlan,dailyTime,dailyExercise,dailyKey} from '../site/studio/daily-plan.js';
import {dailyTask,nextTask,gradeTask,recallStore} from '../site/studio/daily-challenge.js';
import {acceptsStep,stepTolerance,answerLines} from '../site/studio/review-step.js';
import {REASONING} from '../site/studio/noon-reasoning.js';
import {allFormulaCards} from '../site/studio/formulas.js';
import {cardId} from '../site/studio/formula-memory.js';

const start=dailyTime(new Date('2026-12-15T00:00:00Z')).day;
const courses=Object.fromEntries(Object.keys(TOPICS).map(t=>[t,JSON.parse(readFileSync(new URL('../site/studio/content/'+t+'.json',import.meta.url)))]));
const near=(value,expected)=>assert.ok(Math.abs(value-expected)<1e-7*Math.max(1,Math.abs(expected)),value+' vs '+expected);
function verify(task,id){
 const q=task.step,visible=[task.title??'',task.givens,...(task.options??[]),q.label,q.unit].join(' ');
 assert.doesNotMatch(visible+' '+answerLines(q).join(' '),/NaN|undefined|Infinity|@|\uFFFD/,id);
 assert.ok(Number.isFinite(q.value)&&!acceptsStep(q,0),id);
 assert.ok(q.expression&&q.label&&task.givens,id);
 const tokens=visible.match(/(?<![\d.])[−+-]?\d+(?:\.\d+)?(?:[Ee][-+]?\d+)?(?![\d.])/gu)??[];
 for(const n of tokens){
  const value=Number(n.replace('−','-'));
  assert.ok(!acceptsStep(q,value)&&!acceptsStep(q,-value),id+' 可沿用題面數字 '+n);
 }
 assert.equal(gradeTask(task,q.value,task.reason).ok,true);
 assert.equal(gradeTask(task,NaN,task.reason),null);
}
function distinct(a,b,id){
 assert.notEqual(a.givens,b.givens,id);
 assert.ok(Math.abs(a.step.value-b.step.value)>stepTolerance(a.step)+stepTolerance(b.step),id);
}

test('all 200 existing formula identities map to four distinct application checks without exposed answers',()=>{
 const seen=new Set(),prompts=new Set();
 for(const topic of Object.keys(TOPICS)){
  const cards=allFormulaCards(topic);
  assert.equal(cards.length,40);
  for(const card of cards){
   const plan={card,formulaTopic:topic,index:0},original=structuredClone(card),key=cardId(card);
   const tasks=[0,1,2,3].map(index=>dailyTask(0,plan,null,index));
   for(const t of tasks){
    verify(t,card.diag);
    assert.ok(!t.givens.includes(card.formula));
    prompts.add(t.givens+t.step.label);
    distinct(t,nextTask(0,plan,null,t.index),card.diag);
    for(const other of tasks.slice(t.index+1))distinct(t,other,card.diag);
   }
   assert.deepEqual(card,original);
   assert.equal(cardId(card),key);
   seen.add(card.diag);
  }
 }
 assert.equal(seen.size,200);assert.equal(prompts.size,800);
});

test('85 noon mechanisms across 150 lessons require both a justified choice and a computed result',()=>{
 const covered=new Set(),keys=new Set(),counts={};
 for(let d=0;d<150;d++){
  const plan=dailyPlan(start+d),course=courses[plan.topic];
  for(let index=0;index<4;index++){
   const t=dailyTask(1,plan,course,index),bad=t.options.filter(o=>o!==t.reason);
   verify(t,t.model);
   covered.add(t.model);keys.add(t.options.indexOf(t.reason));
   counts[plan.topic]=(counts[plan.topic]??0)+1;
   assert.equal(new Set(t.options).size,3);
   assert.equal(bad.length,2);
   assert.equal(gradeTask(t,t.step.value),null);
   for(const choice of bad)assert.deepEqual(gradeTask(t,t.step.value,choice),{number:true,reason:false,ok:false});
   assert.deepEqual(gradeTask(t,0,t.reason),{number:false,reason:true,ok:false});
   distinct(t,nextTask(1,plan,course,t.index),t.model);
  }
 }
 assert.equal(covered.size,85);assert.deepEqual(covered,new Set(Object.keys(REASONING)));
 assert.equal(new Set(Object.values(REASONING).map(row=>row[0])).size,85);
 assert.equal(keys.size,3);assert.deepEqual(Object.values(counts),[120,120,120,120,120]);
});

test('noon comparisons withhold the scheduled evening value, including on retries, for an entire cycle',()=>{
 for(let i=0;i<1200;i++){
  const plan=dailyPlan(start+i),course=courses[plan.topic],evening=dailyExercise(plan,course);
  for(const last of [undefined,0,1,2,3]){
   const task=nextTask(1,plan,course,last);
   assert.notEqual(task.index,plan.index);
   assert.ok(!task.results.some(v=>acceptsStep(evening.step,v)),task.model);
  }
 }
});

test('independent engineering checks cover each subject, branches, units and direction of change',()=>{
 const cards=Object.values(TOPICS).flatMap((_,i)=>allFormulaCards(Object.keys(TOPICS)[i]));
 const solve=(diag,index=0)=>dailyTask(0,{card:cards.find(c=>c.diag===diag)},null,index).step.value;
 near(solve('cant-p0'),16*500/(500+3*18000/27));
 near(solve('sa-flexibility'),-12/11);
 near(solve('rc-singly'),.9*(3*5.067*4.2)*((660-40-12.7-25.4/2)/10-3*5.067*4200/(.85*350*35)/2)/100);
 near(solve('rc-footing'),26*(3-.98)*(3+.98));
 near(solve('st-resistance',2),(84-26.4)/1.6);
 near(solve('st-lengths'),Math.PI**2*2040*1250*(1/500**2-1/525**2));
 near(solve('dyn-condense'),Math.sqrt((40-144/9)/.028));
 near(solve('dyn-decay'),100/Math.sqrt(1+(8*Math.PI/Math.log(25/6))**2));
 near(solve('dyn-sdof'),6*4*Math.PI**2/.38**2-(1/(1/600+1/600)+900));
 near(solve('dyn-pseudo'),.42*9.81/(2*Math.PI/.65)**2/.035);
 near(solve('soil-phase'),100*(.09*2.68*.59)/(.41-.06));
 near(solve('soil-heave'),(24*8*.65+36*8*.9)*8/(620*4));
 near(solve('soil-drainage'),8*(400**2)*.848/.197/(365*24*60));
 const p=dailyPlan(start+2),t=nextTask(1,p,courses[p.topic]);
 assert.equal(t.model,'compaction');
 near(t.step.value,-5*20.4/1.096/19);
 assert.equal(t.step.unit,'百分點');
});

test('morning, noon and evening share both entry points but keep separate delayed results and sandbox storage',t=>{
 const data=new Map();
 t.after(()=>{delete globalThis.localStorage;});
 globalThis.localStorage={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)};
 const make=(sandbox=true)=>recallStore(dailyKey(sandbox),()=>assert.fail('unexpected storage failure'));
 const deck=make(),classic=make(),live=make(false);
 for(let i=0;i<3;i++)deck.record(i,start,start,i,'pass');
 classic.read(start+1);live.read(start+1);
 assert.equal(classic.summary(start+1).pending.length,3);
 assert.equal(live.summary(start+1).pending.length,0);
 for(const [i,outcome] of ['pass','miss','seen'].entries()){
  classic.record(i,start+1,start,3,outcome);
  classic.record(i,start+1,start,0,'pass');
 }
 deck.read(start+1);
 assert.deepEqual(deck.summary(start+1),{pass:1,miss:1,seen:1,pending:[]});
 assert.ok(data.has(dailyKey(true)+':recall-v1'));
 assert.equal(data.size,3);
});
