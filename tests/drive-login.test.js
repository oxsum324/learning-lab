import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {probeText,notificationHelp} from '../site/studio/drive-notify.js';
import {deviceCards} from '../site/studio/device-status.js';
import test from 'node:test';
import {activityDatabase} from './drive-storage.js';
import assert from 'node:assert/strict';
import {createWorker,DriveSessions} from '../backend/worker.js';
import {deviceRequest,describeCheck} from '../site/studio/drive-login.js';

test('推播遭拒時依實際裝置提供系統檢查路徑，不推斷系統總開關',()=>{
 assert.match(notificationHelp({userAgent:'Windows NT 10.0'}),/Windows.*總開關/);
 assert.match(notificationHelp({userAgentData:{platform:'Android'}}),/Android.*應用程式/);
 assert.doesNotMatch(notificationHelp({userAgent:'Other'}),/Windows|Android|已關閉/);
});

test('通知權限、瀏覽器訂閱及伺服器登記分開回報，重新整理狀態仍能看見未完成原因',async()=>{
 const controls=new Map();
 const get=id=>{
  if(!controls.has(id))controls.set(id,{replaceChildren(...items){this.items=items;},click(){}});
  return controls.get(id);
 };
 const script=readFileSync(new URL('../site/studio/drive-notify.js',import.meta.url),'utf8')
  .replace(/^import .*$/m,'').replaceAll('export function','function').replaceAll('import.meta.url',"'https://example.org/studio/drive-notify.js'");
 let permission='default',stage='subscribe';
 const Notification={permission:'default',requestPermission:async()=>permission};
 let onFocus,sub=null;
 const registration={active:{scriptURL:'https://example.org/drive-notify-sw.js'},pushManager:{
  getSubscription:async()=>sub,subscribe:async()=>{
  if(stage==='subscribe')throw Error('must not render this');
  sub={toJSON:()=>({})};return sub;
 }}};
 const mount=runInNewContext(script+'\nmountPush',{
  window:{isSecureContext:true,Notification,PushManager:{},addEventListener:(name,callback)=>{if(name==='focus')onFocus=callback;}},Notification,
  document:{getElementById:get,createElement:()=>({})},
  navigator:{serviceWorker:{addEventListener(){},getRegistration:async()=>registration,register:async()=>registration,ready:Promise.resolve(registration)}},
  URL,location:{href:'https://example.org/studio/'},atob,deviceNames:{desktop:'電腦'}
 });
 const calls=[];
 const push=mount(async action=>{
  calls.push(action);
  if(action==='push-key')return {key:'AQ'};
  if(stage==='register')throw Object.assign(Error('private'),{status:400});
  return {enabled:true};
 });
 const button=get('drive-push'),note=get('drive-push-note'),testButton=get('drive-push-test');
 push.update(true,false);
 await button.onclick();push.update(true,false);
 assert.match(note.textContent,/尚未允許/);
 permission='denied';await button.onclick();
 assert.match(note.textContent,/已封鎖/);
 assert.deepEqual(calls,[]);
 Notification.permission='granted';onFocus();
 assert.match(note.textContent,/已允許通知，尚未訂閱/);
 assert.equal(calls.length,0);
 await button.onclick();
 assert.match(note.textContent,/瀏覽器無法建立/);
 stage='register';await button.onclick();push.update(true,false);
 assert.match(note.textContent,/無法辨識/);
 assert.ok(testButton.hidden);
 stage='success';await button.onclick();
 assert.match(note.textContent,/已訂閱/);
 assert.equal(testButton.hidden,false);
 const list=get('drive-probe-list');
 const update=()=>push.update(true,true,[{kind:'desktop',here:true,enabled:true}]);
 const settled=()=>new Promise(resolve=>setImmediate(resolve));
 update();await settled();
 assert.match(list.items[0].textContent,/已訂閱/);
 Notification.permission='denied';onFocus();
 assert.match(list.items[0].textContent,/網站通知未允許/);
 assert.equal(testButton.hidden,true);
 sub=null;Notification.permission='granted';onFocus();await settled();
 assert.equal(button.textContent,'重新訂閱推播');
 assert.match(list.items[0].textContent,/本機訂閱已失效/);
 assert.ok(get('drive-probe').disabled);
 await button.onclick();await settled();
 assert.match(list.items[0].textContent,/已訂閱/);
 assert.equal(get('drive-probe').disabled,false);
 update();push.reset();await settled();
 assert.ok(button.hidden);assert.equal(list.items.length,0);
});

