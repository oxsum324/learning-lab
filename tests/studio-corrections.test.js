import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {rcPreviousDay,rcCurrentDay} from '../site/rc-units.js';
import {TOPICS} from '../site/topics.js';
import {TREND_CASES} from '../site/studio/trends.js';
import {EXAM_CASES} from '../site/studio/exam-bank.js';
import {assess,emptyState} from '../site/core.js';
import {emptyWorkspace} from '../site/drawing-model.js';
import {prepareWork} from '../site/studio/state.js';
import {createPractice,selectQuestion,recordResponse,recordNumericInitial,validPractice} from '../site/graded-practice.js';
import {previousAnswers} from '../site/studio/correction-data.js';
import {correctionCatalog,entriesFor,changedFields,submittedKeys,revisedQuestion,classicVersions,subjectSummary,personalFields,protectedWork} from '../site/studio/corrections.js';

const read=path=>JSON.parse(readFileSync(new URL('../site/'+path,import.meta.url),'utf8'));
const catalog=topic=>correctionCatalog(read('studio/content/'+topic+'.json'),TREND_CASES[topic],EXAM_CASES[topic]);
const rc='reinforced-concrete',steel='steel-structures';

test('audit catalog maps all 71 changed fields to the actual published questions including all 36 changed exercises',()=>{
 const byTopic=[],seen=new Set(),changed=new Set();
 let total=0,outside=0;
 const table=readFileSync(new URL('../docs/question-formula-audit.md',import.meta.url),'utf8').split(/\r?\n/).filter(row=>row.endsWith('需訂正 |')||row.endsWith('仍符合 |'));
 for(const topic of Object.keys(TOPICS)){
  const groups=catalog(topic);
  let count=0;
  assert.ok(groups.length>0);
  for(const group of groups){
   assert.equal(group.notes.length,2);
   assert.ok(group.notes.every(x=>x.length>4));
   assert.ok(group.title&&group.label);
   if(group.kind==='classic'){
    const config=TOPICS[topic];
    assert.equal(read(config.examCurriculum??config.curriculum).version,classicVersions[topic]);
   }
   for(const item of group.items){
    assert.ok(!seen.has(item.id));seen.add(item.id);
    assert.ok(group.keys.includes(item.id));
    if(group.model)assert.equal(item.model,group.model);
    // The v0.18.1 ledger compares the same SI material data on both sides.
    // Check the current deck with its new nominal grades separately.
    let baseline=item;
    if(group.topic===rc&&group.kind==='classic'){
     const source=read('rc-curriculum.json').days[group.day-1];
     baseline={...rcPreviousDay(source),id:item.id};
     assert.deepEqual(item.fields,rcCurrentDay(source).fields);
     assert.equal(item.problem,rcCurrentDay(source).problem);
    }
    const changes=changedFields(baseline);
    if(changes.length)changed.add(item.id);
    for(const f of changes){
     const check=assess([f],{[f.id]:f.before});
     // Printed precision of the archived ledger. New examples retain full precision.
     const decimals=({'st-t2':3,'sf-t3':4})[item.id]??6;
     const match='| '+f.label+' | '+Number(f.before.toFixed(6))+' | '+Number(f.value.toFixed(decimals))+' | ';
     const idx=table.findIndex(row=>row.includes(match)&&row.endsWith(check.correct?'仍符合 |':'需訂正 |'));
     assert.notEqual(idx,-1,item.id+match);
     table.splice(idx,1);
     if(!check.correct)outside++;
     count++;
    }
   }
  }
  total+=count;byTopic.push(count);
 }
 assert.deepEqual(byTopic,[0,33,36,1,1]);
 assert.equal(total,71);assert.equal(outside,64);assert.equal(table.length,0);
 assert.deepEqual(changed,new Set(Object.keys(previousAnswers)));
 assert.equal(changed.size,36);
});

