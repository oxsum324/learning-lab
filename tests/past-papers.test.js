import test from 'node:test';
import assert from 'node:assert/strict';
import {papers,extraPaper} from '../site/studio/past-papers.js';
import {examLink} from '../site/studio/advanced-trends.js';
import {assess} from '../site/core.js';

test('114 papers preserve the printed order, pages, points and source discipline',()=>{
 const ids=new Set();
 assert.equal(Object.keys(papers).length,5);
 for(const [topic,items] of Object.entries(papers)){
  assert.deepEqual(items.map(q=>q.no),[1,2,3,4]);
  assert.deepEqual(items.map(q=>q.page),topic==='structural-dynamics'?[1,2,2,2]:[1,1,2,2]);
  assert.deepEqual(items.map(q=>q.points),topic==='reinforced-concrete'?[25,30,25,20]:[25,25,25,25]);
  assert.equal(items.reduce((n,q)=>n+q.points,0),100);
  for(const q of items){
   assert.equal(q.source,examLink(topic,114)+'#page='+q.page);
   assert.equal(q.year,114);
   ids.add(q.id);
  }
 }
 assert.equal(ids.size,20);
 const [settlement]=extraPaper;
 assert.match(settlement.ask,/傾角變位法/);
 assert.equal(settlement.source,examLink('structural-analysis',108)+'#page=2');
 assert.equal(settlement.no,3);
 assert.equal(settlement.fields.at(-1).value,1/12);
});

test('all 55 original archive links resolve to the corresponding exam and section codes',()=>{
 const subjects={
  'structural-analysis':'18 18 16 16 20 10 10 10 10 10 10',
  'reinforced-concrete':'13 13 13 13 17 07 07 07 07 07 07',
  'steel-structures':'14 14 14 14 18 08 08 09 09 09 09',
  'structural-dynamics':'15 15 15 15 19 09 09 08 08 08 08',
  'soil-foundations':'17 17 17 17 21 11 11 11 11 11 11'
 };
 for(const [topic,list] of Object.entries(subjects)){
  list.split(' ').forEach((suffix,i)=>{
   const y=105+i,code=y*1000+(y===105?170:y===112||y===113?190:180);
   assert.equal(examLink(topic,y),'https://wwwq.moex.gov.tw/exam/wHandExamQandA_File.ashx?t=Q&code='+code+'&c=003&s=03'+suffix+'&q=1');
  });
  assert.throws(()=>examLink(topic,104),RangeError);
 }
});

test('past paper prompts and solution data are separate, essay questions are self-rated',()=>{
 const questions=[...Object.values(papers).flat(),...extraPaper];
 assert.deepEqual(questions.filter(q=>!q.fields.length).map(q=>q.id),['past-steel-structures-114-4','past-structural-dynamics-114-4']);
 for(const q of questions){
  const prompt=[q.stem,q.ask,q.note].join(' ');
  assert.doesNotMatch(prompt,/詳解如下|標準答案|故得|總成本|車牙|鋸縫|原料報價/);
  assert.ok(q.steps.length>=3&&q.steps.every(([title,...lines])=>title&&lines.length&&lines.every(Boolean))&&q.check);
  assert.doesNotMatch(JSON.stringify(q),/NaN|undefined|Infinity/);
  assert.equal(new Set(q.fields.map(f=>f.id)).size,q.fields.length);
  for(const {label,value} of q.fields){
   assert.ok(Number.isFinite(value));
   assert.ok(!prompt.includes(label+'＝'+value));
   if(!Number.isInteger(value))assert.ok(!prompt.includes(value.toFixed(5)),q.id);
  }
  const reversed=Object.fromEntries(q.fields.map(f=>[f.id,-f.value]));
  assert.equal(assess(q.fields,reversed).correct,0);
 }
 const cu=papers['soil-foundations'][1];
 assert.match(cu.stem,/第三組改為等向壓密排水/);
 assert.equal(cu.fields[2].value,160);
});
