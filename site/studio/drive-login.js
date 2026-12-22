import {reasonFor,retention,activityName,deviceNames} from './drive-issues.js?v=0.59.4';
import {activityAlerts} from './drive-notify.js?v=0.59.4';
import {mountDeviceStatus} from './device-status.js?v=0.59.4';
import {browserKind,mountBrowserWeek} from './browser-week.js?v=0.59.4';

// One explicitly trusted browser, shared across subjects and both entries.
// Never include this database in a progress backup. A non-extractable key
// protects data at rest, but does not isolate scripts on the same origin.
const DB='learning-lab-private-login-v1';
const SLOT='active';
const encoder=new TextEncoder();

async function transaction(mode,action){
 const db=await new Promise((resolve,reject)=>{
  const open=indexedDB.open(DB,1);
  open.onupgradeneeded=()=>open.result.createObjectStore('credentials');
  open.onsuccess=()=>resolve(open.result);
  open.onerror=()=>reject(open.error);
  open.onblocked=()=>reject(Error('無法使用此瀏覽器的裝置儲存空間。'));
 });
 try{
  return await new Promise((resolve,reject)=>{
   const tx=db.transaction('credentials',mode);
   const store=tx.objectStore('credentials');
   const read=store.get(SLOT);
   let result;
   read.onsuccess=()=>{result=action(store,read.result);};
   tx.oncomplete=()=>resolve(result);
   tx.onabort=()=>reject(tx.error??Error('裝置儲存失敗。'));
  });
 }finally{db.close();}
}

export function deviceVault(clientId){
 const additionalData=encoder.encode(DB+'|'+clientId);
 return {
  async read(){
   const record=await transaction('readonly',(_,value)=>value);
   if(!record)return null;
   const {key,iv,body,id,week}=record;
   const raw=await crypto.subtle.decrypt({name:'AES-GCM',iv,additionalData},key,body);
   const value=JSON.parse(new TextDecoder().decode(raw));
   if(!['device','short'].includes(value.kind)||typeof value.secret!=='string'||!Number.isSafeInteger(value.until))throw Error('裝置紀錄格式無效。');
   return {...value,id,week};
  },
  async save({kind,secret,until,deviceSince},expected){
   const key=await crypto.subtle.generateKey({name:'AES-GCM',length:256},false,['encrypt','decrypt']);
   const iv=crypto.getRandomValues(new Uint8Array(12)),id=expected??crypto.randomUUID();
   const raw=encoder.encode(JSON.stringify({kind,secret,until}));
   const body=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData},key,raw);
   return transaction('readwrite',(store,old)=>{
    if(expected&&old?.id!==expected)return null;
    const week=expected&&old.week?.since===deviceSince?old.week:
     Number.isSafeInteger(deviceSince)?{since:deviceSince}:undefined;
    store.put({key,iv,body,id,week,outbox:expected?old.outbox:undefined},SLOT);
    return {kind,secret,until,id,week};
   });
  },
  async remove(id){
   return transaction('readwrite',(store,old)=>{
    if(id&&old?.id!==id)return false;
    store.delete(SLOT);
    return true;
   });
  }
 };
}

export async function deviceRequest(client,action,body){
 const response=await client.fetcher(client.endpoint+'/device/'+action,{
  method:'POST',credentials:'omit',cache:'no-store',redirect:'error',
  headers:{'Content-Type':'application/json','X-Requested-With':'XMLHttpRequest'},
  // Let a small, already approved subscription finish if Android closes the tab.
  keepalive:action==='push',body:JSON.stringify(body),signal:AbortSignal.timeout(30000)
 });
 if(!response.ok){
  const e=Error(response.status===401||response.status===403?'授權失效，請重新連接 Google。':'裝置服務暫時無法連接，請稍後重試。');
  e.status=response.status;
  throw e;
 }
 const result=await response.json();
 if(['link','resume'].includes(action)&&(!result.access_token||!(Number(result.expires_in)>60)||!Number.isFinite(Number(result.expires_in))))throw Error('裝置授權回應不完整。');
 return result;
}