test('已允許時在點擊當下訂閱，辨別權限退回、推播拒絕與雲端登記中斷',async()=>{
 const script=readFileSync(new URL('../site/studio/drive-notify.js',import.meta.url),'utf8')
  .replace(/^import .*$/m,'').replaceAll('export function','function').replaceAll('import.meta.url',"'https://example.org/studio/drive-notify.js'");
 const nodes=new Map(),get=id=>{
  if(!nodes.has(id))nodes.set(id,{click(){},replaceChildren(){},getClientRects:()=>[{}]});
  return nodes.get(id);
 };
 const Notification={permission:'granted'};
 let stage='revoke',sub=null,attempts=0,focus;
 const worker={active:{scriptURL:'https://example.org/drive-notify-sw.js'},pushManager:{
  getSubscription:async()=>sub,
  subscribe:async()=>{
   attempts++;
   if(stage==='revoke')Notification.permission='default';
   if(stage!=='offline')throw Object.assign(Error('never show private endpoint'),{name:'NotAllowedError'});
   sub={toJSON:()=>({})};
   return sub;
  }
 }};
 const mount=runInNewContext(script+'\nmountPush',{
  window:{Notification,PushManager:{},isSecureContext:true,addEventListener(name,f){if(name==='focus')focus=f;}},
  navigator:{userAgent:'Windows NT',serviceWorker:{register:async()=>worker,addEventListener(){}}},Notification,
  document:{getElementById:get,createElement:()=>({})},location:{href:'https://example.org/studio/'},atob,URL
 });
 const calls=[];
 const push=mount(async action=>{
  calls.push(action);
  if(action==='push-key')return {key:'AQ'};
  if(stage==='offline')throw Error('never show private endpoint');
  return {enabled:true};
 });
 const button=get('drive-push'),note=get('drive-push-note');
 const settled=()=>new Promise(resolve=>setImmediate(resolve));
 push.update(true,false);await settled();
 assert.deepEqual(calls,['push-key']);assert.equal(attempts,0);
 const pending=button.onclick();
 assert.equal(attempts,1);await pending;
 push.update(true,false);assert.match(note.textContent,/允許.*退回.*詢問.*NotAllowedError/);
 assert.doesNotMatch(note.textContent,/private/);assert.ok(!calls.includes('push'));
 Notification.permission='granted';stage='deny';focus();await settled();
 await button.onclick();await settled();
 assert.match(note.textContent,/已允許.*拒絕推播.*Windows.*總開關/);assert.ok(!calls.includes('push'));
 stage='offline';await button.onclick();await settled();
 assert.match(note.textContent,/伺服器尚未完成登記/);assert.doesNotMatch(note.textContent,/private/);
 stage='success';await button.onclick();
 assert.equal(attempts,3);assert.match(note.textContent,/已訂閱/);
 assert.equal(calls.filter(x=>x==='push').length,2);
});

test('僅允許小型推播登記請求在關頁後繼續傳送',async()=>{
 const requests=[];
 const client={endpoint:'https://example.org',fetcher:async(url,opts)=>{
  requests.push(opts.keepalive);return Response.json({ok:true});
 }};
 for(const action of ['status','push','push-key','push-pair'])await deviceRequest(client,action,{});
 assert.deepEqual(requests,[false,true,false,false]);
});

test('Worker 部署入口僅匯出請求處理器與裝置登入類別',async()=>{
 const entry=await import('../backend/entry.js');
 assert.deepEqual(Object.keys(entry).sort(),['DriveSessions','default']);
 assert.equal(typeof entry.default.fetch,'function');
 assert.equal(entry.DriveSessions,DriveSessions);
});

const origin='https://learning.example';
const scope='openid email https://www.googleapis.com/auth/drive.file';
function fixture(){
 const store=new Map(),accounts=new Map(),requests=[],background=[];
 const env={GOOGLE_CLIENT_SECRET:'test-server-secret',GOOGLE_CLIENT_ID:'test-client',ALLOWED_EMAIL:'owner@example.com',ALLOWED_ORIGINS:origin};
 const user={sub:'12345',email_verified:true,email:env.ALLOWED_EMAIL,expires_in:3600,scope,aud:env.GOOGLE_CLIENT_ID};
 const answer={access_token:'synthetic-access-token',refresh_token:'synthetic-refresh-token',expires_in:3600};
 const json=(o,status=200)=>new Response(JSON.stringify(o),{status});
 const net=async(url,options)=>{
  requests.push({url,options});
  if(url==='https://oauth2.googleapis.com/token'){
   assert.equal(options.body.get('client_secret'),env.GOOGLE_CLIENT_SECRET);
   if(options.body.has('code')){
    assert.equal(options.body.get('redirect_uri'),origin);
    assert.equal(options.body.get('grant_type'),'authorization_code');
   }else assert.equal(options.body.get('grant_type'),'refresh_token');
   return json(answer,answer.error?400:200);
  }
  if(url.startsWith('https://oauth2.googleapis.com/tokeninfo?'))return json(user);
  throw Error('unexpected URL');
 };
 const storage={sql:activityDatabase(),get:async k=>structuredClone(store.get(k)),put:async(k,v)=>store.set(k,structuredClone(v)),delete:async k=>store.delete(k),setAlarm:async n=>store.set('alarm',n),deleteAlarm:async()=>store.delete('alarm')};
 env.DRIVE_SESSIONS={idFromName:x=>x,get:id=>{
  if(!accounts.has(id)){
   const object=new DriveSessions({storage,waitUntil:task=>background.push(task)},env);
   object.net=net;
   accounts.set(id,object);
  }
  return {fetch:(url,options)=>accounts.get(id).fetch(new Request(url,options))};
 }};
 const worker=createWorker(net);
 const call=(path,init={})=>worker.fetch(new Request('https://worker.example'+path,{...init,headers:{Origin:origin,...init.headers}}),env);
 const client={endpoint:'',fetcher:call};
 const login=()=>deviceRequest(client,'link',{code:'test-code'});
 const resume=handle=>deviceRequest(client,'resume',{handle});
 const logout=handle=>deviceRequest(client,'logout',{handle});
 const device=(action,options)=>deviceRequest(client,action,options);
 const status=(handle,report={})=>device('status',{handle,...report});
 return {env,user,answer,store,accounts,call,requests,login,resume,logout,device,status,background};
}

