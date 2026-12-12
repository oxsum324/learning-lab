import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {assess,emptyState,validateState} from '../site/core.js';
import {emptyWorkspace} from '../site/drawing-model.js';
import {classicActiveMs,dayStatus,keepDraft,meaningfulDraft,submitClassic} from '../site/learning-flow.js';
import {normalizeNotes} from '../site/practice-notes.js';
import {prepareStudio,prepareWork,resumeCase} from '../site/studio/state.js';
import {filterLesson,filterRecord} from '../site/studio/helpers.js';
import {mergeLocalBackup} from '../site/studio/local-backup.js';
import {formulaStore,rateCard,logReview,emptyMemory,cardId} from '../site/studio/formula-memory.js';

const topic='structural-analysis';
const lesson=JSON.parse(readFileSync(new URL('../site/studio/content/structural-analysis.json',import.meta.url))).lessons[0];
const blank=()=>({activeMs:0,reasoning:'',explanation:'',mistake:'',values:{},hint:0,errorType:'未判定',startedAt:'',updatedAt:'2026-12-12T01:00:00Z'});
const metadata={id:'classic',submittedAt:'2026-12-12T01:10:00Z',curriculumVersion:'v4',assessment:assess([],{})};
function example(){
 const state=emptyState(topic);
 state.drafts[1]=blank();
 return state;
}
function variant(state,index,ms=0){
 const d=state.drafts[1],s=prepareStudio(d,lesson,topic);
 const w=prepareWork(s,lesson.cases[index],emptyWorkspace('beam-full'));
 w.activeMs=ms;d.activeMs+=ms;
 return w;
}

test('a classic submission retains all five studio workspaces and only bills its own time',()=>{
 const state=example(),d=state.drafts[1];
 for(let i=0;i<5;i++)variant(state,i,i*1000).reasoning='題組 '+i;
 d.studio.selected=lesson.cases[3].id;
 assert.equal(classicActiveMs(d),0);
 d.reasoning='原版推導';d.activeMs+=1500;
 const before=structuredClone(d),r=submitClassic(state,1,metadata,blank());
 assert.equal(r.activeMs,1500);
 assert.equal(r.reasoning,'原版推導');
 assert.ok(!Object.hasOwn(r,'studio'));
 assert.deepEqual(state.drafts[1].studio,before.studio);
 assert.equal(state.drafts[1].reasoning,'');
 assert.equal(state.drafts[1].activeMs+r.activeMs,before.activeMs);
 assert.equal(classicActiveMs(state.drafts[1]),0);
 assert.equal(dayStatus(state,1).label,'有草稿');
 assert.deepEqual(validateState(JSON.parse(JSON.stringify(state)),topic),state);
});

test('resume chooses an unfinished variant and keeps submitted work without marking it as a draft',()=>{
 const state=example(),d=state.drafts[1],first=variant(state,0),other=variant(state,2);
 first.submittedId='saved';
 assert.equal(meaningfulDraft(d),false);
 assert.equal(keepDraft(d),true);
 other.values.s0='0';
 assert.equal(resumeCase(d.studio),other.caseId);
 d.studio.selected=other.caseId;
 variant(state,1).reasoning='另一份推導';
 assert.equal(resumeCase(d.studio),other.caseId);
 const single=example();
 submitClassic(single,1,metadata,blank());
 assert.deepEqual(single.drafts,{});
});

test('a local restore combines independent drafts, without duplicating time or local-only data',()=>{
 const a=example(),b=example();
 a.drafts[1].reasoning='原版推導';a.drafts[1].activeMs=5000;
 variant(a,0,6000).values.s0='17';
 variant(b,1,7000).reasoning='變式';
 b.localFormulaMemory=emptyMemory();b.exportedAt=metadata.submittedAt;
 const before=structuredClone([a,b]);
 for(const [left,right] of [[a,b],[b,a]]){
  const result=mergeLocalBackup(left,right),d=result.drafts[1];
  assert.equal(d.activeMs,18000);
  assert.equal(classicActiveMs(d),5000);
  assert.equal(d.reasoning,'原版推導');
  assert.equal(d.studio.workspaces[lesson.cases[1].id].reasoning,'變式');
  assert.equal(d.studio.workspaces[lesson.cases[0].id].values.s0,'17');
  assert.deepEqual(mergeLocalBackup(result,right),result);
 }
 assert.equal(mergeLocalBackup(a,b).localFormulaMemory,undefined);
 assert.deepEqual([a,b],before);
});

