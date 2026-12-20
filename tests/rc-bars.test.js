import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {bars,barTable} from '../site/rebar.js';
import {beamSection,depthRule} from '../site/beam-depth.js';
import {rcGradeCourse,rcBarCourse,rcDepthCourse,rcCurrentCourse} from '../site/rc-units.js';
import {numericModel,numericParameterSets,numericQuestionFromParameters} from '../site/graded-numeric.js';
import {practiceCourse,visibleNumbers,independent} from '../site/studio/applied-practice.js';
import {variant} from '../site/studio/variant-bank.js';
import {workedSteps,exampleSteps} from '../site/studio/worked-steps.js';
import {firstStep} from '../site/studio/first-step.js';
import {acceptsStep} from '../site/studio/review-step.js';
import {barReference} from '../site/studio/formula-review.js';
import {EXAM_CASES} from '../site/studio/exam-bank.js';
import {EXTRA_CASES} from '../site/studio/extra-bank.js';
import {TREND_CASES} from '../site/studio/trends.js';
import {appliedTrend} from '../site/studio/applied-trends.js';
import {morningExercise} from '../site/studio/morning.js';
import concrete from '../site/studio/morning-concrete.js';

const topic='reinforced-concrete';
const read=name=>JSON.parse(readFileSync(new URL('../site/'+name+'.json',import.meta.url)));
const lessons=practiceCourse(read('studio/content/'+topic)).lessons;
// Independent tabulation in mm². Parse the printed callout rather than trusting saved metadata.
const nominal={10:71.33,13:126.7,16:198.6,19:286.5,22:387.1,25:506.7,29:646.9,32:814.3};
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8*Math.max(1,Math.abs(b)),a+' vs '+b);
function fromPrompt(text){
 const m=/(\d+)-D(\d+)/.exec(text);
 assert.ok(m&&nominal[m[2]]&&Number(m[1])>0,text);
 return +m[1]*nominal[m[2]];
}
const leak=/(?:\bA[sₛvt]t?[′']?|拉筋|頂筋|壓筋|底筋|每支|單支面積|鋼筋面積各)\s*[=＝]?\s*[\d,.]+\s*(?:mm²|cm²)/u;
test('nominal areas, not rounded diameter circles, and archived v3 answers',()=>{
 for(const [d,A] of Object.entries(nominal)){
  const r=bars(1,Number(d));
  near(r.mm2,A);near(r.cm2*100,A);
  assert.ok(barTable.includes('D'+d+'（'));
 }
 for(const pair of [[0,10],[1.5,22],[4,24],[1,NaN]])assert.throws(()=>bars(...pair));
 const source=read('rc-curriculum'),snapshot=JSON.stringify(source);
 const old=rcGradeCourse(source),current=rcCurrentCourse(source);
 assert.equal(JSON.stringify(source),snapshot);
 assert.match(old.days[1].problem,/As=1,500 mm²/);
 near(old.days[1].fields.find(f=>f.id==='mn').value,28.720588235294116);
 for(const [day,mark] of [[2,'3-D25'],[3,'4-D25'],[4,'3-D22'],[6,'2-D10'],[7,'3-D22'],[14,'1-D10']]){
  const d=current.days[day-1];
  assert.ok(d.problem.includes(mark));assert.doesNotMatch(d.problem,leak);
  assert.ok(d.guide.worked.join(' ').includes(mark));
  assert.notDeepEqual(d.fields,old.days[day-1].fields);
 }
});
test('all RC bar schedules agree with the independent first step and the unrevealed sketch labels',()=>{
 let schedules=0,inverses=0;
 for(const l of lessons){
  const seed=l.cases[0];
  if(!seed.params.barCount)continue;
  for(const c of [...l.cases,...Array.from({length:8},(_,i)=>variant(seed,i%4,i>=4))]){
   const givens=c.prompt+' '+c.drawing.labels.join(' ');
   assert.doesNotMatch(givens,leak);
   if(['As','Av','db'].includes(c.unknown)){
    if(c.unknown==='Av'){
     assert.match(givens,/梁底受拉主筋 4-D25/);assert.doesNotMatch(givens,/\d+-D(?:10|13)\b/);
    }else assert.doesNotMatch(givens,/\d+-D\d+/);
    assert.ok(!c.params.barCount);inverses++;continue;
   }
   const area=fromPrompt(c.prompt),steps=c.id?workedSteps(c):exampleSteps(c);
   const mm=Number(area.toFixed(2)),cm=Number((area/100).toFixed(4));
   assert.ok(steps.some(s=>s.includes(mm+' mm²')&&s.includes(cm+' cm²')),c.prompt);
   assert.ok(!givens.includes(mm+' mm²')&&!givens.includes(cm+' cm²'));
   assert.ok(barReference(c.prompt).includes(barTable));schedules++;
   if(c.model==='development')continue;
   near(c.params.As??c.params.Ast??c.params.Av,area);
   if(c.unknown)continue;
   const q=firstStep(c);
   assert.equal(q.unit,'cm²');near(q.value,area/100);
   assert.ok(acceptsStep(q,cm)&&!acceptsStep(q,cm/2)&&!acceptsStep(q,mm));
   if(c.id)assert.ok(independent(q,visibleNumbers(c.prompt)));
  }
 }
 assert.equal(inverses,7);assert.equal(schedules,149);
 const c=lessons[0].cases[0];
 assert.match(c.prompt,/4-D25/);near(firstStep(c).value,20.268);
 near(c.fields[0].value,37.29848267435294);
});
test('all D02 grade combinations calculate As from marks and reject mismatched imports',()=>{
 for(const p of numericParameterSets(topic)){
  const q=numericQuestionFromParameters(topic,p);
  for(const r of [q,numericModel(topic,p)]){
   assert.doesNotMatch(r.prompt,leak);near(fromPrompt(r.prompt),p.As);
  }
  assert.throws(()=>numericQuestionFromParameters(topic,{...p,As:p.As+1}),/配筋/);
  assert.throws(()=>numericQuestionFromParameters(topic,{...p,d:p.d+1}),/有效深度/);
  assert.throws(()=>numericModel(topic,{...p,tieSize:13}),/配筋/);
  const tension=42*fromPrompt(q.prompt),a=tension/(.85*p.fcGrade*p.b/100);
  const phi=Math.min(.9,.65+(.003*(p.d*p.beta/a-1)-p.fy/p.Es)/.012);
  near(q.numericMeta.correct,phi*tension*(p.d-a/2)/1e6);
 }
});
test('morning and trend questions hide bar areas, including individual stirrup legs and footing bars',()=>{
 for(const diag of Object.keys(concrete))for(let i=0;i<4;i++){
  const {givens,step}=morningExercise({card:{diag}},i);
  assert.doesNotMatch(givens,leak);
  if(diag==='rc-singly'){
   const T=fromPrompt(givens)*42;
   const n=i+3,d=66-4-1.27-1.27-(n>4?5.54*(n-3)/n:0);
   near(step.value,.90*T*(d-T/(2*.85*350*35))/1e5);
  }
 }
 const printed={};
 for(const bank of [EXAM_CASES,TREND_CASES,EXTRA_CASES])for(const source of bank[topic]){
  const c=appliedTrend(source),s=[c.prompt,...(c.parts??[]).map(p=>p.ask)].join(' ');
  assert.doesNotMatch(s,leak);
  const marks=s.match(/(?:\d+-)?D\d{2}/g);
  if(marks)printed[c.id]=marks;
 }
 assert.deepEqual(printed,{'rc-e1':['D13','6-D32','4-D22'],'rc-e2':['4-D22','2-D22','4-D22'],
  'rc-e3':['5-D29','4-D25','2-D13'],'rc-e5':['D19'],'rc-t2':['D13','4-D25','2-D13'],'rc-t4':['D13','5-D32'],'rc-t5':['4-D25'],'rc-x1':['4-D25','D10','D25']});
});
test('beam depth is area weighted, measured to the centroid, and independent of the face in symmetric sections',()=>{
 const g=beamSection(710,40,10,[[4,25],[2,19]],35);
 const first=710-40-9.53-12.7,second=first-12.7-35-9.55;
 near(g.d,(first*4*506.7+second*2*286.5)/(4*506.7+2*286.5));near(g.inner,second);
 assert.ok(g.d>g.inner&&g.d<first&&g.d!==(first+second)/2);
 near(beamSection(600,40,13,[[4,25]],0,'頂').d,534.6);
 assert.throws(()=>beamSection(600,40,13,[[3,25],[2,25]],20));
});
test('classic v4 drafts retain specified d, v5 derives it for the four beam problems',()=>{
 const source=read('rc-curriculum'),old=rcBarCourse(source),current=rcDepthCourse(source);
 for(const day of current.days){
  const prev=old.days[day.day-1];
  if(![2,3,6,7].includes(day.day)){assert.deepEqual(day,prev);continue;}
  assert.match(prev.problem,/d=[56]00 mm/);
  assert.doesNotMatch(day.problem,/\bd\s*[=＝]\s*\d/);
  assert.match(day.problem,/保護層至箍筋外緣/);
  assert.ok(day.guide.worked.join(' ').includes((day.day===3?'597.77':'497.77')+' mm'));
  assert.notDeepEqual(prev.fields,day.fields);
 }
 near(old.days[2].fields.find(f=>f.id==='mn').value,85125.6*(600-2026.8*4200/(2*238*900))/1e6);
});
test('morning, warmup and trend beam prompts leave the depth calculation to the learner',()=>{
 const check=text=>{
  assert.doesNotMatch(text,/(\bd\s*[=＝]|有效深度(?:為|取)?)\s*\d/);
  assert.match(text,/梁總深 h＝\d+/);assert.match(text,/箍筋.*D1[03]/);
  assert.ok(barReference(text).includes(depthRule));
 };
 for(const diag of ['rc-singly','rc-size-effect','rc-stirrup-ladder','rc-areas','rc-cover','rc-hinge']){
  for(let i=0;i<4;i++){
   const t=morningExercise({card:{diag}},i);
   check(t.givens);assert.match(t.step.expression,/d＝h−/);
  }
 }
 for(const l of lessons)if(l.cases[0].params.mainSize){
  check(l.warmups[0].prompt);check(l.warmups[2].prompt);
  for(const q of l.cases){
   check(q.prompt);
   if(q.params.gap)assert.ok(workedSteps(q).some(s=>s.includes('εmin')));
  }
 }
 for(const item of [...TREND_CASES[topic],...EXAM_CASES[topic],...EXTRA_CASES[topic]])
  if(['rc-e1','rc-e3','rc-t2','rc-t4','rc-x1'].includes(item.id))check(item.prompt);
});