test('裝置登入限定正式來源、專屬請求標頭、正確帳戶與 Drive 權限',async()=>{
 const f=fixture();
 const config=await (await f.call('/config')).json();
 assert.ok(config.deviceSessions);
 assert.ok(!JSON.stringify(config).includes(f.env.GOOGLE_CLIENT_SECRET));
 assert.equal((await (await f.call('/config?space=verification')).json()).deviceSessions,false);
 const headers={'Content-Type':'application/json','X-Requested-With':'XMLHttpRequest'};
 for(const override of [{Origin:'https://other.example'},{Origin:''},{'X-Requested-With':''},{'Content-Type':'text/plain'}]){
  assert.equal((await f.call('/device/link',{method:'POST',headers:{...headers,...override},body:'{"code":"example"}'})).status,403);
 }
 assert.equal(f.requests.length,0);
 assert.match((await f.call('/device/link',{method:'OPTIONS'})).headers.get('Access-Control-Allow-Headers'),/X-Requested-With/);
 for(const [key,val] of [['email','not.allowed@example.com'],['aud','wrong-client'],['scope','openid email'],['email_verified',false],['expires_in',0]]){
  const old=f.user[key];f.user[key]=val;
  await assert.rejects(f.login());
  f.user[key]=old;
  assert.equal(f.store.size,0);
 }
 delete f.env.GOOGLE_CLIENT_SECRET;
 assert.equal((await (await f.call('/config')).json()).deviceSessions,false);
 await assert.rejects(f.login(),e=>e.status===503);
});

test('伺服器保留更新憑證，兩台裝置各自續期與登出，最後一台登出即清除',async()=>{
 const f=fixture();
 const pc=await f.login();
 assert.ok(pc.until>Date.now());
 assert.match(pc.handle,/^[a-f0-9]{64}$/);
 assert.ok(!JSON.stringify(pc).includes('synthetic-refresh-token'));
 assert.ok(!JSON.stringify(f.store.get('grant')).includes(pc.handle));
 delete f.answer.refresh_token;
 const mobile=await f.login();
 assert.notEqual(mobile.handle,pc.handle);
 f.answer.access_token='new-access-token';
 const grant=await f.resume(mobile.handle);
 assert.equal(grant.access_token,f.answer.access_token);
 assert.equal(grant.refresh_token,undefined);
 assert.equal(f.requests.at(-2).options.body.get('refresh_token'),'synthetic-refresh-token');
 await f.logout(pc.handle);
 await assert.rejects(f.resume(pc.handle),e=>e.status===401);
 await f.resume(mobile.handle);
 await f.logout(mobile.handle);
 assert.equal(f.store.size,0);
 await assert.rejects(f.resume(mobile.handle),e=>e.status===401);
});

test('正式授權的取得時間不隨登入、續期或用戶端密鑰輪替而重設',async()=>{
 const f=fixture(),start=Date.now();
 f.answer.refresh_token_expires_in=3600;
 const pc=await f.login();
 assert.ok(pc.renewalSince>=start&&pc.renewalSince<=Date.now());
 assert.equal(pc.renewalDeadline,pc.renewalSince+3600000);
 delete f.answer.refresh_token;
 delete f.answer.refresh_token_expires_in;
 f.env.GOOGLE_CLIENT_SECRET='rotated-test-secret';
 const resumed=await f.resume(pc.handle);
 assert.equal(f.requests.at(-2).options.body.get('client_secret'),'rotated-test-secret');
 assert.equal(resumed.renewalSince,pc.renewalSince);
 assert.equal(resumed.renewalDeadline,pc.renewalDeadline);
 const second=await f.login();
 assert.equal(second.renewalSince,pc.renewalSince);
 assert.equal(second.renewalDeadline,pc.renewalDeadline);
 assert.ok(!JSON.stringify([resumed,second]).includes('rotated-test-secret'));
 assert.ok(!JSON.stringify([resumed,second]).includes('synthetic-refresh-token'));
});

test('舊紀錄不推測取得日期，只有 Google 核發不同的更新憑證才建立新時間',async()=>{
 const f=fixture(),pc=await f.login();
 const saved=f.store.get('grant');
 delete saved.renewalSince;
 saved.renewalDeadline=Date.now()+90000;
 const old=await f.resume(pc.handle);
 assert.equal(old.renewalSince,undefined);
 assert.equal(old.renewalDeadline,saved.renewalDeadline);
 const start=Date.now();
 f.answer.refresh_token='new-production-grant';
 const renewed=await f.login();
 assert.ok(renewed.renewalSince>=start);
 assert.equal(renewed.renewalDeadline,undefined);
 assert.equal((await f.resume(pc.handle)).renewalSince,renewed.renewalSince);
});

test('短效回退、授權撤銷、閒置失效與更新憑證輪替',async()=>{
 const f=fixture();
 delete f.answer.refresh_token;
 const temporary=await f.login();assert.ok(temporary.temporary);assert.equal(f.store.size,0);
 f.answer.refresh_token='first-grant';
 const pc=await f.login();
 f.answer.refresh_token='new-grant';await f.resume(pc.handle);
 assert.equal(f.store.get('grant').refresh,'new-grant');
 f.answer.error='invalid_grant';
 await assert.rejects(f.resume(pc.handle),e=>e.status===401);
 assert.equal(f.store.size,0);
 delete f.answer.error;await f.login();
 for(const session of Object.values(f.store.get('grant').devices))session.until=Date.now()-1;
 await [...f.accounts.values()][0].alarm();
 assert.equal(f.store.size,0);
});