export function describeCheck(check){
 if(!Number.isSafeInteger(check?.due))return '';
 const date=new Date(check.due).toLocaleString('zh-TW');
 if(check.outcome==='passed')return '七天雲端驗證已通過。';
 if(check.outcome==='failed')return '七天雲端驗證未通過，請確認雲端授權及連線。';
 if(check.outcome==='unavailable')return '七天雲端驗證未完成，請確認原授權及排程。';
 if(check.phase==='final'&&check.attempt>0)return '七天雲端驗證執行中，正在等候結果或重試。';
 const preflight=check.probe==='passed'?'預演已通過。':check.probe==='failed'?'預演未通過。':
  check.phase==='probe'?'正在預演雲端驗證。':'';
 return preflight+'七天雲端驗證排定於 '+date+'。';
}

// Session restoration is independent of the popup library. A reload does
// not request new Google consent or open a window without a user gesture.
export function mountDriveLogin({client,status,history,sync,controls,reset}){
 const $=id=>document.getElementById(id),remember=$('drive-remember'),note=$('drive-login-note');
 const connect=$('cloud-connect'),disconnect=$('cloud-disconnect'),retry=$('cloud-retry');
 const channel=typeof BroadcastChannel==='function'?new BroadcastChannel(DB):null;
 let pendingPopup,popupKeep=false,config,vault,saved,shortClient,codeClient,checking=false,busy=false,epoch=0,renewal,invalid=false;
 const panel=$('drive-check'),verify=$('drive-check-start'),reportLine=$('drive-check-result');
 const kind=browserKind(navigator);
 const delivery=new URL(location.href).searchParams.get('delivery')==='1';
 let guide=delivery;
 // Tell a checked box apart from a completed server login, even when
 // the device status panel is still hidden.
 const progress=document.createElement('small');
 progress.setAttribute('role','status');note.after(progress);
 function showLoginStage(){
  progress.hidden=!delivery||saved?.kind==='device'&&client.connected();
  if(progress.hidden)return;
  const state=invalid?'無法讀取裝置儲存空間':busy?'正在驗證裝置登入':checking?'正在檢查連線':
   saved?.kind==='device'?'裝置尚未恢復連線':saved?'只有短效登入，請按「啟用自動續期」':
   !codeClient?'尚未載入裝置登入，請在一般瀏覽器開啟並檢查連線':
   remember.checked?'已勾選，尚未完成裝置登入。請按「'+connect.textContent+'」':
   client.connected()?'僅本頁連線，請勾選保持登入再重新連接':'尚未登入，請勾選保持登入並連接 Google';
  const permission={granted:'允許',denied:'封鎖',default:'詢問'}[window.Notification?.permission]||'不支援';
  progress.textContent=deviceNames[kind]+' · 網站通知'+permission+' · '+state+'。';
 }
 remember.addEventListener('change',()=>{paint();});
 window.addEventListener('focus',showLoginStage);
 const alerts=activityAlerts();
 const alert=(type,reason)=>alerts.show('local-'+type,activityName(type),reason);
 // An offline observation belongs only to the login which made it. Queue
 // compact categories, never credentials, upstream responses or drafts.
 function defer(activity,reason,id=saved?.id){
  if(!id)return;
  const at=Date.now(),request=crypto.randomUUID();
  void transaction('readwrite',(store,record)=>{
   if(record?.id!==id)return;
   const outbox=(record.outbox??[]).filter(row=>row.at>at-retention);
   outbox.push({activity,at,reason,request,topic:client.topicId});
   store.put({...record,outbox},SLOT);
  }).catch(()=>{});
 }
 let draining=false;
 async function flushDeferred(){
  if(draining||saved?.kind!=='device'||!client.connected())return;
  draining=true;
  const {id,secret}=saved;
  try{
   const rows=await transaction('readonly',(_,record)=>record?.id===id?record.outbox:[]);
   for(const row of rows??[]){
    if(saved?.id!==id)return;
    if(row.at>Date.now()-retention)await deviceRequest(client,'delayed',{handle:secret,...row});
    await transaction('readwrite',(store,record)=>{
     if(record?.id!==id)return;
     store.put({...record,outbox:record.outbox?.filter(x=>x.request!==row.request)},SLOT);
    });
   }
  }catch{}finally{draining=false;}
 }
 const devicesPanel=mountDeviceStatus({client,alerts,onUnsent:reason=>defer('sync',reason),
  request:(action,body)=>{
   if(saved?.kind==='device')return deviceRequest(client,action,{handle:saved.secret,...body});
   if(action==='history')return client.request('/devices/history?'+new URLSearchParams(body));
   if(action==='status')return client.request('/devices');
   throw Error('請先保持登入。');
  }});
 function syncResult(outcome,reason){
  alert('sync',reason);
  devicesPanel.send({event:'sync',topic:client.topicId,outcome,reason});
  if(outcome!=='failed')void flushDeferred();
 }
 sync?.onResult(syncResult);
 const week=mountBrowserWeek({client,sync,report:outcome=>devicesPanel.send({event:'week',outcome}),update:(id,change)=>transaction('readwrite',(store,record)=>{
  if(record?.id!==id)return;
  const value=change(record.week);
  store.put({...record,week:value},SLOT);
  if(saved?.id===id)saved.week=value;
  return value;
 })});
 let verifying=false;
 function updateCheck(){
  panel.hidden=!config?.deviceSessions;
  verify.disabled=busy||verifying||saved?.kind!=='device'||!client.connected();
 }
 verify.onclick=async()=>{
  if(verify.disabled||verifying)return;
  verifying=true;
  updateCheck();
  const progress=text=>{reportLine.textContent=text;};
  try{
   const {verifyDriveRenewal}=await import('./drive-check.js?v=0.59.4');
   const receipt=await verifyDriveRenewal(client,async()=>{
    if(!saved||saved.kind!=='device'||busy)return false;
    const stored=await vault.read();
    if(!stored||stored.kind!=='device'||stored.id!==saved?.id)return false;
    saved=stored;
    return resume(true,false,false);
   },progress);
   const a=document.createElement('a');
   a.href=URL.createObjectURL(new Blob([JSON.stringify(receipt,null,2)],{type:'application/json'}));
   a.download='learning-lab-renewal-'+Date.now()+'.json';
   a.click();
   setTimeout(()=>URL.revokeObjectURL(a.href),30000);
  }catch(e){
   progress('驗證未通過。'+(e instanceof TypeError?'請確認連線後再試。':e.message));
  }finally{verifying=false;updateCheck();}
 };
 const message=text=>{note.textContent=text;};
 function devices(){
  const persistent=config?.deviceSessions&&!!codeClient;
  return persistent?'這台裝置閒置 30 天後須重新登入。Google 授權失效時也須重連。':
   '目前可保持到 Google 短效授權到期，換科及重新整理會自動接續。';
 }
 function paint(){
  updateCheck();
  const upgrade=saved?.kind==='short'&&!!codeClient;
  connect.disabled=busy||!shortClient||!!(saved&&client.connected()&&!upgrade);
  connect.textContent=upgrade?'啟用自動續期':client.connected()?(saved?'已連接 Google':'重新連接 Google'):'連接 Google';
  disconnect.hidden=!client.token&&!saved&&!invalid;
  disconnect.textContent=saved||invalid?'登出並忘記這台裝置':'中斷本頁連線';
  remember.disabled=checking||busy||!!saved||invalid;
  showLoginStage();
  retry.hidden=!!shortClient&&!invalid&&(!saved||client.connected());
  retry.disabled=checking||busy;
  controls();
 }
 function clearPage(){
  devicesPanel.stop();
  clearTimeout(renewal);
  sync?.stop();
  client.disconnect();
  reset();
 }
 function schedule(delay,retryOpening=false){
  clearTimeout(renewal);
  if(saved)renewal=setTimeout(()=>void resume(true,retryOpening),Math.max(1000,delay));
 }
 function report(grant){
  if(saved?.kind==='device'){
   if(grant)week.plan(grant,saved.week);
   const since=grant?.renewalSince,deadline=grant?.renewalDeadline;
   const date=ms=>new Date(ms).toLocaleString('zh-TW');
   const issued=Number.isSafeInteger(since)?'續期授權取得於 '+date(since)+'。':'';
   const limit=Number.isSafeInteger(deadline)?'Google 授權期限為 '+date(deadline)+'。':'';
   message('已記住這台裝置，登入會自動續期。'+issued+limit+'閒置 30 天或 Google 授權失效時須重新連接。'+describeCheck(grant?.renewalCheck));
   schedule(client.expires-Date.now()-120000);
  }else if(saved){
   message('已記住至 '+new Date(saved.until).toLocaleString('zh-TW')+'，到期後須重新連接 Google。'+(codeClient?'背景推播需按「啟用自動續期」。':''));
   if(guide&&codeClient){guide=false;connect.scrollIntoView({block:'center'});}
   schedule(saved.until-Date.now());
  }else if(!invalid){
   message(delivery&&config?.deviceSessions&&codeClient?
    '要在這台裝置收到推播，請勾選「在這台私人裝置保持登入」，連接同一個 Google 帳戶，再按「開啟失敗推播」。':
    client.connected()?'本次連線僅限這個頁面。':devices());
   if(guide&&codeClient){guide=false;remember.scrollIntoView({block:'center'});}
  }
 }
 function resetLocal(){
  epoch++;busy=false;
  clearPage();saved=null;invalid=false;week.reset();alerts.reset();
  remember.checked=false;paint();report();
 }
 function signedOut(){
  resetLocal();
  status('這台裝置已登出。學習進度仍保留在本機與私人 Drive。');
 }
 if(channel)channel.onmessage=e=>{
  if(e.data==='logout')signedOut();
 };
 async function logout(){
  const old=saved;
  resetLocal();
  busy=true;paint();
  let removed=true;
  try{await vault?.remove();}catch{removed=false;invalid=true;}
  channel?.postMessage('logout');
  let remote=true;
  if(old?.kind==='device'){
   try{await deviceRequest(client,'logout',{handle:old.secret});}catch(e){remote=e.status===401;}
  }
  busy=false;paint();
  if(!removed)status('此頁已中斷，但未能清除裝置登入。請清除網站資料或撤銷 Google 授權。',true);
  else if(!remote)status('本機已忘記這台裝置。未能確認後端登出，請至 Google 帳戶檢查授權。',true);
  else status('這台裝置已登出。學習進度仍保留在本機與私人 Drive。');
 }
 disconnect.onclick=logout;

 async function activate(grant,ticket,restoring,keep){
  if(ticket!==epoch)return;
  const continuing=restoring&&client.connected()&&saved?.kind==='device';
  if(continuing){
   // Already verified on the server for this device and account. Preserve
   // the active replica, unsent edits and in-flight request generation.
   client.token=grant.access_token;
   client.expires=Date.now()+(Number(grant.expires_in)-60)*1000;
  }else{
   clearPage();
   client.setToken(grant.access_token,grant.expires_in);
   if(restoring&&saved?.kind==='short')client.expires=saved.until;
   status('正在確認私人資料夾…');
   const session=await client.session();
   if(ticket!==epoch)return;
   if(!/^https:\/\/drive\.google\.com\/drive\/folders\/[A-Za-z0-9_-]+$/.test(session.folderUrl))throw Error('雲端資料夾網址無效。');
   $('cloud-folder').href=session.folderUrl;$('cloud-folder').hidden=false;
  }
  let failed=false;
  if(keep&&(!restoring||saved?.kind==='device')){
   const entry=(grant.handle||restoring)?
    {kind:'device',secret:grant.handle||saved.secret,until:grant.until,deviceSince:grant.deviceSince}:
    {kind:'short',secret:grant.access_token,until:client.expires};
   let stored;
   try{stored=await vault.save(entry,restoring?saved.id:undefined);}
   catch{failed=true;}
   if(ticket!==epoch){
    if(stored)await vault.remove(stored.id);
    return;
   }
   if(!failed&&!stored){signedOut();return;}
   if(stored)saved=stored;
   if(failed&&grant.handle)void deviceRequest(client,'logout',{handle:grant.handle}).catch(()=>{});
  }
  if(config.deviceSessions)devicesPanel.start(saved?.kind==='device',saved?.week?.passed);
  if(!continuing){
   status(restoring?'已自動連接私人 Google Drive。':'私人雲端已連接。一般課程於提交時備份。');
   sync?.connect($('cloud-folder').href.split('/').at(-1));
   void history();
  }
  report(grant);
  if(failed)message('無法記住登入，請確認瀏覽器允許網站儲存。本頁連線仍有效。');
 }
 async function attempt(getGrant,restoring,keep,opening=false,automatic=false){
  if(busy)return;
  busy=true;const ticket=++epoch;paint();
  let grant;
  const tracking=automatic&&restoring&&saved?.kind==='device';
  try{
   grant=await getGrant();
   if(tracking&&ticket===epoch)alert('auto');
   await activate(grant,ticket,restoring,keep);
   const ok=ticket===epoch&&client.connected()&&saved?.kind==='device';
   if(ok&&opening&&restoring){
    const id=saved.id;
    void week.opened(grant,id,()=>ticket===epoch&&saved?.id===id);
   }
   return ok;
  }
  catch(e){
   if(ticket!==epoch)return;
   const denied=e.status===401||e.status===403;
   if(tracking){
    const reason=reasonFor(e,navigator.onLine);
    alert(grant?'sync':'auto',reason);
    if(grant){
     const {secret,id}=saved;
     void deviceRequest(client,'status',{handle:secret,event:'sync',topic:client.topicId,outcome:'failed',reason})
      .catch(()=>defer('sync',reason,id));
    }else if(!e.status)defer('auto',reason);
   }
   if(!client.connected()||!restoring||denied||saved?.kind==='short'||$('cloud-folder').hidden)clearPage();
   if(restoring&&saved?.kind==='device'&&(opening||denied))week.interrupted(denied);
   if(restoring&&denied&&saved){
    try{await vault.remove(saved.id);}catch{invalid=true;}
    if(ticket!==epoch)return;
    saved=null;remember.checked=false;
    message('登入已到期，請再次連接 Google。');
   }else if(saved)schedule(30000,opening);
   status(denied?'授權失效或帳戶不符，請重新連接 Google。':'雲端連線暫時失敗，本機紀錄仍保留。'+(saved?'稍後會自動重試。':''),true);
  }finally{if(ticket===epoch){busy=false;paint();}}
 }
 async function resume(force=false,opening=false,automatic=true){
  if(!saved||busy)return;
  if(saved.until<=Date.now()){
   const {id,kind}=saved;
   resetLocal();
   if(kind==='device'){week.interrupted(true);alert('auto','auth');}
   message('已到授權期限，請重新連接 Google。');
   status('登入已到期，本機紀錄仍保留。',true);
   try{await vault.remove(id);}catch{invalid=true;paint();}
   return;
  }
  if(client.connected()&&(!force||saved.kind==='short')&&client.expires>Date.now()+120000)return;
  if(saved.kind==='short'&&client.connected())return;
  if(saved.kind==='device'&&!config.deviceSessions){
   week.interrupted();
   if(automatic){alert('auto','settings');defer('auto','settings');}
   message('裝置續期服務暫時未啟用，請稍後再試。');paint();return;
  }
  return attempt(()=>saved.kind==='short'?{access_token:saved.secret,expires_in:Math.ceil((saved.until-Date.now())/1000)+60}:
   deviceRequest(client,'resume',{handle:saved.secret,kind,automatic}),true,true,opening,automatic);
 }
 async function popup(){
  if(!globalThis.google?.accounts?.oauth2)await new Promise((resolve,reject)=>{
   const script=document.createElement('script');
   script.src='https://accounts.google.com/gsi/client';script.async=true;
   script.onload=resolve;script.onerror=()=>{script.remove();reject(Error('Google 登入元件未載入，請重新檢查雲端設定。'));};
   document.head.append(script);
  });
  const failure=()=>status('Google 授權未完成，請重試。',true);
  const options={client_id:config.clientId,scope:'openid email https://www.googleapis.com/auth/drive.file',include_granted_scopes:false,error_callback:failure};
  const oauth=google.accounts.oauth2;
  shortClient=oauth.initTokenClient({...options,callback:r=>{
   if(pendingPopup!==epoch)return;
   if(r.error||!r.access_token)return failure();
   void attempt(()=>r,false,popupKeep);
  }});
  if(config.deviceSessions&&oauth.initCodeClient)codeClient=oauth.initCodeClient({...options,ux_mode:'popup',select_account:true,callback:r=>{
   if(pendingPopup!==epoch)return;
   if(r.error||!r.code)return failure();
   void attempt(()=>deviceRequest(client,'link',{code:r.code,kind}),false,true);
  }});
  connect.onclick=()=>{
   pendingPopup=epoch;popupKeep=remember.checked;
   if(popupKeep&&codeClient)codeClient.requestCode();
   else shortClient.requestAccessToken({prompt:'select_account'});
  };
 }
 async function setup(){
  if(checking||busy)return;
  checking=true;paint();
  try{
   if(!client.connected())status('正在確認雲端設定…',false,'確認雲端狀態中');
   const response=await client.fetcher(client.endpoint+'/config',{cache:'no-store',credentials:'omit',signal:AbortSignal.timeout(15000)});
   if(!response.ok)throw Error('雲端設定無法讀取。');
   config=await response.json();
   if(!config.ready||!config.clientId)throw Error('雲端尚未啟用。');
   vault=deviceVault(config.clientId);
   if(!client.connected()){
    const ticket=epoch;
    let existing;
    try{existing=await vault.read();invalid=false;}
    catch{invalid=true;message('無法讀取裝置登入。可改用單次連線，或先登出清除舊設定。');}
    if(ticket!==epoch)return;
    saved=existing;if(saved)remember.checked=true;
    if(saved?.kind==='device')week.plan({deviceSince:saved.week?.since??saved.until-30*86400000},saved.week);
    if(saved)await resume(true,true);
    else status('尚未連接 Google，紀錄仍只存瀏覽器。');
   }
   if(!shortClient)await popup();
   if(!invalid&&(!saved||saved.kind==='short'))report();
  }catch(e){
   if(!client.connected()){
    status('未能完成 Google 連線設定，請檢查網路後重試。',true);
    // An offline start can fail before we know the OAuth client ID. Display
    // only the stored schedule. Never treat local metadata as a renewal.
    if(!config?.ready){
     const pending=await transaction('readonly',(_,record)=>record?.week&&{...record.week,id:record.id}).catch(()=>null);
     if(pending){
      week.plan({deviceSince:pending.since},pending);week.interrupted();
      const reason=reasonFor(e,navigator.onLine);
      alert('auto',reason==='unknown'?'settings':reason);
      defer('auto',reason==='unknown'?'settings':reason,pending.id);
     }
    }
   }
  }finally{checking=false;paint();}
 }
 retry.onclick=setup;
 async function wake(){
  if(!config?.ready||!config?.clientId||!config.deviceSessions&&saved?.kind==='device')return setup();
  if(!saved||busy)return;
  const ticket=epoch;
  try{
   const stored=await vault.read();
   if(ticket!==epoch)return;
   if(!stored||stored.id!==saved.id)return signedOut();
   saved=stored;
   if(saved.week?.passed)week.plan({deviceSince:saved.week.since},saved.week);
  }catch{
   if(ticket!==epoch)return;
   resetLocal();invalid=true;paint();
   message('無法驗證本機登入，已停止同步。請先清除舊登入設定。');
   return;
  }
  return resume(week.wantsOpen(),true);
 }
 window.addEventListener('online',wake);
 window.addEventListener('pageshow',e=>{if(e.persisted)wake();});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)wake();});
 void setup();
}
