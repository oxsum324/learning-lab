// Change one span at a time through all selectable sizes. Recompute the
// entire beam, including the unchanged neighbours, for every permutation.
import assert from 'node:assert/strict';
import {sectionOptions} from '../site/rc-redesign.js';
import {analyseBeam} from '../site/studio/continuous.js';
import {continuousCases,referencePlans,checkSpan} from '../site/studio/continuous-bank.js';
import {byThreeMoments,independentBar} from './recalc-continuous.mjs';

const stats={beams:0,patterns:0,cuts:0,trials:0,passes:0};
for(const tc of continuousCases){
 for(const plans of [tc.plans,referencePlans(tc)])for(let k=0;k<plans.length;k++){
  for(const b of sectionOptions.b)for(const h of sectionOptions.h){
   const changed=plans.map((s,i)=>i===k?{...s,b,h}:s);
   const beam=analyseBeam(changed),ref=byThreeMoments(changed);
   stats.beams++;
   beam.cases.forEach((c,j)=>{
    stats.patterns++;
    c.cuts.forEach((cut,l)=>{
     stats.cuts++;
     for(const key of ['M','V','T'])assert.ok(Math.abs(cut[key]-ref.cases[j].cuts[l][key])<1e-8);
    });
   });
   changed.forEach((s,i)=>{
    for(const {row,p,x} of checkSpan(tc,beam,i,s).tests){
     const alt=ref.cases.find(c=>c.code===row.code).cuts[3*i+(row.x===0?0:row.x===s.L?2:1)];
     const {section,design}=independentBar(tc,s,alt,p.zeroTop);
     stats.trials++;
     if(x.ok)stats.passes++;
     assert.ok(Math.abs(section.stress-x.g.demand)<1e-8);
     assert.equal(x.ok===true,design?.values.ok===1,[tc.id,k,b,h,i,row.label,row.code].join(' '));
    }
   });
  }
 }
 console.log(tc.id,JSON.stringify(stats));
}
