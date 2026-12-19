import * as exam from '../scripts/recalc-exam.mjs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {EXAM_CASES} from '../site/studio/exam-bank.js';
import {examLink} from '../site/studio/advanced-trends.js';
import {TREND_CASES,trendNumber} from '../site/studio/trends.js';
import {TOPICS} from '../site/topics.js';
import {assess} from '../site/core.js';

const cases=Object.values(EXAM_CASES).flat();
const sum=a=>a.reduce((x,y)=>x+y,0);
const close=(a,b,context)=>assert.ok(Math.abs(a-b)<2e-6*Math.max(1,Math.abs(b)),context+' '+a+' vs '+b);
const check=(id,...numbers)=>{
 const c=cases.find(c=>c.id===id);
 assert.equal(c.fields.length,numbers.length,id);
 c.fields.forEach((f,i)=>close(f.value,numbers[i],id+' '+f.label));
};

test('exam bank covers the five subjects with original, sourced, multi-part 25-point problems',()=>{
 const ids=new Set(Object.values(TREND_CASES).flat().map(c=>c.id));
 const codes={
  'structural-analysis':{113:'0310',114:'0310'},'reinforced-concrete':{112:'0307',113:'0307',114:'0307'},
  'steel-structures':{106:'0314',110:'0308',112:'0309',114:'0309'},
  'structural-dynamics':{110:'0309',111:'0309',113:'0308',114:'0308'},
  'soil-foundations':{112:'0311',114:'0311'}
 };
 for(const topic of Object.keys(TOPICS)){
  const list=EXAM_CASES[topic];
  assert.ok(list.length>=5&&list.length<=10);
  for(const c of list){
   assert.ok(!ids.has(c.id));ids.add(c.id);
   assert.equal(c.parts.length,3);
   assert.equal(sum(c.parts.map(p=>p.points)),25);
   assert.ok(c.check.length>18&&c.relatedDays.every(d=>d>=1&&d<=30));
   assert.doesNotMatch(JSON.stringify(c),['reinforced-concrete','steel-structures'].includes(topic)?/\b(?:MPa|kN)\b/:/\b(?:kgf|tf)\b/);
   const [[year,q]]=c.exams;
   const url=new URL(examLink(topic,year));
   assert.equal(url.hostname,'wwwq.moex.gov.tw');
   assert.equal(url.searchParams.get('s'),codes[topic][year]);
   assert.equal(url.searchParams.get('code'),String(year)+([112,113].includes(year)?'190':'180'));
   assert.ok(q>=1&&q<=4);
   const vals={};
   for(const [i,p] of c.parts.entries()){
    assert.ok(p.ask&&p.steps.length>=4&&p.steps.every(Boolean),c.id);
    assert.ok(p.steps.some(s=>s.startsWith('>')),c.id);
    assert.ok(c.fields.filter(f=>f.part===i).length>=2);
    for(const step of p.steps){
     const chunks=step.split('@');
     assert.equal(chunks.length%2,1);
     for(let j=1;j<chunks.length;j+=2){
      const rows=chunks[j].split(';').map(r=>r.split(','));
      assert.ok(rows.every(r=>r.length===rows[0].length&&r.every(Boolean)),c.id);
     }
    }
   }
   for(const f of c.fields){
    assert.ok(Number.isFinite(f.value)&&f.label&&!(f.id in vals));
    if(f.integer)assert.ok(Number.isInteger(f.value));
    vals[f.id]=trendNumber(f.value.toFixed(6));
   }
   assert.equal(assess(c.fields,vals).correct,c.fields.length,c.id);
  }
 }
});

test('structural analysis — reaction equilibrium, flexibility, moving loads and plastic work',()=>exam.analysis(check));
test('concrete — strain compatibility, actual compression areas, stresses and discrete detailing',()=>exam.concrete(check));
test('steel — elastic and inelastic branches, competing strength paths and weld group',()=>exam.steel(check));
test('dynamics — eigenvectors, modal sums, dynamic stiffness, base shear and coupled damping',()=>exam.dynamics(check));
test('soil — principal stress fit, staged consolidation, pressure integration and pile sizing',()=>exam.soil(check));