test('done and changed filters intersect by exact variant, not by course day or a draft in the other entry',()=>{
 const all=catalog(rc),s=emptyState(rc),item=all.find(g=>g.model==='magnify').items[3];
 s.drafts[5]={values:{delta:'1.2'}};
 assert.deepEqual(entriesFor(all,s,{done:true}),[]);
 s.records.push({id:'old',day:5,submittedAt:'2026-12-10T10:00:00Z',studio:{selected:item.id,workspaces:{[item.id]:{snapshot:item}}}});
 assert.equal(entriesFor(all,s,{done:true})[0].entries[0].item.id,item.id);
 assert.equal(entriesFor(all,s,{done:true,answers:true}).length,0);
 s.records.push({id:'classic',day:5,rcUnitSystem:'kgf-tf-v1',submittedAt:'2026-12-11T10:00:00Z'});
 assert.equal(entriesFor(all,s,{done:true,answers:true})[0].kind,'classic');
 assert.equal(subjectSummary(rc,s.records).done,2);
 assert.deepEqual(submittedKeys(rc,s.records[1]),[rc+'-c5']);
 const old=structuredClone(s);
 s.records.push({...s.records[1],id:'retry',rcUnitSystem:'kgf-tf-v2',submittedAt:'2026-12-13T10:00:00Z'});
 const result=entriesFor(all,s,{done:true,answers:true});
 assert.equal(result[0].entries[0].updated,true);
 assert.deepEqual(result[0].entries[0].records.map(r=>r.id),['retry','classic']);
 assert.equal(subjectSummary(rc,s.records).done,2);
 assert.deepEqual(old.records,s.records.slice(0,2));
});

test('archived units survive when SI, cm or another question revision used the same field id',()=>{
 const lesson=read('studio/content/'+rc+'.json').lessons[4];
 const original={values:{mu:'257.14'},assessment:{}};
 assert.equal(personalFields(original,lesson)[0].unit,'kN-m');
 const traditional={rcUnitSystem:'kgf-tf-v1',values:{mu:'26.22'},assessment:{checks:[{},{label:'舊彎矩',unit:'tf·m'}]}};
 assert.deepEqual(personalFields(traditional,lesson),[{label:'舊彎矩',unit:'tf·m',value:'26.22'}]);
 const c=catalog(steel).find(g=>g.model==='block').items[0];
 const snapshot={...c,fields:[{id:'s0',label:'舊名義力',unit:'kN'}]};
 const r={values:{s0:'99'},studio:{selected:c.id,workspaces:{[c.id]:{snapshot}}},assessment:{}};
 assert.deepEqual(personalFields(r,lesson),[{label:'舊名義力',unit:'kN',value:'99'}]);
});

test('replays each corrected recognition question with the original engine and retains the D02 parameters',async()=>{
 let count=0;
 for(const topic of [rc,steel]){
  const groups=catalog(topic);
  for(const g of groups.filter(g=>g.kind==='check'))for(const item of g.items){
   const question=await revisedQuestion(g,item);
   const p=createPractice('A',{topic,day:g.day});
   const q=selectQuestion([question],p,{level:question.level});
   assert.equal(q.topic,topic);assert.equal(q.day,g.day);
   if(q.numeric)assert.ok(recordNumericInitial(p,'10'));
   assert.ok(recordResponse(p,q.answer).result.correct);
   assert.ok(validPractice(p));
   const r={day:g.day,progressive:p,values:{},submittedAt:new Date().toISOString()};
   const state=emptyState(topic);
   state.records.push(r);
   const done=entriesFor(groups,state,{done:true});
   assert.deepEqual(done.map(g=>g.entries.map(e=>e.item.id)),[[item.id]]);
   if(q.numeric)assert.deepEqual((await revisedQuestion(g,item,r)).numericMeta.parameters,q.numericMeta.parameters);
   if(g.day===5){
    r.values={delta:'1'};
    assert.equal(entriesFor(groups,state,{done:true}).length,2);
   }
   count++;
  }
 }
 assert.equal(count,10);
});

test('fresh retries protect unfinished work, orphan submissions, drawings and later edits',()=>{
 const item=catalog(rc).find(g=>g.model==='magnify').items[2],s={workspaces:{}};
 const w=prepareWork(s,item,emptyWorkspace());
 assert.equal(protectedWork(w,[]),false);
 w.values={s0:'12'};
 assert.equal(protectedWork(w,[]),true);
 w.submittedId='saved';
 assert.equal(protectedWork(w,[]),true);
 const r={id:'saved',studio:{selected:item.id,workspaces:{[item.id]:structuredClone(w)}},values:{...w.values},reasoning:'',explanation:'',mistake:'',drawing:structuredClone(w.drawing)};
 assert.equal(protectedWork(w,[r]),false);
 w.values.s0='11';assert.equal(protectedWork(w,[r]),true);
 w.values.s0='12';w.activeMs=1;assert.equal(protectedWork(w,[r]),true);
 w.activeMs=0;w.drawing.sheets.workspace.push({});assert.equal(protectedWork(w,[r]),true);
});
