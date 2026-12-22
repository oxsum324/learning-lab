import {deviceNames,activityName,advice} from './drive-issues.js?v=0.59.1';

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

const sw=new URL('../drive-notify-sw.js?v=0.59.1',import.meta.url);
const supported=()=>!!(window.isSecureContext&&navigator.serviceWorker&&window.Notification&&window.PushManager);
const decode=s=>Uint8Array.from(atob(s.replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0));

const at=t=>new Date(t).toLocaleTimeString('zh-TW',{timeZone:'Asia/Taipei',hourCycle:'h23'});
export function probeText(d){
 const c=d.probe;
 if(!c)return d.enabled?'已訂閱，尚未測試':'未訂閱推播';
 if(c.state==='scheduled')return '預定 '+at(c.due)+' 發送，請關閉平台所有分頁。';
 if(c.state==='received'){
  const when=at(c.received);
  if(c.windows!==0)return when+' 已收件，但仍有 '+c.windows+' 個平台頁面，請關頁再測。';
  return c.visible?when+' 已確認關頁收件，通知已列出。':when+' 關頁時已收件，未確認通知仍在清單。';
 }
 if(c.state==='accepted')return '推播服務已接受，等待裝置回報。';
 if(c.state==='rejected')return '推播服務拒絕或連線失敗，請確認權限並重新訂閱。';
 if(c.state==='timeout')return '五分鐘內未確認收件，請確認通知設定及網路後再測。';
 return '測試已逾時，請重新測試。';
}

function setupError(step,error){
 if(error?.status===401||error?.status===403)return '裝置登入已失效。請重新連接 Google 再試。';
 if(step==='register'&&error?.status===400)return '伺服器無法辨識此推播訂閱。請更新瀏覽器後再試。';
 if(step==='permission'||error?.name==='NotAllowedError')return '通知權限尚未開啟。請在此網站允許通知後再試。';
 if(step==='worker')return '背景程式尚未就緒。請確認網路並重新整理頁面。';
 if(step==='subscribe')return '瀏覽器無法建立推播訂閱。請檢查網路與系統通知設定後再試。';
 if(step==='disable')return '未能完整移除推播，請檢查連線並更新狀態。';
 return '推播伺服器尚未完成登記。請確認網路連線後再試。';
}

