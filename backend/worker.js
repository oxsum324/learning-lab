import {DriveActivity} from './drive-activity.js';
import {signingKey,subscription,pushNotice} from './drive-push.js';
import {reasonFor,validReason,retention} from '../site/studio/drive-issues.js';
import {WEEK,armCheck,pendingCheck,beginCheck,finishCheck,runCheck} from './renewal-check.js';
import {validateState} from '../site/core.js';
import {TOPICS} from '../site/topics.js';
import {validateReceipt,receiptProgress,RECEIPT_MAX_BYTES,validRun} from '../site/verification/receipt-model.js';
import {ATTEMPT_VERSION,validateNotes,validateRetests} from '../site/attempt-model.js';
import {validateFocus} from '../site/studio/focus-records.js';
import {mirrorLearningState,syncLearning,syncStatus,MAX_SYNC_ITEMS} from './d1-sync.js';

const DRIVE='https://www.googleapis.com/drive/v3';
export const MAX_BYTES=4*1024*1024;
const APP='learning-lab-history-v1';
const VERIFY_APP='learning-lab-verification-v1';
class Failure extends Error {constructor(status,message){super(message);this.status=status;}}
const fail=(status,message)=>{throw new Failure(status,message);};
const json=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
export async function limitedText(response,limit=MAX_BYTES,message='雲端單份備份上限為 4 MB，請先匯出本機 JSON。'){
 if(Number(response.headers.get('content-length'))>limit)fail(413,message);
 const reader=response.body?.getReader();if(!reader)return '';
 const chunks=[];let size=0;
 while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>limit){await reader.cancel();fail(413,message);}chunks.push(value);}
 const bytes=new Uint8Array(size);let offset=0;for(const c of chunks){bytes.set(c,offset);offset+=c.length;}return new TextDecoder().decode(bytes);
}
const digest=async text=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text))),x=>x.toString(16).padStart(2,'0')).join('');
const prop=(key,value)=>`appProperties has { key='${key}' and value='${value}' }`;
export function assertPrivate(file){
 if(file.trashed||!file.ownedByMe||!Array.isArray(file.permissions)||file.permissions.length!==1||file.permissions[0].type!=='user'||file.permissions[0].role!=='owner')fail(409,'雲端資料夾或檔案已有分享權限，已停止存取。請在 Google Drive 改回限制存取。');
}

async function verifyGoogle(net,token,env){
  // Google's endpoint validates expiry, audience and scope. Never log this URL or token.
  const r=await net('https://oauth2.googleapis.com/tokeninfo?access_token='+encodeURIComponent(token),{signal:AbortSignal.timeout(15000)});
  if(!r.ok)fail(401,'Google 授權已失效，請重新連接。');
  const info=await r.json();
  if(info.aud!==env.GOOGLE_CLIENT_ID||!Number.isFinite(Number(info.expires_in))||Number(info.expires_in)<=0||!/^\d{1,100}$/.test(info.sub??''))fail(401,'Google 授權無效，請重新連接。');
  if(![true,'true'].includes(info.email_verified)||info.email?.toLowerCase()!==env.ALLOWED_EMAIL.toLowerCase())fail(403,'請使用管理者設定的 Google 帳戶。');
  if(!info.scope?.split(' ').includes('https://www.googleapis.com/auth/drive.file'))fail(403,'尚未授權學習紀錄的檔案存取。');
  return {token,sub:info.sub};
 }

