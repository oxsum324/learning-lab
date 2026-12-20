import test from 'node:test';
import assert from 'node:assert/strict';
import {combinedCases as cases} from '../site/studio/combined-bank.js';
import {combinedDesign} from '../site/rc-combined.js';
import {solvePrintedCombined} from '../scripts/recalc-combined.mjs';
import {assess} from '../site/core.js';
import {visibleNumbers} from '../site/studio/applied-practice.js';

const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,a+' vs '+b);
test('all five combined designs can be solved from the prompt and reject copied values',()=>{
 assert.equal(cases.length,5);
 for(const c of cases){
  const {values:v,calc,capacity}=solvePrintedCombined(c.prompt);
  const x=combinedDesign(c.params);
  near(x.capacity,capacity);
  near(x.calc,calc);
  assert.equal(c.parts.reduce((n,p)=>n+p.points,0),25);
  const visible=[c.prompt,...c.parts.map(p=>p.ask),...c.fields.map(f=>f.label)].join(' ');
  assert.doesNotMatch(visible,/(?:Aoh|Ao|ph|At|Av|As|Al|d|φ|Vc|Vs|β₁|合計需求 R)\s*[=＝]\s*\d/);
  const numbers=visibleNumbers(visible.replace(/D(\d+)/g,' $1'));
  assert.deepEqual(c.fields.map(f=>f.id),Object.keys(v));
  for(const field of c.fields){
   near(field.value,v[field.id]);
   if(field.choices)continue;
   for(const n of numbers)assert.equal(assess([field],{[field.id]:Math.abs(n)}).correct,0,c.id+' '+field.id+' copies '+n);
   numbers.push(field.value);
  }
  assert.equal(assess(c.fields,v).correct,17);
  for(const wrong of [{tension:3-v.tension},{need:v.as+v.al},{net:x.row.cm2},{at:v.at*2},{rate:v.av+v.at},
   {spacing:v.spacing+1},{spacing:c.params.spacing},{result:3-v.result},{long:1+v.long%3},{ties:1+v.ties%4}])
   assert.equal(assess(c.fields,{...v,...wrong}).correct,16);
  const text=c.parts.flatMap(p=>p.steps).join(' ');
  assert.doesNotMatch(text,/undefined|NaN|Infinity|\d+\.\d{9,}/);
  for(const k of ['9.3.3.1','22.7.7.1a','9.5.4.3','9.6.1.2','9.6.4.3','9.7.6.2.2','9.7.6.3.3','εty','As,net','φMn'])assert.ok(text.includes(k));
  assert.ok(text.includes('原配筋綜合判斷為'+(v.result===1?'足夠':'不足')));
 }
});

test('respect the signed moment, minimums, face allocation, side bars and both stirrup limits',()=>{
 const solutions=cases.map(c=>combinedDesign(c.params));
 const [ok,top,min,high,side]=solutions;
 assert.ok(ok.ok&&ok.g.section.layers[0].count===4);
 assert.ok(top.row.cm2>top.as&&top.row.cm2<top.need&&top.tieOK);
 assert.ok(combinedDesign({...cases[1].params,Mu:28}).ok);
 assert.ok(min.as>min.calc&&min.m.al>min.m.at*min.g.ph);
 assert.ok(min.amountOK&&!min.spacingOK&&min.longOK);
 assert.ok(high.m.high&&!high.amountOK&&!high.spacingOK&&!high.longOK);
 assert.ok(side.net>=side.as&&side.mid.one<side.side&&!side.longOK&&side.tieOK);
 assert.ok(combinedDesign({...cases[4].params,sideSize:19}).ok);
 assert.deepEqual(new Set(solutions.map(x=>x.m.control)),new Set(['quantity','shear','torsion']));
 for(const [i,x] of solutions.entries()){
  const p=cases[i].params;
  near(2*(x.face+x.side),x.m.al);
  near(x.upper.corner*2+(p.top-2)*x.upper.inner,x.face);
  near(x.lower.corner*2+(p.bottom-2)*x.lower.inner,x.face);
  assert.ok(x.gross.et>=x.gross.limit&&x.req.et>=x.req.limit);
  assert.ok(x.m.supply>=x.m.rate&&x.m.s<=x.m.detailMax);
  const proposed=combinedDesign({...p,spacing:x.m.s*10});
  assert.ok(proposed.tieOK);
  assert.equal(proposed.ok,x.longOK);
  assert.equal(combinedDesign({...p,spacing:x.m.s*10+10}).tieOK,false);
 }
});

test('do not grade outside the stated domain or round the original spacing down',()=>{
 const p=cases[0].params;
 for(const change of [{Mu:0},{Mu:1e3},{Tu:20},{Tu:.01},{spacing:0},{bottom:14}])
  assert.throws(()=>combinedDesign({...p,...change}));
 const q=combinedDesign(p);
 const s=Math.floor(q.m.ceiling*10);
 assert.ok(s>q.m.s*10&&combinedDesign({...p,spacing:s}).tieOK);
 assert.equal(combinedDesign({...p,spacing:s+1}).tieOK,false);
});
