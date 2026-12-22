import test from 'node:test';
import assert from 'node:assert/strict';
import {focusStore,focusHistory,pendingParts,snapshot,focusKey,validateFocus,mergeFocus} from '../site/studio/focus-records.js';
import {focusCases,dayCase} from '../site/studio/focus-bank.js';
import {verifyDriveRenewal} from '../site/studio/drive-check.js';
import {driveReplica} from '../site/studio/focus-drive.js';
import {CloudHistory} from '../site/cloud-history.js';
import {TOPICS} from '../site/topics.js';

const topic='structural-analysis';
const exam=snapshot(focusCases(topic)[0],0);
const day=snapshot(dayCase(topic,17),1);
const values=(q,v)=>q.fields.map(()=>v);
const verdict=(q,ok)=>q.fields.map(()=>({ok}));
function disk(){
 const data=new Map();
 return {data,getItem:key=>data.get(key)??null,setItem:(key,value)=>data.set(key,value)};
}
const store=(db=disk(),id=topic)=>focusStore(id,false,()=>db);
function service(){
 const privateMeta={ownedByMe:true,trashed:false,permissions:[{type:'user',role:'owner'}]};
 const folder={...privateMeta,id:'myFolder',appProperties:{app:'learning-lab-history-v1'},mimeType:'application/vnd.google-apps.folder'};
 const files=new Map(),events=[];
 const json=x=>new Response(JSON.stringify(x));
 const state={folder,files,events};
 state.fetcher=async(url,init)=>{
  const u=new URL(url);
  assert.equal(u.origin,'https://www.googleapis.com');
  assert.equal(init.headers.Authorization,'Bearer fake-token');
  assert.equal(init.credentials,'omit');
  assert.equal(init.redirect,'error');
  const id=u.pathname.split('/').at(-1);
  events.push(init.method+' '+u.pathname+u.search);
  if(state.status)return new Response('',{status:state.status});
  if(id===folder.id)return json(folder);
  if(u.pathname==='/drive/v3/files'){
   const q=u.searchParams.get('q');
   assert.ok(q.includes("'myFolder' in parents"));
   if(folder.appProperties.app==='learning-lab-verification-v1')assert.ok(q.includes("value='learning-lab-focus-check-"));
   else assert.ok(q.includes("value='learning-lab-focus-v1'"));
   const selected=[...files.values()].filter(f=>q.includes("value='"+f.meta.appProperties.topic+"'"));
   return json({files:selected.map(f=>state.listMeta?.(f.meta)??f.meta),incompleteSearch:!!state.incomplete});
  }
  if(u.pathname.startsWith('/upload/drive/v3/files')){
   assert.equal(u.searchParams.get('uploadType'),'multipart');
   const parts=init.body.split('\r\n\r\n'),metadata=JSON.parse(parts[1].split('\r\n--')[0]),body=parts[2].split('\r\n--')[0];
   const existing=files.get(id);
   assert.equal(init.method,existing?'PATCH':'POST');
   if(existing)assert.equal(metadata.appProperties.device,existing.meta.appProperties.device);
   const meta={...privateMeta,...existing?.meta,...metadata,id:existing?id:'work'+files.size,version:String(Number(existing?.meta.version??0)+1),size:String(new TextEncoder().encode(body).length)};
   assert.deepEqual(meta.parents,['myFolder']);
   if(state.beforeUpload)await state.beforeUpload();
   files.set(meta.id,{meta,body});
   return json(meta);
  }
  const f=files.get(id);
  assert.ok(f);
  if(u.searchParams.get('alt')==='media')return new Response(f.body);
  return json(state.getMeta?.(f)??f.meta);
 };
 return state;
}
function tablet(s,db=disk(),id=topic){
 const log=store(db,id),client=new CloudHistory({topicId:id,fetcher:s.fetcher});
 client.setToken('fake-token',3600);
 let updates=0;
 const replica=driveReplica({client,folderId:'myFolder',log,onMerge:()=>updates++});
 return {log,client,replica,run:()=>replica.run(),updates:()=>updates};
}

