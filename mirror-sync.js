// Automatic, incremental copy of all five subjects to the private query database.
// Local storage stays the source. Nothing is ever read back or merged from here.
import {TOPICS,storageKey} from './topics.js?v=0.72.0';
import {validateState} from './core.js?v=0.72.0';
import {meaningfulDraft} from './learning-flow.js?v=0.72.0';
import {normalizeNotes} from './practice-notes.js?v=0.72.0';
import {focusKey,validateFocus} from './studio/focus-records.js?v=0.72.0';
import {ATTEMPT_VERSION,fingerprint,recordNotes} from './attempt-model.js?v=0.72.0';

export const LEDGER_KEY='learning-lab:mirror-ledger:v1';
const topicIds=Object.keys(TOPICS);
const notesKey=topic=>'learning-lab:'+topic+':practice-notes:v1';
// The service accepts 16 items and 4 MB per request.
const MAX_ITEMS=12,MAX_BYTES=3*1024*1024;
const DRAFT_DELAY=20000,DRAFT_LIMIT=120000,RETRY=[30000,60000,120000,300000,900000];
const bytes=value=>new TextEncoder().encode(JSON.stringify(value)).length;
const emptyTopic=()=>({records:{},drafts:{}});

// What the service has confirmed. Losing it only means sending the same rows again.
export function readLedger(storage){
 let saved;
 try{saved=JSON.parse(storage.getItem(LEDGER_KEY));}catch{}
 const usable=saved?.version===1&&saved.attemptVersion===ATTEMPT_VERSION&&saved.topics&&typeof saved.topics==='object';
 const ledger={version:1,attemptVersion:ATTEMPT_VERSION,confirmedAt:usable?saved.confirmedAt??null:null,topics:{}};
 for(const t of topicIds){
  const old=usable?saved.topics[t]:null;
  ledger.topics[t]=old&&typeof old.records==='object'&&typeof old.drafts==='object'&&old.records&&old.drafts?old:emptyTopic();
 }
 return ledger;
}
const writeLedger=(storage,ledger)=>storage.setItem(LEDGER_KEY,JSON.stringify(ledger));

// Drafts of extra practice go to Drive with their own merge rules. Only answers are logged here.
function answersOnly(book){
 return {version:1,topicId:book.topicId,items:book.items.filter(r=>r.attempts.length).map(({question,attempts})=>({question,draft:null,attempts})),...(book.reviews?.length?{reviews:book.reviews}:{})};
}
export function readTopic(storage,topic){
 const parse=key=>{const raw=storage.getItem(key);return raw===null?null:JSON.parse(raw);};
 const saved=parse(storageKey(topic)),book=parse(focusKey(topic));
 return {state:saved?validateState(saved,topic):{records:[],drafts:{}},notes:normalizeNotes(parse(notesKey(topic))),focus:book?answersOnly(validateFocus(book,topic)):null};
}

// Pure: compares the local copy with the ledger and lists what still has to be sent.
export function planTopic({state,notes,focus},done){
 const annotated=recordNotes(state,notes),items=[],closed={};
 for(const record of state.records){
  const mark=fingerprint(JSON.stringify(annotated[record.id]));
  if(!Object.hasOwn(done.records,record.id)||done.records[record.id]!==mark)items.push({kind:'record',id:record.id,mark,value:record,note:annotated[record.id]});
 }
 for(const [day,draft] of Object.entries(state.drafts)){
  if(!meaningfulDraft(draft))continue;
  const mark=fingerprint(JSON.stringify({...draft,updatedAt:undefined}));
  if(done.drafts[day]?.mark!==mark)items.push({kind:'draft',id:day,mark,value:draft});
 }
 for(const [day,{hash}] of Object.entries(done.drafts))if(!meaningfulDraft(state.drafts[day]))closed[day]=hash;
 const mark=focus&&(focus.items.length||focus.reviews?.length)?fingerprint(JSON.stringify(focus)):null;
 const book=mark!==null&&mark!==done.focus?{mark,value:focus}:null;
 return {items,closed,book,count:items.length+Object.keys(closed).length+(book?1:0)};
}

export function batches({items,closed,book}){
 const out=[];let part=[],size=0;
 for(const item of items){
  const n=bytes(item.value);
  if(part.length&&(part.length>=MAX_ITEMS||size+n>MAX_BYTES)){out.push({items:part});part=[];size=0;}
  part.push(item);size+=n;
 }
 if(part.length)out.push({items:part});
 if(Object.keys(closed).length){if(!out.length)out.push({items:[]});out[0].closed=closed;}
 if(book)out.push({items:[],book});
 return out;
}

