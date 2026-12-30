import test from 'node:test';
import assert from 'node:assert/strict';
import {createWorker} from '../backend/worker.js';
import {CloudHistory} from '../site/cloud-history.js';
import {createMirror,describe,readLedger,planTopic,batches,LEDGER_KEY} from '../site/mirror-sync.js';
import {TOPICS,storageKey} from '../site/topics.js';
import {assess} from '../site/core.js';
import {focusKey,snapshot} from '../site/studio/focus-records.js';
import {dayCase} from '../site/studio/focus-bank.js';
import {sqliteD1} from './helpers/sqlite-d1.js';

const topics=Object.keys(TOPICS),topic=topics[0],env={GOOGLE_CLIENT_ID:'test.apps.googleusercontent.com',ALLOWED_EMAIL:'learner@example.test'};
const work={activeMs:0,reasoning:'',explanation:'',mistake:'',values:{},hint:0,errorType:'未判定',startedAt:'',updatedAt:'2026-12-20T04:00:00.000Z'};
const record=(id,day=1,extra={})=>({...structuredClone(work),id,day,activeMs:60000,reasoning:'推導',submittedAt:'2026-12-20T04:00:00.000Z',curriculumVersion:'v1',assessment:assess([],{}),...extra});

function memory(){const map=new Map();return {getItem:k=>map.has(k)?map.get(k):null,setItem:(k,v)=>void map.set(k,String(v)),removeItem:k=>void map.delete(k)};}
function clockwork(){
 let id=0;const jobs=new Map();
 return {jobs,setTimeout(fn,ms){jobs.set(++id,{fn,ms});return id;},clearTimeout(n){jobs.delete(n);},delays:()=>[...jobs.values()].map(j=>j.ms),fire(){const all=[...jobs.values()];jobs.clear();for(const j of all)j.fn();}};
}
function setup({db=sqliteD1(),storage=memory(),outdated=false}={}){
 const worker=createWorker(async()=>new Response(JSON.stringify({aud:env.GOOGLE_CLIENT_ID,sub:'1',email:env.ALLOWED_EMAIL,email_verified:true,expires_in:3600,scope:'openid email https://www.googleapis.com/auth/drive.file'})));
 const calls=[],net={offline:false};
 const client=new CloudHistory({endpoint:'https://backend.example',topicId:topic,fetcher:async(url,options)=>{
  calls.push({method:options.method,path:url.slice(23),keepalive:options.keepalive,data:options.body&&JSON.parse(options.body)});
  if(net.offline)throw new TypeError('Failed to fetch');
  await net.gate;
  return worker.fetch(new Request(url,options),{...env,DB:outdated?undefined:db.DB});
 }});
 client.setToken('token-for-unit-tests',3600);
 const timers=clockwork(),seen=[];
 const mirror=createMirror({client,storage,timers,locks:null,onChange:s=>seen.push(s)});
 const save=(t,state)=>storage.setItem(storageKey(t),JSON.stringify({schemaVersion:1,topicId:t,records:[],drafts:{},...state}));
 return {db,storage,calls,net,client,timers,mirror,save,seen,posts:()=>calls.filter(c=>c.method==='POST')};
}

test('signing in on one subject sends answers and drafts of all five',async()=>{
 const s=setup();
 for(const t of topics)s.save(t,{records:[record('r-'+t)],drafts:{2:{...work,reasoning:'未完成'}}});
 assert.equal(s.mirror.status().pending,10);
 await s.mirror.start();
 assert.deepEqual(s.posts().map(c=>c.path),topics.map(t=>'/sync?topic='+t));
 const status=s.mirror.status();
 assert.equal(status.pending,0);assert.equal(status.error,'');assert.ok(Date.now()-Date.parse(status.confirmedAt)<60000);
 for(const t of topics)assert.deepEqual(status.topics[t].remote,{records:1,drafts:1});
 assert.match(describe(status).text,/^最後成功同步 \d+\/\d+\s\d\d:\d\d$/);
 assert.equal(s.db.rows('SELECT COUNT(*) n FROM learning_attempts')[0].n,5);
 s.calls.length=0;await s.mirror.run();assert.equal(s.calls.length,0,'nothing changed, so nothing is sent');
});