// Only the Worker may call the per-account Durable Object. A browser gets
// a revocable random handle. No Google refresh token leaves this object.
const MAX_AGE=retention;
const devicesEnabled=env=>!!(env.DRIVE_SESSIONS&&env.GOOGLE_CLIENT_SECRET&&env.ALLOWED_EMAIL&&env.GOOGLE_CLIENT_ID);
const validHandle=s=>typeof s==='string'&&/^[a-f0-9]{64}$/.test(s);
const newHandle=()=>Array.from(crypto.getRandomValues(new Uint8Array(32)),n=>n.toString(16).padStart(2,'0')).join('');
const kinds=['phone','desktop','tablet'];
// One authenticated desktop and the first phone that subscribes on this site.
// A reservation never grants notification permission or creates a login.
function reservation(data,origin){
 return Object.values(data.devices).find(d=>d.origin===origin&&d.pair);
}
function cancelPair(data,owner){
 if(!owner?.pair)return;
 for(const d of Object.values(data.devices)){
  if(d.probe?.state==='scheduled'&&d.probe.pair===owner.pair.id)delete d.probe;
 }
 delete owner.pair;
}
function queuePair(data,d,now){
 const owner=reservation(data,d.origin);
 const pair=owner?.pair;
 if(!pair||!d.push||now+60000>=pair.until||now+60000>=d.until)return;
 const key=d===owner?'desktop':d.kind==='phone'?'phone':null;
 if(!key||!pair[key]||d.probe?.state==='scheduled'||d.probe?.state==='accepted')return;
 d.probe={state:'scheduled',due:now+60000,pair:pair.id};
 pair[key]=false;
}
function deviceSummary(data,origin,here){
 // Only project activity for this account and site. Never return handles,
 // digests, Google identifiers, access tokens or any practice data.
 const devices=[];
 for(const [hash,d] of Object.entries(data.devices)){
  if(d.origin!==origin)continue;
  const since=d.since??d.until-MAX_AGE;
  devices.push({kind:d.kind??'unknown',here:hash===here,since,due:since+WEEK,
   auto:d.auto??null,sync:d.sync??null,week:d.week??null});
 }
 const delivery=Object.entries(data.devices).filter(([,d])=>d.origin===origin).map(([hash,d])=>{
  const c=d.probe;
  return {kind:d.kind??'unknown',here:hash===here,enabled:!!d.push,
   probe:c?{state:c.state,due:c.due,sent:c.sent,received:c.received,windows:c.windows,visible:c.visible}:null};
 });
 const owner=reservation(data,origin),p=owner?.pair;
 const waiting=p?{here:owner===data.devices[here],until:p.until,desktop:p.desktop,phone:p.phone}:null;
 return json({asOf:Date.now(),devices,pushEnabled:!!data.devices[here]?.push,delivery,waiting});
}
function historyQuery({kind,filter,before}){
 if(kind&&!kinds.includes(kind)&&kind!=='unknown'||filter&&!['auto','sync','failed'].includes(filter)||
    before&&(typeof before!=='string'||!/^\d{1,15}-\d{1,15}$/.test(before)))fail(400,'歷程篩選條件無效。');
 return {kind,filter,before};
}
async function sessionCall(env,input){
 const account=await digest(env.GOOGLE_CLIENT_ID+'|'+env.ALLOWED_EMAIL.toLowerCase());
 const stub=env.DRIVE_SESSIONS.get(env.DRIVE_SESSIONS.idFromName(account));
 const result=await stub.fetch('https://sessions.internal/'+input.action,{method:'POST',body:JSON.stringify(input)});
 return json(await result.json(),result.status);
}
async function deviceRoute(request,env,url){
 if(!devicesEnabled(env))fail(503,'此服務尚未啟用裝置續期。');
 const origin=request.headers.get('Origin');
 if(!origin||request.headers.get('X-Requested-With')!=='XMLHttpRequest'||request.method!=='POST'||
  !request.headers.get('Content-Type')?.startsWith('application/json')||url.search)fail(403,'裝置連線來源或格式無效。');
 const action=url.pathname.slice(8);
 if(!['link','resume','logout','status','history','push-key','push','push-test','push-background','push-pair','push-cancel','push-receipt','delayed'].includes(action))fail(404,'查無裝置操作。');
 let payload;
 try{payload=JSON.parse(await limitedText(request,8192));}catch{fail(400,'裝置連線內容無效。');}
 if(action==='push-receipt'){
  if(!validHandle(payload?.proof)||!Number.isSafeInteger(payload.windows)||payload.windows<0||payload.windows>10000||
     typeof payload.visible!=='boolean')fail(400,'收件回報無效。');
  return sessionCall(env,{action,origin,receipt:{hash:await digest(payload.proof),windows:payload.windows,visible:payload.visible}});
 }
 if(action==='link'){
  if(typeof payload?.code!=='string'||!payload.code||payload.code.length>4096)fail(400,'授權碼無效。');
 }else if(!validHandle(payload?.handle))fail(401,'裝置憑證無效。');
 const input={origin,action,code:payload.code,handle:payload.handle};
 if(action==='history')input.query=historyQuery(payload);
 if(action==='push'){
  input.push=payload.subscription===null?null:subscription(payload.subscription);
  if(payload.subscription!==null&&!input.push)fail(400,'無法確認推播服務。');
 }
 if(action==='delayed'){
  const {activity,at,topic,reason,request}=payload;
  if(!['auto','sync'].includes(activity)||!Number.isSafeInteger(at)||!validReason(reason)||
   typeof request!=='string'||!/^[a-f0-9-]{36}$/.test(request)||
   activity==='sync'&&(typeof topic!=='string'||!Object.hasOwn(TOPICS,topic)))fail(400,'離線紀錄無效。');
  input.event={activity,at,topic:activity==='sync'?topic:'',reason,request,delayed:true,outcome:'failed'};
 }
 if(action==='link'||action==='resume'){
  if(payload.kind!==undefined&&!kinds.includes(payload.kind))fail(400,'裝置類別無效。');
  input.kind=payload.kind;
  input.automatic=action==='resume'&&payload.automatic===true;
 }
 if(action==='status'&&payload.event!==undefined){
  const {event,outcome,topic}=payload;
  if(event==='sync'&&['synced','conflict','failed'].includes(outcome)&&typeof topic==='string'&&Object.hasOwn(TOPICS,topic)){
   input.event={type:event,outcome,topic};
   if(outcome==='failed')input.event.reason=validReason(payload.reason)?payload.reason:'unknown';
  }else if(event==='week'&&['passed','failed'].includes(outcome)){
   input.event={type:event,outcome};
  }else fail(400,'裝置回報無效。');
 }
 return sessionCall(env,input);
}

