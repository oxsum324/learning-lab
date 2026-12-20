// Vary both the section and the trial positions; reject stale or mismatched
// cut/anchor decisions even when the actual reinforcement is insufficient.
import assert from 'node:assert/strict';
import {byThreeMoments} from './recalc-continuous.mjs';
import {branches,separateDetail} from './recalc-bars.mjs';
import {analyseBeam} from '../site/studio/continuous.js';
import {continuousCases,checkSpan} from '../site/studio/continuous-bank.js';
import {barEnvelope,inflections} from '../site/studio/bar-envelope.js';
import {checkDetail} from '../site/studio/bar-check.js';
import {detailPlans,limitFields,decisionFields} from '../site/studio/bar-practice.js';

const stats={spans:0,patterns:0,choices:0,pass:0,fail:0};
for(const tc of continuousCases){
 for(const [i] of tc.plans.entries()){
  for(const b of [300,370,430,500])for(const h of [550,610,700,800])for(const tieSize of [10,13,16]){
   const plans=detailPlans(tc),s={...plans[i],b,h,tieSize};
   plans[i]=s;stats.spans++;
   const beam=analyseBeam(plans),ref=byThreeMoments(plans),base=checkSpan(tc,beam,i,s).ok;
   beam.cases.forEach((c,k)=>{
    const roots=inflections(tc,s,i,c).roots,ips=branches(tc,s,i,ref.cases[k]).ips;
    stats.patterns++;
    assert.equal(roots.length,ips.length);
    roots.forEach((x,j)=>assert.ok(Math.abs(x-ips[j].x)<1e-8));
   });
   for(const top of [false,true])for(let cut=0;cut<=s[top?'top':'bottom']-2;cut++){
    const m=barEnvelope(tc,beam,i,s,top,cut);
    for(const delta of cut?[.025,.17,.36,.48]:[0]){
     const half=(m.right-m.left)*delta;
     const points=cut?[m.left+half,m.right-half]:[];
     const decision=checkDetail(m,points,base);
     const {values}=separateDetail(tc,s,i,ref,top,cut,points);
     for(const field of [...limitFields(m),...decisionFields(m,decision)]){
      if(Math.abs(field.value-values[field.id])>1e-6||!Number.isFinite(field.value+values[field.id]))
       assert.fail(JSON.stringify([tc.id,i,b,h,tieSize,top,cut,points,field.id,field.value,values[field.id],decision.issues]));
     }
     stats.choices++;
     if(decision.ok)stats.pass++;else stats.fail++;
    }
   }
  }
 }
 console.log(tc.id,JSON.stringify(stats));
}
