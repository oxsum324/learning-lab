import {reasonFor,advice} from './drive-issues.js?v=0.73.0';
import {validateFocus,hasFocusWork} from './focus-records.js?v=0.73.0';
import {noteSync} from './sync-record.js?v=0.73.0';

// Only called with the folder returned by the account-restricted /session.
// Keep the same drive.file grant. These files never appear in /snapshots.
const problem=(reason,message)=>Object.assign(Error(message),{reason});
export async function driveIssue(response){
 const {status}=response;
 if(status===401)return 'auth';
 if(status===404)return 'missing';
 if(status===429)return 'limited';
 if(status===403){
  let code;
  try{code=(await response.json()).error?.errors?.[0]?.reason;}catch{}
  if(code==='storageQuotaExceeded')return 'quota';
  if(['rateLimitExceeded','userRateLimitExceeded','dailyLimitExceeded'].includes(code))return 'limited';
  return 'permission';
 }
 return status>=500?'service':'unknown';
}
const API='https://www.googleapis.com';
const MAX=4*1024*1024;
const fields='id,ownedByMe,trashed,mimeType,parents,permissions(type,role),appProperties,size,version';
const safeId=s=>typeof s==='string'&&/^[a-zA-Z0-9_-]{1,200}$/.test(s);
const privateFile=f=>{
 const p=f?.permissions;
 if(!f?.ownedByMe||f.trashed!==false||!Array.isArray(p)||p.length!==1||p[0].type!=='user'||p[0].role!=='owner'){
  throw problem('private','無法確認資料夾與進度檔僅限本人存取，已停止同步。請檢查 Drive 共用權限。');
 }
};
async function digest(s){
 const data=new TextEncoder().encode(s);
 if(data.length>MAX)throw problem('large','特訓與加練進度超過 4 MB，未同步。請保留完整 JSON。');
 const hash=await crypto.subtle.digest('SHA-256',data);
 return [...new Uint8Array(hash)].map(x=>x.toString(16).padStart(2,'0')).join('');
}