export class DriveSessions {
 constructor(state,env){
  this.storage=state.storage;
  this.activity=new DriveActivity(state.storage.sql);
  this.probeSender=pushNotice;
  this.background=task=>state.waitUntil(task.catch(()=>{}));
  this.env=env;
  this.net=(...args)=>fetch(...args);
  this.queue=Promise.resolve();
 }
 serialize(task){
  const next=this.queue.then(task,task);
  this.queue=next.catch(()=>{});
  return next;
 }
 record(data,device,event){
  if(!this.activity.record(data.sub,device,event))return;
  this.notify(data,device.origin,{...event,kind:device.kind??'unknown'});
 }
 notifyCloud(data,stage,reason){
  // A server check is independent of any browser's automatic login.
  const origins=new Set((this.env.ALLOWED_ORIGINS||'https://oxsum324.github.io').split(','));
  for(const origin of origins)this.notify(data,origin,{cloud:true,stage,reason});
 }
 notify(data,origin,event){
  const recipients=Object.entries(data.devices).filter(([,d])=>d.origin===origin&&d.until>Date.now()&&d.push);
  if(!recipients.length)return;
  this.background((async()=>{
   const keys=await this.storage.get('notification-key');
   if(!keys)return;
   await Promise.allSettled(recipients.map(async([hash,d])=>{
    const code=await pushNotice(this.net,keys,d.push,event);
    if(code!==404&&code!==410)return;
    await this.serialize(async()=>{
     const latest=await this.storage.get('grant');
     if(latest?.devices[hash]?.push?.endpoint!==d.push.endpoint)return;
     delete latest.devices[hash].push;
     await this.storage.put('grant',latest);
    });
   }));
  })());
 }
 async save(data){
  const dates=Object.values(data.devices).map(d=>d.until);
  const cleanup=this.activity.prune();
  if(!dates.length){
   await this.storage.delete('grant');
   if(cleanup)await this.storage.setAlarm(cleanup);
   else await this.storage.deleteAlarm();
   return;
  }
  if(cleanup)dates.push(cleanup);
  const check=pendingCheck(data,this.env);
  if(check)dates.push(check.next);
  for(const d of Object.values(data.devices)){
   const {probe,pair}=d;
   if(pair){
    if(pair.desktop||pair.phone)dates.push(pair.until);
    else if(!Object.values(data.devices).some(t=>t.probe?.pair===pair.id&&t.probe.state==='scheduled'))delete d.pair;
   }
   if(probe?.state==='scheduled')dates.push(probe.due);
   if(probe?.state==='accepted')dates.push(probe.expires);
  }
  await this.storage.setAlarm(Math.min(...dates));
  await this.storage.put('grant',data);
 }
 async current(){
  const grant=await this.storage.get('grant')??{devices:{}};
  let changed=!!grant.sub&&!grant.historyReady;
  if(changed)this.activity.seed(grant);
  for(const [key,d] of Object.entries(grant.devices)){
   if(d.pair&&(d.pair.until<=Date.now()||d.until<=Date.now())){cancelPair(grant,d);changed=true;}
   if(d.until<=Date.now()){delete grant.devices[key];changed=true;}
  }
  if(changed)await this.save(grant);
  return Object.keys(grant.devices).length?grant:{devices:{}};
 }
 async sendProbes(data,now){
  const targets=[];
  for(const d of Object.values(data.devices)){
   const p=d.probe;
   if(p?.state==='accepted'&&p.expires<=now){p.state='timeout';delete p.hash;}
   if(p?.state!=='scheduled'||now<p.due)continue;
   if(!d.push||now>p.due+180000){p.state='expired';continue;}
   // Claim before contacting the service. A retried alarm cannot send twice.
   const proof=newHandle();
   Object.assign(p,{state:'accepted',sent:now,expires:now+300000,hash:await digest(proof)});
   targets.push({d,p,proof});
  }
  if(!targets.length)return;
  await this.save(data);
  const keys=await this.storage.get('notification-key');
  await Promise.all(targets.map(async({d,p,proof})=>{
   let code;
   try{
    code=await this.probeSender(this.net,keys,d.push,{proof,kind:d.kind??'unknown',activity:'sync',reason:'service'});
   }catch{}
   if(code>=200&&code<300)return;
   p.state='rejected';
   delete p.hash;
   if(code===404||code===410)delete d.push;
  }));
 }
 async alarm(){
  const run=await this.serialize(async()=>{
   const data=await this.current();
   await this.sendProbes(data,Date.now());
   const pending=pendingCheck(data,this.env);
   const claim=beginCheck(data,this.env,Date.now());
   await this.save(data);
   // A lost invocation can exhaust the recovery attempts at alarm entry.
   if(pending&&!claim&&pending.next===null&&['failed','unavailable'].includes(pending.outcome)){
    this.notifyCloud(data,'check',pending.outcome==='failed'?'timeout':'settings');
   }
   return claim;
  });
  if(!run)return;
  // Serialize changes to the stored grant, not the lengthy Drive transfers.
  // A background check never creates a device or changes its idle deadline.
  let stage='renew';
  const renew=()=>this.serialize(async()=>{
   const data=await this.current();
   if(!data.refresh||data.renewalSince!==run.baseline||pendingCheck(data,this.env)?.next!==run.next)throw Error('Check cancelled');
   let grant;
   try{
    grant=await this.exchange({grant_type:'refresh_token',refresh_token:data.refresh},data);
   }catch(error){
    // Revocation removes the grant and timers. Notify current subscribers
    // once without re-creating any device or credential.
    if(error.status===401&&!await this.storage.get('grant'))this.notifyCloud(data,'renew','auth');
    throw error;
   }
   await this.save(data);
   stage='sync';
   return grant.access_token;
  });
  const session=async(token,path,options)=>{
   if(path!=='/session?space=verification'||options.method!=='POST')throw Error('Unsafe verification scope');
   const request=new Request('https://sessions.internal'+path,{method:'POST',headers:{Authorization:'Bearer '+token}});
   const response=await createWorker(this.net).fetch(request,this.env);
   if(!response.ok)throw Error('Private verification folder unavailable');
   return response.json();
  };
  let success=false,reason;
  try{
   await runCheck({run,renew,session,net:this.net});
   success=true;
  }catch(error){
   reason=reasonFor(error);
   // No upstream errors, URLs, responses or credentials in the logs.
   // Bounded retries run from the same object, even with all browsers closed.
  }
  await this.serialize(async()=>{
   const data=await this.current();
   const pending=pendingCheck(data,this.env);
   finishCheck(data,this.env,run,success,Date.now());
   await this.save(data);
   if(pending?.outcome==='failed'&&pending.next===null)this.notifyCloud(data,stage,reason);
  });
 }
 async exchange(parameters,data){
  const response=await this.net('https://oauth2.googleapis.com/token',{
   method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},
   body:new URLSearchParams({client_id:this.env.GOOGLE_CLIENT_ID,client_secret:this.env.GOOGLE_CLIENT_SECRET,...parameters}),
   signal:AbortSignal.timeout(15000)
  });
  const oauth=await response.json();
  if(!response.ok){
   if(oauth.error==='invalid_grant'){
    if(parameters.grant_type==='refresh_token')await this.save({devices:{}});
    fail(401,'Google 授權已失效，請重新連接。');
   }
   fail(502,'Google 續期暫時無法完成，請稍後重試。');
  }
  if(typeof oauth.access_token!=='string'||!Number.isFinite(Number(oauth.expires_in))||Number(oauth.expires_in)<=60)fail(502,'Google 授權回應異常。');
  const user=await verifyGoogle(this.net,oauth.access_token,this.env);
  if(data.sub&&data.sub!==user.sub)fail(403,'授權帳戶已變更，未續期。');
  data.sub=user.sub;
  // Keep the original timestamp across ordinary access-token renewals.
  // Never infer a Google deadline from the device's sliding idle window.
  const now=Date.now();
  if(typeof oauth.refresh_token==='string'&&oauth.refresh_token&&oauth.refresh_token!==data.refresh){
   data.refresh=oauth.refresh_token;
   data.renewalSince=now;
   delete data.renewalDeadline;
  }
  const seconds=Number(oauth.refresh_token_expires_in);
  if(data.refresh&&Number.isSafeInteger(seconds)&&seconds>0&&now+seconds*1000<=8640000000000000){
   data.renewalDeadline=now+seconds*1000;
  }
  const grant={access_token:oauth.access_token,expires_in:Number(oauth.expires_in)};
  if(Number.isSafeInteger(data.renewalSince))grant.renewalSince=data.renewalSince;
  if(Number.isSafeInteger(data.renewalDeadline))grant.renewalDeadline=data.renewalDeadline;
  return grant;
 }
 async handle({origin,action,code,handle,kind,automatic,event,sub,query,push,receipt}){
  const data=await this.current();
  if(action==='push-receipt'){
   // One encrypted challenge authorizes only its own delivery receipt.
   const at=Date.now();
   const d=Object.values(data.devices).find(d=>d.origin===origin&&d.push&&d.probe?.state==='accepted'&&
    d.probe.expires>at&&d.probe.hash===receipt.hash);
   if(!d)fail(403,'收件回報已過期或不適用。');
   const p=d.probe;
   delete p.hash;
   Object.assign(p,{state:'received',received:at,windows:receipt.windows,visible:receipt.visible});
   await this.save(data);
   return json({ok:true});
  }
  if(action==='summary'){
   if(!sub||data.sub&&data.sub!==sub)fail(403,'授權帳戶不符。');
   if(query)return json(this.activity.page(sub,origin,query));
   return deviceSummary(data,origin);
  }
  const started=Date.now();
  let hash,result;
  if(action==='link'){
   result=await this.exchange({grant_type:'authorization_code',redirect_uri:origin,code},data);
   if(!data.refresh)return json({...result,temporary:true});
   if(Object.keys(data.devices).length>=32)fail(409,'已連接的裝置過多，請先登出未使用的裝置。');
   result.handle=newHandle();
   hash=await digest(result.handle);
  }else{
   hash=await digest(handle);
   if(!data.refresh||data.devices[hash]?.origin!==origin)fail(401,'此裝置已登出或登入已到期。');
   if(action==='logout'){
    cancelPair(data,data.devices[hash]);
    delete data.devices[hash];await this.save(data);return json({ok:true});
   }
   const device=data.devices[hash];
   if(action==='history')return json(this.activity.page(data.sub,origin,query));
   if(action==='push-key')return json({key:(await signingKey(this.storage)).publicKey});
   if(action==='push-cancel'){
    if(!device.pair)fail(409,'這台電腦沒有預約。');
    cancelPair(data,device);
    await this.save(data);
    return deviceSummary(data,origin,hash);
   }
   if(action==='push-pair'){
    if(device.kind!=='desktop'||reservation(data,origin))fail(409,'請由同一台電腦管理預約。');
    const phones=Object.values(data.devices).filter(d=>d.origin===origin&&d.kind==='phone'&&d.push);
    if(phones.length>1)fail(409,'有多台已訂閱的手機，請使用一般關頁測試。');
    if([device,...phones].some(d=>['scheduled','accepted'].includes(d.probe?.state)||d.probe?.sent>started-30000))fail(429,'請先等候目前測試結束。');
    device.pair={id:crypto.randomUUID(),until:Math.min(started+86400000,device.until),desktop:true,phone:true};
    queuePair(data,device,started);
    if(phones.length)queuePair(data,phones[0],started);
    await this.save(data);
    return deviceSummary(data,origin,hash);
   }
   if(action==='push-background'){
    const recipients=Object.values(data.devices).filter(d=>d.origin===origin&&d.push);
    if(!recipients.length)fail(409,'尚未訂閱推播。');
    if(recipients.some(d=>['scheduled','accepted'].includes(d.probe?.state)||d.probe?.sent>started-30000))fail(429,'請稍候再測試。');
    const due=started+60000;
    for(const d of recipients)d.probe={state:'scheduled',due};
    await this.save(data);
    return json({due,count:recipients.length});
   }
   if(action==='push-test'){
    if(!device.push)fail(409,'請先訂閱推播。');
    if(device.testedAt>started-30000)fail(429,'請稍後再試。');
    device.testedAt=started;
    await this.storage.put('grant',data);
    const test=crypto.randomUUID();
    const code=await pushNotice(this.net,await signingKey(this.storage),device.push,{test});
    if(code===404||code===410){
     delete device.push;
     await this.storage.put('grant',data);
    }
    if(code<200||code>=300)fail(502,'推播服務未接受測試。');
    return json({test});
   }
   if(action==='push'){
    if(push){
     if(!await this.storage.get('notification-key'))fail(409,'尚未建立推播金鑰。');
     if(device.push?.endpoint!==push.endpoint)delete device.probe;
     for(const d of Object.values(data.devices))if(d!==device&&d.push?.endpoint===push.endpoint){delete d.push;delete d.probe;}
     device.push=push;
     queuePair(data,device,started);
    }else{delete device.push;delete device.probe;}
    await this.save(data);
    return json({enabled:!!push,scheduled:device.probe?.state==='scheduled'?device.probe.due:null});
   }
   if(action==='delayed'){
    if(event.at>=device.since&&event.at<=started&&event.at>started-retention){
     this.record(data,device,event);
     await this.save(data);
    }
    return json({ok:true});
   }
   if(action==='status'){
    if(event){
     const at=Date.now();
     if(event.type==='sync'){
      device.sync={at,outcome:event.outcome,topic:event.topic,reason:event.reason};
      this.record(data,device,{activity:'sync',...device.sync});
     }
     if(event.type==='week'){
      if(!device.auto?.ok||device.auto.at<device.since+WEEK)fail(409,'尚未完成滿七天的自動續期。');
      if(device.week?.outcome==='passed')return deviceSummary(data,origin,hash);
      device.week={at,outcome:event.outcome};
     }
     // Reporting never extends an idle deadline or re-arms the cloud test.
     await this.storage.put('grant',data);
    }
    return deviceSummary(data,origin,hash);
   }
   try{
    result=await this.exchange({grant_type:'refresh_token',refresh_token:data.refresh},data);
   }catch(e){
    // An invalid_grant may have deleted every device. Never restore it.
    if(automatic){
     const reason=reasonFor(e);
     this.record(data,device,{activity:'auto',at:started,outcome:'failed',reason});
     const latest=await this.storage.get('grant');
     if(latest?.devices[hash])latest.devices[hash].auto={at:started,ok:false,reason};
     await this.save(latest??{devices:{}});
    }
    throw e;
   }
  }
  result.until=Date.now()+MAX_AGE;
  // Expiry slides on every renewal. The browser's observation window does
  // not. Legacy records prove continuity back to their last successful use.
  const old=data.devices[hash];
  result.deviceSince=old?(old.since??old.until-MAX_AGE):result.until-MAX_AGE;
  if(action==='resume')result.deviceResumedAt=started;
  const device={...old,origin,until:result.until,since:result.deviceSince};
  if(kind)device.kind=kind;
  if(automatic){
   device.auto={at:started,ok:true};
   this.record(data,device,{activity:'auto',at:started,outcome:'success'});
  }
  data.historyReady=true;
  data.devices[hash]=device;
  if(action==='resume')armCheck(data,this.env,Date.now());
  const check=data.check;
  if(check&&check.due===Date.parse(this.env.DRIVE_CHECK_AT)){
   result.renewalCheck={due:check.due,phase:check.phase,next:check.next,attempt:check.attempt,
    outcome:check.outcome,probe:check.probe};
  }
  await this.save(data);
  return json(result);
 }
 async fetch(request){
  try{
   const input=await request.json();
   return await this.serialize(()=>this.handle(input));
  }catch(e){
   return e instanceof Failure?json({error:e.message},e.status):json({error:'裝置登入服務暫時無法使用。'},502);
  }
 }
}

