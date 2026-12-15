import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {emptyState} from '../site/core.js';
import {TOPICS} from '../site/topics.js';
import {allFormulaCards} from '../site/studio/formulas.js';
import {cardId} from '../site/studio/formula-memory.js';
import {resolveInitialStudioView,pickBonusFlashcard,subjectMatrixStats,STUDIO_VIEWS} from '../site/studio/daily-deck.js';

test('studio default routing opens daily card-draw home unless a specific view, day, resume or card is requested',()=>{
 assert.equal(resolveInitialStudioView(''),'daily');
 assert.equal(resolveInitialStudioView('?sandbox=1'),'daily');
 assert.equal(resolveInitialStudioView('?topic=steel-structures'),'daily');
 assert.equal(resolveInitialStudioView('?topic=steel-structures&day=12'),'practice');
 assert.equal(resolveInitialStudioView('?topic=reinforced-concrete&resume=1'),'practice');
 assert.equal(resolveInitialStudioView('?topic=structural-analysis&card=f12345678'),'formulas');
 for(const v of STUDIO_VIEWS){
  assert.equal(resolveInitialStudioView(`?topic=soil-foundations&view=${v}`),v);
 }
 assert.equal(resolveInitialStudioView('?view=unknown'),'daily');
});

test('cross-subject bonus flashcard draw prioritizes due and weak cards, respects topic filter, and avoids repeats',()=>{
 const today='2026-12-15';
 const rcCard=allFormulaCards('reinforced-concrete')[0];
 const rcId=cardId(rcCard);
 const memories={
  'reinforced-concrete':{
   version:1,
   cards:{[rcId]:{box:2,due:'2026-12-15',seen:3,lapses:0,last:'2026-12-13T00:00:00Z'}},
   days:{}
  }
 };
 const first=pickBonusFlashcard({memories,today,rng:()=>0});
 assert.equal(first.topicId,'reinforced-concrete');
 assert.equal(first.id,rcId);
 assert.equal(first.reason,'到期優先');

 const seen=new Set([first.key]);
 const second=pickBonusFlashcard({memories,seenIds:seen,today,rng:()=>0});
 assert.notEqual(second.key,first.key);
 assert.equal(second.reason,'新卡探索');

 const locked=pickBonusFlashcard({memories:{},topicFilter:'soil-foundations',today,rng:()=>0.4});
 assert.equal(locked.topicId,'soil-foundations');
 assert.equal(locked.reason,'新卡探索');
});

test('five-subject matrix stats report lesson progress, review flags, formula counts and rotation roles',()=>{
 const today='2026-12-15';
 const state=emptyState('structural-analysis');
 state.records.push({
  id:'rec-1',
  day:1,
  activeMs:600000,
  reasoning:'平衡方程',
  explanation:'反力對稱',
  mistake:'',
  hint:0,
  errorType:'無明顯錯誤',
  values:{},
  startedAt:'2026-12-15T01:00:00Z',
  updatedAt:'2026-12-15T01:10:00Z',
  submittedAt:'2026-12-15T01:10:00Z',
  assessment:{text:'符合',checks:[],total:1,correct:1,status:'accepted'}
 });
 state.drafts[2]={activeMs:120000,reasoning:'力法相容',explanation:'',mistake:'',values:{},hint:0,errorType:'未判定',startedAt:'2026-12-15T02:00:00Z',updatedAt:'2026-12-15T02:02:00Z'};
 const notes={feedback:'',mistakes:{},reviews:{'1':{due:'2026-12-17',scheduledAt:'2026-12-15T01:20:00Z'}}};
 const cards=allFormulaCards('structural-analysis');
 const formulaMemory={
  version:1,
  cards:{
   [cardId(cards[0])]:{box:1,due:'2026-12-15',seen:2,lapses:1,last:'2026-12-14T00:00:00Z'},
   [cardId(cards[1])]:{box:4,due:'2026-12-25',seen:5,lapses:0,last:'2026-12-14T00:00:00Z'}
  },
  days:{}
 };
 const stats=subjectMatrixStats({
  topicId:'structural-analysis',
  state,
  notes,
  formulaMemory,
  rotation:{primary:'structural-analysis',secondary:'steel-structures'},
  today
 });
 assert.equal(stats.doneDays,1);
 assert.equal(stats.draftDays,1);
 assert.equal(stats.reviewDays,1);
 assert.equal(stats.formulas.due,1);
 assert.equal(stats.formulas.mastered,1);
 assert.equal(stats.formulas.total,Object.keys(TOPICS).length?cards.length:0);
 assert.equal(stats.rotationRole,'primary');
});

test('studio markup and daily-deck module wire the daily hub safely without innerHTML',()=>{
 const html=readFileSync(new URL('../site/studio/index.html',import.meta.url),'utf8');
 const deck=readFileSync(new URL('../site/studio/daily-deck.js',import.meta.url),'utf8');
 assert.match(html,/id="daily"/);
 assert.match(html,/data-view="daily"/);
 assert.match(html,/id="daily-nav-badge"/);
 assert.doesNotMatch(deck,/innerHTML/);
});