export function driveReplica({client,folderId,log,onMerge,verificationRun}){
 if(verificationRun!==undefined&&!/^[0-9a-f-]{36}$/.test(verificationRun))throw Error('驗證批次格式不符。');
 const APP=verificationRun?'learning-lab-focus-check-'+verificationRun:'learning-lab-focus-v1';
 const HISTORY=verificationRun?'learning-lab-verification-v1':'learning-lab-history-v1';
 if(!safeId(folderId))throw problem('invalid','私人資料夾編號無效。');
 const topic=log.book().topicId,device=log.browserId(),generation=client.generation;
 const controller=new AbortController(),cache=new Map();
 const check=()=>{
  if(controller.signal.aborted||generation!==client.generation||!client.connected())throw problem('auth','Google 連線已變更或過期，請重新連接。');
 };
 async function request(path,{method='GET',body,type,media=false}={}){
  check();
  const response=await client.fetcher(API+path,{
   method,body,headers:{Authorization:'Bearer '+client.token,...(type?{'Content-Type':type}:{})},
   credentials:'omit',cache:'no-store',redirect:'error',
   signal:AbortSignal.any([controller.signal,AbortSignal.timeout(30000)])
  });
  check();
  if(!response.ok){
   if(response.status===401){client.disconnect();throw problem('auth','Google 授權已失效，請重新連接。');}
   throw problem(await driveIssue(response),'Google Drive 暫時無法同步（'+response.status+'）。請確認授權、連線及可用空間。');
  }
  if(media&&Number(response.headers.get('content-length'))>MAX)throw problem('large','雲端進度檔過大，未載入。');
  let data;
  if(media){
   const reader=response.body.getReader(),decoder=new TextDecoder();
   let size=0;
   data='';
   for(;;){
    const {done,value}=await reader.read();
    if(done)break;
    size+=value.byteLength;
    if(size>MAX){await reader.cancel();throw problem('large','雲端進度檔過大，未載入。');}
    data+=decoder.decode(value,{stream:true});
   }
   data+=decoder.decode();
  }else data=await response.json();
  check();
  return data;
 }
 async function folder(){
  const f=await request('/drive/v3/files/'+folderId+'?fields='+fields);
  privateFile(f);
  if(f.id!==folderId||f.mimeType!=='application/vnd.google-apps.folder'||f.appProperties?.app!==HISTORY){
   throw problem('invalid','無法確認私人學習歷史資料夾。');
  }
 }
 function inspect(file){
  privateFile(file);
  const a=file.appProperties;
  if(!safeId(file.id)||file.mimeType!=='application/json'||!file.parents?.includes(folderId)||
    a?.app!==APP||a.topic!==topic||!safeId(a.device)||!/^[a-f0-9]{64}$/.test(a.sha256)||!(Number(file.size)<=MAX)){
   throw problem('invalid','私人進度檔來源或格式異常，未合併。');
  }
  return a;
 }
 async function metadata(id){
  if(!safeId(id))throw problem('invalid','進度檔編號無效。');
  const f=await request('/drive/v3/files/'+id+'?fields='+fields);
  if(f.id!==id)throw problem('invalid','Drive 進度檔編號不符。');
  inspect(f);
  return f;
 }
 async function list(){
  const q="trashed=false and 'me' in owners and '"+folderId+"' in parents and "+
   "appProperties has { key='app' and value='"+APP+"' } and appProperties has { key='topic' and value='"+topic+"' }";
  const params=new URLSearchParams({q,spaces:'drive',pageSize:'100',fields:'nextPageToken,incompleteSearch,files('+fields+')'});
  const files=[];
  let page;
  do{
   page=await request('/drive/v3/files?'+params);
   if(page.incompleteSearch||!Array.isArray(page.files))throw problem('service','Drive 清單不完整，已暫停同步。');
   for(const f of page.files){
    if(!f.permissions)files.push(await metadata(f.id));
    else{inspect(f);files.push(f);}
   }
   if(page.nextPageToken){
    if(params.get('pageToken')===page.nextPageToken)throw problem('service','Drive 分頁重複，請重試。');
    params.set('pageToken',page.nextPageToken);
   }
  }while(page.nextPageToken);
  return files;
 }
 async function read(file){
  const a=inspect(file);
  const cached=cache.get(file.id);
  if(file.version&&cached?.version===file.version&&cached.hash===a.sha256)return cached.book;
  const raw=await request('/drive/v3/files/'+file.id+'?alt=media',{media:true});
  if(await digest(raw)!==a.sha256)throw problem('changed','Drive 進度檔已變動，未覆寫。請稍後重新同步。');
  let book;
  try{book=validateFocus(JSON.parse(raw),topic);}
  catch{throw problem('invalid','Drive 特訓與加練紀錄格式無效，保留本機原稿。');}
  cache.set(file.id,{version:file.version,hash:a.sha256,book});
  return book;
 }
 async function upload(mine,raw,sha256){
  // Never overwrite a replica belonging to a different browser.
  await folder();
  if(mine){
   const assertBase=current=>{
    const props=inspect(current);
    if(current.id!==mine.id||props.device!==device||props.sha256!==mine.appProperties.sha256){
     throw problem('changed','雲端已有其他版本，請再同步一次。');
    }
   };
   const current=await metadata(mine.id);
   assertBase(current);
   // Drive's version also changes for metadata-only updates. Never rely on
   // appProperties alone: re-read the bytes without the cache, then check
   // ownership, sharing, device and digest again immediately before PATCH.
   if(!mine.version||current.version!==mine.version){
    cache.delete(mine.id);
    await read(current);
    assertBase(await metadata(mine.id));
   }
  }
  const meta={appProperties:{app:APP,topic,device,sha256}};
  if(!mine)Object.assign(meta,{name:(verificationRun?'同步驗證-'+verificationRun.slice(0,8)+'-':'特訓與加練-')+topic+'-'+device.slice(0,8)+'.json',mimeType:'application/json',parents:[folderId]});
  const boundary='focus_'+crypto.randomUUID();
  const body=['--'+boundary,'Content-Type: application/json; charset=UTF-8','',JSON.stringify(meta),
   '--'+boundary,'Content-Type: application/json; charset=UTF-8','',raw,'--'+boundary+'--',''].join('\r\n');
  const result=await request('/upload/drive/v3/files'+(mine?'/'+mine.id:'')+'?uploadType=multipart&fields=id',
   {method:mine?'PATCH':'POST',type:'multipart/related; boundary='+boundary,body});
  const saved=await metadata(result.id);
  const props=inspect(saved);
  if((mine&&saved.id!==mine.id)||props.device!==device||props.sha256!==sha256)throw problem('changed','未能確認雲端進度，請重試。');
  cache.delete(saved.id);
  await read(saved);
 }
 async function exchange(){
  check();
  await folder();
  const files=await list(),books=[];
  let mine;
  for(const f of files){
   books.push(await read(f));
   if(f.appProperties.device===device&&(!mine||f.id<mine.id))mine=f;
  }
  check();
  if(log.syncMerge(books))onMerge();
  const book=log.book(),raw=JSON.stringify(book);
  if(hasFocusWork(book)){
   const hash=await digest(raw);
   if(mine?mine.appProperties.sha256!==hash:!files.some(f=>f.appProperties.sha256===hash)){
    await upload(mine,raw,hash);
   }
  }
  check();
  return {changed:raw!==JSON.stringify(log.book()),conflicts:book.items.filter(r=>r.others?.length).length};
 }
 return {
  run(){
   const locks=globalThis.navigator?.locks;
   return locks?locks.request(log.key+':sync',{signal:controller.signal},exchange):exchange();
  },
  stop(){controller.abort();cache.clear();}
 };
}

