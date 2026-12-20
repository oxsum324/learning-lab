import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {TOPICS} from '../site/topics.js';
import {dailyTime,dailyPlan,dailyExercise,dateKey,retryExercise,recentRecall,recordRecall,recallSummary} from '../site/studio/daily-plan.js';
import {problemDiagram} from '../site/studio/diagram.js';
import {diagramAnnotations} from '../site/studio/read-diagram.js';
import {firstStep} from '../site/studio/first-step.js';
import {acceptsStep,answerLines,stepTolerance} from '../site/studio/review-step.js';

const courses=Object.fromEntries(Object.keys(TOPICS).map(id=>[id,JSON.parse(readFileSync(new URL('../site/studio/content/'+id+'.json',import.meta.url)))]));
const start=dailyTime(new Date('2026-12-15T00:00:00Z')).day;
class Shape{
 constructor(tagName){this.tagName=tagName;this.attrs={};this.dataset={};this.children=[];}
 append(e){e.ownerSVGElement=this;this.children.push(e);}
 getAttribute(k){return this.attrs[k];}
 setAttribute(k,v){
  this.attrs[k]=String(v);
  if(k.startsWith('data-'))this.dataset[k.slice(5)]=String(v);
 }
 querySelectorAll(){return this.children.filter(e=>e.dataset.vector||e.dataset.support||e.tagName==='text');}
}
globalThis.document={createElementNS:(_,tag)=>new Shape(tag)};

function diagramText(c){
 const svg=problemDiagram(c);
 return [svg.getAttribute('aria-label'),...diagramAnnotations(svg,c).map(([,note])=>note)].join(' ');
}
// Exclude subscripts like P1 and superscript unit powers. Keep coefficients
// in conditions, including e.g. rho=0 and the printed number in "80%".
function noCopy(q,text,id){
 assert.ok(Number.isFinite(q.value)&&q.value!==0,id);
 assert.doesNotMatch(answerLines(q).join(' '),/undefined|Infinity|NaN/,id);
 const tokens=(text+' '+q.label).match(/(?<![\p{Script=Latin}\d.])[−+-]?\d+(?:\.\d+)?(?:[Ee][-+]?\d+)?(?![\d.])/gu)??[];
 for(const n of tokens){
  assert.ok(!acceptsStep(q,Number(n.replace('−','-'))),id+' · '+q.label+' 可照填 '+n);
 }
}

test('every evening card and primer requires more than copying prompt, diagram or tapped annotations',()=>{
 const counts={},models=new Set();
 for(let i=0;i<1200;i++){
  const plan=dailyPlan(start+i),course=courses[plan.topic];
  const task=dailyExercise(plan,course),{item,step}=task;
  const art=diagramText(item);
  noCopy(step,task.givens+' '+art,item.model);
  noCopy(firstStep(item),item.prompt+' '+art,item.model+' lab');
  const next=retryExercise(plan,course,task);
  assert.equal(item.model,next.item.model);
  assert.equal(item.condition,next.item.condition);
  assert.equal(step.label,next.step.label);
  assert.equal(step.unit,next.step.unit);
  assert.notEqual(task.givens,next.givens);
  assert.ok(Math.abs(step.value-next.step.value)>stepTolerance(step)+stepTolerance(next.step),item.model);
  counts[plan.topic]=(counts[plan.topic]??0)+1;
  models.add(item.model);
 }
 assert.deepEqual(Object.values(counts),[240,240,240,240,240]);
 assert.equal(models.size,85);
 let total=0;
 for(const course of Object.values(courses))for(const lesson of course.lessons)for(const c of lesson.cases){
  noCopy(firstStep(c),c.prompt+' '+diagramText(c),c.id);
  total++;
 }
 assert.equal(total,750);
});

test('the compaction example needs dry weight and relative compaction, including a change of wet weight',()=>{
 const plan=dailyPlan(start+2),course=courses[plan.topic],{item,step}=dailyExercise(plan,course);
 assert.equal(item.model,'compaction');
 assert.equal(step.unit,'%');
 assert.equal(step.label,'相對壓實度');
 assert.ok(acceptsStep(step,85.92));
 assert.ok(acceptsStep(firstStep(item),16.325));
 assert.match(step.working[0],/18\.48.*0\.132.*16\.325/);
 for(const n of [18.48,19,.132,16.325,.8592,NaN])assert.ok(!acceptsStep(step,n));
 for(const condition of [true,false])for(let index=0;index<4;index++){
  const r=dailyExercise({...plan,index,condition},course);
  const {gamma,w,gdmax}=r.item.params;
  const expected=gamma*(condition?.95:1)/(1+w)/gdmax*100;
  assert.ok(Math.abs(r.step.value-expected)<1e-9&&expected<=100);
 }
});

test('bolt group shear capacity accepts decimals and a count of redundants requires an integer',()=>{
 for(let i=0;i<150;i++){
  const p=dailyPlan(start+i),{item,step}=dailyExercise(p,courses[p.topic]);
  if(item.model==='bolt'){
   const {diameter,n}=item.params;
   assert.ok(acceptsStep(step,1.8*Math.PI*(diameter/20)**2*n*(item.condition?2:1)));
   assert.ok(!step.integer);
  }
  if(item.model==='stability'){
   assert.ok(step.integer);
   assert.ok(!acceptsStep(step,step.value+.001));
  }
 }
});

test('a retry never overwrites first or delayed performance, and review history expires after seven dates',()=>{
 const d=start,k=dateKey(d);
 const initial=recordRecall({},d,d,2,'seen');
 const corrected=recordRecall(initial,d,d,3,'pass');
 assert.deepEqual(initial[k],{firstDay:d,first:'seen',index:2,delayed:null});
 assert.equal(corrected[k].first,'seen');
 assert.deepEqual(recallSummary(corrected,d),{pass:0,miss:0,seen:0,pending:[]});
 assert.deepEqual(recallSummary(corrected,d+1).pending,[d]);
 for(const outcome of ['pass','miss','seen']){
  const later=recordRecall(corrected,d+1,d,0,outcome);
  const retake=recordRecall(later,d+1,d,1,'pass');
  assert.equal(retake[k].delayed,outcome);
  assert.equal(recallSummary(retake,d+1)[outcome],1);
  assert.deepEqual(recallSummary(retake,d+2).pending,[]);
  assert.deepEqual(recentRecall(retake,d+7),{});
 }
 // Someone first opening yesterday's deck today hasn't done a delayed test.
 assert.deepEqual(recallSummary(recordRecall({},d+1,d,1,'pass'),d+1).pending,[]);
 assert.deepEqual(recentRecall({[k]:{first:'pass',index:-5,firstDay:d}},d),{});
 assert.deepEqual(recordRecall({},d,d+1,1,'pass'),{});
});
