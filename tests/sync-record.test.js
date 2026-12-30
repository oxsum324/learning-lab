import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {readSync,noteSync,answerTimes,subjectSync,timeText} from '../site/studio/sync-record.js';
import {mountFocusSync} from '../site/studio/focus-drive.js';

const DAY=86400000,now=new Date(2026,11,31,15,30).getTime();
const memory=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v))};};
const none={lessons:[],practice:[]};

test('Answers wait until a backup that was taken after them',()=>{
 const times={lessons:[now-5*DAY],practice:[now-DAY,now-1000]};
 const before=subjectSync(times,{},now);
 assert.deepEqual([before.last,before.lessons,before.practice,before.stale],[null,1,2,true]);
 // The upload started before the last answer and finished after it.
 const during=subjectSync(times,{lessons:{at:now,upTo:now-2*DAY},practice:{at:now,upTo:now-2000}},now);
 assert.deepEqual([during.last,during.lessons,during.practice,during.since,during.stale],[now,0,1,now-1000,false]);
});

test('A reminder needs an answer that has waited three days, not merely an old backup',()=>{
 const old={lessons:{at:now-30*DAY,upTo:now-30*DAY},practice:{at:now-30*DAY,upTo:now-30*DAY}};
 assert.equal(subjectSync(none,{},now).since,null);
 assert.equal(subjectSync({lessons:[now-31*DAY],practice:[]},old,now).stale,false);
 assert.equal(subjectSync({lessons:[now-2*DAY],practice:[]},old,now).stale,false);
 assert.equal(subjectSync({lessons:[now-3*DAY],practice:[]},old,now).stale,true);
});

test('An exported file covers earlier answers without counting as a sync',()=>{
 const s=subjectSync({lessons:[now-9*DAY],practice:[now-8*DAY]},{file:{at:now-DAY,upTo:now-DAY}},now);
 assert.deepEqual([s.last,s.exported,s.since,s.stale],[null,now-DAY,null,false]);
});

test('Each subject and kind keeps its own time, and damaged or blocked storage is harmless',()=>{
 const store=memory(),get=()=>store;
 noteSync('steel-structures','lessons',5,get);noteSync('steel-structures','practice',7,get);
 assert.deepEqual(Object.entries(readSync('steel-structures',get)).map(([k,v])=>[k,v.upTo]),[['lessons',5],['practice',7]]);
 assert.deepEqual(readSync('soil-foundations',get),{});
 for(const bad of ['{','null','[]','{"lessons":{"at":"x","upTo":1}}']){
  store.setItem('learning-lab:soil-foundations:last-sync:v1',bad);
  assert.deepEqual(readSync('soil-foundations',get),{});
 }
 const blocked=()=>{throw Error('blocked');};
 assert.doesNotThrow(()=>noteSync('steel-structures','lessons',9,blocked));
 assert.deepEqual(readSync('steel-structures',blocked),{});
});

test('Answer times come from submitted lessons, checked parts and paper reviews, not drafts',()=>{
 const at=new Date(now).toISOString();
 assert.deepEqual(answerTimes({records:[{submittedAt:at}],drafts:{1:{updatedAt:at}}},{items:[{draft:{at:1},attempts:[{at:2},{at:3}]}],reviews:[{at:4}]}),{lessons:[now],practice:[2,3,4]});
 assert.deepEqual(answerTimes(null,undefined),none);
});

test('Times read as today, yesterday or a date with the number of days',()=>{
 assert.equal(timeText(new Date(2026,11,31,0,5).getTime(),now),'今天 00:05');
 assert.equal(timeText(new Date(2026,11,30,23,59).getTime(),now),'昨天 23:59');
 assert.equal(timeText(new Date(2026,11,24,8,10).getTime(),now),'12/24 08:10（7 天前）');
 assert.equal(timeText(new Date(2025,11,31,8,10).getTime(),now),'2025/12/31 08:10（365 天前）');
});

test('Only a completed Drive exchange records a sync time',async t=>{
 const saved=Object.fromEntries(['document','window','localStorage','setInterval'].map(k=>[k,Object.getOwnPropertyDescriptor(globalThis,k)]));
 t.after(()=>{for(const [k,d] of Object.entries(saved))d?Object.defineProperty(globalThis,k,d):delete globalThis[k];});
 const store=memory(),set=(k,value)=>Object.defineProperty(globalThis,k,{value,configurable:true,writable:true});
 set('document',{getElementById:()=>({}),querySelectorAll:()=>[],addEventListener(){}});
 set('window',{addEventListener(){}});set('localStorage',store);set('setInterval',()=>0);
 const book={topicId:'soil-foundations',items:[],reviews:[]};
 const log={key:'k',book:()=>book,browserId:()=>'device',subscribe(){},syncMerge:()=>false};
 let online=false;
 const folder={id:'folder',ownedByMe:true,trashed:false,mimeType:'application/vnd.google-apps.folder',permissions:[{type:'user',role:'owner'}],appProperties:{app:'learning-lab-history-v1'}};
 const client={token:'t',generation:1,connected:()=>true,disconnect(){},fetcher:async url=>{
  if(!online)throw new TypeError('offline');
  return Response.json(url.includes('/files?')?{files:[]}:folder);
 }};
 const sync=mountFocusSync({client,log,onMerge(){},controls(){}});
 sync.connect('folder');
 assert.equal(await sync.confirm(),false);
 assert.deepEqual(readSync('soil-foundations'),{});
 online=true;
 assert.equal(await sync.confirm(),true);
 const {practice}=readSync('soil-foundations');
 assert.ok(practice.upTo<=practice.at&&Date.now()-practice.at<5000);
 sync.stop();
});

test('The card draws on both kinds of sync, and the query copy never settles a backup reminder',()=>{
 const card=readFileSync(new URL('../site/studio/sync-card.js',import.meta.url),'utf8'),page=readFileSync(new URL('../site/studio/index.html',import.meta.url),'utf8');
 assert.match(card,/learning-lab-mirror/);
 assert.match(card,/subjectSync\(answerTimes\(readState\(id\),readBook\(id\)\),readSync\(id\),now\)/);
 assert.equal((page.match(/id="sync-record"/g)??[]).length,1);
 assert.doesNotMatch(page,/data-mirror-status/);
});
