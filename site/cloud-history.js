import {mountDriveLogin} from './studio/drive-login.js?v=0.72.0';
import {mountFocusSync} from './studio/focus-drive.js?v=0.72.0';
import {mountMirrorSync} from './mirror-sync.js?v=0.72.0';
import {validateState,mergeStates} from './core.js?v=0.72.0';
import {noteSync} from './studio/sync-record.js?v=0.72.0';

// Public service address only. Access tokens never enter localStorage or exports.
export const CLOUD_ENDPOINT='https://learning-lab-history.oxsum324-learning.workers.dev';
export function mergeCloudRecords(local,remote){
 validateState(remote,local.topicId);
 return mergeStates(local,{schemaVersion:1,topicId:remote.topicId,records:remote.records,drafts:{}});
}
export class CloudHistory {
 constructor({endpoint,topicId,fetcher=(...args)=>fetch(...args)}){this.endpoint=endpoint;this.topicId=topicId;this.fetcher=fetcher;this.token=null;this.expires=0;this.generation=0;this.queue=Promise.resolve();}
 connected(){return !!this.token&&Date.now()<this.expires;}
 setToken(token,seconds){this.generation++;this.token=token;this.expires=Date.now()+Math.max(0,Number(seconds)-60)*1000;}
 disconnect(){this.generation++;this.token=null;this.expires=0;}
 async request(path,{method='GET',data,keepalive}={}){
  if(!this.connected()){this.disconnect();throw Error('Google 尚未連線或授權已過期，請重新連接；紀錄仍在本機。');}
  const generation=this.generation;
  const response=await this.fetcher(this.endpoint+path,{method,headers:{Authorization:'Bearer '+this.token,...(data?{'Content-Type':'application/json'}:{})},body:data?JSON.stringify(data):undefined,...(keepalive?{keepalive}:{}),cache:'no-store',credentials:'omit',signal:AbortSignal.timeout(60000)});
  const result=await response.json();
  if(generation!==this.generation)throw Error('Google 連線已變更，請重試。');
  if(!response.ok){if(response.status===401)this.disconnect();const error=Error(result.error||'雲端存取失敗，請稍後重試。');error.status=response.status;throw error;}return result;
 }
 async session(){return this.request('/session',{method:'POST'});}
 async assertFormatSupport(state){
  const items=[...state.records,...Object.values(state.drafts)],versions=[...new Set(items.map(r=>r.progressive?.version).filter(v=>v>1))],studioVersions=[...new Set(items.map(r=>r.studio?.version).filter(v=>v!==undefined))];
  if(!versions.length&&!studioVersions.length)return;
  const response=await this.fetcher(this.endpoint+'/config',{cache:'no-store',credentials:'omit',signal:AbortSignal.timeout(15000)});
  if(!response.ok)throw Error('尚無法確認雲端格式支援；新版答案仍保留本機，請先匯出完整 JSON。');
  const config=await response.json();
  if(versions.some(v=>!config.reviewVersions?.includes(v))||studioVersions.some(v=>!config.studioVersions?.includes(v)))throw Error('雲端尚未支援這份新版作答；未上傳或降級資料，請先匯出完整 JSON。');
 }
 backup(state){
  const snapshot=structuredClone(validateState(state,this.topicId)),generation=this.generation;
  const job=this.queue.catch(()=>{}).then(async()=>{
   if(generation!==this.generation)throw Error('連線已中斷；請重新連接後備份本機紀錄。');
   if(new TextEncoder().encode(JSON.stringify(snapshot)).length>4*1024*1024)throw Error('雲端單份備份上限 4 MB，請先匯出完整 JSON。');
   await this.assertFormatSupport(snapshot);
   if(generation!==this.generation)throw Error('連線已中斷；新版答案仍保留本機。');
   return this.request('/snapshots?topic='+this.topicId,{method:'POST',data:snapshot});
  });
  this.queue=job;return job;
 }
 list(cursor){return this.request('/snapshots?topic='+this.topicId+(cursor?'&cursor='+encodeURIComponent(cursor):''));}
 async readRaw(id){if(!/^[A-Za-z0-9_-]{1,200}$/.test(id))throw Error('備份編號無效。');return this.request('/snapshots/'+id+'?topic='+this.topicId);}
 async read(id){const raw=await this.readRaw(id);try{return validateState(raw,this.topicId);}catch(e){throw Error(e.message+' 原始雲端檔案未更動；可下載完整版本，更新頁面後再試。');}}
}

