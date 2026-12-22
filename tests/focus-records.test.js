import test from 'node:test';
import assert from 'node:assert/strict';
import {TOPICS} from '../site/topics.js';
import {assess,emptyState} from '../site/core.js';
import {trendNumber} from '../site/studio/trends.js';
import {focusCases,dayCase} from '../site/studio/focus-bank.js';
import {focusStore,focusKey,snapshot,validateFocus,mergeFocus,focusHistory,pendingParts,focusDays} from '../site/studio/focus-records.js';
import {mergeLocalBackup} from '../site/studio/local-backup.js';
import {filterLesson} from '../site/studio/helpers.js';

function storage(){
 const map=new Map();
 return {getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)};
}
const topic='structural-analysis';
const example=snapshot(focusCases(topic)[0],0);
const correct=q=>q.fields.map(f=>f.value.toPrecision(9));
const incorrect=q=>correct(q).map((v,i)=>i?v:String(Number(v)+Math.abs(Number(v))+100));
function check(log,q,values){
 const data=Object.fromEntries(q.fields.map((f,i)=>[f.id,trendNumber(values[i])]));
 const {checks}=assess(q.fields,data);
 log.update(q,values,checks);
}

test('五科特訓與 30 天加練，重開還原全部欄位和訂正歷程',()=>{
 const disk=storage();
 let cards=0,parts=0,fields=0;
 for(const id of Object.keys(TOPICS)){
  const open=()=>focusStore(id,true,()=>disk);
  let log=open();
  const bank=focusCases(id).concat(Array.from({length:30},(_,i)=>dayCase(id,i+1)));
  cards+=bank.length;
  const questions=bank.flatMap(q=>q.parts.map((p,i)=>snapshot(q,i)));
  for(const q of questions){
   parts++;fields+=q.fields.length;
   log.update(q,q.fields.map((f,i)=>i?'':'−１．２'));
  }
  log=open();
  assert.equal(log.readable(),true);
  assert.equal(log.book().items.length,105);
  assert.equal(pendingParts(log.book()).length,0);
  for(const q of questions){
   assert.deepEqual(log.get(q).draft.values,q.fields.map((f,i)=>i?'':'−１．２'));
   check(log,q,incorrect(q));
   check(log,q,incorrect(q));
   assert.equal(log.get(q).attempts.length,1);
  }
  log=open();
  assert.equal(pendingParts(log.book()).length,105);
  for(const q of questions){
   assert.equal(log.get(q).attempts[0].ok.filter(x=>!x).length,1);
   check(log,q,correct(q));
  }
  log=open();
  assert.equal(log.book().items.length,105);
  assert.equal(pendingParts(log.book()).length,0);
  assert.equal(focusHistory(log.book()).length,210);
  assert.equal(focusHistory(log.book(),'day',30).length,6);
  for(const q of questions){
   const row=log.get(q);
   assert.deepEqual(row.attempts.map(a=>a.values),[incorrect(q),correct(q)]);
   assert.equal(row.draft,null);
  }
  assert.equal(focusStore(id,false,()=>disk).book().items.length,0);
 }
 assert.deepEqual([cards,parts,fields],[175,525,1134]);
});

test('未完成重練仍列錯題，重複答錯只列一筆，其他小題及舊題各自獨立',()=>{
 const disk=storage(),open=()=>focusStore(topic,true,()=>disk);
 const log=open(),q=snapshot(dayCase(topic,15),1);
 check(log,q,incorrect(q));
 check(log,example,incorrect(example));
 log.update(q,q.fields.map(()=>''));
 check(log,q,incorrect(q));
 log.update(q,q.fields.map((f,i)=>i?'':'-'));
 const restored=open();
 assert.equal(restored.get(q).attempts.length,2);
 assert.equal(restored.get(q).draft.values[0],'-');
 assert.equal(focusHistory(restored.book(),'review').length,2);
 const days=focusDays(restored.book());
 assert.equal(days.size,1);
 const matches=filter=>filterLesson(emptyState(topic),{day:15},'',filter,{reviews:{}},days.get(15));
 assert.ok(matches('review')&&matches('draft')&&!matches('todo')&&!matches('done'));
 assert.equal(restored.get({...q,prompt:q.prompt+' 新條件'}),undefined);
 check(restored,q,correct(q));
 assert.deepEqual(focusDays(restored.book()).get(15),{review:false,draft:false,started:true});
 assert.deepEqual(pendingParts(restored.book()).map(r=>r.question.id),[example.id]);
 assert.equal(focusHistory(restored.book(),'day',15).length,3);
});

test('完整 JSON 跨裝置合併，不重複、不進入一般課程及雲端狀態，失敗復原',()=>{
 const from=storage(),to=storage();
 const source=focusStore(topic,false,()=>from),local=focusStore(topic,false,()=>to);
 const q=snapshot(dayCase(topic,5),2);
 source.update(q,correct(q));
 check(source,example,incorrect(example));
 const doc=JSON.parse(JSON.stringify({...emptyState(topic),...source.backup()}));
 const merged=mergeLocalBackup(emptyState(topic),doc);
 assert.deepEqual(merged,emptyState(topic));
 const data=doc.localFocusWork;
 assert.throws(()=>local.withImport(data,()=>{throw Error('full');}),/full/);
 assert.equal(to.getItem(local.key),null);
 assert.equal(local.book().items.length,0);
 assert.equal(local.withImport(data,()=>42),42);
 check(local,example,correct(example));
 local.withImport(data,()=>{});
 assert.equal(local.get(example).attempts.length,2);
 assert.equal(pendingParts(local.book()).length,0);
 const before=to.getItem(local.key);
 const conflict=structuredClone(data);
 conflict.items[0].draft.values[0]='1234567';
 assert.throws(()=>local.withImport(conflict,()=>{}),/草稿不同/);
 assert.throws(()=>local.withImport(data,()=>{throw Error('fail');}),/fail/);
 assert.equal(to.getItem(local.key),before);
 assert.equal(local.withImport(undefined,()=>11),11);
 assert.equal(to.getItem(local.key),before);
 assert.throws(()=>mergeFocus(data,{...data,topicId:'steel-structures'}),/格式/);
 data.items[1].attempts[0].ok=[];
 assert.throws(()=>validateFocus(data,topic),/格式/);
});

test('分頁競爭、儲存受阻或原紀錄損毀，不靜默覆寫且仍可匯出本頁',()=>{
 const disk=storage(),open=()=>focusStore(topic,false,()=>disk);
 const tab=open(),second=open(),third=open();
 check(tab,example,incorrect(example));
 assert.ok(second.refresh());
 assert.equal(pendingParts(second.book()).length,1);
 check(third,example,correct(example));
 assert.equal(third.saved(),false);
 assert.equal(third.backup().localFocusWork.items.length,1);
 assert.equal(pendingParts(open().book()).length,1);
 const key=focusKey(topic);
 disk.setItem(key,'{invalid');
 const broken=open();
 assert.equal(broken.readable(),false);
 broken.update(example,correct(example));
 assert.equal(disk.getItem(key),'{invalid');
 const blocked=focusStore(topic,true,()=>{throw Error('denied')});
 blocked.update(example,correct(example));
 assert.equal(blocked.saved(),false);
 assert.ok(blocked.backup().localFocusWork);
});
