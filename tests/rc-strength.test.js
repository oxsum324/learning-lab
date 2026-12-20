import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {concreteBeta1Kgf,betaDerivation,strainReduction,beamFactors} from '../site/rc-strength.js';
import {rcCurrentCourse,rcDepthCourse} from '../site/rc-units.js';
import {numericParameterSets,numericQuestionFromParameters} from '../site/graded-numeric.js';
import {practiceCourse} from '../site/studio/applied-practice.js';
import {workedSteps} from '../site/studio/worked-steps.js';
import {variant,variationCount} from '../site/studio/variant-bank.js';
import {TREND_CASES} from '../site/studio/trends.js';
import {EXAM_CASES} from '../site/studio/exam-bank.js';
import {EXTRA_CASES} from '../site/studio/extra-bank.js';
import {appliedTrend} from '../site/studio/applied-trends.js';
import {barReference} from '../site/studio/formula-review.js';
import morning from '../site/studio/morning-concrete.js';

const topic='reinforced-concrete';
const read=file=>JSON.parse(readFileSync(new URL('../site/'+file+'.json',import.meta.url)));
const source=read('rc-curriculum'),classic=rcCurrentCourse(source);
const {lessons}=practiceCourse(read('studio/content/'+topic));
const near=(x,y)=>assert.ok(Math.abs(x-y)<1e-8,x+' vs '+y);
const hidden=text=>assert.doesNotMatch(text,/(?:β(?:₁|1)|beta1|壓力塊深度比|[φϕ][mv]?|折減(?:係數|因數))\s*(?:[=＝]|取|為)?\s*\d|\ba\s*[=＝]\s*0\.\d+\s*c\b/iu);

test('kgf/cm² breakpoints and reduction factors at yield, within the transition and at its upper end',()=>{
 assert.deepEqual([175,210,280,315,350,420,560,630].map(concreteBeta1Kgf),[.85,.85,.85,.825,.80,.75,.65,.65]);
 assert.match(betaDerivation(560),/280 < 560 ≤ 560/);
 assert.throws(()=>concreteBeta1Kgf(174));
 for(const fy of [2800,4200,5600]){
  const Es=2040000,ey=fy/Es;
  for(const spiral of [false,true]){
   const lo=spiral?.75:.65;
   for(const [increment,zone,value] of [[-.004,'壓力控制',lo],[0,'壓力控制',lo],[.0015,'過渡區',(lo+.9)/2],[.003,'拉力控制',.9],[.004,'拉力控制',.9]]){
    const r=strainReduction(ey+increment,fy,Es,spiral);
    assert.equal(r.zone,zone);near(r.phi,value);
   }
  }
 }
});

test('a shear building mode shape does not request a concrete reduction table',()=>{
 for(const bank of [TREND_CASES,EXAM_CASES,EXTRA_CASES])for(const [id,items] of Object.entries(bank)){
  for(const raw of items){
   const q=appliedTrend(raw);
   const refs=barReference([q.prompt,...(q.parts??[]).map(part=>part.ask)].join(' '));
   if(id!==topic)assert.deepEqual(refs,[],raw.id);
   if(['rc-e3','rc-e5'].includes(raw.id))assert.ok(refs.some(r=>r.startsWith('表 21.2.1')));
  }
 }
});

test('RC question surfaces and figure legends withhold the coefficients',()=>{
 for(const day of classic.days)hidden(day.problem);
 for(const l of lessons){
  for(const w of l.warmups)hidden(w.prompt);
  for(const c of l.cases)hidden([c.prompt,...c.drawing.labels].join(' '));
  for(let i=0;i<variationCount;i++)for(const change of [false,true]){
   const v=variant(l.cases[0],i,change);
   hidden([v.prompt,v.givens,...v.drawing.labels].join(' '));
  }
 }
 for(const bank of [TREND_CASES,EXAM_CASES,EXTRA_CASES])for(const raw of bank[topic]){
  const q=appliedTrend(raw);
  hidden(q.prompt);
  for(const part of q.parts??[])hidden(part.prompt??part.ask??'');
 }
 for(const [xs,prompt,label] of Object.values(morning))for(const x of xs){
  const text=typeof prompt==='function'?prompt(x):prompt;
  hidden(text.replaceAll('@',String(x))+' '+label);
 }
});

test('a yielded beam can still fail the ductility check, and two layers have distinct d and dt',()=>{
 const calc=c=>beamFactors(c.params,c.fields[1].value,c.fields[0].value);
 const alt=lessons[0].cases[1],t=lessons[27].cases[0];
 const r=calc(alt);
 assert.equal(r.zone,'過渡區');
 near(r.c,225.411764706);near(r.et,.0040697286);near(r.phi,.81757542265);near(r.design,36.523402734);
 assert.match(workedSteps(alt).join(''),/未達.*拉力控制/);
 const u=calc(t);
 near(t.params.d,657.712857143);near(u.dt,684.37);near(u.et,.01719074178);near(u.design,133.043343806);
 assert.equal(u.beta,.8);assert.equal(u.zone,'拉力控制');
 assert.match(workedSteps(t).join(''),/最外排.*684\.37/);
});

test('column interaction uses compatible stresses and one factor for both coordinates, without changing previous grading',()=>{
 const field=(d,id)=>d.fields.find(f=>f.id===id).value;
 for(const [i,phi,pn,mn] of [[3,.665931372549,105.933769608,21.862124672],[6,.65,118.324618809,20.904446249]]){
  const d=classic.days[i];
  near(field(d,'pn')*phi,pn);near(field(d,'mn')*phi,mn);
  near(field(d,'phi_pn'),pn);near(field(d,'phi_mn'),mn);
 }
 const old=rcDepthCourse(source).days[3];
 near(field(old,'phi_mn'),.65*field(old,'mn'));
 assert.match(classic.days[5].guide.worked.join(''),/表 21.2.1/);
});

test('graded trials cover both transition and tension control and retain v6 nominal questions',()=>{
 const sets=numericParameterSets(topic);
 let transitional=0;
 for(const p of sets){
  const q=numericQuestionFromParameters(topic,p);
  hidden(q.prompt);
  assert.equal(q.version,7);
  if(q.explanation.includes('過渡區')){
   transitional++;assert.match(q.explanation,/未達/);
  }else assert.match(q.explanation,/屬拉力控制/);
 }
 assert.equal(sets.length,48);
 assert.equal(transitional,3);
 const {deriveStrength,...old}=sets.at(-1);
 const v6=numericQuestionFromParameters(topic,old);
 assert.equal(v6.version,6);
 assert.match(v6.prompt,/名義彎矩/);
});
