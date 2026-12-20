import test from 'node:test';
import assert from 'node:assert/strict';
import {resizeCases as cases} from '../site/studio/resize-bank.js';
import {combinedCases} from '../site/studio/combined-bank.js';
import {initialPlan,designLayout,sectionOptions} from '../site/rc-redesign.js';
import {reference,redesignAnswer,planLabel} from '../site/studio/redesign-bank.js';
import {solvePrintedPlan} from '../scripts/recalc-redesign.mjs';
import {assess} from '../site/core.js';
import {visibleNumbers} from '../site/studio/applied-practice.js';
import {inspect,totals} from '../scripts/recalc-prose.mjs';

function verify(c,q){
 const label=planLabel(c.params,q);
 const {check,fields,steps,x}=redesignAnswer(c.params,q);
 const section=solvePrintedPlan(c.prompt,label,true),ref=solvePrintedPlan(c.prompt,label);
 const compare=(fields,values)=>{
  assert.equal(assess(fields,values).correct,fields.length);
  for(const f of fields)assert.ok(Math.abs(f.value-values[f.id])<1e-8,c.id+' '+f.id);
 };
 compare(check.fields,section);
 assert.equal(assess(check.fields,{...section,section:3-section.section}).correct,5);
 assert.equal(x.g.ok,section.section===1);
 if(!ref){assert.ok(x.errors.length);assert.equal(fields,undefined);return x;}
 compare(fields,ref.values);
 assert.equal(x.ok,ref.values.ok===1);
 if(ref.capacity==null)assert.equal(x.capacity,null);else assert.ok(Math.abs(x.capacity-ref.capacity)<1e-8);
 const prose=steps.join('\n');
 assert.doesNotMatch(prose,/NaN|Infinity|undefined|@/);
 inspect(c.id,prose);
 return x;
}

test('solve five original sections without hidden parameters, then verify reference and alternate plans',()=>{
 const results=[];
 for(const c of cases){
  const original=solvePrintedPlan(c.prompt,null,true),q=initialPlan(c.params);
  assert.equal(assess(c.fields,original).correct,6);
  const numbers=visibleNumbers(c.prompt.replace(/D(\d+)/g,' $1'));
  for(const f of c.fields.filter(x=>!x.choices)){
   for(const n of numbers)assert.equal(assess([f],{[f.id]:Math.abs(n)}).correct,0,c.id+' copies '+n);
   numbers.push(f.value);
  }
  const x=verify(c,q);
  results.push(x.g.ok);
  if(!x.g.ok){
   assert.equal(x.m,undefined);
   assert.equal(verify(c,{...q,spacing:60,legs:4}).g.ok,false);
  }
  const ref=reference(c);
  assert.ok(verify(c,ref.q).ok);
  assert.ok(verify(c,{...ref.q,b:450,h:740,tieSize:16,legs:4,tSize:25,outer:4,inner:0,sideSize:19,sides:2,spacing:90}).ok);
  assert.deepEqual(initialPlan(c.params),q);
 }
 assert.deepEqual(results,[false,false,false,false,true]);
 assert.equal(totals()[1],0,JSON.stringify(totals()[2]));
});

test('interior legs only carry shear and cannot rescue an inadequate closed outer leg',()=>{
 const c=cases[0],q={...reference(c).q,legs:4,tieSize:10,spacing:130};
 const z=verify(c,q);
 assert.ok(z.supply>=z.m.rate&&z.wall<z.m.at&&z.available===z.wall);
 assert.equal(z.m.ceiling,z.m.wallMax);
 assert.equal(z.issues.length,1);assert.match(z.issues[0],/封閉外肢/);
 assert.ok(verify(c,{...q,spacing:120}).ok);
 const wide=cases[2],a=reference(wide).q;
 const two=verify(wide,{...a,legs:2,spacing:60});
 assert.ok(two.supply>two.m.rate&&two.cross>two.m.crossMax&&!two.ok);
 const four=verify(wide,a);
 assert.ok(four.cross<=four.m.crossMax&&four.ok);
 assert.equal(two.g.d,four.g.d);
 assert.equal(two.g.demand,four.g.demand);
});

test('recalculate geometry from the selected tie and dimensions, including conservative low shear checks',()=>{
 for(const c of [...combinedCases,...cases]){
  const q=reference(c).q,original=designLayout(c.params,q);
  for(const tieSize of sectionOptions.tieSize)for(const legs of sectionOptions.legs){
   const a=verify(c,{...q,tieSize,legs});
   if(tieSize!==q.tieSize){
    assert.notEqual(a.g.d,original.g.d);assert.notEqual(a.g.Aoh,original.g.Aoh);
   }
  }
  const b=verify(c,{...q,b:500,h:800,sides:2});
  assert.ok(b.g.d>original.g.d&&b.g.Aoh>original.g.Aoh&&b.g.Vc>original.g.Vc);
  for(const change of [{legs:1},{tieSize:25},{h:0},{b:345}])
   assert.throws(()=>designLayout(c.params,{...q,...change}));
 }
 const c=combinedCases[3],q={...initialPlan(c.params),b:500,h:800,sides:2};
 const low=verify(c,q);
 assert.ok(low.g.threshold>c.params.Tu);
 assert.ok(low.m.shearRate>=low.m.minRate);
 assert.equal(totals()[1],0,JSON.stringify(totals()[2]));
});