test('僅既有授權可啟動雲端驗證，回傳排程狀態不公開，最後登出撤銷計時器',async()=>{
 const f=fixture();
 const due=Date.now()+7*86400000+300000;
 f.env.DRIVE_CHECK_AT=new Date(due).toISOString();
 const pc=await f.login();
 assert.equal(pc.renewalCheck,undefined);
 const grant=await f.resume(pc.handle);
 assert.equal(grant.renewalCheck.due,due);
 const first=f.store.get('alarm');
 assert.ok(first<due);
 assert.equal(first,grant.renewalCheck.next);
 await f.resume(pc.handle);
 assert.equal(f.store.get('alarm'),first);
 assert.equal(describeCheck(null),'');
 assert.match(describeCheck(grant.renewalCheck),/正在預演/);
 assert.match(describeCheck({due,probe:'passed'}),/預演已通過/);
 assert.doesNotMatch(describeCheck({due,probe:'passed'}),/七天雲端驗證已通過/);
 assert.match(describeCheck({due,outcome:'passed'}),/七天雲端驗證已通過/);
 assert.match(describeCheck({due,outcome:'failed'}),/未通過/);
 assert.match(describeCheck({due,outcome:'unavailable'}),/未完成/);
 const config=await (await f.call('/config')).text();
 assert.ok(!config.includes(f.env.DRIVE_CHECK_AT)&&!config.includes(String(due)));
 await f.logout(pc.handle);
 assert.equal(f.store.size,0);
});

test('關頁時七天雲端驗證只在終止失敗時推播，撤銷不復活、登出不發送',async()=>{
 for(const mode of ['retry','revoked','crash','expired','logout','sync']){
  const f=fixture(),now=Date.now(),due=now-1000;
  const pc=await f.device('link',{code:'example',kind:'desktop'});
  const phone=await f.device('link',{code:'example',kind:'phone'});
  const obj=[...f.accounts.values()][0],grant=f.store.get('grant');
  const sent=[];
  obj.notify=(data,site,event)=>{
   sent.push({event,site,count:Object.values(data.devices).filter(d=>d.origin===site&&d.push).length});
  };
  f.env.DRIVE_CHECK_AT=new Date(due).toISOString();
  grant.renewalSince=due-7*86400000;
  grant.check={due,baseline:grant.renewalSince,phase:'final',attempt:0,next:due};
  for(const d of Object.values(grant.devices))d.push={endpoint:d.kind};
  if(mode==='logout'){
   await f.logout(phone.handle);await f.logout(pc.handle);
   await obj.alarm();assert.equal(sent.length,0);continue;
  }
  if(mode==='crash')grant.check.attempt=3;
  if(mode==='expired')grant.renewalSince=now;
  if(mode==='revoked')f.answer.error='invalid_grant';
  if(mode==='retry')f.answer.error='temporarily_unavailable';
  if(mode==='retry'||mode==='sync'){
   for(let i=0;i<2;i++){
    await obj.alarm();
    assert.equal(sent.length,0);
    f.store.get('grant').check.next=due;
   }
  }
  await obj.alarm();await obj.alarm();
  assert.equal(sent.length,1,mode);
  assert.equal(sent[0].count,2);
  assert.equal(sent[0].site,origin);
  assert.equal(sent[0].event.cloud,true);
  assert.equal(sent[0].event.stage,mode==='sync'?'sync':['crash','expired'].includes(mode)?'check':'renew');
  if(mode==='revoked'){
   assert.equal(sent[0].event.reason,'auth');
   assert.ok(!f.store.has('grant'));
  }else{
   assert.equal(f.store.get('grant').check.outcome,mode==='expired'?'unavailable':'failed');
   assert.ok((await f.status(pc.handle)).devices.every(d=>!d.auto&&!d.sync));
  }
 }
});

test('以各瀏覽器自己的最早可確認時間起算七天，只有續期回傳實測時間',async()=>{
 const f=fixture(),pc=await f.login();
 assert.equal(pc.deviceResumedAt,undefined);
 assert.equal(pc.deviceSince,pc.until-30*86400000);
 const old=Object.values(f.store.get('grant').devices)[0];
 delete old.since;
 old.until-=8*86400000;
 const baseline=old.until-30*86400000;
 const phone=await f.login();
 assert.ok(phone.deviceSince>baseline);
 const a=await f.resume(pc.handle),b=await f.resume(phone.handle);
 assert.equal(a.deviceSince,baseline);
 assert.ok(a.deviceResumedAt>=baseline+7*86400000);
 assert.equal(b.deviceSince,phone.deviceSince);
 assert.ok(b.deviceResumedAt-b.deviceSince<7*86400000);
 assert.ok(a.until>old.until);
 assert.equal((await f.resume(pc.handle)).deviceSince,baseline);
 await f.logout(pc.handle);
 assert.ok((await f.login()).deviceSince>baseline);
 assert.equal((await f.resume(phone.handle)).deviceSince,phone.deviceSince);
});