export function request(topic,{items,closed,book},retests){
 const data={syncVersion:1,topicId:topic,records:[],drafts:{},notes:{}};
 for(const {kind,id,value,note} of items){
  if(kind==='draft')data.drafts[id]=value;
  else{data.records.push(value);data.notes[id]=note;}
 }
 if(closed)data.closed=closed;
 if(book){data.focus=book.value;data.retests=retests;}
 return data;
}

export function confirm(done,{items,closed,book},receipt){
 for(const {kind,id,mark} of items){
  if(kind==='record')done.records[id]=mark;
  else done.drafts[id]={mark,hash:receipt.drafts[id]};
 }
 for(const day of Object.keys(closed??{}))delete done.drafts[day];
 if(book)done.focus=book.mark;
 done.syncedAt=receipt.syncedAt;
 done.remote=receipt.totals;
}

// Fewer rows on the service than we were told about: it was replaced, so send all again.
export function reconcile(ledger,status){
 for(const t of topicIds){
  const done=ledger.topics[t],remote=status.topics?.[t];
  if(!remote)continue;
  const known=Object.keys(done.records).length;
  if(remote.records<known||remote.attempts<known+(done.focus?1:0)){done.records={};delete done.focus;}
  if(remote.drafts<Object.keys(done.drafts).length)done.drafts={};
  if(remote.syncedAt&&(!done.syncedAt||remote.syncedAt>done.syncedAt))done.syncedAt=remote.syncedAt;
  done.remote={records:remote.records,drafts:remote.drafts};
 }
}

// The seven-day rule lives with the past-paper bank, so load it only when it is needed.
async function retestDates(book){
 const {reviewState}=await import('./studio/exam-plan.js?v=0.72.0');
 return Object.fromEntries(reviewState([book]).pending.map(item=>[item.q.id,item.next]));
}

export function createMirror({client,storage,retests=retestDates,onChange=()=>{},timers=globalThis,locks=globalThis.navigator?.locks,now=()=>Date.now()}){
 let active=false,verified=false,supported=true,running=null,again=false,urgent=false,error='',failures=0,timer=null,firstChange=0,version=0;
 const cache=new Map();
 function plan(topic,ledger){
  const raw=[storageKey(topic),notesKey(topic),focusKey(topic)].map(key=>storage.getItem(key)??'').concat(JSON.stringify(ledger.topics[topic])),old=cache.get(topic);
  if(old&&old.raw.every((text,i)=>text===raw[i]))return old.result;
  let result;
  try{result=planTopic(readTopic(storage,topic),ledger.topics[topic]);}
  catch(e){result={items:[],closed:{},book:null,count:0,problem:e.message||'本機紀錄無法讀取。'};}
  cache.set(topic,{raw,result});
  return result;
 }
 function status(){
  const ledger=readLedger(storage),topics={};
  for(const t of topicIds){const {count,problem}=plan(t,ledger),{syncedAt=null,remote=null}=ledger.topics[t];topics[t]={pending:count,problem,syncedAt,remote};}
  return {supported,connected:active&&client.connected(),running:!!running,error,confirmedAt:ledger.confirmedAt,pending:Object.values(topics).reduce((n,t)=>n+t.pending,0),topics};
 }
 const changed=()=>onChange(status());
 function wait(ms){timers.clearTimeout(timer);timer=timers.setTimeout(()=>{timer=null;void run();},ms);}
 async function pass(){
  const generation=version,current=()=>active&&generation===version&&client.connected();
  if(!verified){
   const remote=await client.request('/sync');
   if(!current())return;
   const ledger=readLedger(storage);
   reconcile(ledger,remote);
   writeLedger(storage,ledger);
   verified=true;
  }
  let latest=new Date(now()).toISOString();
  for(const topic of topicIds){
   for(const batch of batches(plan(topic,readLedger(storage)))){
    const data=request(topic,batch,batch.book?await retests(batch.book.value):undefined);
    if(!current())return;
    const receipt=await client.request('/sync?topic='+topic,{method:'POST',data,keepalive:urgent&&bytes(data)<60000});
    if(receipt.synced!==true)throw Error('雲端未確認同步。');
    // Read again: another tab may have written the ledger while we waited.
    const ledger=readLedger(storage);
    confirm(ledger.topics[topic],batch,receipt);
    writeLedger(storage,ledger);
    latest=receipt.syncedAt;
    changed();
   }
  }
  const ledger=readLedger(storage);
  ledger.confirmedAt=latest;
  writeLedger(storage,ledger);
 }
 async function exchange(){
  do{again=false;if(!active||!client.connected())return;await pass();}while(again);
 }
 function run(){
  if(!active||!supported||!client.connected())return Promise.resolve();
  if(running){again=true;return running;}
  timers.clearTimeout(timer);timer=null;firstChange=0;
  running=(async()=>{
   try{
    await (locks?locks.request(LEDGER_KEY,exchange):exchange());
    error='';failures=0;
   }catch(e){
    if(e.status===404)supported=false;
    else{
     error=e instanceof TypeError||e.name==='TimeoutError'?'連線中斷':e.message||'同步失敗';
     if(active&&client.connected()){wait(RETRY[Math.min(failures,RETRY.length-1)]);failures++;}
    }
   }finally{
    const rerun=again;
    again=urgent=false;running=null;changed();
    // A new sign-in during a failed exchange deserves its own attempt.
    if(rerun)void run();
   }
  })();
  changed();
  return running;
 }
 return {
  status,run,
  start(){active=true;verified=false;supported=true;error='';failures=0;version++;return run();},
  stop(){active=false;version++;timers.clearTimeout(timer);timer=null;changed();},
  // Typing should not cause a request per keystroke, nor postpone a copy for ever.
  edited(){
   if(active&&supported){firstChange||=now();wait(Math.max(0,Math.min(DRAFT_DELAY,firstChange+DRAFT_LIMIT-now())));}
   changed();
  },
  leaving(){if(active&&timer!==null&&status().pending){urgent=true;void run();}}
 };
}