export function mountCloudHistory({topicId,sandbox,getState,beforeBackup,onMerge,download,focusLog,onFocusMerge}){
 const $=id=>document.getElementById(id),client=new CloudHistory({endpoint:CLOUD_ENDPOINT,topicId});
 let sync,mirror,cursor=null,latestState='',pending=0,revision=0;
 const status=(text,bad=false,brief)=>{$('cloud-status').textContent=text;$('cloud-status').classList.toggle('warning',bad);$('cloud-indicator').textContent=brief||(bad?'雲端需確認':client.connected()?'私人雲端已連接':'雲端未連線');$('cloud-indicator').classList.toggle('warning',bad);};
 const controls=()=>{const connected=client.connected();$('cloud-backup').disabled=!connected;$('cloud-list').disabled=!connected;};
 function error(e){status(e instanceof TypeError||e.name==='TimeoutError'?'雲端連線失敗，請稍後重試；本機紀錄仍保留。':e.message||'雲端連線失敗，請稍後重試；本機紀錄仍保留。',true);controls();}
 async function backup(){
  const taken=Date.now();let snapshot;try{beforeBackup?.();snapshot=structuredClone(getState());}catch(e){error(e);return;}const savedRevision=revision;pending++;status('雲端備份中，請保持本頁開啟…',false,'雲端備份中');
  try{const result=await client.backup(snapshot);const d1Failed=result.d1&&result.d1.synced===false&&!await mirror?.covers(topicId);if(!d1Failed){latestState=JSON.stringify(snapshot);noteSync(topicId,'lessons',taken);}status(d1Failed?'雲端歷史已保存，但 D1 同步失敗；請稍後再按備份重試。':'雲端歷史與 D1 已保存 · '+new Date().toLocaleTimeString('zh-TW')+(savedRevision!==revision?'；其後的本機變更尚未備份。':''),d1Failed,d1Failed?'D1 待同步':savedRevision!==revision?'本機有新變更':'雲端＋D1 已備份');}
  catch(e){error(e);}finally{pending--;controls();}
 }
 async function history(append=false){
  try{const page=await client.list(append?cursor:null);if(!append)$('cloud-history-list').replaceChildren();
   for(const file of page.files){
    const row=document.createElement('article');row.className='cloud-history-item';const label=document.createElement('p');label.textContent=`${new Date(file.createdTime).toLocaleString('zh-TW')} · ${file.recordCount} 筆作答 · ${file.draftCount} 份草稿`;
    const merge=document.createElement('button');merge.className='secondary';merge.textContent='合併作答';merge.onclick=async()=>{merge.disabled=true;try{const taken=Date.now(),remote=await client.read(file.id);await onMerge(remote);if(getState().records.every(r=>remote.records.some(x=>x.id===r.id)))noteSync(topicId,'lessons',taken);status('已合併雲端作答；目前草稿保留不變。');}catch(e){error(e);}finally{merge.disabled=false;}};
    const save=document.createElement('button');save.className='secondary';save.textContent='下載完整版本';save.onclick=async()=>{save.disabled=true;try{const remote=await client.readRaw(file.id);download(JSON.stringify(remote,null,2),`learning-lab-${topicId}-${file.id}.json`);status('原始完整版本已交給瀏覽器下載，包含當時草稿；未重新評分或降級。');}catch(e){error(e);}finally{save.disabled=false;}};
    row.append(label,merge,save);$('cloud-history-list').append(row);
   }
   cursor=page.nextPageToken;$('cloud-more').hidden=!cursor;if(!append&&!page.files.length)$('cloud-history-list').textContent='本科尚無一般課程的雲端歷史版本。';
  }catch(e){error(e);}
 }
 $('cloud-backup').onclick=backup;$('cloud-list').onclick=()=>history();$('cloud-more').onclick=()=>history(true);
 window.addEventListener('beforeunload',e=>{if(pending){e.preventDefault();e.returnValue='';}});
 if(sandbox){
  $('drive-options').hidden=true;
  for(const el of document.querySelectorAll('[data-focus-sync]'))el.textContent='功能測試空間僅存本機。';
  for(const el of document.querySelectorAll('[data-mirror-status]'))el.hidden=true;
  status('功能測試空間不連接私人雲端。',false,'測試空間 · 僅存本機');$('cloud-connect').disabled=true;$('cloud-retry').hidden=true;return {changed(){},submitted(){}};}
 mirror=mountMirrorSync({client});
 if(focusLog){
  // The query copy follows the same sign-in as the Drive replica.
  const replica=mountFocusSync({client,log:focusLog,onMerge:onFocusMerge,controls});
  sync={...replica,connect(folderId){replica.connect(folderId);mirror.start();},stop(...args){mirror.stop();replica.stop(...args);}};
  focusLog.subscribe(immediate=>immediate?mirror.submitted():mirror.edited());
 }
 mountDriveLogin({client,sync,status,controls,history,reset(){
  $('cloud-folder').hidden=true;$('cloud-folder').removeAttribute('href');
  $('cloud-history-list').replaceChildren();$('cloud-more').hidden=true;
  latestState='';cursor=null;
 }});
 return {
  flushFocus(){return sync?.flush();},
  changed(){revision++;mirror.edited();if(client.token&&!pending&&JSON.stringify(getState())!==latestState)status(client.connected()?'一般課程有本機變更，提交時自動備份，也可手動備份。':'Google 授權已過期；本機新變更尚未備份，請重新連接。',false,'一般課程有本機變更');controls();},
  submitted(){mirror.submitted();if(client.connected())void backup();else status('本次作答已留在本機；連接 Google 後可備份全部紀錄。');}
 };
}