test('兩台互看各自的起算、到期、續期及特訓同步，不會延長閒置或曝露登入資料',async()=>{
 const f=fixture(),week=604800000;
 const pc=await f.device('link',{code:'a',kind:'desktop'}),phone=await f.device('link',{code:'b',kind:'phone'});
 const grant=f.store.get('grant'),first=Object.values(grant.devices)[0];
 first.since-=2*86400000;
 const early=await f.status(phone.handle);
 assert.equal(early.devices[0].auto,null);
 assert.equal(early.devices[0].sync,null);
 assert.equal(early.devices[0].due,first.since+week);
 assert.equal(early.devices[1].due,phone.deviceSince+week);
 await f.device('resume',{handle:pc.handle,kind:'desktop',automatic:true});
 await f.device('resume',{handle:phone.handle,kind:'phone',automatic:false});
 const {devices}=f.store.get('grant'),alarm=f.store.get('alarm'),count=f.requests.length;
 const sync={event:'sync',topic:'structural-analysis',outcome:'synced'};
 const fromPC=await f.status(pc.handle,{...sync,at:1,kind:'phone',since:1});
 assert.equal(fromPC.devices[0].kind,'desktop');
 assert.equal(fromPC.devices[0].here,true);
 assert.equal(fromPC.devices[0].auto.ok,true);
 assert.equal(fromPC.devices[0].since,first.since);
 assert.equal(fromPC.devices[1].auto,null);
 assert.ok(fromPC.devices[0].sync.at>1);
 const fromPhone=await f.status(phone.handle,{...sync,topic:'reinforced-concrete',outcome:'conflict'});
 assert.deepEqual(fromPhone.devices.map(d=>d.here),[false,true]);
 assert.deepEqual(fromPhone.devices[0].sync,fromPC.devices[0].sync);
 const latest=await f.status(pc.handle);
 assert.equal(latest.devices[1].sync.topic,'reinforced-concrete');
 assert.equal(latest.devices[1].sync.outcome,'conflict');
 assert.equal(f.requests.length,count);
 assert.equal(f.store.get('alarm'),alarm);
 assert.deepEqual(Object.values(f.store.get('grant').devices).map(d=>d.until),Object.values(devices).map(d=>d.until));
 const wire=JSON.stringify(latest);
 for(const secret of [pc.handle,phone.handle,pc.access_token,f.answer.refresh_token,f.user.email,...Object.keys(devices)])assert.ok(!wire.includes(secret));
 assert.deepEqual(Object.keys(latest.devices[0]).sort(),['auto','due','here','kind','since','sync','week']);
 await f.logout(phone.handle);
 assert.equal((await f.status(pc.handle)).devices.length,1);
 await assert.rejects(f.status(phone.handle),e=>e.status===401);
});

test('裝置狀態須同帳戶及來源，臨時登入唯讀，狀態回報限本機且不可偽造到期',async()=>{
 const f=fixture(),pc=await f.login(),other='https://other.example';
 f.env.ALLOWED_ORIGINS=origin+','+other;
 const read=async(extra={})=>f.call('/devices',{headers:{Authorization:'Bearer synthetic-access-token',...extra}});
 assert.equal((await f.call('/devices')).status,401);
 const valid=await read();
 assert.equal(valid.headers.get('Cache-Control'),'no-store');
 const [row]=(await valid.json()).devices;
 assert.equal(row.kind,'unknown');
 assert.equal(row.here,false);
 assert.deepEqual((await (await read({Origin:other})).json()).devices,[]);
 assert.equal((await read({Origin:''})).status,403);
 assert.equal((await f.call('/device/status',{method:'POST'})).status,403);
 await assert.rejects(f.status('1'.repeat(64)),e=>e.status===401);
 await assert.rejects(f.device('resume',{handle:pc.handle,kind:'private data'}),e=>e.status===400);
 for(const event of [{event:'sync',topic:'__proto__',outcome:'synced'},{event:'sync',topic:'reinforced-concrete',outcome:'other'},{event:'other'}]){
  await assert.rejects(f.status(pc.handle,event),e=>e.status===400);
 }
 await f.device('resume',{handle:pc.handle,kind:'phone',automatic:true});
 await assert.rejects(f.status(pc.handle,{event:'week',outcome:'passed',at:Date.now()+864000000}),e=>e.status===409);
 assert.equal((await f.status(pc.handle)).devices[0].week,null);
 f.user.sub='98765';
 assert.equal((await read()).status,403);
});

test('暫時續期失敗和同步未完成如實回報，七天驗證成功後保留，撤銷授權不復活',async()=>{
 const f=fixture(),pc=await f.login(),phone=await f.login();
 Object.values(f.store.get('grant').devices)[0].since-=8*86400000;
 const renew=()=>f.device('resume',{handle:pc.handle,kind:'desktop',automatic:true});
 f.answer.error='temporarily_unavailable';
 await assert.rejects(renew(),e=>e.status===502);
 assert.equal((await f.status(phone.handle)).devices[0].auto.ok,false);
 delete f.answer.error;
 await renew();
 await f.status(pc.handle,{event:'sync',topic:'steel-structures',outcome:'failed'});
 await f.status(pc.handle,{event:'week',outcome:'failed'});
 const after=await f.status(phone.handle);
 assert.equal(after.devices[0].auto.ok,true);
 assert.equal(after.devices[0].sync.outcome,'failed');
 assert.equal(after.devices[0].week.outcome,'failed');
 await f.status(pc.handle,{event:'week',outcome:'passed'});
 await renew();
 assert.equal((await f.status(phone.handle)).devices[0].week.outcome,'passed');
 f.answer.error='invalid_grant';
 await assert.rejects(renew(),e=>e.status===401);
 assert.deepEqual([...f.store.keys()],['alarm']);
 assert.ok(f.store.get('alarm')>Date.now()+29*86400000);
 await assert.rejects(f.status(pc.handle),e=>e.status===401);
 delete f.answer.error;
 const again=await f.login();
 const log=await f.device('history',{handle:again.handle});
 assert.equal(log.events[0].reason,'auth');
 assert.equal(log.events[0].outcome,'failed');
});