export function mountPush(request){
 const button=document.getElementById('drive-push'),note=document.getElementById('drive-push-note');
 const test=document.getElementById('drive-push-test'),result=document.getElementById('drive-push-result');
 const send=document.getElementById('drive-probe'),message=document.getElementById('drive-probe-note'),list=document.getElementById('drive-probe-list');
 let enabled=false,epoch=0,busy=false,stored=false,expected,received,upgraded=false,scheduled=false;
 let setup='';
 let scroll=new URL(location.href).searchParams.get('delivery')==='1';
 send.onclick=async()=>{
  const ticket=epoch;
  send.disabled=true;
  try{
   const receipt=await request('push-background',{});
   if(ticket!==epoch)return;
   message.textContent='已排定 '+receipt.count+' 台，台灣時間 '+at(receipt.due)+' 發送。請立即關閉所有學習平台頁面，收到後再開啟查看。';
   scheduled=true;
   document.getElementById('drive-device-refresh').click();
  }catch(e){
   if(ticket!==epoch)return;
   message.textContent=e.status===429?'已有測試排程或剛發送，請稍後再試。':'請確認裝置已連線並訂閱推播。';
   send.disabled=false;
  }
 };
 function show(rows){
  const items=rows.map(row=>{
   const li=document.createElement('li');
   li.textContent=deviceNames[row.kind]+(row.here?'（這台）':'')+' · '+probeText(row);
   return li;
  });
  if(!rows.some(row=>row.kind==='phone')){
   const li=document.createElement('li');
   li.textContent='手機 · 尚未回報，請在手機保持登入並開啟失敗推播。';items.push(li);
  }
  list.replaceChildren(...items);
  const pending=rows.some(row=>row.probe?.state==='scheduled');
  if(scheduled&&!pending){message.textContent='';scheduled=false;}
  send.hidden=!stored;
  send.disabled=pending||!rows.some(row=>row.enabled);
  if(scroll){scroll=false;list.scrollIntoView({block:'center'});}
 }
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
  note.textContent=setup||(!stored?'站內提醒已開啟。保持登入後可設定背景推播。':
   !supported()?'站內提醒已開啟。此瀏覽器無法啟用推播，iPhone 可從主畫面開啟平台再試。':
   Notification.permission==='denied'?'站內提醒已開啟。請在瀏覽器的網站設定允許通知。':
   enabled&&Notification.permission==='granted'?'這台裝置已訂閱續期與同步失敗通知。':
   Notification.permission==='granted'?'已允許通知，尚未訂閱。請按「開啟失敗推播」，等候顯示已訂閱再關頁。':
   '站內提醒已開啟。允許通知後，請等候這台裝置顯示已訂閱再關頁。');
 }
 button.onclick=async()=>{
  const ticket=epoch;
  if(!stored||busy)return;
  let step=enabled?'disable':'permission';
  setup=enabled?'正在移除推播訂閱…':'請在瀏覽器的通知提示中選擇「允許」。';
  busy=true;paint();
  try{
   if(enabled){
    await request('push',{subscription:null});
    if(ticket!==epoch)return;
    enabled=false;
    setup='';
    const registration=await navigator.serviceWorker.getRegistration(new URL('../',import.meta.url).href);
    if(registration&&registration.active?.scriptURL.split('?')[0]===sw.href.split('?')[0]){
     const current=await registration.pushManager.getSubscription();
     if(current)await current.unsubscribe();
    }
   }else{
    const permission=Notification.permission==='default'?await Notification.requestPermission():Notification.permission;
    if(ticket!==epoch)return;
    if(permission!=='granted'){
     setup=permission==='denied'?'此網站的通知已封鎖。請在網站設定允許通知，再按「開啟失敗推播」。':
      '瀏覽器尚未允許通知。請查看網址列的通知圖示，或在網站設定允許通知後重試。';
     return;
    }
    step='key';
    setup='已允許通知，正在建立訂閱。請先不要關頁。';paint();
    const {key}=await request('push-key',{});
    if(ticket!==epoch)return;
    step='worker';
    await navigator.serviceWorker.register(sw.href,{scope:new URL('../',import.meta.url).href});
    const registration=await navigator.serviceWorker.ready;
    if(ticket!==epoch)return;
    step='subscribe';
    const sub=await registration.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:decode(key)});
    if(ticket!==epoch)return;
    step='register';
    const response=await request('push',{subscription:sub.toJSON()});
    if(ticket!==epoch)return;
    enabled=response.enabled===true;
    setup=enabled?'':setupError(step);
   }
  }catch(error){
   if(ticket===epoch)setup=setupError(step,error);
  }finally{if(ticket===epoch){
   busy=false;paint();
   if(!setup||step==='disable')document.getElementById('drive-device-refresh').click();
  }}
 };
 return {
  update(persistent,value,rows=[]){
   if(busy)return;
   if(!persistent||enabled!==!!value)setup='';
   stored=persistent;enabled=!!value;paint();show(rows);
   if(stored&&enabled&&supported()&&!upgraded&&Notification.permission==='granted'){
    upgraded=true;
    navigator.serviceWorker.register(sw.href,{scope:new URL('../',import.meta.url).href})
     .catch(()=>{upgraded=false;note.textContent='推播程式未更新，請確認網路後重新整理。';});
   }
  },
  reset(){
   epoch++;setup='';stored=enabled=busy=test.disabled=scheduled=false;
   list.replaceChildren();message.textContent='';paint();
  }
 };
}
