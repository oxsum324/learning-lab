// Re-evaluate alternate detailing decisions against the independent
// global-station and three-moment solution. Include rejected layouts.
import assert from 'node:assert/strict';
import {separateWhole} from './recalc-whole.mjs';
import {byThreeMoments} from './recalc-continuous.mjs';
import {continuousCases,referencePlans} from '../site/studio/continuous-bank.js';
import {analyseBeam} from '../site/studio/continuous.js';
import {detailPlans} from '../site/studio/bar-practice.js';
import {faces,wholeBeam,axes} from '../site/studio/beam-run.js';
import {exampleWhole,wholeFields,wholeSteps} from '../site/studio/whole-exercise.js';
const totals={layouts:0,pass:0,fail:0,fields:0,slots:0};
for(const tc of continuousCases)for(const plans of [tc.plans,referencePlans(tc),detailPlans(tc)]){
 const ref=byThreeMoments(plans),beam=analyseBeam(plans),x=axes(plans);
 const {input}=exampleWhole(tc,analyseBeam(detailPlans(tc)),detailPlans(tc));
 for(const face of faces)input[face].cuts.forEach((c,i)=>{
  if(c.cut>plans[i][face]-2)Object.assign(c,{cut:0,points:[]});
 });
 function check(change){
  const sample=structuredClone(input);
  change(sample);
  const result=wholeBeam(tc,beam,plans,sample),other=separateWhole(tc,plans,ref,sample);
  const msg=()=>tc.id+' '+JSON.stringify(sample);
  assert.doesNotMatch(wholeSteps(result).join(' '),/NaN|undefined|Infinity/);
  totals.layouts++;totals[result.ok?'pass':'fail']++;
  for(const field of wholeFields(result)){
   const v=other.values[field.id];
   if(!(Math.abs(v-field.value)<1e-6))assert.fail(msg()+' '+field.id+' '+v+' vs '+field.value);
   totals.fields++;
  }
  result.groups.forEach((g,k)=>g.rows.forEach((r,i)=>r.slots.forEach((list,j)=>list.forEach((v,t)=>{
   if(!(Math.abs(v-other.groups[k].rows[i].slots[j][t])<1e-6))assert.fail(msg()+' slot '+[k,i,j,t]);
   totals.slots++;
  }))));
 }
 for(const face of faces){
  for(const mode of ['straight','hook','M1','M2','MX'])for(const j of [0,1])check(s=>s[face].ends[j]=mode);
  for(let j=0;j<plans.length-1;j++){
   for(const mode of ['through','split'])check(s=>s[face].links[j]={mode});
   for(const mode of ['left','right'])for(const length of [800,2450,3550])for(const slack of [-.2,.45,1.1]){
    const start=x[j+1]+(mode==='left'?-slack-length*.001:slack);
    check(s=>s[face].links[j]={mode,length,start});
   }
  }
  plans.forEach((p,i)=>{
   for(let cut=0;cut<=p[face]-2;cut++)check(s=>s[face].cuts[i]={cut,points:cut?[1.15,p.L-1.10]:[]});
  });
 }
}
assert.ok(totals.pass&&totals.fail);
console.log(totals);
