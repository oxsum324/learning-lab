import test from 'node:test';
import assert from 'node:assert/strict';
import {assess} from '../site/core.js';
import {analyseBeam,loadPatterns} from '../site/studio/continuous.js';
import {continuousCases,referencePlans,checkSpan,envelopeFields,trialSteps,propertyFields,loadFields} from '../site/studio/continuous-bank.js';
import {matrixSteps} from '../site/studio/continuous-steps.js';
import {byThreeMoments,independentBar} from '../scripts/recalc-continuous.mjs';

const near=(x,y)=>assert.ok(Math.abs(x-y)<1e-8,x+' ≠ '+y);
const sum=a=>a.reduce((s,x)=>s+x,0);

test('two and three spans enumerate whole-span patterns and balance every cut',()=>{
 assert.deepEqual(loadPatterns(2),['A','B00','B01','B10','B11']);
 assert.deepEqual(continuousCases.map(c=>c.plans.length),[2,2,3,3,3]);
 for(const tc of continuousCases)for(const plans of [tc.plans,referencePlans(tc)]){
  const beam=analyseBeam(plans);
  assert.equal(beam.cases.length,1+2**plans.length);
  for(const c of beam.cases){
   const {cuts,loads,reactions}=c;
   near(cuts[0].M,0);near(cuts.at(-1).M,0);
   near(sum(reactions),sum(loads.map((p,i)=>p.w*plans[i].L)));
   near(c.TA-cuts.at(-1).T,sum(loads.map((p,i)=>p.m*plans[i].L)));
   near(sum(beam.spans.map(({L,J},i)=>(cuts[i*3].T+cuts[i*3+2].T)*L/(2*J))),0);
   for(let j=1;j<plans.length;j++){
    const left=cuts[j*3-1],right=cuts[j*3];
    near(left.M,right.M);near(left.T,right.T);
    near(right.V-left.V,reactions[j]);
   }
   const steps=matrixSteps(beam,c);
   assert.equal(steps.filter(s=>s.startsWith('回代')).length,plans.length+1);
   assert.equal(steps.filter(s=>s.includes('倍率＝')).length,plans.length);
  }
 }
});

test('closed form symmetric beam, signed shear jump and legitimate ties',()=>{
 const beam=analyseBeam(continuousCases[0].plans),c=beam.cases.at(-1);
 const {w,m}=c.loads[0],L=6;
 near(c.cuts[2].M,-w*L**2/8);near(c.cuts[1].M,w*L**2/16);
 near(c.cuts[2].V,-5*w*L/8);near(c.cuts[3].V,5*w*L/8);
 near(c.TA,m*L);near(c.cuts[2].T,0);
 const b=beam.stations[2],fields=envelopeFields(b);
 assert.ok(b.bounds.M.max<0);
 const t=fields.find(f=>f.id==='Tcase');
 assert.deepEqual(t.accepted,[3,4]);
 for(const v of [1,2,2.5,3,4,5,6])assert.equal(assess([t],{Tcase:v}).correct,[3,4].includes(v)?1:0);
 assert.ok(!envelopeFields(beam.stations[0]).some(f=>f.id.startsWith('M')));
 for(const group of [propertyFields(beam),loadFields(c),fields]){
  const rounded=Object.fromEntries(group.map(f=>[f.id,f.value.toFixed(3)]));
  assert.equal(assess(group,rounded).correct,group.length);
  assert.equal(assess(group,{}).correct,0);
  assert.ok(group.every(f=>!f.label.includes('＝')));
 }
});