test('台灣時間、同類多瀏覽器、尚未回報與同步失敗各自顯示',()=>{
 const since=Date.UTC(2026,11,22,9,57,5),due=since+604800000;
 const row={kind:'desktop',since,due,sync:{at:since,topic:'steel-structures',outcome:'failed'}};
 const cards=deviceCards({asOf:due,devices:[{...row,here:true},{...row,since:since-1,week:{at:due,outcome:'passed'}}]});
 assert.equal(cards[0].missing,true);
 assert.equal(cards[1].name,'電腦 1');
 assert.equal(cards[1].phase,'已通過');
 assert.equal(cards[2].here,true);
 assert.match(cards[2].phase,/待驗證/);
 assert.match(cards[2].rows[0][1],/17:57:05/);
 assert.match(cards[2].rows[1][1],/12\/29/);
 assert.match(cards[2].rows.at(-1)[1],/未完成.*鋼結構/);
});

test('30 天歷程按裝置、活動與結果分頁，僅同來源同帳戶可讀，舊摘要只遷移一次',async()=>{
 const f=fixture();
 const phone=await f.device('link',{kind:'phone',code:'a'});
 const pc=await f.device('link',{kind:'desktop',code:'b'});
 const grant=f.store.get('grant');
 delete grant.historyReady;
 Object.values(grant.devices)[0].auto={at:Date.now(),ok:true};
 const history=(query={})=>f.device('history',{handle:pc.handle,...query});
 for(let i=0;i<24;i++)await f.status(phone.handle,{event:'sync',topic:'structural-analysis',outcome:i===2?'failed':'synced',reason:'private'});
 await f.device('resume',{handle:pc.handle,automatic:true,kind:'desktop'});
 await f.device('resume',{handle:pc.handle,automatic:false});
 const a=await history(),b=await history({before:a.next});
 assert.equal(a.events.length,20);
 assert.equal(b.events.length,6);
 assert.equal(b.next,null);
 assert.equal(new Set([...a.events,...b.events].map(e=>e.id)).size,26);
 assert.equal((await history({kind:'phone',filter:'auto'})).events.length,1);
 assert.equal((await history({kind:'desktop',filter:'auto'})).events.length,1);
 assert.deepEqual((await history({filter:'failed'})).events.map(e=>e.reason),['private']);
 const headers={Authorization:'Bearer synthetic-access-token'};
 const temp=await (await f.call('/devices/history?kind=phone&filter=failed',{headers})).json();
 assert.equal(temp.events.length,1);
 assert.equal((await f.call('/devices/history')).status,401);
 assert.equal((await f.call('/devices/history?space=verification',{headers})).status,404);
 f.env.ALLOWED_ORIGINS+=',https://other.example';
 assert.deepEqual((await (await f.call('/devices/history',{headers:{...headers,Origin:'https://other.example'}})).json()).events,[]);
 await assert.rejects(history({before:'bad'}),e=>e.status===400);
 for(const secret of [f.user.email,origin,pc.handle,phone.handle,f.answer.access_token,f.answer.refresh_token])assert.ok(!JSON.stringify(a).includes(secret));
});

test('過期記錄在 30 天邊界移除，離線重送不重複、不改寫較新的成功結果',async()=>{
 const f=fixture(),pc=await f.login();
 Object.values(f.store.get('grant').devices)[0].since-=31*86400000;
 const request=crypto.randomUUID(),at=Date.now()-86400000;
 const entry={handle:pc.handle,activity:'sync',reason:'offline',topic:'structural-analysis',request,at};
 await f.status(pc.handle,{event:'sync',topic:entry.topic,outcome:'synced'});
 await f.device('delayed',entry);await f.device('delayed',entry);
 await f.device('delayed',{...entry,request:crypto.randomUUID(),at:at-30*86400000});
 const log=await f.device('history',{handle:pc.handle});
 assert.deepEqual(log.events.map(e=>e.outcome),['synced','failed']);
 assert.equal(log.events[1].delayed,1);
 assert.equal((await f.status(pc.handle)).devices[0].sync.outcome,'synced');
 const {activity}=Array.from(f.accounts.values())[0];
 const cutoff=at+30*86400000;
 assert.equal(activity.page(f.user.sub,origin,{},cutoff-1).events.length,2);
 assert.equal(activity.page(f.user.sub,origin,{},cutoff).events.length,1);
 assert.ok(activity.prune(cutoff)>cutoff);
 assert.equal(activity.prune(cutoff+2*86400000),null);
 await f.logout(pc.handle);
 assert.equal(f.store.size,0);
});

