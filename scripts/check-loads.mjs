// Long sweep. Check the two concurrent action sets for all section sizes,
// tie sizes, leg counts and spacings with the original and example bars.
import {loadCases} from '../site/studio/loading-bank.js';
import {reference,planLabel} from '../site/studio/redesign-bank.js';
import {initialPlan,sectionOptions,options,designLayout,selectedBeam} from '../site/rc-redesign.js';
import {solvePrintedLoads} from './recalc-loading.mjs';

const totals={layouts:0,section:0,fit:0,insufficient:0,pass:0};
for(const c of loadCases){
 const p=c.params;
 for(const row of [initialPlan(p),reference(c).q]){
  for(const b of sectionOptions.b)for(const h of sectionOptions.h)for(const tieSize of sectionOptions.tieSize)
  for(const legs of sectionOptions.legs)for(const spacing of options.spacing){
   const q={...row,b,h,tieSize,legs,spacing},label=planLabel(p,q);
   const ref=solvePrintedLoads(c.prompt,label);
   const check=(u,v,id)=>{
    if(u===v)return;
    if(!Number.isFinite(u)||!Number.isFinite(v)||Math.abs(u-v)>1e-8)
     throw Error(c.id+' '+label+' '+id+' '+u+' vs '+v);
   };
   for(const [i,actionKey]of ['A','B'].entries()){
    const input={...p,actionKey};
    const r=ref.cases[i],actual=selectedBeam(input,q);
    for(const key of ['Mu','Vu','Tu'])check(actual[key],r.actions[key],key);
    const a=designLayout(input,q);
    check(a.g.d,r.g.d,'d');check(a.g.demand,r.g.stress,'stress');check(a.g.ok,r.g.section===1,'section');
    check(!a.errors.length,!!r.plan,'fit');
    if(!r.plan)continue;
    const v=r.plan.values;
    check(a.ok,v.ok===1,'verdict');check(a.net,v.net,'net');check(a.df,v.df??v.d,'df');
    check(a.flex.as,v.as,'as');check(a.m.rate,v.rate,'rate');check(a.supply,v.supply,'supply');
    check(a.m.ceiling*10,v.limit,'spacing');check(a.capacity,r.plan.capacity,'capacity');
    if(legs>2){check(a.available,v.wall,'wall');check(a.cross,v.cross,'cross');}
   }
   totals.layouts++;
   if(ref.geometry.section!==1)totals.section++;
   else if(!ref.steel)totals.fit++;
   else if(ref.steel.ok===1)totals.pass++;
   else totals.insufficient++;
  }
 }
 console.log(c.id,JSON.stringify(totals));
}
