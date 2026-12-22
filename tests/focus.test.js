import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {fullPapers} from '../site/studio/past-papers.js';
import {MODEL_INSIGHTS,lessonInsight} from '../site/studio/insights.js';
import {classifications,topicStats,years,byModel} from '../site/studio/exam-statistics.js';
import {dayCase,focusCases} from '../site/studio/focus-bank.js';

test('all 222 printed questions have traceable topics, distinct year counts and recent denominators',()=>{
 assert.deepEqual(Object.keys(topicStats).sort(),Object.keys(fullPapers).sort());
 assert.deepEqual(years,[105,106,107,108,109,110,111,112,113,114,115]);
 let count=0;
 for(const [topic,annual] of Object.entries(fullPapers)){
  const groups=topicStats[topic];
  const map=classifications[topic].years;
  assert.deepEqual(Object.keys(annual),Object.keys(map));
  for(const [year,items] of Object.entries(annual)){
   const tags=map[year].split(' ');
   assert.equal(tags.length,items.length);
   items.forEach(({no},i)=>{
    const codes=tags[i].split('+');
    assert.equal(no,i+1);
    assert.equal(new Set(codes).size,codes.length);
    assert.ok(codes.length&&codes.every(k=>groups[k]?.refs.some(([y,q])=>y===Number(year)&&q===no)));
    count++;
   });
  }
  for(const g of Object.values(groups)){
   const selected=years.filter(y=>map[y].split(/[ +]/).includes(g.code));
   assert.deepEqual(g.hits,selected);
   assert.equal(g.freq,selected.length);
   assert.equal(g.recent,selected.filter(y=>y>=113).length);
   assert.equal(g.prior,selected.filter(y=>y<113).length);
   for(const [year,no] of g.refs)assert.ok(annual[year].some(q=>q.no===no));
  }
  const course=JSON.parse(readFileSync(new URL('../site/studio/content/'+topic+'.json',import.meta.url)));
  for(const l of course.lessons){
   const ins=lessonInsight(l);
   assert.equal(ins.category,groups[byModel[ins.model].code].name);
   assert.equal(ins.freq,byModel[ins.model].hits.length);
  }
 }
 assert.equal(count,222);
 assert.deepEqual(Object.keys(byModel).sort(),Object.keys(MODEL_INSIGHTS).sort());
 const K=topicStats['structural-analysis'].K;
 assert.equal(K.refs.filter(([y])=>y===115).length,2);
 assert.equal(K.freq,7);
 assert.equal(K.recent,3);
 assert.equal(topicStats['steel-structures'].T.recent,3);
 assert.equal(topicStats['reinforced-concrete'].P.freq,11);
 assert.equal(topicStats['structural-dynamics'].N.freq,0);
 assert.equal(topicStats['soil-foundations'].S.freq,3);
});

test('five new exam problems per subject and six interleaved cycles preserve papers, references and blind prompts',()=>{
 const ids=new Set(),prompts=new Set();
 for(const [topic,annual] of Object.entries(fullPapers)){
  const exams=focusCases(topic);
  assert.equal(exams.length,5);
  const days=Array.from({length:30},(_,i)=>dayCase(topic,i+1));
  for(let i=0;i<30;i+=5)assert.equal(new Set(days.slice(i,i+5).map(q=>q.index)).size,5);
  assert.deepEqual([...new Set(exams.flatMap(q=>q.exams.filter(([y])=>y===115).map(([,no])=>no)))].sort(),[1,2,3,4]);
  for(const [i,q] of exams.entries()){
   if(i)assert.ok(exams[i-1].stat.recent>=q.stat.recent);
   assert.equal(q.relatedDays.length,6);
   for(const d of q.relatedDays)assert.equal(days[d-1].index,q.index);
  }
  for(const q of exams.concat(days)){
   assert.ok(!ids.has(q.id)&&!prompts.has(q.prompt));
   ids.add(q.id);prompts.add(q.prompt);
   assert.deepEqual(q.parts.map(p=>p.points),[8,9,8]);
   assert.ok(q.rule&&q.check&&q.exams.length>=2);
   assert.ok(q.exams.every(([y,n])=>annual[y].some(p=>p.no===n)));
   assert.ok(q.exams.some(([y,n])=>q.stat.refs.some(([year,no])=>y===year&&n===no)));
   assert.doesNotMatch(JSON.stringify(q),/undefined|NaN|Infinity/);
   const prompt=[q.prompt,...q.parts.map(p=>p.ask)].join(' ');
   assert.doesNotMatch(prompt,/詳解|標準答案|故得|\d\.\d{9,}/);
   for(const p of q.parts){
    assert.ok(p.steps.length>=4&&p.answers.length>=2);
    for(const [name,,value] of p.answers)assert.ok(!prompt.includes(name+'＝'+value),q.id);
   }
  }
 }
 assert.equal(ids.size,175);
});
