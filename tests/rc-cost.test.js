import test from 'node:test';
import assert from 'node:assert/strict';
import {continuousCases} from '../site/studio/continuous-bank.js';
import {initialQuote,validateQuote,compare,cutPattern,cheapestGroup,priceOption} from '../site/studio/beam-cost.js';
import {costExamples,costFields,costQuote,priceSteps,rankSteps} from '../site/studio/cost-exercise.js';
import {assess} from '../site/core.js';
import {optimalPatterns} from '../scripts/recalc-cost.mjs';

const rows=costExamples(continuousCases[0]);
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,a+' vs '+b);
const blanks=lengths=>lengths.map((blank,i)=>({size:19,id:i,blank}));

test('saw consumes only separator kerfs for exact endings and rejects a partial final kerf',()=>{
 assert.deepEqual(cutPattern(12000,12000,1,3),{cuts:0,rest:0});
 assert.deepEqual(cutPattern(12000,11997,2,3),{cuts:1,rest:0});
 assert.deepEqual(cutPattern(12000,11994,2,3),{cuts:2,rest:0});
 assert.equal(cutPattern(12000,11996,2,3),null);
 assert.equal(cutPattern(12000,12001,1,0),null);
 assert.deepEqual(cutPattern(12000,11999,1,0),{cuts:1,rest:1});
});

test('opening inventory used at most once and tails on both sides of the reuse threshold',()=>{
 const q=initialQuote(),offer=q.offers[1];
 const group=cheapestGroup(blanks([6200,6200]),q,offer);
 assert.equal(group.filter(b=>b.use).length,1);
 q.inventory[19]=0;
 assert.equal(cheapestGroup(blanks([9997]),q,offer)[0].returned,2000);
 assert.equal(cheapestGroup(blanks([9998]),q,offer)[0].returned,0);
 q.inventory[19]=14000;
 assert.equal(cheapestGroup(blanks([13000]),q,offer)[0].use,true);
 assert.equal(cheapestGroup(blanks([13000,13000]),q,offer),null);
});

test('every sleeve has two threaded ends, anchorage is independent, and all mass is accounted for',()=>{
 const q=initialQuote();
 for(const o of rows){
  const v=priceOption(o.result,q,q.offers[1]),{counts:c,t}=v;
  assert.equal(c.tap,2*(c.P+c.Q+c.R));
  assert.equal(c.lap+c.P+c.Q+c.R,8);
  // Four top bars at each exterior, plus two ends per side bar per span.
  assert.equal(c.anchor,4*2+2*2*2*2);
  assert.equal(v.parts.reduce((a,p)=>a+p.blank-p.mm,0),q.thread*c.tap);
  near(t.newKg+t.oldKg,t.netKg+t.sawKg+t.threadKg+t.scrapKg+t.returnKg);
  near(t.total,t.steel-t.credit+t.sleeves+t.anchors+t.work);
  assert.match(priceSteps(v,q).at(-1),/淨總成本/);
 }
 const q0={...q,thread:0,kerf:0};
 const v=priceOption(rows[1].result,q0,q0.offers[1]);
 assert.equal(v.t.sawKg+v.t.threadKg,0);
 assert.ok(v.counts.tap>0);
});

test('fresh inventories, price sensitivity, tied bids, infeasible and single feasible options',()=>{
 const q=initialQuote(),base=compare(rows,q);
 assert.equal(base.winners[0].label,'B2');
 const high=compare(rows,{...q,P:1500});
 assert.equal(high.winners[0].label,'A2');
 assert.ok(base.rows.some(v=>!v.ok));
 assert.equal(assess(costFields(base),{},0).correct,0);
 const ties=compare([rows[1],rows[1]],{...q,offers:[q.offers[1]]});
 const select=costFields(ties).find(f=>f.id==='cheapest');
 assert.equal(ties.gap,0);
 for(const cheapest of [1,2])assert.equal(assess([select],{cheapest},0).correct,1);
 const none=compare(rows,{...q,offers:[q.offers[0]]});
 assert.equal(none.winners.length,0);
 assert.match(rankSteps(none).at(-1),/沒有可行/);
 assert.ok(!costFields(none).some(f=>f.part==='rank'));
 const solo=compare([rows[1]],{...q,offers:[q.offers[1]]});
 assert.equal(solo.gap,null);
 assert.ok(!costFields(solo).some(f=>f.id==='saving'));
 for(const edit of [{kerf:1.5},{thread:NaN},{saw:-1},{threshold:0},{transfer:25},{inventory:{19:1}}])
  assert.throws(()=>validateQuote({...q,...edit}));
});

test('reference pattern enumeration agrees across varied cuts, quantities, prices and opening stock',()=>{
 let n=197;
 const next=max=>{n=n*16807%2147483647;return n%max;};
 for(let trial=0;trial<220;trial++){
  const q=initialQuote(),offer=q.offers[next(3)];
  q.kerf=next(6);q.threshold=1000+next(2200);q.saw=next(60);
  q.inventory[19]=next(2)?3300+next(11701):0;
  const list=Array.from({length:1+next(9)},()=>500+next(13500));
  const actual=cheapestGroup(blanks(list),q,offer);
  const expected=optimalPatterns(19,list,q,offer);
  assert.equal(!!actual,!!expected);
  if(actual){
   assert.deepEqual(actual.flatMap(b=>b.items.map(p=>p.id)).sort(),list.map((_,i)=>i));
   assert.equal(actual.reduce((s,b)=>s+b.cuts,0),expected.cuts);
   assert.equal(actual.reduce((s,b)=>s+b.returned,0),expected.ret);
   assert.equal(actual.filter(b=>b.use).length,expected.draw);
   assert.equal(actual.length,expected.buy+expected.draw);
  }
 }
});

test('all five exercises combine three layouts and three stock prices with variable winners',()=>{
 const winning=new Set();
 let feasible=0;
 for(const tc of continuousCases){
  const options=costExamples(tc),q=costQuote(tc),bid=compare(options,q);
  assert.equal(bid.rows.length,9);
  feasible+=bid.rows.filter(v=>v.ok).length;
  for(const o of options)assert.ok(o.result.ok);
  winning.add(bid.winners[0].label);
 }
 assert.equal(feasible,34);
 assert.equal(winning.size,5);
});
