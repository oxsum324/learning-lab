import test from 'node:test';
import assert from 'node:assert/strict';
import {archive,extraPaper} from '../site/studio/past-papers.js';
import {examLink} from '../site/studio/advanced-trends.js';
import {elimination} from '../site/studio/past-elimination.js';

// One digit per starting page in the source PDFs, in exam order.
// Marks default to 25 unless item weights are printed separately below.
const papers={
 'structural-analysis':['1112','1122','1122','1223','1122','1122','1223','1122','1122'],
 'reinforced-concrete':['1122','1111','1122','1234','1234','1234','2234','1112','1223'],
 'steel-structures':['11122','1111','1122','1113','1122','1123','1122','1222','1234'],
 'structural-dynamics':['11122','1112','1122','1122','1123','1122','1122','1122','1122'],
 'soil-foundations':['1223','1223','1112','1123','1222','1234','1123','1122','1123']
};
const weighted={
 'structural-analysis':{106:[30,20,30,20]},
 'reinforced-concrete':{105:[30,25,20,25],109:[30,25,20,25],110:[30,25,20,25]},
 'steel-structures':{105:[20,25,30,10,15],106:[25,15,30,30],107:[25,25,30,20],108:[20,25,30,25],110:[25,20,45,10]},
 'structural-dynamics':{105:[25,20,15,25,15]},
 'soil-foundations':{106:[20,15,20,45],108:[30,20,25,25]}
};
const all=Object.values(archive).flatMap(years=>Object.values(years).flat());
test('105–113 preserve all five subjects, problem numbers, starting pages and marks',()=>{
 assert.equal(all.length,182);
 assert.equal(new Set(all.map(q=>q.id)).size,182);
 assert.equal(all.reduce((n,q)=>n+q.fields.length,0),607);
 assert.equal(all.filter(q=>!q.fields.length).length,28);
 assert.equal(extraPaper[0],archive['structural-analysis'][108][2]);
 for(const [topic,pages] of Object.entries(papers)){
  assert.equal(Object.keys(archive[topic]).length,9);
  for(const [i,pattern] of pages.entries()){
   const year=105+i,items=archive[topic][year],marks=weighted[topic][year]??[25,25,25,25];
   assert.deepEqual(items.map(q=>q.points),marks,topic+year);
   assert.equal(items.reduce((n,q)=>n+q.points,0),100);
   assert.equal(items.map(q=>q.page).join(''),pattern,topic+year);
   for(const [j,q] of items.entries()){
    assert.equal(q.id,'past-'+topic+'-'+year+'-'+(j+1));
    assert.equal(q.source,examLink(topic,year)+'#page='+pattern[j]);
   }
  }
 }
});

test('exam prompts withhold solutions and every written answer has a self check',()=>{
 for(const q of all){
  assert.ok(q.stem&&q.ask&&q.note&&q.check&&q.steps.length>=3,q.id);
  assert.ok(q.steps.every(([title,...lines])=>title&&lines.length&&lines.every(l=>typeof l==='string'&&l.trim().length>6)),q.id);
  const prompt=[q.stem,q.ask,q.note].join(' ');
  assert.doesNotMatch(prompt,/詳解如下|標準答案|總成本|車牙|鋸縫|原料報價/);
  assert.doesNotMatch(JSON.stringify(q),/NaN|undefined|Infinity/);
  for(const {label,unit,value} of q.fields){
   assert.ok(label&&typeof unit==='string'&&Number.isFinite(value));
   assert.ok(!prompt.includes(label+'＝'+value),q.id+' '+label);
   if(!Number.isInteger(value))assert.ok(!prompt.includes(value.toFixed(5)),q.id);
  }
 }
});

test('displayed elimination traces satisfy the original rows including the trial with cable slack',()=>{
 const systems=all.map(q=>[q,elimination(q)]).filter(([,s])=>s);
 assert.equal(systems.length,14);
 for(const [q,{rows,x,lines}] of systems){
  assert.ok(lines.length>=2+x.length);
  assert.doesNotMatch(lines.join(' '),/NaN|undefined|Infinity/);
  for(const row of rows){
   const error=x.reduce((s,v,j)=>s+row[j]*v,0)-row.at(-1);
   assert.ok(Math.abs(error)<1e-8,q.id);
  }
 }
 const s=archive['structural-analysis'];
 assert.ok(elimination(s[107][2]).x[0]<0);
 assert.equal(s[107][2].fields[0].value,0);
 assert.equal(s[110][0].fields[3].value,16.5*4-36*2);
 assert.match(s[110][0].steps.flat().join(''),/33、−6、0/);
 const d=archive['structural-dynamics'];
 assert.match(d[105][2].steps.flat().join(''),/2750 kg/);
 assert.match(d[108][0].steps.flat().join(''),/文字值/);
 assert.equal(d[112][3].fields.length,12);
});
