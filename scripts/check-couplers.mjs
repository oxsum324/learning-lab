// Exercise alternatives on each of the five beam problems. The reference
// reconstructs the intervals independently in mm from the three-moment model.
import assert from 'node:assert/strict';
import {byThreeMoments} from './recalc-continuous.mjs';
import {separateWhole} from './recalc-whole.mjs';
import {continuousCases} from '../site/studio/continuous-bank.js';
import {axes,wholeBeam,faces} from '../site/studio/beam-run.js';
import {analyseBeam} from '../site/studio/continuous.js';
import {hybridPlans} from '../site/studio/coupler-exercise.js';
import {exampleWhole,wholeFields,wholeSteps} from '../site/studio/whole-exercise.js';

const stats={cases:0,accepted:0,rejected:0,fields:0,sleeves:0,allLap:0,allMechanical:0,mixed:0};
for(const tc of continuousCases){
 const plans=hybridPlans(tc),beam=analyseBeam(plans),ref=byThreeMoments(plans),axis=axes(plans);
 const {input}=exampleWhole(tc,beam,plans,'mixed');
 for(const face of faces)for(const [j,v] of input[face].links.entries()){
  if(!v.rods)continue;
  const i=v.mode==='mixLeft'?j:j+1;
  const lo=axis[i]+tc.supports[i]/2000,hi=axis[i+1]-tc.supports[i+1]/2000;
  const {spacing:s,h}=plans[i];
  function verify(change){
   const trial=structuredClone(input),link=trial[face].links[j];
   change(link);
   const result=wholeBeam(tc,beam,plans,trial),other=separateWhole(tc,plans,ref,trial);
   const fields=wholeFields(result);
   assert.equal(new Set(fields.map(f=>f.id)).size,fields.length);
   assert.doesNotMatch(wholeSteps(result).join(' '),/NaN|Infinity|undefined/);
   for(const f of fields){
    const alt=other.values[f.id];
    if(!(Math.abs(f.value-alt)<1e-6))assert.fail(tc.id+' '+face+' '+JSON.stringify(link)+' '+f.id+' '+f.value+' vs '+alt);
   }
   const n=link.rods.filter(q=>q.kind!=='lap').length;
   stats.sleeves+=n;stats.fields+=fields.length;
   stats.cases++;stats[result.ok?'accepted':'rejected']++;
   stats[n===0?'allLap':n===link.rods.length?'allMechanical':'mixed']++;
  }
  verify(()=>{});
  for(let mask=0;mask<2**v.rods.length;mask++)for(const profile of ['ordinary','full','special','precast']){
   verify(q=>{
    q.profile=profile;
    q.rule=mask%3===0?'stagger':'none';
    q.rods=q.rods.map((_,k)=>mask&(1<<k)?{kind:['P','Q','R'][k%3],x:lo+(.001*s)*(2+5*k)}:
     {kind:'lap',x:lo+.12+.2*k,length:2800,integrity:k===1&&profile==='ordinary'});
   });
  }
  for(let k=0;k<v.rods.length;k++)for(const kind of ['P','Q','R','X']){
   const len={P:72,Q:78,R:80,X:74}[kind]/2;
   for(const center of [lo,hi,lo+len/1000,lo+(2*h+len)/1000,lo+(2*h+len+.1)/1000,
    lo+(h/2+len)/1000,hi-(h/2+len)/1000,lo+.003*s,lo+.0035*s,lo+.013*s,(hi+lo)/2]){
    verify(q=>{q.rods[k]={kind,x:center};});
   }
  }
 }
}
assert.ok(stats.accepted&&stats.rejected&&stats.mixed&&stats.allLap&&stats.allMechanical);
console.log(stats);
