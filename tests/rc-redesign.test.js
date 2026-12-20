import test from 'node:test';
import assert from 'node:assert/strict';
import {combinedCases as cases} from '../site/studio/combined-bank.js';
import {initialPlan,designLayout,options,innerOptions} from '../site/rc-redesign.js';
import {reference,redesignAnswer,planLabel} from '../site/studio/redesign-bank.js';
import {solvePrintedPlan} from '../scripts/recalc-redesign.mjs';
import {assess} from '../site/core.js';
import {inspect,totals} from '../scripts/recalc-prose.mjs';

const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,a+' vs '+b);
function verify(c,q){
 const answer=redesignAnswer(c.params,q),{x,fields,steps}=answer;
 const ref=solvePrintedPlan(c.prompt,planLabel(c.params,q));
 if(!ref){assert.ok(x.errors.length);return;}
 const {values:v,capacity}=ref;
 assert.equal(x.errors.length,0);
 assert.equal(x.ok,v.ok===1);
 if(capacity===null)assert.equal(x.capacity,null);else near(x.capacity,capacity);
 assert.deepEqual(fields.map(f=>f.id),Object.keys(v));
 for(const f of fields)near(f.value,v[f.id]);
 assert.equal(assess(fields,v).correct,fields.length);
 for(const bad of [{d:v.d+.01},{ok:3-v.ok},{rate:v.rate/2},{limit:v.limit+1},{et:v.et/1000},
  ...(q.inner?[{df:v.d}]:[])]){
  assert.equal(assess(fields,{...v,...bad}).correct,fields.length-1);
 }
 const solution=steps.join('\n');
 inspect(c.id,solution);
 assert.doesNotMatch(solution,/undefined|NaN|Infinity|@/);
 assert.ok(solution.includes(x.ok?'此配置通過':'此配置不足'));
 return x;
}

test('original reinforcement, alternate arrangements and worked plans agree with individual bar forces',()=>{
 const outcomes=[];
 for(const c of cases){
  const p=c.params,original=initialPlan(p);
  outcomes.push(verify(c,original).ok);
  assert.ok(verify(c,reference(c).q).ok);
  const alternative={...original,tSize:25,outer:4,sideSize:19,spacing:80};
  assert.ok(verify(c,alternative).ok);
  assert.deepEqual(initialPlan(p),original);
  for(const outer of options.outer)for(const inner of innerOptions(outer))for(const tSize of options.tSize){
   verify(c,{...original,outer,inner,tSize,sides:2,sideSize:16,spacing:100});
  }
 }
 assert.deepEqual(outcomes,[true,false,false,false,false]);
 const [,errors,details]=totals();
 assert.equal(errors,0,JSON.stringify(details));
});

test('a second layer shifts both depths, signed tension edge and the actual spacing limit',()=>{
 const c=cases[3],q=reference(c).q,base=verify(c,initialPlan(c.params)),x=verify(c,q);
 near(x.g.d,50.924);near(x.df,50.67798659388125);
 assert.ok(x.dt>x.g.d&&x.g.d>x.df&&x.df>x.di);
 assert.ok(x.g.Vc<base.g.Vc&&x.m.rate>base.m.rate);
 assert.ok(x.m.ceiling<13&&base.m.ceiling>13);
 assert.equal(verify(c,{...q,spacing:130}).ok,false);
 const deeper=verify(c,{...q,gap:40});
 assert.ok(deeper.g.d<x.g.d&&deeper.capacity<x.capacity);
 const neg=verify(cases[1],{...q,opp:4});
 assert.match(neg.layout.steps[0],/梁頂/);
 assert.match(x.layout.steps[0],/梁底/);
});

test('congestion, over-reinforcement, local side deficiency and irregular choices are rejected',()=>{
 const c=cases[3],p=c.params,q=reference(c).q;
 for(const change of [{outer:6,tSize:32},{opp:5,oppSize:32}])
  assert.match(designLayout(p,{...q,...change}).errors.join(''),/水平淨距/);
 const dense=verify(c,{...q,outer:4,inner:4,tSize:29});
 assert.equal(dense.ok,false);
 assert.equal(dense.gross.valid,false);
 assert.ok(dense.issues.some(s=>s.includes('拉力控制')));
 for(const invalid of [{inner:4},{gap:20},{spacing:95},{sideSize:10},{outer:2,inner:3}])
  assert.throws(()=>designLayout(p,{...q,...invalid}));
 const t=cases[4],orig=initialPlan(t.params);
 assert.ok(verify(t,{...orig,sides:2}).ok);
 assert.equal(verify(t,{...orig,spacing:60}).ok,false);
});
