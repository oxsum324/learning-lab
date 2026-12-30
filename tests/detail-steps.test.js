import test from 'node:test';
import assert from 'node:assert/strict';
import {fullPapers} from '../site/studio/past-papers.js';
import {plainSteps,loadDetail} from '../site/studio/plain-steps.js';
import {evaluate,number,near,strayNumbers,answersOf} from './recompute.js';

const papers=Object.entries(fullPapers).flatMap(([topic,years])=>Object.keys(years).map(year=>[topic,year]));
const DETAIL=Object.assign({},...await Promise.all(papers.map(p=>loadDetail(...p))));
const questions=new Map(Object.values(fullPapers).flatMap(y=>Object.values(y).flat()).map(q=>[q.id,q]));
const steps=entry=>[...plainSteps(entry),...entry.verify];

test('every calculation in the long solutions reproduces its printed result',()=>{
 let n=0;
 for(const [id,entry] of Object.entries(DETAIL))for(const s of steps(entry)){
  assert.ok(s.why,id+' '+s.title+' has no reason');
  if(s.put){near(evaluate(s.put),number(s.result),id+' '+s.title);n++;}
 }
 assert.ok(n>=1500,String(n));
});

test('long solutions cover every graded value',()=>{
 for(const [id,entry] of Object.entries(DETAIL)){
  const q=questions.get(id),got=answersOf(steps(entry));assert.ok(q,id);
  assert.deepEqual(Object.keys(got).sort(),q.fields.map(f=>f.label).sort(),id);
  for(const f of q.fields)near(got[f.label],f.value,id+' '+f.label);
 }
});

test('long solutions only use numbers already given, explained or worked out',()=>{
 const stray=[];
 for(const [id,entry] of Object.entries(DETAIL)){
  const q=questions.get(id),intro=[q.title,q.stem,q.ask,q.note,...entry.aim,...entry.ideas.flat(),...entry.given];
  stray.push(...strayNumbers(steps(entry),intro).map(x=>id+' '+x));
 }
 assert.deepEqual(stray,[]);
});

test('every question of the last five years has a long solution',()=>{
 const recent=Object.values(fullPapers).flatMap(years=>Object.entries(years)
  .filter(([year])=>Number(year)>=111).flatMap(([,list])=>list)).map(q=>q.id);
 assert.equal(recent.length,100);
 assert.deepEqual(recent.filter(id=>!DETAIL[id]),[]);
});

test('long solutions have every section and enough depth',()=>{
 for(const [id,entry] of Object.entries(DETAIL)){
  assert.ok(entry.aim.length&&entry.ideas.length>=3&&entry.given.length>=3&&entry.verify.length>=2&&entry.slips.length>=3,id);
  for(const [name,...lines] of entry.ideas)assert.ok(name&&lines.join('').length>=40,id+' '+name);
  assert.ok(plainSteps(entry).length>=12,id+' has too few steps');
 }
});