test('Google Drive 同步五科，特訓與加練草稿、核對歷程和待重練不混科',async()=>{
 const s=service(),pc=disk(),mobile=disk();
 for(const id of Object.keys(TOPICS)){
  const a=tablet(s,pc,id),b=tablet(s,mobile,id);
  const all=[...focusCases(id),...Array.from({length:30},(_,i)=>dayCase(id,i+1))];
  const parts=all.flatMap(q=>q.parts.map((_,i)=>snapshot(q,i)));
  for(const q of parts)a.log.update(q,values(q,'−１１．２'));
  await a.run();await b.run();
  assert.equal(b.updates(),1);
  for(const q of parts){
   assert.deepEqual(b.log.get(q).draft.values,values(q,'−１１．２'));
   b.log.update(q,values(q,'9'),verdict(q,false));
  }
  await b.run();await a.run();
  assert.equal(pendingParts(a.log.book()).length,105);
  for(const q of parts)a.log.update(q,values(q,'8'),verdict(q,true));
  await a.run();await b.run();
  assert.equal(pendingParts(b.log.book()).length,0);
  assert.equal(focusHistory(b.log.book()).length,210);
  const c=tablet(s,disk(),id);
  await c.run();
  assert.equal(focusHistory(c.log.book()).length,210);
  const writes=()=>s.events.filter(e=>/^(PATCH|POST)/.test(e)).length;
  const n=writes();
  await c.run();await b.run();await a.run();
  assert.equal(writes(),n);
 }
 assert.equal(s.files.size,10);
 for(const f of s.files.values())assert.doesNotMatch(f.body,/fake-token|localFormulaMemory|localPracticeNotes/);
 assert.ok([...pc.data.values()].every(s=>!s.includes('fake-token')));
});

test('兩端同題離線編輯保留分歧，選擇版本後清空，舊裝置重連不復活草稿',async()=>{
 const s=service(),a=tablet(s),b=tablet(s);
 a.log.update(exam,values(exam,'10'));await a.run();await b.run();
 a.log.update(exam,values(exam,'11'));b.log.update(exam,values(exam,'12'));
 await a.run();assert.equal((await b.run()).conflicts,1);await a.run();
 const row=a.log.get(exam);
 assert.equal(row.draft.values[0],'11');assert.equal(row.others[0].values[0],'12');
 const old=structuredClone(a.log.book());
 a.log.update(exam,row.others[0].values);
 await a.run();await b.run();assert.equal(b.log.get(exam).draft.values[0],'12');
 b.log.update(exam,values(exam,''));await b.run();await a.run();
 assert.equal(a.log.get(exam),undefined);
 a.log.syncMerge([old]);
 assert.equal(focusHistory(a.log.book()).length,0);
});

test('匯入舊版無裝置標記的草稿及不同小題，不會復活已消耗的草稿',()=>{
 const d=disk(),old={version:1,topicId:topic,items:[{question:exam,attempts:[],draft:{at:100,values:values(exam,'1')}}]};
 d.setItem(focusKey(topic),JSON.stringify(old));
 const a=store(d),b=store();
 a.update(exam,values(exam,'2'),verdict(exam,false));b.update(day,values(day,'3'));
 a.syncMerge([b.book(),old]);
 assert.equal(a.get(exam).draft,null);assert.ok(a.get(day).draft);
 const corrupt=structuredClone(a.book());corrupt.items[0].closed={wrong:1};
 assert.throws(()=>validateFocus(corrupt,topic));
 assert.deepEqual(mergeFocus(a.book(),a.book()),a.book());
});

test('上傳期間新輸入會要求再同步，斷線、中止及授權過期保留本機資料',async()=>{
 const s=service(),a=tablet(s);
 a.log.update(exam,values(exam,'10'));
 s.beforeUpload=()=>a.log.update(exam,values(exam,'22'));
 assert.ok((await a.run()).changed);
 delete s.beforeUpload;await a.run();
 assert.equal(JSON.parse(s.files.get('work0').body).items[0].draft.values[0],'22');
 a.replica.stop();await assert.rejects(a.run());
 const b=tablet(s);s.status=401;
 await assert.rejects(b.run(),/授權/);assert.equal(b.client.connected(),false);
 assert.equal(a.log.get(exam).draft.values[0],'22');
});