test('only new or changed work is sent, and a submitted draft is closed',async()=>{
 const s=setup();s.save(topic,{records:[record('a')],drafts:{2:{...work,reasoning:'草稿'}}});
 await s.mirror.start();s.calls.length=0;
 s.save(topic,{records:[record('a'),record('b',2)]});
 await s.mirror.run();
 assert.equal(s.calls.length,1);
 assert.deepEqual(s.calls[0].data.records.map(r=>r.id),['b']);assert.deepEqual(Object.keys(s.calls[0].data.closed),['2']);
 assert.equal(s.db.rows('SELECT COUNT(*) n FROM learning_drafts')[0].n,0);
 s.calls.length=0;
 s.storage.setItem('learning-lab:'+topic+':practice-notes:v1',JSON.stringify({feedback:'教練全文',errors:{a:{type:'單位',updatedAt:'2026-12-21T00:00:00.000Z'}}}));
 await s.mirror.run();
 assert.deepEqual(s.calls[0].data.records.map(r=>r.id),['a']);assert.doesNotMatch(JSON.stringify(s.calls[0].data),/教練全文/);
 assert.equal(s.db.rows("SELECT error_type e FROM learning_attempts WHERE id='a'")[0].e,'單位');
});

test('time stamps alone do not resend a draft, and typing waits but not for ever',async()=>{
 const s=setup();let time=1e12;
 const mirror=createMirror({client:s.client,storage:s.storage,timers:s.timers,locks:null,now:()=>time});
 s.save(topic,{drafts:{1:{...work,reasoning:'一'}}});await mirror.start();
 s.save(topic,{drafts:{1:{...work,reasoning:'一',updatedAt:'2026-12-20T09:00:00.000Z'}}});
 assert.equal(mirror.status().pending,0);
 mirror.edited();assert.deepEqual(s.timers.delays(),[20000]);
 time+=110000;mirror.edited();assert.deepEqual(s.timers.delays(),[10000]);
 time+=20000;mirror.edited();assert.deepEqual(s.timers.delays(),[0]);
});

test('a failed connection keeps the last success, retries later and loses nothing',async()=>{
 const s=setup();s.save(topic,{records:[record('a')]});await s.mirror.start();
 const before=s.mirror.status().confirmedAt;
 s.save(topic,{records:[record('a'),record('b')]});s.net.offline=true;
 await s.mirror.run();
 const status=s.mirror.status();
 assert.equal(status.confirmedAt,before);assert.equal(status.pending,1);assert.match(describe(status).text,/待同步 1 項.*連線中斷，稍後自動重試/);
 assert.deepEqual(s.timers.delays(),[30000]);
 await s.mirror.run();assert.deepEqual(s.timers.delays(),[60000]);
 s.net.offline=false;await s.mirror.run();
 assert.equal(s.mirror.status().pending,0);assert.equal(s.mirror.status().error,'');
 assert.equal(s.db.rows('SELECT COUNT(*) n FROM learning_records')[0].n,2);
});

test('the last success stays visible after signing out or reloading',async()=>{
 const s=setup();s.save(topic,{records:[record('a')]});await s.mirror.start();
 s.mirror.stop();s.client.disconnect();s.save(topic,{records:[record('a'),record('b')]});
 const text=describe(createMirror({client:s.client,storage:s.storage,timers:s.timers,locks:null}).status()).text;
 assert.match(text,/^最後成功同步 .*待同步 1 項.*連接 Google 後自動同步五科$/);
 const count=s.calls.length;await s.mirror.run();s.mirror.edited();assert.equal(s.calls.length,count);assert.equal(s.timers.jobs.size,0);
});

test('an emptied database or a new column version sends everything again',async()=>{
 const storage=memory(),first=setup({storage});first.save(topic,{records:[record('a'),record('b')],drafts:{3:{...work,reasoning:'x'}}});await first.mirror.start();
 const second=setup({storage});await second.mirror.start();
 assert.equal(second.db.rows('SELECT COUNT(*) n FROM learning_attempts')[0].n,2);assert.equal(second.db.rows('SELECT COUNT(*) n FROM learning_drafts')[0].n,1);
 const ledger=JSON.parse(storage.getItem(LEDGER_KEY));ledger.attemptVersion=0;storage.setItem(LEDGER_KEY,JSON.stringify(ledger));
 assert.equal(second.mirror.status().pending,3);
 storage.setItem(LEDGER_KEY,'{broken');assert.equal(readLedger(storage).confirmedAt,null);
});

