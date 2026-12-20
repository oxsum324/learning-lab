import test from 'node:test';
import assert from 'node:assert/strict';
import {analyseBeam,atSection} from '../site/studio/continuous.js';
import {continuousCases,referencePlans,checkSpan} from '../site/studio/continuous-bank.js';
import {barEnvelope,development,inflections,intersections} from '../site/studio/bar-envelope.js';
import {checkDetail} from '../site/studio/bar-check.js';
import {exampleDetail,detailPlans,rootFields,limitFields,decisionFields} from '../site/studio/bar-practice.js';
import {byThreeMoments} from '../scripts/recalc-continuous.mjs';
import {branches,separateDetail} from '../scripts/recalc-bars.mjs';
import {assess} from '../site/core.js';
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,a+' ≠ '+b);

test('inflection roots must be interior, distinct and change sign',()=>{
 const synthetic=(ML,VL)=>({loads:[{w:2}],ends:[{ML,VL}]});
 assert.deepEqual(intersections(synthetic(-3,4),0,0,0,4).roots,[1,3]);
 assert.deepEqual(intersections(synthetic(-3,4),0,0,1,3).roots,[]);
 assert.deepEqual(intersections(synthetic(-4,4),0,0,0,4).roots,[]);
 assert.deepEqual(intersections(synthetic(-5,4),0,0,0,4).roots,[]);
 assert.deepEqual(intersections(synthetic(0,4),0,0,0,5).roots,[4]);
 const tc=continuousCases[0],beam=analyseBeam(tc.plans);
 near(inflections(tc,tc.plans[0],0,beam.cases.at(-1)).roots[0],4.5);
 assert.notEqual(inflections(tc,tc.plans[0],0,beam.cases[2]).roots[0],inflections(tc,tc.plans[0],0,beam.cases[3]).roots[0]);
});

test('every case matches right-end bisection including both sign changes and zero-root spans',()=>{
 const counts=new Set();
 for(const tc of continuousCases)for(const plans of [tc.plans,referencePlans(tc),detailPlans(tc)]){
  const b=analyseBeam(plans),alt=byThreeMoments(plans);
  for(const [j,c] of b.cases.entries()){
   const fields=rootFields(tc,b,c);
   assert.equal(assess(fields,{}).correct,0);
   assert.equal(assess(fields,Object.fromEntries(fields.map(t=>[t.id,t.value.toFixed(3)]))).correct,fields.length);
   plans.forEach((s,i)=>{
    const {roots}=inflections(tc,s,i,c),r=branches(tc,s,i,alt.cases[j]);
    counts.add(roots.length);assert.equal(roots.length,r.ips.length);
    roots.forEach((x,k)=>{
     near(x,r.ips[k].x);near(atSection(c,i,x).M,0);
     assert.ok(atSection(c,i,x-.00001).M*atSection(c,i,x+.00001).M<0);
    });
   });
  }
 }
 assert.deepEqual([...counts].sort(),[0,1,2]);
});

test('remaining steel, development, direction and sign matter independently',()=>{
 const tc=continuousCases[0],p=detailPlans(tc),b=analyseBeam(p),s=p[0];
 const m=barEnvelope(tc,b,0,s,false,1);
 near(m.dev.cb,43.8);near(m.dev.ld,1056.32012273723);near(m.dev.extra,611.4);
 near(m.rem.net,11.98530774273156);near(m.rem.cap,26.50138133945489);
 const detail=checkDetail(m,[.9,3.95],true);
 assert.equal(detail.ok,true);near(detail.anchor.margin,324.5741817567);
 assert.equal(detail.ends[0].worst.code,'B10');
 assert.ok(detail.ends[0].maxV.v>0);
 assert.equal(checkDetail(m,[1.20,3.95],true).ok,false);
 assert.equal(checkDetail(m,[.9,3.95],false).ok,false);
 for(const points of [[],[NaN,2],[1,1],[2,1],[m.left,5],[.5,m.right]])
  assert.throws(()=>checkDetail(m,points,true));
 assert.equal(development({...s,topSize:19},tc.fc,true).psiS,.8);
 assert.equal(development(s,tc.fc,true).psiT,1.3);
 assert.equal(development(s,tc.fc,false).psiT,1);
 assert.equal(development({...s,b:500,bottom:2,bottomSize:19},tc.fc,false).confinement,2.5);
 assert.throws(()=>barEnvelope(tc,b,0,s,false,s.bottom-1));
 const bad=checkDetail(barEnvelope(tc,b,0,s,false,2),[.7,5.2],true);
 assert.ok(bad.issues.some(x=>x.includes('抗扭')));
});

test('upper and lower theoretical boundaries follow the union of entire load cases',()=>{
 let positive=0,negative=0,uncut=0;
 for(const tc of continuousCases){
  const plans=detailPlans(tc),beam=analyseBeam(plans),ref=byThreeMoments(plans);
  plans.forEach((s,i)=>{
   assert.ok(checkSpan(tc,beam,i,s).ok);
   for(const top of [false,true]){
    const {model:m,result:r,points}=exampleDetail(tc,beam,i,s,top);
    assert.ok(r.ok);
    const alt=separateDetail(tc,s,i,ref,top,m.cut,points);
    for(const t of [...limitFields(m),...decisionFields(m,r)])near(t.value,alt.values[t.id]);
    if(!m.cut){uncut++;assert.ok(r.ends.every(e=>!e.shear.length));continue;}
    if(top)negative++;else positive++;
    for(let k=0;k<=300;k++){
     const x=m.left+(m.right-m.left)*k/300;
     const removed=top?(x>points[0]&&x<points[1]):x<points[0]||x>points[1];
     if(removed)for(const c of beam.cases)assert.ok(atSection(c,i,x).M*(top?-1:1)<m.rem.cap+1e-8);
    }
    r.ends.forEach((end,j)=>{
     assert.equal(end.shear.length,beam.cases.length);
     if(end.gap!=null)assert.ok(end.gap>=m.dev.extra);
     if(end.developed!=null)assert.ok(end.developed>=m.dev.ld);
     end.shear.forEach((q,k)=>near(q.ratio,alt.ends[j][k].ratio));
    });
   }
  });
 }
 assert.deepEqual([positive,negative,uncut],[9,4,13]);
});

test('changing reinforcement does not move inflections but can move the theoretical cut and fail anchorage',()=>{
 const tc=continuousCases[1],p=referencePlans(tc),beam=analyseBeam(p);
 const r=checkDetail(barEnvelope(tc,beam,0,p[0],true,0),[],true);
 assert.equal(r.ok,false);assert.ok(r.issues.some(issue=>issue.includes('直線錨定')));
 const s=p[1],alt={...s,bottomSize:25};
 assert.deepEqual(inflections(tc,s,1,beam.cases[0]),inflections(tc,alt,1,beam.cases[0]));
 assert.notDeepEqual(barEnvelope(tc,beam,1,s,false,1).theory,barEnvelope(tc,beam,1,alt,false,1).theory);
});