export function createWorker(net=fetch){
 async function auth(request,env){
  if(!env.GOOGLE_CLIENT_ID||!env.ALLOWED_EMAIL)fail(503,'Google 登入尚待管理者設定，紀錄仍保留於本機。');
  const token=request.headers.get('Authorization')?.match(/^Bearer ([A-Za-z0-9._~-]{10,4096})$/)?.[1];
  if(!token)fail(401,'請先連接 Google。');
  return verifyGoogle(net,token,env);
 }
 async function api(user,path,options={}){
  const r=await net(DRIVE+path,{...options,headers:{...options.headers,Authorization:'Bearer '+user.token},signal:AbortSignal.timeout(25000)});
  if(!r.ok){if(r.status===401)fail(401,'Google 授權已失效，請重新連接。');if(r.status===403)fail(403,'Google Drive 拒絕存取，請確認 Drive API 已啟用、授權與儲存空間。');if(r.status===404)fail(404,'找不到雲端檔案，可能已移動或刪除。');fail(502,'Google Drive 暫時無法完成，請稍後重試；本機紀錄仍保留。');}
  return r;
 }
 async function list(user,q,fields,pageToken,orderBy){
  const p=new URLSearchParams({q,spaces:'drive',pageSize:'100',fields:'nextPageToken,files('+fields+')'});
  if(pageToken)p.set('pageToken',pageToken);if(orderBy)p.set('orderBy',orderBy);
  return (await api(user,'/files?'+p)).json();
 }
 async function metadata(user,id){return (await api(user,'/files/'+id+'?fields=id,name,mimeType,parents,ownedByMe,trashed,permissions(type,role),appProperties,size,createdTime')).json();}
 async function folders(user,create=false){
  const q=`trashed=false and 'me' in owners and mimeType='application/vnd.google-apps.folder' and ${prop('app',user.app)} and ${prop('owner',user.sub)}`;
  const found=await list(user,q,'id',null,'createdTime');
  if(found.nextPageToken||found.files.length>10)fail(409,'學習資料夾數量異常，請由管理者檢查。');
  let items=await Promise.all(found.files.map(f=>metadata(user,f.id)));
  if(!items.length&&create){
   // No parents: create under My Drive, never inside the publicly shared folder.
   const f=await (await api(user,'/files?fields=id',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:user.app===VERIFY_APP?'Learning Lab 私人雲端驗證':'Learning Lab 私人學習歷史',mimeType:'application/vnd.google-apps.folder',appProperties:{app:user.app,owner:user.sub}})})).json();
   items=[await metadata(user,f.id)];
  }
  for(const f of items)assertPrivate(f);return items;
 }
 const topic=url=>{const id=url.searchParams.get('topic');if(!Object.hasOwn(TOPICS,id??''))fail(400,'學習主題無效。');return id;};
 async function mirrorToD1(env,space,topicId,state,hash){
  if(space)return undefined;
  try{return await mirrorLearningState(env.DB,topicId,state,hash);}
  catch{return {synced:false,reason:'d1_error'};}
 }
 // Small increments for the five subjects. Drive versions stay a deliberate, separate step.
 async function syncRoute(request,env,url,space){
  if(space||!env.DB)fail(404,'此空間不提供自動同步。');
  const store=async work=>{try{return await work();}catch{fail(503,'學習資料庫暫時無法同步，請稍後重試；本機紀錄仍保留。');}};
  if(request.method==='GET')return json(await store(()=>syncStatus(env.DB,Object.keys(TOPICS))));
  const topicId=topic(url);
  if(!request.headers.get('Content-Type')?.startsWith('application/json'))fail(415,'請使用 JSON 同步內容。');
  let data;
  try{
   data=JSON.parse(await limitedText(request));
   if(data?.syncVersion!==1||data.topicId!==topicId)throw Error();
   const {records=[],drafts={},closed={}}=data;
   validateState({schemaVersion:1,topicId,records,drafts},topicId);
   validateNotes(data.notes??{},records,topicId);
   if(data.focus!==undefined){validateFocus(data.focus,topicId);validateRetests(data.retests??{},data.focus);}
   if(!closed||typeof closed!=='object'||Array.isArray(closed)||!Object.entries(closed).every(([day,hash])=>/^([1-9]|[12][0-9]|30)$/.test(day)&&/^[0-9a-f]{64}$/.test(hash)))throw Error();
   if(records.length+Object.keys(drafts).length>MAX_SYNC_ITEMS)throw Error();
  }catch(e){if(e instanceof Failure)throw e;fail(400,'同步內容無效，未寫入。');}
  const result=await store(()=>syncLearning(env.DB,topicId,data));
  return json({synced:true,...result});
 }
 function belongs(file,user,folderIds,topicId){
  assertPrivate(file);
  if(file.mimeType!=='application/json'||file.appProperties?.app!==user.app||file.appProperties?.owner!==user.sub||file.appProperties?.topic!==topicId||!file.parents?.some(p=>folderIds.includes(p)))fail(403,'這不是本帳戶與主題的學習備份。');
 }
 async function handle(request,env){
  const url=new URL(request.url);
  const space=url.searchParams.get('space');
  if(url.searchParams.getAll('space').length>1||space!==null&&space!=='verification')fail(400,'雲端空間參數無效。');
  if(request.method==='GET'&&url.pathname==='/config')return json({ready:!!(env.GOOGLE_CLIENT_ID&&env.ALLOWED_EMAIL),clientId:env.GOOGLE_CLIENT_ID||'',maxBytes:MAX_BYTES,schemaVersions:[1],reviewVersions:[1,2],studioVersions:[1],studioContentRevisions:[1,2,3,4],recordRestore:true,draftResume:false,deviceSessions:!space&&devicesEnabled(env),verificationSpace:true,storageSpace:space??'learning',receiptVersions:[2],receiptMaxBytes:RECEIPT_MAX_BYTES,d1Sync:!space&&!!env.DB,syncVersions:!space&&env.DB?[1]:[],attemptVersion:ATTEMPT_VERSION});
  if(!['GET','POST'].includes(request.method))fail(405,'不支援此操作。');
  if(!space&&url.pathname.startsWith('/device/'))return deviceRoute(request,env,url);
  const user=await auth(request,env);
  if(!space&&['/devices','/devices/history'].includes(url.pathname)&&request.method==='GET'){
   const origin=request.headers.get('Origin');
   const history=url.pathname==='/devices/history';
   if(!origin||!devicesEnabled(env)||!history&&url.search)fail(403,'裝置狀態不適用。');
   const query=history?historyQuery(Object.fromEntries(url.searchParams)):undefined;
   return sessionCall(env,{origin,action:'summary',sub:user.sub,query});
  }
  user.app=space==='verification'?VERIFY_APP:APP;
  if(url.pathname==='/sync')return syncRoute(request,env,url,space);
  if(url.pathname==='/verification-receipts'||url.pathname.startsWith('/verification-receipts/')){
   if(space!=='verification')fail(403,'驗證收據只可存取私人測試空間。');
   const run=url.searchParams.get('run');if(!validRun(run)||url.searchParams.getAll('run').length!==1)fail(400,'收據批次無效。');
   const match=url.pathname.match(/^\/verification-receipts\/([A-Za-z0-9_-]{1,200})$/);
   if(url.pathname!=='/verification-receipts'&&!match)fail(404,'找不到收據。');
   const fs=await folders(user,request.method==='POST'),folderIds=fs.map(f=>f.id);
   const belongsReceipt=f=>{assertPrivate(f);if(f.mimeType!=='application/json'||f.appProperties?.app!==VERIFY_APP||f.appProperties?.owner!==user.sub||f.appProperties?.kind!=='receipt'||f.appProperties?.run!==run||!f.parents?.some(p=>folderIds.includes(p)))fail(403,'這不是本帳戶與批次的驗證收據。');};
   const readReceipt=async f=>{belongsReceipt(f);if(Number(f.size)>RECEIPT_MAX_BYTES)fail(413,'驗證收據超過 256 KB。');const content=await limitedText(await api(user,'/files/'+f.id+'?alt=media'),RECEIPT_MAX_BYTES,'驗證收據超過 256 KB。');if(await digest(content)!==f.appProperties.sha256)fail(409,'驗證收據已被修改，請保留原檔。');let data;try{data=validateReceipt(JSON.parse(content));}catch{fail(409,'雲端驗證收據格式無效。');}if(data.run!==run||data.sessionId!==f.appProperties.session)fail(409,'收據批次或工作階段不一致。');return data;};
   if(match){if(request.method!=='GET')fail(405,'收據保留歷史，不能覆寫。');return json(await readReceipt(await metadata(user,match[1])));}
   if(!fs.length)return json({files:[],nextPageToken:null});
   const q=`trashed=false and 'me' in owners and (${folderIds.map(id=>`'${id}' in parents`).join(' or ')}) and ${prop('app',VERIFY_APP)} and ${prop('owner',user.sub)} and ${prop('kind','receipt')} and ${prop('run',run)}`;
   if(request.method==='GET'){const cursor=url.searchParams.get('cursor');if(cursor&&cursor.length>2048)fail(400,'分頁參數無效。');const data=await list(user,q,'id,name,createdTime,appProperties',cursor,'createdTime desc');return json({files:data.files.map(f=>({id:f.id,name:f.name,createdTime:f.createdTime,sessionId:f.appProperties.session,device:f.appProperties.device,restored:Number(f.appProperties.restored)||0,compared:Number(f.appProperties.compared)||0})),nextPageToken:data.nextPageToken??null});}
   if(!request.headers.get('Content-Type')?.startsWith('application/json'))fail(415,'請使用 JSON 收據。');
   let data;try{data=validateReceipt(JSON.parse(await limitedText(request,RECEIPT_MAX_BYTES,'驗證收據超過 256 KB。')));}catch(e){if(e instanceof Failure)throw e;fail(400,'驗證收據格式無效，未保存。');}if(data.run!==run)fail(400,'收據批次不一致。');
   const content=JSON.stringify(data),hash=await digest(content),existing=await list(user,q+' and '+prop('sha256',hash),'id');
   if(existing.files.length){const f=await metadata(user,existing.files[0].id);await readReceipt(f);return json({id:f.id,sha256:hash,duplicate:true});}
   const progress=receiptProgress(data),file={name:`cloud-verification-${run}-${data.sessionId}-${new Date().toISOString().replaceAll(':','-')}.json`,mimeType:'application/json',parents:[fs[0].id],appProperties:{app:VERIFY_APP,owner:user.sub,kind:'receipt',run,session:data.sessionId,device:data.device,sha256:hash,restored:String(progress.restored.length),compared:String(progress.compared.length)}};
   const boundary='receipt_'+crypto.randomUUID(),body=`--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(file)}\r\n--${boundary}\r\nContent-Type: application/json\r\n\r\n${content}\r\n--${boundary}--`;
   const r=await net('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id',{method:'POST',headers:{Authorization:'Bearer '+user.token,'Content-Type':'multipart/related; boundary='+boundary},body,signal:AbortSignal.timeout(30000)});
   if(!r.ok)fail(r.status===401?401:502,'收據尚未確認雲存成功，請重試補存；測試進度仍保留本機。');
   const saved=await r.json();await readReceipt(await metadata(user,saved.id));return json({id:saved.id,sha256:hash,duplicate:false},201);
  }
  if(url.pathname==='/session'&&request.method==='POST'){
   const fs=await folders(user,true);return json({folderUrl:'https://drive.google.com/drive/folders/'+fs[0].id});
  }
  if(url.pathname==='/snapshots'){
   const topicId=topic(url),fs=await folders(user,request.method==='POST'),folderIds=fs.map(f=>f.id);
   if(!fs.length)return json({files:[],nextPageToken:null});
   const parentQuery='('+folderIds.map(id=>`'${id}' in parents`).join(' or ')+')';
   const q=`trashed=false and 'me' in owners and ${parentQuery} and ${prop('app',user.app)} and ${prop('owner',user.sub)} and ${prop('topic',topicId)}`;
   if(request.method==='GET'){
    const cursor=url.searchParams.get('cursor');if(cursor&&cursor.length>2048)fail(400,'分頁參數無效。');
    const data=await list(user,q,'id,name,createdTime,size,appProperties',cursor,'createdTime desc');
    return json({files:data.files.map(f=>({id:f.id,createdTime:f.createdTime,recordCount:Number(f.appProperties?.recordCount)||0,draftCount:Number(f.appProperties?.draftCount)||0})),nextPageToken:data.nextPageToken??null});
   }
   if(!request.headers.get('Content-Type')?.startsWith('application/json'))fail(415,'請使用 JSON 備份。');
   let state;try{state=JSON.parse(await limitedText(request));validateState(state,topicId);}catch(e){if(e instanceof Failure)throw e;fail(400,'備份格式或作答內容無效。');}
   const content=JSON.stringify({schemaVersion:1,topicId,records:state.records,drafts:state.drafts}),hash=await digest(content);
   const existing=await list(user,q+' and '+prop('sha256',hash),'id');
   if(existing.files.length){const f=await metadata(user,existing.files[0].id);belongs(f,user,folderIds,topicId);const saved=await limitedText(await api(user,'/files/'+f.id+'?alt=media'));if(await digest(saved)!==hash)fail(409,'既有雲端版本已被修改，未視為備份成功；請保留原檔供檢查。');return json({id:f.id,duplicate:true,d1:await mirrorToD1(env,space,topicId,state,hash)});}
   const file={name:`${topicId}-${new Date().toISOString().replaceAll(':','-')}.json`,mimeType:'application/json',parents:[fs[0].id],appProperties:{app:user.app,owner:user.sub,topic:topicId,sha256:hash,recordCount:String(state.records.length),draftCount:String(Object.keys(state.drafts).length)}};
   const boundary='learning_'+crypto.randomUUID();
   const body=`--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(file)}\r\n--${boundary}\r\nContent-Type: application/json\r\n\r\n${content}\r\n--${boundary}--`;
   const r=await net('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id',{method:'POST',headers:{Authorization:'Bearer '+user.token,'Content-Type':'multipart/related; boundary='+boundary},body,signal:AbortSignal.timeout(30000)});
   if(!r.ok)fail(r.status===401?401:502,'雲端備份尚未確認成功，請重新連接或重試；本機紀錄仍保留。');
   const result=await r.json();const meta=await metadata(user,result.id);belongs(meta,user,folderIds,topicId);
   return json({id:result.id,duplicate:false,d1:await mirrorToD1(env,space,topicId,state,hash)},201);
  }
  const match=url.pathname.match(/^\/snapshots\/([a-zA-Z0-9_-]{1,200})$/);
  if(match&&request.method==='GET'){
   const topicId=topic(url),fs=await folders(user),file=await metadata(user,match[1]);belongs(file,user,fs.map(f=>f.id),topicId);
   if(Number(file.size)>MAX_BYTES)fail(413,'這份雲端備份超過上限，請從 Google Drive 下載。');
   const content=await limitedText(await api(user,'/files/'+match[1]+'?alt=media'));
   if(await digest(content)!==file.appProperties.sha256)fail(409,'雲端檔案已被修改，未載入；請保留原檔供檢查。');
   let state;try{state=validateState(JSON.parse(content),topicId);}catch{fail(409,'雲端備份內容無效，未載入。');}return json(state);
  }
  fail(404,'找不到此功能。');
 }
 return {async fetch(request,env){
  const origin=request.headers.get('Origin'),allowed=(env.ALLOWED_ORIGINS||'https://oxsum324.github.io').split(',');
  if(origin&&!allowed.includes(origin))return json({error:'不允許的網站來源。'},403);
  let response;
  try{response=request.method==='OPTIONS'?new Response(null,{status:204}):await handle(request,env);}catch(e){response=json({error:e instanceof Failure?e.message:'連線暫時失敗，請稍後重試；本機紀錄仍保留。'},e instanceof Failure?e.status:502);}
  if(origin){response.headers.set('Access-Control-Allow-Origin',origin);response.headers.set('Vary','Origin');}
  response.headers.set('Access-Control-Allow-Methods','GET, POST, OPTIONS');response.headers.set('Access-Control-Allow-Headers','Authorization, Content-Type, X-Requested-With');return response;
 }};
}
export default createWorker();
