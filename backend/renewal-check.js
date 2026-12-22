import {saveReceipt} from '../site/studio/drive-receipt.js';
import {verifyDriveRenewal} from '../site/studio/drive-check.js';

export const WEEK=7*86400000;
const MAX_TRIES=3;
const VALID_FOR=60*60000;
const stamp=t=>new Date(t).toISOString();
const topicId='structural-analysis';

// Only a server setting can opt in. Bind once, after an authenticated resume.
// No callbacks, device IDs, secrets or browser-supplied scheduling parameters.
export function armCheck(data,env,now){
 const due=Date.parse(env.DRIVE_CHECK_AT),baseline=data.renewalSince;
 if(!Number.isSafeInteger(due)||!Number.isSafeInteger(baseline)||baseline<=0||baseline>now||
    due<=now||due<baseline+WEEK||due>now+30*86400000||data.check?.due===due)return;
 data.check={due,baseline,phase:'probe',next:Math.min(now+15000,due),attempt:0};
}

export function pendingCheck(data,env){
 const c=data.check;
 return c&&c.due===Date.parse(env.DRIVE_CHECK_AT)&&Number.isSafeInteger(c.next)?c:null;
}

export function beginCheck(data,env,now){
 const c=pendingCheck(data,env);
 if(!c||now<c.next)return;
 if(now>=c.due&&c.phase==='probe')Object.assign(c,{phase:'final',attempt:0});
 if(!data.refresh||!Object.keys(data.devices).length||data.renewalSince!==c.baseline||
    now>c.due+VALID_FOR||c.due<c.baseline+WEEK){
  c.next=null;
  c.outcome='unavailable';
  return;
 }
 if(c.attempt>=MAX_TRIES){
  // A crashed rehearsal must not consume the final check's attempts.
  finishCheck(data,env,c,false,now);
  return;
 }
 c.attempt++;
 // Reserve a recovery alarm before network I/O, even if this invocation dies.
 c.next=now+6*60000;
 return {...c,started:now};
}

export function finishCheck(data,env,run,success,now){
 const c=pendingCheck(data,env);
 if(!c||c.due!==run.due||c.phase!==run.phase||c.attempt!==run.attempt)return;
 if(!success&&c.attempt<MAX_TRIES){
  c.next=now+(c.attempt===1?60000:180000);
  if(c.phase==='probe')c.next=Math.min(c.next,c.due);
 }else if(c.phase==='probe'){
  Object.assign(c,{phase:'final',next:c.due,attempt:0,probe:success?'passed':'failed'});
 }else{
  c.next=null;
  c.outcome=success?'passed':'failed';
 }
}

// Use the application session service, not an arbitrary folder or a public URL.
export async function runCheck({run,renew,session,net}){
 const client={topicId,generation:1,connected:()=>!!client.token,disconnect(){client.token=null;},
  // workerd supports manual, not the browser's redirect:error. The shared
  // replica rejects non-2xx responses, so no redirect carries credentials.
  fetcher:(url,options)=>net(url,{...options,redirect:'manual'})};
 let folderId;
 client.request=async(path,options)=>{
  const info=await session(client.token,path,options);
  folderId=/^https:\/\/drive\.google\.com\/drive\/folders\/([\w-]+)$/.exec(info.folderUrl)?.[1];
  return info;
 };
 const receipt=await verifyDriveRenewal(client,async()=>{
  client.token=await renew();
  return client.connected();
 },()=>{});
 if(!folderId||receipt.checks.join(',')!=='renewed,folder,drafts,retry,correction'||receipt.stores!==2||
    receipt.pending!==0||receipt.attempts!==2)throw Error('Incomplete Drive check');
 const evidence={...receipt,source:'cloudflare-alarm',phase:run.phase,scheduledAt:stamp(run.due),
  baseline:stamp(run.baseline),renewedAt:stamp(run.started),attempt:run.attempt};
 if(run.phase==='final'&&(run.started<run.due||run.started-run.baseline<WEEK))throw Error('Too early');
 const name='LearningLab-Drive-'+evidence.scheduledAt.slice(0,16).replace(':','')+'Z-'+evidence.phase+'.txt';
 await saveReceipt(client.fetcher,client.token,folderId,name,evidence);
 return evidence;
}
