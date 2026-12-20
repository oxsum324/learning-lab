import test from 'node:test';
import assert from 'node:assert/strict';
import {interactionCases as cases} from '../site/studio/interaction-bank.js';
import {designInteraction,interactionSection} from '../site/rc-interaction.js';
import {assess} from '../site/core.js';
import {visibleNumbers} from '../site/studio/applied-practice.js';
import {solvePrintedInteraction} from '../scripts/recalc-interaction.mjs';

const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-7*Math.max(1,Math.abs(b)),a+' vs '+b);

test('read all five 25-point shear/torsion exercises without solver inputs and reject copied or misallocated values',()=>{
 const verdicts=new Set(),controls=new Set();
 assert.equal(cases.length,5);
 for(const c of cases){
  const {values:v,selectedWidth,phiT}=solvePrintedInteraction(c.prompt);
  assert.equal(c.parts.reduce((sum,x)=>sum+x.points,0),25);
  assert.ok(c.check.includes('梁寬 '+selectedWidth+' mm'));
  const visible=[c.prompt,...c.parts.map(p=>p.ask),...c.fields.map(f=>f.label)].join(' ');
  assert.doesNotMatch(visible,/(?:Aoh|Ao|ph|At|Av|d|φ|Al|Vc|Vs|s|合計需求 R)\s*[=＝]\s*\d|尺寸已通過|斷面不足，須/);
  const numbers=visibleNumbers(visible);
  for(const field of c.fields){
   near(field.value,v[field.id]);
   if(field.choices)continue;
   for(const n of numbers)assert.equal(assess([field],{[field.id]:n}).correct,0,c.id+' '+field.id+' copies '+n);
   numbers.push(field.value);
  }
  const solution=c.parts.flatMap(p=>p.steps).join(' ');
  assert.doesNotMatch(solution,/undefined|NaN|Infinity|\d+\.\d{9,}/);
  for(const k of ['22.7.7.1a','0.85','1.7','9.6.4.2','9.6.4.3','9.7.6.2.2','9.7.6.3.3','扣除剪力'])assert.ok(solution.includes(k));
  assert.ok(solution.includes(Number(phiT.toPrecision(7))+' tf·m ≥ Tu'));
  assert.equal(assess(c.fields,v).correct,17);
  for(const wrong of [{section:3-v.section},{control:v.control%3+1},{spacing:v.spacing+10},{spacing:v.spacing+1},
   {at:2*v.at},{rate:v.av+v.at},{supply:v.supply/2},{aoh:v.aoh*.85},{stress:v.stress*.75}])
   assert.equal(assess(c.fields,{...v,...wrong}).correct,16);
  verdicts.add(v.section);controls.add(v.control);
 }
 assert.equal(verdicts.size,2);
 assert.equal(controls.size,3);
});

test('an inadequate section has no spacing solution until resized and checked again',()=>{
 let failures=0;
 for(const {params:p} of cases){
  const orig=designInteraction(p),g=orig.section;
  assert.ok(g.shear<g.limit&&g.torsion<g.limit);
  if(g.ok)assert.ok(orig.design.valid);
  else{
   failures++;
   assert.ok(Math.hypot(g.shear,g.torsion)>g.limit);
   assert.equal(orig.design,null);
   const resized=designInteraction({...p,b:p.b+60});
   assert.ok(resized.section.ok&&resized.design.valid);
   assert.ok(resized.section.Aoh>g.Aoh&&resized.section.Vc>g.Vc);
   near(resized.section.d,g.d);
   assert.ok(resized.section.threshold>g.threshold);
  }
 }
 assert.equal(failures,2);
});

test('spacing, minimums and residual area are checked as separate limits in gravity units',()=>{
 const p=cases[0].params;
 for(const {params:q} of cases){
  const {design:m,section:g}=designInteraction(interactionSection(q).ok?q:{...q,b:q.b+60});
  assert.ok(m.longitudinalPitch<=30&&m.provided.diameter/10>=m.minDiameter);
  assert.ok(g.bo<=m.crossMax&&m.s<=m.shearMax&&m.s<=g.sMax);
  near(m.supply,m.av+2*m.residual);
  assert.ok(m.residual>=m.at&&m.capacity>=q.Tu);
  assert.ok(m.supply>=m.minRate&&m.provided.cm2>=m.al);
  assert.ok(m.s+1>m.detailMax||2*g.tie.one/(m.s+1)<m.rate);
 }
 const low=designInteraction({...p,Vu:6,Tu:.76});
 assert.equal(low.design.av,0);
 assert.ok(2*low.design.at<low.design.minRate);
 near(low.design.rate,low.design.minRate);
 const boundary=interactionSection(p).threshold;
 assert.throws(()=>designInteraction({...p,Tu:boundary-.0001}),/低於門檻/);
 assert.ok(designInteraction({...p,Tu:boundary}).design);
 for(const change of [{Vu:-2},{fy:5600},{Tu:NaN},{cover:200}])assert.throws(()=>designInteraction({...p,...change}));
});