const clock=iso=>new Intl.DateTimeFormat('zh-TW',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(new Date(iso));
export function describe(s){
 const last=s.confirmedAt?'最後成功同步 '+clock(s.confirmedAt):'尚未同步過',waiting=s.pending?'　·　待同步 '+s.pending+' 項':'';
 const broken=Object.values(s.topics).some(t=>t.problem);
 if(!s.supported)return {text:'五科自動同步尚未在雲端啟用，提交時仍會備份目前科目。',warning:true};
 if(s.running)return {text:'五科同步中…　'+last+waiting,warning:false};
 if(!s.connected)return {text:last+waiting+'　·　連接 Google 後自動同步五科',warning:s.pending>0};
 if(s.error)return {text:last+waiting+'　·　'+s.error+'，稍後自動重試',warning:true};
 return {text:last+waiting+(broken?'　·　部分科目無法讀取':''),warning:broken};
}

export const topicText=({pending,problem,syncedAt,remote})=>problem?'本機紀錄無法讀取，未上傳。請先匯出原始備份。':(syncedAt?'最後寫入 '+clock(syncedAt):'尚無紀錄')+(pending?'　·　待同步 '+pending+' 項':remote?`　·　雲端 ${remote.records} 筆作答、${remote.drafts} 份草稿`:'');
function paint(s){
 window.dispatchEvent(new CustomEvent('learning-lab-mirror',{detail:s}));
 for(const root of document.querySelectorAll('[data-mirror-status]')){
  if(!root.firstChild){
   const box=document.createElement('details'),head=document.createElement('summary'),list=document.createElement('ul');
   head.setAttribute('role','status');box.append(head,list);root.append(box);
  }
  const {text,warning}=describe(s),[head,list]=root.firstChild.children;
  if(head.textContent!==text)head.textContent=text;
  head.classList.toggle('warning',warning);
  list.replaceChildren(...topicIds.map(t=>{
   const li=document.createElement('li');
   li.textContent=TOPICS[t].name+'　'+topicText(s.topics[t]);
   return li;
  }));
 }
}

export function mountMirrorSync({client}){
 let mirror;
 try{mirror=createMirror({client,storage:localStorage,onChange:paint});}
 catch{return {start(){},stop(){},edited(){},submitted(){},async covers(){return false;}};}
 const keys=new Set(topicIds.flatMap(t=>[storageKey(t),notesKey(t),focusKey(t)]));
 window.addEventListener('storage',e=>{if(keys.has(e.key))mirror.edited();else if(e.key===LEDGER_KEY)paint(mirror.status());});
 window.addEventListener('online',()=>void mirror.run());
 document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')mirror.leaving();});
 paint(mirror.status());
 return {start:()=>void mirror.start(),stop:mirror.stop,edited:mirror.edited,submitted:()=>void mirror.run(),
  async covers(topic){await mirror.run();const s=mirror.status();return s.supported&&s.connected&&!s.error&&!s.topics[topic].pending&&!s.topics[topic].problem;}};
}