test('推播僅接受瀏覽器服務，重複失敗只通知一次，恢復後再失敗才重發',async()=>{
 const f=fixture(),pc=await f.device('link',{code:'example',kind:'desktop'});
 const phone=await f.device('link',{code:'example',kind:'phone'});
 const {key}=await f.device('push-key',{handle:pc.handle});
 assert.equal(key.length,87);
 const b64=b=>Buffer.from(b).toString('base64url');
 const pair=await crypto.subtle.generateKey({name:'ECDH',namedCurve:'P-256'},true,['deriveBits']);
 const sub={endpoint:'https://fcm.googleapis.com/fcm/send/test',keys:{
  p256dh:b64(await crypto.subtle.exportKey('raw',pair.publicKey)),auth:b64(crypto.getRandomValues(new Uint8Array(16)))}};
 const push=subscription=>f.device('push',{handle:pc.handle,subscription});
 for(const endpoint of ['http://fcm.googleapis.com/fcm/a','https://example.com/not-push','https://fcm.googleapis.com:9999/fcm/a']){
  await assert.rejects(push({...sub,endpoint}),e=>e.status===400);
 }
 assert.equal((await push(sub)).enabled,true);
 const object=[...f.accounts.values()][0],send=object.net;
 const messages=[];
 object.net=async(url,opts)=>{
  if(url!==sub.endpoint)return send(url,opts);
  messages.push(opts);
  return new Response(null,{status:messages.length===2?410:201});
 };
 const sync=async outcome=>{
  await f.status(phone.handle,{event:'sync',topic:'structural-analysis',outcome,reason:'permission'});
  await Promise.all(f.background);
 };
 await sync('failed');await sync('failed');
 assert.equal(messages.length,1);
 assert.equal(messages[0].redirect,'manual');
 assert.equal(messages[0].method.toUpperCase(),'POST');
 const snapshot=await f.status(pc.handle);
 assert.ok(snapshot.pushEnabled);
 assert.ok(!JSON.stringify(snapshot).includes(sub.endpoint));
 await sync('synced');await sync('failed');
 assert.equal(messages.length,2);
 assert.equal((await f.status(pc.handle)).pushEnabled,false);
 await push(sub);
 const test=await f.device('push-test',{handle:pc.handle});
 assert.ok(test.test);
 await assert.rejects(f.device('push-test',{handle:pc.handle}),e=>e.status===429);
 assert.equal(messages.length,3);
 const log=await f.device('history',{handle:pc.handle,filter:'failed'});
 assert.equal(log.events.length,3);
 await push(null);
 assert.equal((await f.status(pc.handle)).pushEnabled,false);
});

async function pairedFixture(){
 const f=fixture();
 const login=kind=>f.device('link',{code:'example',kind}).then(r=>r.handle);
 const pc=await login('desktop'),other=await login('desktop');
 await f.device('push-key',{handle:pc});
 const register=(handle,name)=>f.device('push',{handle,subscription:{
  endpoint:'https://fcm.googleapis.com/fcm/send/'+name,
  keys:{p256dh:'B'+'A'.repeat(86),auth:'A'.repeat(22)}
 }});
 const obj=[...f.accounts.values()][0],sent=[];
 obj.probeSender=async(net,key,sub,{proof})=>{sent.push({name:sub.endpoint.split('/').at(-1),proof});return 201;};
 const records=()=>Object.values(f.store.get('grant').devices);
 const trigger=async()=>{
  for(const d of records())if(d.probe?.state==='scheduled')d.probe.due=Date.now()-1;
  await obj.alarm();await obj.alarm();
 };
 const plan=handle=>f.device('push-pair',{handle});
 const cancel=handle=>f.device('push-cancel',{handle});
 return {f,pc,other,login,register,records,trigger,plan,cancel,sent};
}

test('兩台分開等候訂閱，只向指定電腦及一支同站手機各發一次，回報互不覆寫',async()=>{
 const {f,pc,other,login,register,records,trigger,plan,cancel,sent}=await pairedFixture();
 const baseline=records()[0].until;
 const summary=await plan(pc);
 assert.deepEqual(summary.waiting,{here:true,desktop:true,phone:true,until:summary.waiting.until});
 assert.ok(summary.waiting.until>Date.now()+86390000);
 assert.equal(f.store.get('alarm'),summary.waiting.until);
 await assert.rejects(plan(other),e=>e.status===409);
 await assert.rejects(cancel(other),e=>e.status===409);
 assert.equal((await register(other,'other')).scheduled,null);
 await trigger();assert.equal(sent.length,0);
 const phone=await login('phone');
 const at=Date.now(),first=await register(phone,'phone1');
 assert.ok(first.scheduled>=at+60000);
 assert.equal((await register(phone,'phone1')).scheduled,first.scheduled);
 assert.equal((await f.status(phone)).waiting.here,false);
 assert.equal((await f.status(pc)).waiting.phone,false);
 assert.equal((await register(await login('phone'),'phone2')).scheduled,null);
 await trigger();
 assert.deepEqual(sent.map(d=>d.name),['phone1']);
 await f.device('push-receipt',{proof:sent[0].proof,windows:0,visible:true});
 assert.ok((await f.status(pc)).waiting.desktop);
 assert.ok((await register(pc,'pc')).scheduled);
 await trigger();
 assert.deepEqual(sent.map(d=>d.name),['phone1','pc']);
 await f.device('push-receipt',{proof:sent[1].proof,windows:1,visible:true});
 const report=await f.status(pc);
 assert.equal(report.waiting,null);
 assert.equal(report.delivery.filter(d=>d.probe?.state==='received').length,2);
 assert.equal(report.delivery.find(d=>d.here).probe.windows,1);
 assert.equal(report.delivery.find(d=>d.kind==='phone').probe.windows,0);
 assert.equal(records()[0].until,baseline);
});

test('取消、登出、過期或取消訂閱後不得補送，預約不能覆蓋其他進行中的回報',async()=>{
 for(const mode of ['cancel','logout','expired','unsubscribe']){
  const {f,pc,other,login,register,records,trigger,plan,cancel,sent}=await pairedFixture();
  const phone=await login('phone');
  await register(phone,'phone1');
  const plan1=await plan(pc);
  assert.equal(plan1.waiting.phone,false);
  assert.ok(plan1.delivery.find(d=>d.kind==='phone').probe.due);
  if(mode==='logout')await f.logout(pc);
  if(mode==='expired')records()[0].pair.until=Date.now()-1;
  if(mode==='cancel')await cancel(pc);
  if(mode==='unsubscribe')await f.device('push',{handle:phone,subscription:null});
  await trigger();
  assert.equal(sent.length,0,mode);
  if(mode!=='unsubscribe')assert.equal((await f.status(other)).waiting,null);
  assert.equal((await register(phone,'phone1')).scheduled,null);
 }
 const {f,pc,login,register,trigger,plan}=await pairedFixture();
 await register(pc,'pc');
 await plan(pc);
 await register(await login('phone'),'phone1');
 await trigger();
 await assert.rejects(plan(pc),e=>e.status===429);
 await assert.rejects(f.device('push-background',{handle:pc}),e=>e.status===429);
});

