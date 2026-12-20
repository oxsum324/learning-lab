// Exercise non-reference lengths, alternate splice directions, mismatched
// diameters, multiple overlapping intervals and bad transfer paths.
import assert from 'node:assert/strict';
import {byThreeMoments} from './recalc-continuous.mjs';
import {separateWhole} from './recalc-whole.mjs';
import {continuousCases} from '../site/studio/continuous-bank.js';
import {axes,wholeBeam,faces} from '../site/studio/beam-run.js';
import {analyseBeam} from '../site/studio/continuous.js';
import {batchPlans} from '../site/studio/batch-exercise.js';
import {exampleWhole,wholeFields,wholeSteps} from '../site/studio/whole-exercise.js';

const stats={cases:0,pass:0,fail:0,fields:0,segments:0,A:0,B:0,mixed:0,short:0,counts:{}};
for(const tc of continuousCases){
 const original=batchPlans(tc);
 const {input}=exampleWhole(tc,analyseBeam(original),original,true);
 for(const face of faces)for(const [j,v] of input[face].links.entries()){
  if(!v.batches)continue;
  for(const count of [null,6]){
   const plans=structuredClone(original),base=structuredClone(input);
   if(count){
    for(const i of [j,j+1]){
     plans[i][face]=count;
     plans[i].b=470;
     base[face].cuts[i]={cut:0,points:[]};
    }
    base[face].links.forEach((_,i)=>{if(i!==j)base[face].links[i]={mode:'split'};});
   }
   const beam=analyseBeam(plans),ref=byThreeMoments(plans),x=axes(plans);
   const total=plans[j][face]-(face==='bottom'?base.bottom.cuts[j].cut:0);
   function verify(trial){
    const score=wholeBeam(tc,beam,plans,trial);
    const expected=separateWhole(tc,plans,ref,trial);
    const fields=wholeFields(score);
    assert.doesNotMatch(wholeSteps(score).join(' '),/NaN|Infinity|undefined/);
    for(const f of fields){
     const alternative=expected.values[f.id];
     if(!(Math.abs(f.value-alternative)<1e-6))assert.fail(tc.id+' '+face+' '+JSON.stringify(trial[face].links[j])+' '+f.id+' '+f.value+' vs '+alternative);
    }
    const link=score.groups[Number(face==='bottom')].joints[j];
    stats.cases++;stats[score.ok?'pass':'fail']++;
    stats.fields+=fields.length;stats.segments+=link.sections.length;
    const n=link.batches.length;
    stats.counts[n]=(stats.counts[n]??0)+1;
    const a=link.batches.filter(b=>b.grade==='甲').length;
    stats.A+=a;stats.B+=n-a;
    if(a&&a<n)stats.mixed++;
    if(link.batches.some(b=>!b.ok))stats.short++;
   }
   if(!count)verify(base);
   for(const left of [true,false]){
    const i=left?j:j+1;
    const lo=x[i]+tc.supports[i]/2000+.005,hi=x[i+1]-tc.supports[i+1]/2000-.005;
    for(let n=2;n<=total;n++)for(const spacing of [.18,.48,.90,1,1.27])for(const fill of [.60,.86,.995]){
     const w=(hi-lo)*fill/(1+(n-1)*spacing);
     const batches=Array.from({length:n},(_,k)=>({
      count:Math.floor((k+1)*total/n)-Math.floor(k*total/n),
      start:lo+k*spacing*w,length:Math.floor(1000*w),byOffset:k%2===1
     }));
     const trial=structuredClone(base);
     trial[face].links[j]={mode:left?'batchLeft':'batchRight',batches};
     verify(trial);
    }
   }
  }
 }
}
assert.ok(stats.pass&&stats.fail&&stats.mixed&&stats.short&&stats.counts[6]);
console.log(stats);
