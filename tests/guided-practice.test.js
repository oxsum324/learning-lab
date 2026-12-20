import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {TOPICS} from '../site/topics.js';
import {assess} from '../site/core.js';
import {deepGuideForModel} from '../site/studio/deep-guides.js';
import {evaluate} from '../site/studio/models.js';
import {variant,twoLoads,variationCount} from '../site/studio/variant-bank.js';
import {firstStep,reverseCheck} from '../site/studio/first-step.js';
import {retryList} from '../site/studio/coach.js';
import {EXTRA_CASES} from '../site/studio/extra-bank.js';

const courses=Object.keys(TOPICS).map(t=>JSON.parse(readFileSync(new URL('../site/studio/content/'+t+'.json',import.meta.url))));
const lessons=courses.flatMap(c=>c.lessons);
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-7*Math.max(1,Math.abs(b)),a+' ≠ '+b);
function checkPrimer(c){
 const q=firstStep(c);
 assert.ok(q?.rule&&q.label&&Number.isFinite(q.value),c.model);
 assert.doesNotMatch(q.expression,/NaN|undefined|Infinity/,c.model);
}
test('every daily model has a course guide and every original exercise has a finite checkpoint',()=>{
 assert.equal(lessons.length,150);
 assert.equal(new Set(lessons.map(l=>l.cases[0].model)).size,85);
 let inverses=0;
 for(const l of lessons){
  const g=deepGuideForModel(l.cases[0].model);
  assert.ok(g.concept&&g.workflow.length>=3&&g.checkpoints.length>=2&&g.extensions);
  assert.equal(l.cases.length,5);
  for(const c of l.cases){
   checkPrimer(c);
   if(!c.unknown)continue;
   const n=c.fields[0].value;
   near(evaluate(c.model,{...c.params,[c.unknown]:n},c.condition)[0].value,c.target.value);
   assert.match(reverseCheck(c,n),/題給目標/);
   inverses++;
  }
 }
 assert.equal(inverses,150);
});
test('1,200 separate drill prompts change at least two givens, keep units and never mutate source cases',()=>{
 const prompts=new Set();
 for(const l of lessons){
  const before=structuredClone(l.cases),base=l.cases[0];
  for(let i=0;i<variationCount;i++)for(const condition of [false,true]){
   const c=variant(base,i,condition),p=c.params;
   assert.equal(c.unitSystem,base.unitSystem);
   assert.ok(Object.keys(p).filter(k=>p[k]!==base.params[k]).length>=2,c.model);
   assert.equal(c.condition,condition);
   assert.doesNotMatch([c.prompt,...c.steps].join(' '),/NaN|undefined|Infinity/);
   prompts.add(c.prompt);
   checkPrimer(c);
   assert.ok(c.fields.every(f=>Number.isFinite(f.value)&&c.prompt.includes(f.label)));
   const values=Object.fromEntries(c.fields.map(f=>[f.id,String(f.value)]));
   assert.equal(assess(c.fields,values).correct,c.fields.length);
   if(c.model==='block')assert.ok(p.Av<=p.Agv&&p.At<=p.Agt&&.6*p.Av>p.At);
   if(c.model==='footing-eccentric')assert.ok(6*Math.abs(p.e)<=p.B);
   if(c.model==='magnify')assert.ok(p.r*(condition?1.5:1)<.75);
   if(c.model==='steel-tension')assert.ok(p.An<=p.Ag);
   if(c.model==='steel-bending')assert.ok(p.Z>=p.S);
   if(['rc-flexure','tbeam'].includes(c.model)){
    const a=c.fields.find(f=>f.label.includes('壓力塊')).value;
    const depth=a/p.beta1;
    assert.ok(depth>0&&depth<p.d&&p.ecu*(p.d-depth)/depth>=p.fy/p.Es,c.model);
   }
  }
  assert.deepEqual(l.cases,before);
 }
 assert.equal(prompts.size,1200);
});
test('both load orders balance and the right half independently recovers the graded midspan moment',()=>{
 const base=lessons.find(l=>l.cases[0].model==='two-loads').cases[0];
 for(let i=0;i<variationCount;i++)for(const h of [false,true]){
  const c=variant(base,i,h),[x,y]=twoLoads(c.params,h);
  const {P1,P2,L}=c.params,RB=(P1*x+P2*y)/L;
  near(c.fields[0].value+RB,P1+P2);
  near(c.fields[1].value,RB*L/2-P1*Math.max(0,x-L/2)-P2*Math.max(0,y-L/2));
  // Both lever arms are visible in the diagram annotations.
  near(firstStep(c).value,P1+P2-RB);
  assert.match(c.steps.at(-1),/只有位於跨中/);
 }
});
test('the daily retry list only reflects the newest actual studio submission per lesson',()=>{
 const rec=(day,n,ok,hint=0)=>({day,hint,submittedAt:'2026-12-1'+n,studio:{selected:'x',workspaces:{x:{snapshot:{condition:true}}}},assessment:{checks:[{ok,label:'支承反力'}]}});
 const records=[rec(3,2,false),rec(3,3,true),rec(2,4,true,2),rec(1,4,false),rec(1,2,true),{day:1}];
 const result=retryList(records);
 assert.deepEqual(result.map(r=>r.day),[1,2]);
 assert.equal(result[0].condition,true);
 assert.deepEqual(result[0].wrong,['支承反力']);
 assert.deepEqual(result[1].wrong,[]);
 assert.deepEqual(retryList([]),[]);
});
test('five original integrated challenges, 15 subquestions, grading and independent reverse checks',()=>{
 const all=Object.values(EXTRA_CASES).flat();
 assert.equal(all.length,5);
 for(const t of Object.keys(TOPICS)){
  const [c]=EXTRA_CASES[t];
  assert.equal(c.parts.length,3);
  assert.equal(c.parts.reduce((sum,p)=>sum+p.points,0),25);
  assert.ok(c.parts.every((p,i)=>p.steps.length>=4&&c.fields.some(f=>f.part===i)));
  assert.ok(c.relatedDays.every(d=>d>=1&&d<=30));
  assert.ok(c.fields.every(f=>Number.isFinite(f.value)));
  const v=Object.fromEntries(c.fields.map(f=>[f.id,f.value]));
  assert.equal(assess(c.fields,v).correct,c.fields.length);
 }
 const [beam,rc,steel,dyn,soil]=all.map(c=>c.fields.map(f=>f.value));
 near(beam[0]+beam[1],34.8);near(beam[5]*20+14.8*2,17.4*6);near(beam[6],17.4*3-20*(beam[5]-3));
 near(.9*rc[0]*(rc[6]/10-rc[1]/2)/1e5,40);assert.ok(rc[3]>rc[4]);
 near(steel[7]*steel[5]/24,8);near(steel[6],Math.hypot(steel[3],12-steel[4]));
 near(dyn[2]/dyn[5]/3,.003);near(dyn[3]/dyn[6]/3,.003);
 near(soil[4]*Math.PI*.8*12+300,soil[0]/2.5);assert.ok(soil[3]<0);
});