test('one unreadable subject does not stop the others',async()=>{
 const s=setup();s.storage.setItem(storageKey(topics[1]),'{"schemaVersion":1,"topicId":"'+topics[1]+'","records":"broken"}');s.save(topics[2],{records:[record('a')]});
 await s.mirror.start();
 const status=s.mirror.status();
 assert.ok(status.topics[topics[1]].problem);assert.equal(describe(status).warning,true);
 assert.equal(s.db.rows('SELECT topic_id t FROM learning_records')[0].t,topics[2]);
});

test('an older service is reported plainly and is not asked again',async()=>{
 const s=setup({outdated:true});s.save(topic,{records:[record('a')]});await s.mirror.start();
 assert.equal(s.mirror.status().supported,false);assert.match(describe(s.mirror.status()).text,/尚未在雲端啟用/);
 const count=s.calls.length;await s.mirror.run();s.mirror.edited();assert.equal(s.calls.length,count);
});

test('signing in again during an exchange starts a complete new pass',async()=>{
 const s=setup();s.save(topic,{records:[record('a')]});
 let open;s.net.gate=new Promise(r=>{open=r;});
 const first=s.mirror.start();
 s.mirror.stop();s.client.disconnect();s.client.setToken('token-for-unit-tests',3600);
 const second=s.mirror.start();open();await first;await second;
 while(s.mirror.status().running)await new Promise(r=>setTimeout(r,1));
 assert.equal(s.mirror.status().pending,0);assert.equal(s.mirror.status().error,'');
});

test('large histories are split into requests the service accepts',()=>{
 const state={records:Array.from({length:30},(_,i)=>record('r'+i,1+i%30)),drafts:{}},plan=planTopic({state,notes:null,focus:null},{records:{},drafts:{}});
 assert.deepEqual(batches(plan).map(b=>b.items.length),[12,12,6]);
 const heavy={items:Array.from({length:3},(_,i)=>({kind:'record',id:'h'+i,value:{text:'x'.repeat(2e6)}})),closed:{},book:null};
 assert.deepEqual(batches(heavy).map(b=>b.items.length),[1,1,1]);
});

test('extra practice answers carry the platform retest date, while its drafts stay out',async()=>{
 const s=setup(),day=864e5,at=Date.now()-day,question=snapshot(dayCase(topic,4),0),other=snapshot(dayCase(topic,5),0);
 const book={version:1,topicId:topic,items:[{question,draft:{at:at+1000,values:question.fields.map(()=>'5')},attempts:[{id:'f1',at,values:question.fields.map(()=>'0'),ok:question.fields.map(()=>false)}]},
  {question:other,attempts:[],draft:{at,values:other.fields.map(()=>'7')}}]};
 s.storage.setItem(focusKey(topic),JSON.stringify(book));await s.mirror.start();
 const {data}=s.posts()[0];
 assert.equal(data.focus.items.length,1);assert.equal(data.focus.items[0].draft,null);
 const expected=new Date(at+7*day),date=[expected.getFullYear(),String(expected.getMonth()+1).padStart(2,'0'),String(expected.getDate()).padStart(2,'0')].join('-');
 assert.deepEqual(data.retests,{[question.id]:date});
 assert.equal(s.db.rows('SELECT retry_due_at d FROM learning_retry_queue')[0].d,date);
 book.items[1].draft.values[0]='8';s.storage.setItem(focusKey(topic),JSON.stringify(book));
 assert.equal(s.mirror.status().pending,0);
});

test('closing the page flushes a waiting draft as a small keepalive request',async()=>{
 const s=setup();await s.mirror.start();s.calls.length=0;
 s.mirror.leaving();assert.equal(s.calls.length,0);
 s.save(topic,{drafts:{1:{...work,reasoning:'關頁前'}}});s.mirror.edited();s.mirror.leaving();
 await s.mirror.run();
 assert.equal(s.posts()[0].keepalive,true);assert.equal(s.mirror.status().pending,0);
});
