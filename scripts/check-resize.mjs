// Cover every offered dimension, tie size, leg count and spacing for the
// original and one rotating alternative bar layout. Also check failed trials.
import {combinedCases} from '../site/studio/combined-bank.js';
import {resizeCases} from '../site/studio/resize-bank.js';
import {designLayout,sectionOptions,options,initialPlan,innerOptions} from '../site/rc-redesign.js';
import {planLabel} from '../site/studio/redesign-bank.js';
import {solvePrintedPlan} from './recalc-redesign.mjs';

const eq=(a,b)=>a==null?b==null:b!=null&&Math.abs(a-b)<1e-8;
const totals={total:0,section:0,layout:0,short:0,pass:0};
let seed=37;
const pick=list=>list[(seed=(seed*16807)%2147483647)%list.length];
for(const c of [...combinedCases,...resizeCases]){
 const p=c.params,base=initialPlan(p);
 for(const b of sectionOptions.b)for(const h of sectionOptions.h)for(const tieSize of sectionOptions.tieSize)
 for(const legs of sectionOptions.legs)for(const spacing of options.spacing){
  const outer=pick(options.outer);
  const alt={outer,tSize:pick(options.tSize),inner:pick(innerOptions(outer)),gap:pick(options.gap),
   opp:pick(options.opp),oppSize:pick(options.oppSize),sideSize:pick(options.sideSize),sides:pick(options.sides)};
  for(const row of [base,alt]){
   const q={...row,b,h,tieSize,legs,spacing};
   const label=planLabel(p,q),x=designLayout(p,q);
   const check=solvePrintedPlan(c.prompt,label,true),ref=solvePrintedPlan(c.prompt,label);
   if(!eq(check.d,x.g.d)||!eq(check.aoh,x.g.Aoh)||!eq(check.ph,x.g.ph)||!eq(check.stress,x.g.demand)||
      !eq(check.vlim,x.g.limit)||(check.section===1)!==x.g.ok||!!x.errors.length!==(ref===null))
    throw Error(c.id+' geometry '+label+' '+JSON.stringify({check,errors:x.errors}));
   totals.total++;
   if(!x.g.ok){totals.section++;continue;}
   if(!ref){totals.layout++;continue;}
   const v=ref.values;
   if(!eq(x.main.cm2,v.area)||!eq(x.df,v.df??v.d)||!eq(x.net,v.net)||!eq(x.flex.as,v.as)||
      !eq(x.gross.et*1000,v.et)||!eq(x.m.rate,v.rate)||!eq(10*x.m.ceiling,v.limit)||!eq(x.supply,v.supply)||
      !eq(x.capacity,ref.capacity)||!eq(x.m.al,ref.al)||!eq(x.g.Vc/1000,ref.vc)||x.ok!==(v.ok===1)||
      legs>2&&(!eq(x.available,v.wall)||!eq(x.cross,v.cross)))
    throw Error(c.id+' '+label+' '+JSON.stringify({v,issues:x.issues,limit:x.m.ceiling}));
   if(x.ok)totals.pass++;else totals.short++;
  }
 }
 console.log(c.id,JSON.stringify(totals));
}
