// Run separately from the short regression suite. Exercise every selectable
// combination, including congested layouts and correctly rejected attempts.
import {combinedCases} from '../site/studio/combined-bank.js';
import {designLayout,options,innerOptions} from '../site/rc-redesign.js';
import {planLabel} from '../site/studio/redesign-bank.js';
import {solvePrintedPlan} from './recalc-redesign.mjs';

const near=(a,b)=>a==null?b==null:b!=null&&Math.abs(a-b)<1e-8;
let total=0;
for(const c of combinedCases){
 const p=c.params;
 let blocked=0,short=0,passed=0;
 for(const tSize of options.tSize)for(const outer of options.outer)for(const inner of innerOptions(outer))
 for(const gap of inner?options.gap:[30])for(const oppSize of options.oppSize)for(const opp of options.opp)
 for(const sides of options.sides)for(const sideSize of options.sideSize)for(const spacing of options.spacing){
  const q={tSize,outer,inner,gap,oppSize,opp,sides,sideSize,spacing};
  const x=designLayout(p,q),label=planLabel(p,q);
  const ref=solvePrintedPlan(c.prompt,label);
  if(!!x.errors.length!==(ref===null))throw Error(c.id+' feasibility '+label);
  if(!ref){blocked++;continue;}
  const v=ref.values;
  if(!near(x.main.cm2,v.area)||!near(x.g.d,v.d)||!near(x.df,v.df??v.d)||!near(x.net,v.net)||
     !near(x.flex.as,v.as)||!near(x.gross.et*1000,v.et)||!near(x.m.rate,v.rate)||!near(10*x.m.ceiling,v.limit)||
     !near(x.supply,v.supply)||!near(x.capacity,ref.capacity)||x.ok!==(v.ok===1))
   throw Error(c.id+' '+label+' '+JSON.stringify({v,issues:x.issues}));
  if(x.ok)passed++;else short++;
 }
 total+=blocked+short+passed;
 console.log(c.id,{blocked,short,passed,total});
}
