import test from 'node:test';
import assert from 'node:assert/strict';
import {continuousCases} from '../site/studio/continuous-bank.js';
import {wholeBeam} from '../site/studio/beam-run.js';
import {exampleWhole} from '../site/studio/whole-exercise.js';
import {stockPlan,checkLayout,pack,crank} from '../site/studio/beam-stock.js';
import {stockFields,stockSteps,stockExample} from '../site/studio/stock-exercise.js';
import {independentStock,minimum} from '../scripts/recalc-stock.mjs';
import {assess} from '../site/core.js';

const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,a+' vs '+b);
const first=continuousCases[0];

test('straight-through transfer is one physical item and can exceed the stock limit',()=>{
 const {plans,beam}=stockExample(first);
 const {result}=exampleWhole(first,beam,plans,'mixed');
 assert.ok(result.ok);
 const plan=stockPlan(result);
 assert.deepEqual(plan.over.map(p=>p.mm),[12370,12370,12370,12370]);
 assert.equal(plan.all,undefined);
 assert.ok(!stockFields(plan).some(f=>f.id==='stock-count'));
 assert.match(stockSteps(plan).at(-1),/重排/);
 assert.equal(stockPlan(result,12369).over.length,4);
 assert.equal(stockPlan(result,12370).over.length,0);
 assert.throws(()=>stockPlan({...result,ok:false}),/先修正/);
 for(const x of [0,5999,NaN,12000.1,15001])assert.throws(()=>stockPlan(result,x),/定尺/);
});

test('outer hook projection, sleeve centre, two lap endpoints and reverse bends are counted once',()=>{
 const {plan,plans,input,beam}=stockExample(first);
 const find=id=>plan.pieces.find(p=>p.route===id);
 const a=find('AB底1'),b=find('BC底1'),c=find('AB底3'),d=find('BC底3');
 near(a.a.hook.radius,88.9);
 near(a.raw,6850+185-101.6+Math.PI*88.9/2+304.8);
 near(a.b.x,b.a.x);
 near(c.b.x-d.a.x,2450);
 near(c.b.offset.extra,.539657959);
 assert.equal(d.a.offset,null);
 assert.deepEqual([a.mm,c.mm,d.mm],[7378,11179,4328]);
 assert.equal(plan.pieces.filter(p=>p.route.includes('側')).length,8);
 input.top.links[0].rods[0].x+=.11;
 const moved=stockPlan(wholeBeam(first,beam,plans,input));
 near(moved.pieces[0].raw-plan.pieces[0].raw,110);
 near(moved.pieces[4].raw-plan.pieces[4].raw,-110);
 for(const rise of [0,12,34.5,100]){
  const {radius:r,tangent:t,angle:v,extra}=crank(600,rise,28.7);
  near(t*Math.cos(v)+2*r*Math.sin(v),600);
  near(t*Math.sin(v)+2*r*(1-Math.cos(v)),rise);
  assert.ok(extra+1e-8>=Math.hypot(600,rise)-600);
 }
});

test('minimum is per size, not a length quotient or a greedy estimate',()=>{
 const bins=a=>pack(a.map(mm=>({mm})),12000).bins.length;
 assert.equal(bins([6100,6100,6100]),3);
 assert.equal(bins([6000,6000,12000]),2);
 assert.equal(bins([7200,6000,3600,2400,2400,2400]),2);
 assert.throws(()=>bins([12001]),/超長/);
 let seed=49;
 for(let i=0;i<400;i++){
  const a=Array.from({length:3+i%10},()=>{seed=seed*16807%2147483647;return 200*(1+seed%60);});
  assert.equal(bins(a),minimum(a,12000));
 }
});

test('alternative stock assignments, missing bars, overloads and mixed mass vs length',()=>{
 for(const tc of continuousCases){
  const {plan}=stockExample(tc);
  assert.throws(()=>checkLayout(plan,{}),/正整數/);
  assert.throws(()=>checkLayout(plan,Object.fromEntries(plan.pieces.map(p=>[p.id,1]))),/超長/);
  const layout=Object.fromEntries(plan.groups.flatMap(g=>g.bins.flatMap((b,k)=>b.items.map(p=>[p.id,99-k]))));
  const check=checkLayout(plan,layout);
  assert.ok(check.best);assert.deepEqual(check.all,plan.all);
  assert.notEqual(check.all.massLoss,check.all.loss);
  assert.equal(checkLayout(plan,Object.fromEntries(plan.pieces.map((p,i)=>[p.id,i+1]))).best,false);
  assert.equal(stockFields(plan).filter(f=>f.id.startsWith('stock-L')).length,plan.pieces.length);
  assert.equal(assess(stockFields(plan),{},0).correct,0);
  assert.ok(stockSteps(plan).some(t=>t.includes('原材')));
 }
});

test('all five fixed layouts agree with independent clear-span, bisection and packing solutions across stock sizes',()=>{
 for(const tc of continuousCases){
  const {result,plans,input}=stockExample(tc);
  assert.ok(result.ok);
  for(const cap of [6000,9000,11000,12000,12370,13500,15000]){
   const plan=stockPlan(result,cap),ref=independentStock(tc,plans,input,cap);
   const answers={...ref.values};
   for(const item of plan.pieces){
    const expected=ref.items.find(p=>p.route===item.route);
    near(item.raw,expected.raw);
    answers[item.id]=expected.mm;
   }
   const fields=stockFields(plan);
   assert.equal(fields.length,Object.keys(answers).length);
   for(const f of fields)near(f.value,answers[f.id.slice(6)]);
  }
 }
});
