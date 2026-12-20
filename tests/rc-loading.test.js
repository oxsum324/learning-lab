import test from 'node:test';
import assert from 'node:assert/strict';
import {loadCases as cases} from '../site/studio/loading-bank.js';
import {reference,planLabel,redesignAnswer} from '../site/studio/redesign-bank.js';
import {initialPlan,selectedBeam} from '../site/rc-redesign.js';
import {beamActions} from '../site/rc-loading.js';
import {solvePrintedLoads} from '../scripts/recalc-loading.mjs';
import {assess} from '../site/core.js';
import {visibleNumbers} from '../site/studio/applied-practice.js';
import {inspect,totals} from '../scripts/recalc-prose.mjs';

const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,a+' vs '+b);
function verify(c,q){
 const ans=redesignAnswer(c.params,q),ref=solvePrintedLoads(c.prompt,planLabel(c.params,q));
 for(const [fields,values] of [[ans.load.fields,ref.values],[ans.check.fields,ref.geometry],[ans.fields,ref.steel]]){
  if(!values){assert.equal(fields,undefined);continue;}
  assert.equal(assess(fields,values).correct,fields.length);
  for(const f of fields)close(f.value,values[f.id]);
 }
 assert.equal(ans.x.g.ok,ref.geometry.section===1);
 assert.equal(ans.x.ok,ref.steel?.ok===1);
 const text=[...ans.load.steps,...ans.check.steps,...(ans.steps??[])].join('\n');
 assert.doesNotMatch(text,/題設內力不變|undefined|NaN|Infinity|@|\d+\.\d{11,}/);
 inspect(c.id,text);
 return ans;
}

test('five gravity exercises are solvable from the printed stem and do not give away actions',()=>{
 assert.equal(cases.length,5);
 for(const c of cases){
  const visible=[c.prompt,...c.parts.map(p=>p.ask),...c.fields.map(f=>f.label)].join(' ');
  assert.doesNotMatch(visible,/(?:Mu|Vu|Tu|自重 g|組合線載重|有效深度 d|合成應力)\s*[＝=]\s*[-\d]/);
  const nums=visibleNumbers(visible.replace(/D(\d+)/g,' $1'));
  for(const field of c.fields){
   if(field.choices)continue;
   for(const n of nums)for(const sign of [1,-1])
    assert.equal(assess([field],{[field.id]:n*sign}).correct,0,c.id+' '+field.id+' copies '+n);
   nums.push(field.value);
  }
  const orig=solvePrintedLoads(c.prompt);
  const all={...orig.values,...orig.geometry};
  assert.equal(assess(c.fields,all).correct,17);
  const {x,e,span}=c.params.loading;
  for(const wrong of [{muA:-all.muA},{dead:all.dead-all.self},{wB:all.wB-1.2*all.self},
   {tuB:all.tuB+1.2*all.self*e/100*(span/2-x)},{vuA:all.vuB},{stressB:all.stressA}])
   assert.equal(assess(c.fields,{...all,...wrong}).correct,16);
  const original=verify(c,initialPlan(c.params));
  assert.equal(original.x.ok,false);
  const revised=verify(c,reference(c).q);
  assert.equal(revised.x.ok,true);
  for(const k of ['A','B']){
   const a=original.load.loads[k],b=revised.load.loads[k];
   close(a.Tu,b.Tu);
   assert.ok(Math.abs(b.Mu)>Math.abs(a.Mu)&&b.Vu>a.Vu);
   const state=selectedBeam({...c.params,actionKey:k},reference(c).q);
   close(state.Mu,b.Mu);close(state.Vu,b.Vu);close(state.Tu,b.Tu);
  }
  const round=Object.fromEntries(revised.load.fields.map(f=>[f.id,f.value.toFixed(3)]));
  assert.equal(assess(revised.load.fields,round).correct,10);
 }
 assert.equal(totals()[1],0,JSON.stringify(totals()[2]));
});

test('changing width or depth updates both concurrent sets; bar-only revisions leave loads untouched',()=>{
 for(const c of cases){
  const old=initialPlan(c.params),v=beamActions(c.params);
  for(const mod of [{b:450},{h:720},{b:500,h:800,legs:4,sides:2}]){
   const a=verify(c,{...old,...mod}).load.loads;
   close(a.dead-v.dead,a.self-v.self);
   close(a.A.w-v.A.w,1.4*(a.self-v.self));
   close(a.B.w-v.B.w,1.2*(a.self-v.self));
  }
  const same=verify(c,{...old,tieSize:16,legs:3,tSize:29,spacing:80});
  assert.deepEqual(same.load.loads,v);
  assert.deepEqual(v,beamActions(c.params));
 }
 assert.equal(totals()[1],0,JSON.stringify(totals()[2]));
});

test('do not mix the governing moment of one case with the torque of another',()=>{
 const c=cases[4],{loads}=reference(c).load;
 const old=beamActions(c.params);
 assert.ok(old.B.w>old.A.w&&loads.A.w>loads.B.w&&loads.A.Tu<loads.B.Tu);
 const fixed=beamActions(cases[2].params);
 assert.ok(fixed.A.w>fixed.B.w&&fixed.A.Tu>fixed.B.Tu);
 const simple=cases[0].params;
 const free=beamActions({...simple,loading:{...simple.loading,both:false}});
 const restrained=beamActions(simple);
 assert.ok(free.A.Tu>restrained.A.Tu);
 close(free.A.Vu,restrained.A.Vu);
 for(const change of [{span:0},{x:4},{e:-5},{support:'unknown'}])
  assert.throws(()=>beamActions({...simple,loading:{...simple.loading,...change}}));
});