test('opening a blank lesson does not block import, and divergent drafts still stop the entire merge',()=>{
 const a=example(),b=example();
 variant(a,0);
 variant(b,0).reasoning='已作答';
 const c=mergeLocalBackup(a,b);
 assert.deepEqual(c,b);
 const incoming=structuredClone(c);
 incoming.drafts[1].updatedAt=metadata.submittedAt;
 assert.deepEqual(mergeLocalBackup(c,incoming),c);
 incoming.drafts[1].studio.workspaces[lesson.cases[0].id].reasoning='不同的推導';
 const before=structuredClone(c);
 assert.throws(()=>mergeLocalBackup(c,incoming),/草稿衝突/);
 assert.deepEqual(c,before);
 a.drafts[1].reasoning='甲';b.drafts[1].reasoning='乙';
 assert.throws(()=>mergeLocalBackup(a,b),/草稿衝突/);
 assert.throws(()=>mergeLocalBackup(a,emptyState('steel-structures')),/主題不同/);
 const broken=example();broken.drafts[1].activeMs=-1;
 assert.throws(()=>mergeLocalBackup(a,broken),/草稿/);
});

test('both review filters include scheduled practice and the latest mistake note until resubmission',()=>{
 const state=example(),notes=normalizeNotes();
 const r=submitClassic(state,1,metadata,blank());
 assert.equal(filterLesson(state,lesson,'','review',notes),false);
 notes.reviews[1]={scheduledAt:'2026-12-12T01:11:00Z',due:'2026-12-14'};
 assert.equal(dayStatus(state,1,notes).planned.due,'2026-12-14');
 assert.equal(filterLesson(state,lesson,'D01','review',notes),true);
 assert.equal(filterRecord(r,'review',1,new Set([r.id])),true);
 delete notes.reviews[1];
 notes.mistakes[r.id]={mistake:'需重新核對',updatedAt:metadata.submittedAt};
 assert.equal(filterLesson(state,lesson,'','review',notes),true);
 notes.reviews[1]={scheduledAt:'2026-12-12T01:11:00Z',due:'2026-12-14'};
 state.records.push({...r,id:'redo',submittedAt:'2026-12-14T01:00:00Z'});
 assert.equal(filterLesson(state,lesson,'','review',notes),false);
});

test('both entry points share formula progress without losing unsaved ratings or overwriting malformed data',()=>{
 const db=new Map(),device=()=>({getItem:k=>db.get(k)??null,setItem:(k,v)=>db.set(k,v)});
 const studio=formulaStore(topic,true,device),classic=formulaStore(topic,true,device);
 const when=new Date('2026-12-12T12:00:00Z'),card=cardId({name:'題目一'});
 const first=studio.sync();
 rateCard(first,card,'again',when);logReview(first,'again',when);
 assert.ok(studio.save());
 assert.deepEqual(classic.sync(),first);
 assert.ok(classic.merge(first));
 assert.deepEqual(studio.sync(),first);
 assert.deepEqual(formulaStore(topic,false,device).sync(),emptyMemory());
 assert.deepEqual(formulaStore('steel-structures',true,device).sync(),emptyMemory());
 const limited=formulaStore(topic,true,()=>({...device(),setItem(){throw Error('quota');}}));
 const pending=limited.sync();
 const second=cardId({name:'題目二'});
 rateCard(pending,second,'hard',when);logReview(pending,'hard',when);
 assert.equal(limited.save(),false);
 assert.deepEqual(limited.sync(),pending);
 assert.deepEqual(classic.sync(),first);
 db.set(studio.key,'{bad');
 assert.equal(studio.merge(first),false);
 assert.equal(db.get(studio.key),'{bad');
});
