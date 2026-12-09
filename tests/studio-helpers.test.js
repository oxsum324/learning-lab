import test from 'node:test';
import assert from 'node:assert/strict';
import {formatValues,caseOptionLabel,dayVariantStats,filterLesson,filterRecord,warmupProgress,timerBudgetStatus,todayRotation,reviewDueState,initialStageForLesson} from '../site/studio/helpers.js';
import {emptyState} from '../site/core.js';
import {emptyWorkspace} from '../site/drawing-model.js';

test('formatValues renders labeled values with units and handles empty inputs',()=>{
 const fields=[{id:'s0',label:'最大剪力 V',unit:'tf'},{id:'s1',label:'靜不定度',unit:''}];
 assert.equal(formatValues(fields,{s0:'12.5',s1:'2'}),'最大剪力 V = 12.5 tf；靜不定度 = 2');
 assert.equal(formatValues(fields,{s0:'',s1:''}),'未填');
 assert.equal(formatValues(null,{s0:'3.1'}),'s0 = 3.1');
 assert.equal(formatValues(fields,null),'未填');
});

test('caseOptionLabel and dayVariantStats accurately reflect submitted and draft variants',()=>{
 const state=emptyState('steel-structures');
 const ex0={id:'steel-structures-d01-v0',type:'基礎題'};
 const ex1={id:'steel-structures-d01-v1',type:'改參數'};
 const ex2={id:'steel-structures-d01-v2',type:'改條件'};
 state.records.push({id:'r1',day:1,submittedAt:'2026-12-09T09:00:00Z',hint:0,errorType:'未判定',assessment:{total:1,correct:1,text:'ok'},studio:{selected:ex0.id}});
 state.drafts[1]={activeMs:0,reasoning:'',explanation:'',mistake:'',values:{},hint:0,errorType:'未判定',studio:{selected:ex1.id,workspaces:{
  [ex0.id]:{caseId:ex0.id,submittedId:'r1',activeMs:0,hint:0,answerViewed:false,warmups:[],reasoning:'',explanation:'',diagnostic:'',values:{},drawing:emptyWorkspace('free')},
  [ex1.id]:{caseId:ex1.id,activeMs:1000,hint:0,answerViewed:false,warmups:[],reasoning:'試算',explanation:'',diagnostic:'',values:{},drawing:emptyWorkspace('free')}
 }}};
 assert.equal(caseOptionLabel(ex0,state.drafts[1],state.records),'基礎題（已提交）');
 assert.equal(caseOptionLabel(ex1,state.drafts[1],state.records),'改參數（有草稿）');
 assert.equal(caseOptionLabel(ex2,state.drafts[1],state.records),'改條件');
 assert.deepEqual(dayVariantStats(state,1),{submittedCases:1,draftCases:1});
});

test('filterLesson and filterRecord filter by status, query, review and current day',()=>{
 const state=emptyState('structural-analysis');
 state.records.push({id:'r1',day:1,submittedAt:'2026-12-09T09:00:00Z',hint:2,errorType:'未判定',assessment:{total:1,correct:0,text:'需訂正'}});
 state.records.push({id:'r2',day:2,submittedAt:'2026-12-09T09:10:00Z',hint:0,errorType:'未判定',assessment:{total:1,correct:1,text:'符合'}});
 state.drafts[3]={activeMs:5000,reasoning:'草稿',explanation:'',mistake:'',values:{},hint:0,errorType:'未判定'};
 const l1={day:1,focus:'靜定梁平衡'},l2={day:2,focus:'桁架內力'},l3={day:3,focus:'剪力彎矩圖'},l4={day:4,focus:'虛功位移'};
 assert.equal(filterLesson(state,l1,'','review'),true);
 assert.equal(filterLesson(state,l2,'','review'),false);
 assert.equal(filterLesson(state,l3,'','draft'),true);
 assert.equal(filterLesson(state,l4,'','todo'),true);
 assert.equal(filterLesson(state,l2,'','done'),true);
 assert.equal(filterLesson(state,l4,'虛功','all'),true);
 assert.equal(filterLesson(state,l4,'預力','all'),false);
 assert.equal(filterRecord(state.records[0],'review',2),true);
 assert.equal(filterRecord(state.records[1],'review',2),false);
 assert.equal(filterRecord(state.records[1],'day',2),true);
 assert.equal(filterRecord(state.records[0],'day',2),false);
});

test('warmupProgress and timerBudgetStatus report completion and budget overruns',()=>{
 const warmups=[{id:'w1'},{id:'w2'},{id:'w3'}];
 assert.deepEqual(warmupProgress(warmups,[{id:'w1'},{id:'w1'},{id:'w2'}]),{done:2,total:3});
 assert.equal(timerBudgetStatus(10*60*1000,30).over,false);
 assert.match(timerBudgetStatus(10*60*1000,30).text,/20 分鐘/);
 assert.equal(timerBudgetStatus(31*60*1000,30).over,true);
 assert.match(timerBudgetStatus(31*60*1000,30).text,/超過/);
});

test('todayRotation maps weekdays to Mode B pairs and rotates Sundays across four subjects',()=>{
 assert.deepEqual(todayRotation(new Date(2026,11,7)),{weekday:'週一',primary:'structural-analysis',secondary:'reinforced-concrete'});
 assert.deepEqual(todayRotation(new Date(2026,11,8)),{weekday:'週二',primary:'structural-analysis',secondary:'steel-structures'});
 assert.deepEqual(todayRotation(new Date(2026,11,9)),{weekday:'週三',primary:'structural-analysis',secondary:'structural-dynamics'});
 assert.deepEqual(todayRotation(new Date(2026,11,10)),{weekday:'週四',primary:'structural-analysis',secondary:'soil-foundations'});
 assert.equal(todayRotation(new Date(2026,11,6)).secondary,'structural-dynamics');
 assert.equal(todayRotation(new Date(2026,11,13)).secondary,'soil-foundations');
 assert.equal(todayRotation(new Date(2026,11,20)).secondary,'reinforced-concrete');
 assert.equal(todayRotation(new Date(2026,11,27)).secondary,'steel-structures');
});

test('reviewDueState and initialStageForLesson follow closed-book default and review due dates',()=>{
 assert.equal(reviewDueState(null,new Date(2026,11,9)),null);
 assert.equal(reviewDueState({due:'2026-12-09'},new Date(2026,11,9)),'due');
 assert.equal(reviewDueState({due:'2026-12-08'},new Date(2026,11,9)),'due');
 assert.equal(reviewDueState({due:'2026-12-11'},new Date(2026,11,9)),'scheduled');
 assert.equal(initialStageForLesson(false,'advanced'),'solve');
 assert.equal(initialStageForLesson(false,'progressive'),'warmup');
 assert.equal(initialStageForLesson(true,'progressive'),'solve');
});