test('live load on adjacent spans and alternating spans can govern different components',()=>{
 const tc=continuousCases[2],beam=analyseBeam(tc.plans),st=beam.stations[1];
 assert.deepEqual(['M','V','T'].map(k=>st.bounds[k].controls[0]),['B101','B110','B111']);
 const res=checkSpan(tc,beam,0,tc.plans[0]);
 assert.ok(res.tests.filter(t=>t.row.label===st.label).every(t=>st.rows.includes(t.row)));
 assert.ok(beam.stations[2].bounds.M.controls.includes('B110'));
 assert.ok(beam.stations[5].bounds.M.controls.includes('B011'));
 assert.ok(beam.stations[4].bounds.M.controls.includes('B010'));
 const down=analyseBeam(continuousCases[1].plans);
 const lifted=down.cases.find(c=>c.reactions[0]<0);
 assert.match(matrixSteps(down,lifted).join(''),/下拉力/);
});

test('resizing one span redistributes actions elsewhere, changing steel alone does not',()=>{
 for(const tc of continuousCases){
  const plans=tc.plans,base=analyseBeam(plans);
  const resized=plans.map((s,j)=>j===0?{...s,b:s.b+40,h:s.h+60}:s);
  const alt=analyseBeam(resized);
  for(const k of ['g','I','J'])assert.ok(alt.spans[0][k]>base.spans[0][k]);
  assert.ok(alt.spans[1].r<base.spans[1].r);
  for(const [j,c] of alt.cases.entries()){
   const orig=base.cases[j];
   assert.equal(c.loads[0].m,orig.loads[0].m);
   assert.equal(c.loads[1].w,orig.loads[1].w);
   for(const k of ['M','V','T'])assert.notEqual(c.cuts[4][k],orig.cuts[4][k]);
  }
  const bars=plans.map(s=>({...s,tieSize:16,topSize:29}));
  assert.deepEqual(analyseBeam(bars).cases,base.cases);
 }
});

test('both faces at zero moment, no division by zero at zero torsion or shear',()=>{
 const tc=continuousCases[0],plans=referencePlans(tc).map(s=>({...s,e:0}));
 const beam=analyseBeam(plans);
 const result=checkSpan(tc,beam,0,plans[0]);
 const exterior=result.tests.filter(t=>t.row.x===0);
 assert.equal(exterior.length,10);
 assert.equal(new Set(exterior.map(t=>t.x.g.d)).size,2);
 for(const t of result.tests){
  near(t.row.T,0);
  assert.doesNotMatch(trialSteps(t).join(''),/Infinity|NaN|undefined/);
 }
 const pinched=checkSpan(tc,beam,0,{...plans[0],top:6,topSize:32});
 assert.equal(pinched.ok,false);
 assert.ok(pinched.tests.some(t=>t.x.errors.some(s=>s.includes('淨距'))));
 const stub={...plans[0],L:4,live:0};
 const zero=analyseBeam([stub,stub,stub]);
 const mid=checkSpan(tc,zero,1,stub).tests.filter(t=>t.row.x===2);
 assert.equal(mid.length,9);
 for(const t of mid){
  assert.equal(t.row.V,0);
  assert.equal(t.row.T,0);
  assert.ok(t.x.m.rate>0);
  assert.doesNotMatch(trialSteps(t).join(''),/Infinity|NaN|undefined/);
 }
});

test('all reference plans and a second spacing pass independent concurrent steel checks',()=>{
 for(const tc of continuousCases){
  const original=analyseBeam(tc.plans);
  assert.ok(tc.plans.some((s,i)=>!checkSpan(tc,original,i,s).ok));
  for(const spacing of [100,110]){
   const plans=referencePlans(tc).map(p=>({...p,spacing})),beam=analyseBeam(plans),alt=byThreeMoments(plans);
   plans.forEach((p,i)=>{
    const result=checkSpan(tc,beam,i,p);
    assert.ok(result.ok,tc.id+' '+i);
    assert.equal(result.fields.length,8);
    for(const t of result.tests){
     const c=alt.cases.find(c=>c.code===t.row.code),cut=c.cuts[i*3+(t.row.x===0?0:t.row.x===p.L?2:1)];
     const {design}=independentBar(tc,p,cut,t.p.zeroTop);
     assert.equal(design.values.ok,1);
     near(design.capacity,t.x.capacity);
     near(design.values.rate,t.x.m.rate);
    }
   });
  }
 }
});
