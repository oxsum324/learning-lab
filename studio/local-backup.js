import {mergeStates,validateState} from '../core.js?v=0.17.16';
import {classicActiveMs,hasClassicWork,keepDraft} from '../learning-flow.js?v=0.17.16';
import {hasWorkContent,sameDraftContent} from './state.js?v=0.17.16';

// 開頁會建立空草稿。只有實際作答的部分才參與衝突比對。
function mergeDay(day,local,incoming){
 if(!keepDraft(local))return incoming;
 if(!keepDraft(incoming)||sameDraftContent(local,incoming))return local;
 const conflict=()=>{throw Error(`第${day}天草稿衝突，未匯入；請先送出目前草稿或保留兩份備份。`);};
 const classic=d=>({...d,studio:undefined,updatedAt:undefined,activeMs:classicActiveMs(d)});
 const fromLocal=hasClassicWork(local)||local.startedAt;
 if(fromLocal&&(hasClassicWork(incoming)||incoming.startedAt)&&
    JSON.stringify(classic(local))!==JSON.stringify(classic(incoming)))conflict();
 const result={...(fromLocal?local:incoming)};
 const base=local.studio??incoming.studio;
 if(!base)return result;
 const workspaces={...local.studio?.workspaces};
 const keep=w=>w?.submittedId||w?.startedAt||hasWorkContent(w);
 for(const [id,w] of Object.entries(incoming.studio?.workspaces??{})){
  const existing=workspaces[id];
  if(!keep(existing))workspaces[id]=w;
  else if(keep(w)&&JSON.stringify(existing)!==JSON.stringify(w))conflict();
 }
 result.activeMs=classicActiveMs(result)+Object.values(workspaces).reduce((sum,w)=>sum+w.activeMs,0);
 const preferred=Object.values(local.studio?.workspaces??{}).some(hasWorkContent)?local.studio:incoming.studio??base;
 result.studio={...preferred,workspaces};
 return result;
}

export function mergeLocalBackup(state,incoming){
 validateState(incoming,state.topicId);
 const drafts={...state.drafts};
 for(const [day,d] of Object.entries(incoming.drafts)){
  if(!drafts[day]||keepDraft(d))drafts[day]=mergeDay(day,drafts[day],d);
 }
 // 仍由共用驗證器檢查同一作答 ID、題組快照及合併後的時間上限。
 return mergeStates({...state,drafts},{...incoming,drafts:{}});
}