test('關頁測試分開判斷送件、收件及通知顯示，確認碼限原來源用一次',async()=>{
 const f=fixture(),captured=[];
 const pc=await f.device('link',{code:'example',kind:'desktop'});
 const phone=await f.device('link',{code:'example',kind:'phone'});
 const obj=[...f.accounts.values()][0];
 const grant=f.store.get('grant');
 for(const d of Object.values(grant.devices))d.push={endpoint:d.kind};
 obj.probeSender=async(net,key,subscription,{proof,activity})=>{
  assert.equal(activity,'sync');
  captured.push({kind:subscription.endpoint,proof});
  return 201;
 };
 const test=()=>f.device('push-background',{handle:pc.handle});
 const start=Date.now(),run=await test();
 assert.ok(run.due>=start+60000&&run.count===2);
 assert.equal(f.store.get('alarm'),run.due);
 await assert.rejects(test(),e=>e.status===429);
 await obj.alarm();
 assert.equal(captured.length,0);
 for(const d of Object.values(f.store.get('grant').devices))d.probe.due=Date.now()-1;
 await obj.alarm();await obj.alarm();
 assert.equal(captured.length,2);
 const pending=await f.status(pc.handle);
 assert.ok(pending.delivery.every(d=>d.probe.state==='accepted'));
 for(const c of captured)assert.ok(!JSON.stringify(pending).includes(c.proof));
 const receipt=(c,windows,visible=true)=>f.device('push-receipt',{proof:c.proof,windows,visible});
 await assert.rejects(receipt(captured[0],-1),e=>e.status===400);
 await assert.rejects(receipt({proof:'f'.repeat(64)},0),e=>e.status===403);
 await receipt(captured[0],0);await receipt(captured[1],1);
 await assert.rejects(receipt(captured[0],1),e=>e.status===403);
 const result=await f.status(phone.handle);
 assert.match(probeText(result.delivery[0]),/已確認關頁收件/);
 assert.match(probeText(result.delivery[1]),/仍有 1 個平台頁面/);
 assert.equal((await f.device('history',{handle:pc.handle})).events.length,0);
 assert.ok(!JSON.stringify(result).includes('proof'));
});

test('通知先顯示再回報，背景分頁也計入，排除同站其他工具',async()=>{
 const source=readFileSync(new URL('../site/drive-notify-sw.js',import.meta.url),'utf8');
 for(const count of [0,1]){
  const listeners={},steps=[];
  const scope='https://learning.example/learning-lab/';
  const self={addEventListener:(name,fn)=>listeners[name]=fn,registration:{scope,
   showNotification:async()=>steps.push('shown'),getNotifications:async()=>[{tag:'learning-lab-background'}]},
   clients:{matchAll:async()=>[{url:'https://learning.example/other/'},...Array(count).fill({url:scope+'studio/',visibilityState:'hidden'})]}};
  const fetch=async(url,options)=>{
   assert.equal(options.credentials,'omit');
   assert.equal(options.redirect,'error');
   assert.ok(url.endsWith('/device/push-receipt'));
   steps.push(JSON.parse(options.body));return {ok:true};
  };
  runInNewContext(source,{self,AbortSignal,fetch});
  let pending;
  listeners.push({data:{json:()=>({proof:'mock',tag:'learning-lab-background'})},waitUntil:p=>pending=p});
  await pending;
  assert.deepEqual(steps,['shown',{proof:'mock',windows:count,visible:true}]);
 }
});

test('未收到回報、推播端點失效及取消訂閱均不冒充成功，保留七天計時器',async()=>{
 const f=fixture(),pc=await f.device('link',{code:'example',kind:'desktop'});
 const obj=[...f.accounts.values()][0];
 const grant=f.store.get('grant'),d=Object.values(grant.devices)[0];
 const due=Date.now()+600000;
 f.env.DRIVE_CHECK_AT=new Date(due).toISOString();
 grant.check={phase:'final',due,next:due,attempt:0};
 d.push={endpoint:'example'};
 d.probe={state:'accepted',expires:Date.now()-1,hash:'fake'};
 await obj.alarm();
 const status=async()=> (await f.status(pc.handle)).delivery[0];
 assert.equal((await status()).probe.state,'timeout');
 assert.equal(f.store.get('alarm'),due);
 const record=()=>Object.values(f.store.get('grant').devices)[0];
 record().probe={state:'scheduled',due:Date.now()-1};
 obj.probeSender=async()=>410;
 await obj.alarm();
 assert.equal((await status()).probe.state,'rejected');
 assert.equal((await status()).enabled,false);
 record().push={endpoint:'example'};
 record().probe.sent-=31000;
 await f.device('push-background',{handle:pc.handle});
 await f.device('push',{handle:pc.handle,subscription:null});
 await obj.alarm();
 assert.equal((await status()).probe,null);
 assert.equal(f.store.get('alarm'),due);
});