test('私人目錄、來源、分享狀態、完整性及儲存衝突檢查失敗時停止同步',async()=>{
 const s=service(),a=tablet(s);
 a.log.update(day,values(day,'8'));await a.run();
 const file=s.files.get('work0'),original=structuredClone(file),b=tablet(s);
 const originalFolder=structuredClone(s.folder);
 b.log.update(exam,values(exam,'abc'));
 for(const change of [
  ()=>s.folder.ownedByMe=false,()=>s.folder.permissions.push({role:'reader',type:'anyone'}),
  ()=>file.meta.parents=['different'],()=>file.meta.appProperties.app='foreign',
  ()=>file.meta.permissions=[{type:'anyone',role:'reader'}],()=>file.body+=' ',()=>s.incomplete=true
 ]){
  change();
  await assert.rejects(b.run());
  assert.equal(b.log.get(exam).draft.values[0],'abc');
  assert.equal(b.log.get(day),undefined);
  s.incomplete=false;
  Object.assign(s.folder,structuredClone(originalFolder));
  Object.assign(file,structuredClone(original));
 }
 assert.equal(s.files.size,1);
});

test('手動驗證實際要求續期，兩個空白資料庫讀回測試草稿與錯題訂正，收據不含憑證',async()=>{
 const s=service(),{client}=tablet(s);
 s.folder.appProperties.app='learning-lab-verification-v1';
 let renewed=0;
 const messages=[];
 client.request=async(path)=>{
  assert.equal(renewed,1);
  assert.equal(path,'/session?space=verification');
  return {folderUrl:'https://drive.google.com/drive/folders/myFolder'};
 };
 const report=await verifyDriveRenewal(client,async()=>{renewed++;return true;},msg=>messages.push(msg));
 assert.deepEqual(report.checks,['renewed','folder','drafts','retry','correction']);
 assert.equal(report.attempts,2);assert.equal(report.pending,0);
 assert.deepEqual(Object.keys(report),['version','start','end','checks','stores','attempts','pending']);
 assert.equal(s.files.size,2);
 assert.ok([...s.files.values()].every(f=>f.meta.appProperties.app.startsWith('learning-lab-focus-check-')));
 assert.ok(s.events.some(e=>e.startsWith('PATCH ')));
 assert.ok(messages.at(-1).includes('通過'));
});
test('Drive 清單版本落後或下載後僅版本遞增，須重新比對原始內容再寫回',async()=>{
 const s=service(),a=tablet(s);
 a.log.update(day,values(day,'8'));await a.run();
 s.listMeta=meta=>({...meta,version:'0'});
 s.getMeta=f=>({...f.meta,version:String(Number(f.meta.version)+1)});
 a.log.update(day,values(day,'9'));
 const before=s.events.length;
 await a.run();
 const writes=s.events.slice(before);
 const patch=writes.findIndex(e=>e.startsWith('PATCH '));
 assert.ok(patch>0);
 assert.ok(writes.slice(0,patch).some(e=>e.includes('alt=media')));
 assert.equal(JSON.parse(s.files.get('work0').body).items[0].draft.values[0],'9');
});

test('上傳前若遠端內容或裝置已更換，版本差異不得放行覆寫',async()=>{
 for(const mode of ['body','sha256','device','permissions']){
  const s=service(),a=tablet(s);
  a.log.update(day,values(day,'8'));await a.run();
  a.log.update(day,values(day,'9'));
  s.getMeta=f=>{
   f.meta.version='3';
   if(mode==='body')f.body+=' ';
   if(mode==='sha256')f.meta.appProperties.sha256='f'.repeat(64);
   if(mode==='device')f.meta.appProperties.device='other';
   if(mode==='permissions')f.meta.permissions.push({role:'reader',type:'anyone'});
   return f.meta;
  };
  await assert.rejects(a.run());
  assert.ok(!s.events.some(e=>e.startsWith('PATCH ')));
  assert.equal(a.log.get(day).draft.values[0],'9');
 }
});

test('未續期、正式資料夾或權限變更不可判定驗證通過',async()=>{
 const s=service(),{client}=tablet(s);
 client.request=async()=>({folderUrl:'https://drive.google.com/drive/folders/myFolder'});
 await assert.rejects(verifyDriveRenewal(client,async()=>false,()=>{}),/續期/);
 assert.equal(s.events.length,0);
 await assert.rejects(verifyDriveRenewal(client,async()=>true,()=>{}),/無法確認/);
 s.folder.appProperties.app='learning-lab-verification-v1';
 s.folder.permissions.push({type:'anyone',role:'reader'});
 await assert.rejects(verifyDriveRenewal(client,async()=>true,()=>{}),/權限/);
 assert.equal(s.files.size,0);
});
