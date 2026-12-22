import {deviceNames,activityName,advice} from './drive-issues.js?v=0.58.0';

// In-page alerts work without permission or a working network.
export function activityAlerts(){
 const open=new Map();
 const banner=document.createElement('aside');
 banner.id='drive-failure';banner.hidden=true;banner.setAttribute('role','alert');
 const close=document.createElement('button');
 close.type='button';close.textContent='關閉';
 close.onclick=()=>{banner.hidden=true;};
 const message=document.createElement('span');
 banner.append(message,close);document.body.append(banner);
 function show(key,title,reason){
  if(reason){
   if(open.get(key)===reason)return;
   open.set(key,reason);
   message.textContent=title+'失敗。'+advice(reason);
   banner.classList.remove('recovered');
  }else{
   if(!open.delete(key))return;
   if(open.size)return;
   message.textContent=title+'已恢復。';
   banner.classList.add('recovered');
  }
  banner.hidden=false;
 }
 return {show,reset(){open.clear();banner.hidden=true;},
  observe(rows){
   for(const row of rows){
    if(row.here)continue;
    for(const type of ['auto','sync']){
     const item=row[type];
     if(!item)continue;
     const key=row.kind+'-'+row.since+'-'+type+'-'+(item.topic??'');
     show(key,deviceNames[row.kind]+' · '+activityName(type),
      (type==='auto'?!item.ok:item.outcome==='failed')?item.reason||'unknown':null);
    }
   }
  }};
}

const sw=new URL('../drive-notify-sw.js?v=0.58.0',import.meta.url);
const supported=()=>!!(window.isSecureContext&&navigator.serviceWorker&&window.Notification&&window.PushManager);
const decode=s=>Uint8Array.from(atob(s.replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0));

export function mountPush(request){
 const button=document.getElementById('drive-push'),note=document.getElementById('drive-push-note');
 const test=document.getElementById('drive-push-test'),result=document.getElementById('drive-push-result');
 let enabled=false,epoch=0,busy=false,stored=false,expected,received;
 function confirm(){
  if(expected&&received===expected){
   result.textContent='已確認這台瀏覽器收到測試推播並顯示通知。';
   expected=null;
  }
 }
 navigator.serviceWorker?.addEventListener('message',event=>{
  if(event.source?.scriptURL!==sw.href||!event.data?.driveTest)return;
  received=event.data.driveTest;confirm();
 });
 test.onclick=async()=>{
  const ticket=epoch;
  test.disabled=true;
  expected=null;received=null;result.textContent='正在傳送測試推播…';
  try{
   const report=await request('push-test',{});
   if(ticket!==epoch)return;
   expected=report.test;
   result.textContent='推播服務已接受，等候這台瀏覽器確認收件。';
   confirm();
  }catch(e){
   if(ticket===epoch)result.textContent=e.status===429?'請間隔 30 秒後再試。':'測試推播未送達，請確認權限或重新訂閱。';
  }finally{if(ticket===epoch)test.disabled=false;}
 };
 function paint(){
  button.hidden=!stored||!supported();
  button.disabled=busy;
  test.hidden=button.hidden||!enabled;
  if(!enabled){expected=null;result.textContent='';}
  button.textContent=enabled?'關閉背景推播':'開啟失敗推播';
  note.textContent=!stored?'站內提醒已開啟。保持登入後可設定背景推播。':
   !supported()?'站內提醒已開啟。此瀏覽器無法啟用推播，iPhone 可從主畫面開啟平台再試。':
   Notification.permission==='denied'?'站內提醒已開啟。請在瀏覽器的網站設定允許通知。':
   enabled&&Notification.permission==='granted'?'這台裝置已訂閱續期與同步失敗通知。':
   '站內提醒已開啟。允許背景推播後，這台裝置也能收到另一台的失敗通知。';
 }
 button.onclick=async()=>{
  const ticket=epoch;
  if(!stored||busy)return;
  busy=true;paint();
  try{
   if(enabled){
    await request('push',{subscription:null});
    if(ticket!==epoch)return;
    enabled=false;
    const registration=await navigator.serviceWorker.getRegistration(new URL('../',import.meta.url).href);
    if(registration&&registration.active?.scriptURL.split('?')[0]===sw.href.split('?')[0]){
     const current=await registration.pushManager.getSubscription();
     if(current)await current.unsubscribe();
    }
   }else{
    if(await Notification.requestPermission()!=='granted'||ticket!==epoch)return;
    const {key}=await request('push-key',{});
    if(ticket!==epoch)return;
    await navigator.serviceWorker.register(sw.href,{scope:new URL('../',import.meta.url).href});
    const registration=await navigator.serviceWorker.ready;
    if(ticket!==epoch)return;
    const sub=await registration.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:decode(key)});
    if(ticket!==epoch)return;
    const result=await request('push',{subscription:sub.toJSON()});
    if(ticket===epoch)enabled=result.enabled;
   }
  }catch{
   if(ticket===epoch){
    busy=false;paint();
    note.textContent='推播設定未完成。請檢查通知權限及網路，站內提醒仍有效。';
   }
   return;
  }finally{if(ticket===epoch&&busy){busy=false;paint();}}
 };
 return {
  update(persistent,value){
   if(busy)return;
   stored=persistent;enabled=!!value;paint();
  },
  reset(){epoch++;stored=enabled=busy=test.disabled=false;paint();}
 };
}
