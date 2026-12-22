import {deviceCards} from '../site/studio/device-status.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {createWorker,DriveSessions} from '../backend/worker.js';
import {deviceRequest,describeCheck} from '../site/studio/drive-login.js';

test('Worker 部署入口僅匯出請求處理器與裝置登入類別',async()=>{
 const entry=await import('../backend/entry.js');
 assert.deepEqual(Object.keys(entry).sort(),['DriveSessions','default']);
 assert.equal(typeof entry.default.fetch,'function');
 assert.equal(entry.DriveSessions,DriveSessions);
});

const origin='https://learning.example';
const scope='openid email https://www.googleapis.com/auth/drive.file';
function fixture(){
 const store=new Map(),accounts=new Map(),requests=[];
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
 const storage={get:async k=>structuredClone(store.get(k)),put:async(k,v)=>store.set(k,structuredClone(v)),delete:async k=>store.delete(k),setAlarm:async n=>store.set('alarm',n),deleteAlarm:async()=>store.delete('alarm')};
 env.DRIVE_SESSIONS={idFromName:x=>x,get:id=>{
  if(!accounts.has(id)){
   const object=new DriveSessions({storage},env);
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
 return {env,user,answer,store,accounts,call,requests,login,resume,logout,device,status};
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
 assert.equal(f.store.size,0);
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
