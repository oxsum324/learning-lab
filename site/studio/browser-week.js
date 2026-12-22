import {verifyDriveRenewal} from './drive-check.js?v=0.59.0';
import {saveReceipt} from './drive-receipt.js?v=0.59.0';

const WEEK=7*86400000;
const labels={phone:'手機',desktop:'電腦',tablet:'平板'};
const stamp=t=>new Date(t).toISOString();
const local=t=>new Date(t).toLocaleString('zh-TW',{dateStyle:'medium',timeStyle:'short'});
const valid=t=>Number.isSafeInteger(t)&&t>0&&t<=8640000000000000-WEEK;

export function browserKind({userAgent='',userAgentData,maxTouchPoints}){
 if(/iPad|Tablet/i.test(userAgent)||(/Macintosh/.test(userAgent)&&maxTouchPoints>1))return 'tablet';
 if(userAgentData?.mobile||/iPhone|iPod|Mobile/i.test(userAgent))return 'phone';
 return /Android/i.test(userAgent)?'tablet':'desktop';
}

export function dueOnResume({deviceSince,deviceResumedAt}){
 return valid(deviceSince)&&valid(deviceResumedAt)&&deviceResumedAt-deviceSince>=WEEK;
}

// Called only by a visible browser restoration. A popup, the refresh timer
// or the server alarm is never evidence that the browser kept its login.
export async function verifyOpening({client,grant,device,sync,current}){
 if(!Object.hasOwn(labels,device)||!dueOnResume(grant))throw Error('Not an eligible opening');
 const generation=client.generation;
 const live=()=>client.connected()&&generation===client.generation&&current();
 const {deviceSince,deviceResumedAt}=grant;
 const info={source:'browser-open',device,deviceSince:stamp(deviceSince),resumedAt:stamp(deviceResumedAt),automatic:true};
 const name='LearningLab-Browser-'+device+'-'+deviceSince+'-'+deviceResumedAt+'.txt';
 const net=(url,options)=>{
  if(!live())throw Error('Session changed');
  return client.fetcher(url,{...options,cache:'no-store'});
 };
 let folder,receipt,focusSynced=false;
 try{
  // Wait for the real subject to finish syncing. Exercise drafts, retry and
  // correction separately, without injecting records into the user's book.
  focusSynced=await sync.confirm()===true;
  receipt=await verifyDriveRenewal(client,()=>live()&&focusSynced,()=>{},id=>{folder=id;});
  if(!live())throw Error('Session changed');
 }catch{
  if(live()){
   try{
    if(!folder){
     const session=await client.request('/session?space=verification',{method:'POST'});
     folder=/^https:\/\/drive\.google\.com\/drive\/folders\/([\w-]+)$/.exec(session.folderUrl)?.[1];
    }
    if(folder)await saveReceipt(net,client.token,folder,name,{...info,passed:false,focusSynced,stage:focusSynced?'verification':'sync'});
   }catch{} // If Drive itself is down the browser still reports the failure.
  }
  throw Error('Sync unconfirmed');
 }
 const evidence={...receipt,...info,focusSynced,passed:true};
 await saveReceipt(net,client.token,folder,name,evidence);
 return evidence;
}

export function mountBrowserWeek({client,sync,update,report}){
 const line=document.getElementById('drive-browser-week');
 const device=browserKind(navigator),label=labels[device]+'・七天免登入驗證';
 let due,done=false,running=false,toast,offset=0;
 function show(message,notify=false){
  line.textContent=label+'｜'+message;
  if(!notify)return;
  toast?.remove();
  toast=document.createElement('aside');
  toast.id='drive-week-notice';
  toast.setAttribute('role','status');
  const close=document.createElement('button');
  close.type='button';close.textContent='關閉';
  close.onclick=()=>toast.remove();
  toast.append(line.textContent,close);
  document.body.append(toast);
 }
 function reset(){
  toast?.remove();
  due=undefined;done=false;
  show('請先在這個瀏覽器勾選保持登入。手機、電腦分開計時。');
 }
 function plan(grant,week){
  const since=grant.deviceSince;
  if(!valid(since))return show('尚未取得此裝置的計時資料。');
  due=since+WEEK;
  if(valid(grant.deviceResumedAt))offset=grant.deviceResumedAt-Date.now();
  done=week?.since===since&&week.passed>=due;
  if(done)return show(local(week.passed)+' 已自動續期並通過同步驗證。');
  if(!running)show(local(due)+' 起，首次開啟時自動驗證續期與同步。');
 }
 function wantsOpen(){
  return !running&&!done&&(!due||Date.now()+offset>=due);
 }
 function interrupted(denied=false){
  if(done||running)return;
  if(denied)show('無法免登入續期，請重新連接 Google。',true);
  else if(due&&wantsOpen())show('連線未完成，恢復連線或再次開啟時重試。',true);
 }
 async function opened(grant,id,current){
  if(running||done||!dueOnResume(grant)||document.hidden)return;
  running=true;
  const locks=navigator.locks,since=grant.deviceSince,passed=grant.deviceResumedAt;
  const check=async()=>{
   if(!current()||document.hidden)return;
   // Web Locks release automatically when a tab closes. In older browsers,
   // use a short IndexedDB lease so interrupted checks cannot block forever.
   const lease=locks?null:crypto.randomUUID();
   const state=await update(id,old=>{
    if(old?.since===since&&(old.passed>=since+WEEK||(!locks&&old.until>Date.now())))return old;
    return {since,lease,until:Date.now()+180000};
   });
   if(!current()||!state)return;
   if(state.passed||state.lease!==lease)return plan(grant,state);
   show('正在核對自動續期、特訓與加練同步，請保持本頁開啟。',true);
   try{
    await verifyOpening({client,grant,device,sync,current});
    if(!current())return;
    const stored=await update(id,old=>old?.lease===lease?{since,passed}:old);
    if(!current()||stored?.passed!==passed)return;
    done=true;
    report('passed');
    show(local(passed)+' 已自動續期，草稿、錯題、訂正與同步均通過。',true);
   }catch{
    await update(id,old=>old?.lease===lease?{since}:old);
    if(current()){
     report('failed');
     show('已續期，同步或驗證收據未確認。再次開啟時自動重試。',true);
    }
   }
  };
  try{
   if(locks)await locks.request('learning-lab-browser-week',check);
   else await check();
  }catch{
   if(current())show('無法確認裝置驗證紀錄，請檢查網站儲存空間。',true);
  }finally{running=false;}
 }
 reset();
 return {plan,reset,opened,wantsOpen,interrupted};
}