// One active exchange at a time. An edit arriving during upload schedules
// another pass, even when the old upload completes successfully.
export function mountFocusSync({client,log,onMerge,controls}){
 const manual=document.getElementById('focus-sync-now');
 const outputs=document.querySelectorAll('[data-focus-sync]');
 let replica=null,timer=null,active=false,dirty=false,again=false,inFlight;
 let notify=()=>{};
 const show=(text,warning=false)=>{
  for(const el of outputs){
   el.textContent=text;
   el.classList.toggle('warning',warning);
  }
  manual.disabled=active||!replica||!client.connected();
 };
 function stop(message='特訓與加練目前只存本機。',warning=false){
  clearTimeout(timer);
  replica?.stop();replica=null;
  dirty=active=again=false;
  show(message,warning);
 }
 function expired(){
  stop('Google 授權已過期，特訓與加練請重新連接同步。',true);
  controls();
 }
 function run(){
  if(active){again=true;return inFlight;}
  inFlight=exchange();
  return inFlight;
 }
 async function exchange(){
  if(!replica)return;
  if(!client.connected())return expired();
  clearTimeout(timer);
  const current=replica,taken=Date.now();
  active=true;
  show('特訓與加練同步中，請保持本頁開啟…');
  try{
   const result=await current.run();
   if(current!==replica)return;
   again=again||result.changed;
   dirty=again;
   const message=result.conflicts?result.conflicts+' 小題有多份草稿，請到「作答與重練」選擇。':'';
   show(dirty?'本機有新輸入，準備再同步。':'特訓與加練已同步 · '+new Date().toLocaleTimeString('zh-TW')+'　'+message,!!message);
   if(!dirty){
    noteSync(log.book().topicId,'practice',taken);
    notify(result.conflicts?'conflict':'synced');
   }
   return !dirty;
  }catch(e){
   if(current!==replica)return;
   const reason=reasonFor(e,navigator.onLine);
   notify('failed',reason);
   if(!client.connected())return expired();
   show('特訓與加練尚未同步。'+advice(reason),true);
  }finally{
   if(current===replica){
    active=false;
    manual.disabled=!client.connected();
    if(again){again=false;timer=setTimeout(run,500);}
   }
  }
 }
 function changed(immediate){
  if(!replica)return;
  if(!client.connected())return expired();
  dirty=true;
  if(active)again=true;
  show('新作答待同步，請保持本頁開啟。');
  clearTimeout(timer);
  timer=setTimeout(run,immediate?0:1600);
 }
 log.subscribe(changed);
 manual.onclick=run;
 window.addEventListener('online',run);
 window.addEventListener('storage',e=>{if(e.key===log.key)changed(false);});
 window.addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue='';}});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden||dirty)void run();});
 setInterval(()=>{if(replica&&!document.hidden&&!active)void run();},60000);
 return {
  stop,
  onResult(callback){notify=callback;},
  async confirm(){
   const current=replica;
   if(!current)return false;
   let ok=await (active?inFlight:run());
   // A merge or edit during the first pass can queue another upload.
   if(current===replica&&ok===false)ok=await (active?inFlight:run());
   return ok===true&&current===replica&&!dirty&&client.connected();
  },
  async flush(){
   if(!replica||!dirty)return;
   if(active)await inFlight;
   if(dirty)await run();
  },
  connect(folderId){
   stop();
   replica=driveReplica({client,folderId,log,onMerge});
   dirty=hasFocusWork(log.book());
   void run();
  }
 };
}
