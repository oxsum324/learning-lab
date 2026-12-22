import {deviceNames,activityName,advice} from './drive-issues.js?v=0.59.6';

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

const sw=new URL('../drive-notify-sw.js?v=0.59.6',import.meta.url);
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

// Web pages cannot inspect the OS notification switch. Give a path to
// check it without attributing every browser refusal to a system setting.
export function notificationHelp({userAgent='',userAgentData}){
 const platform=userAgentData?.platform||userAgent;
 if(/Windows/i.test(platform))return '請檢查 Windows「設定 → 系統 → 通知」總開關及瀏覽器通知，再回來重試。';
 if(/Android/i.test(platform))return '請在 Android「設定 → 應用程式」確認此瀏覽器可傳送通知，再檢查網站通知。';
 return '請檢查系統通知與此網站的通知設定。';
}

function setupError(step,error,active){
 // Only report fixed categories. Errors can contain an endpoint or an authorization URL.
 if(step==='subscribe'){
  const current=Notification.permission;
  const code=['NotAllowedError','AbortError','InvalidStateError','NotSupportedError','NetworkError','SecurityError'].includes(error?.name)?'（'+error.name+'）':'';
  if(current!=='granted')return '訂閱時，網站通知從「允許」退回「'+(current==='denied'?'封鎖':'詢問')+'」'+code+'。瀏覽器未完成訂閱，未送出伺服器登記。'+notificationHelp(navigator);
  if(error?.name==='NotAllowedError')return '網站通知已允許，但瀏覽器拒絕推播訂閱'+code+'。'+(active===false?'請點擊按鈕再試。':notificationHelp(navigator));
  if(error?.name==='InvalidStateError')return '瀏覽器保留了不同的推播設定，請重新整理再試。';
  return '瀏覽器無法建立推播訂閱'+code+'。請確認網路。'+notificationHelp(navigator);
 }
 if(error?.status===401||error?.status===403)return '裝置登入已失效。請重新連接 Google 再試。';
 if(step==='register'&&error?.status===400)return '伺服器無法辨識此推播訂閱。請更新瀏覽器後再試。';
 if(step==='permission')return '通知權限尚未開啟。請在此網站允許通知後再試。';
 if(step==='worker')return '背景程式尚未就緒。請確認網路並重新整理頁面。';
 if(step==='key')return '無法取得推播公鑰，請確認網路後重試。';
 if(step==='disable')return '未能完整移除推播，請檢查連線並更新狀態。';
 return '推播伺服器尚未完成登記。請確認網路連線後再試。';
}

export function mountPush(request){
 const button=document.getElementById('drive-push'),note=document.getElementById('drive-push-note');
 const test=document.getElementById('drive-push-test'),result=document.getElementById('drive-push-result');
 const send=document.getElementById('drive-probe'),message=document.getElementById('drive-probe-note'),list=document.getElementById('drive-probe-list');
 const pair=document.getElementById('drive-pair'),pairNote=document.getElementById('drive-pair-note'),pairError=document.getElementById('drive-pair-error');
 let waiting=null,booking=false;
 let enabled=false,epoch=0,busy=false,stored=false,expected,received,upgraded=false,scheduled=false;
 let setup='',rows=[],local='unknown',checking=0;
 const permission=()=>supported()?Notification.permission:'unsupported';
 let previous=permission();
 const scope=new URL('../',import.meta.url).href;
 let prepared,preparing;
 // Keep the actual subscription call in the click handler. Loading the
 // worker and the public key does not prompt or subscribe this browser.
 function prepare(){
  if(preparing)return preparing;
  const ticket=epoch;
  const load=async()=>{
   let step='key';
   try{
    const {key}=await request('push-key',{});
    if(ticket!==epoch)return;
    const options={userVisibleOnly:true,applicationServerKey:decode(key)};
    step='worker';
    const worker=await navigator.serviceWorker.register(sw.href,{scope});
    const registration=worker.active?worker:await navigator.serviceWorker.ready;
    if(ticket!==epoch)return;
    if(registration.active?.scriptURL.split('?')[0]!==sw.href.split('?')[0]||
       registration.scope&&registration.scope!==scope)throw Error('scope');
    const current=await registration.pushManager.getSubscription();
    if(ticket!==epoch)return;
    prepared={registration,options,current};
    return prepared;
   }catch(error){return {failure:setupError(step,error)};}
   finally{if(ticket===epoch)preparing=null;}
  };
  preparing=load();
  return preparing;
 }
 function warm(){
  if(stored&&!enabled&&!busy&&!prepared&&permission()==='granted'&&button.getClientRects?.().length)void prepare();
 }
 if(typeof IntersectionObserver==='function'){
  new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting))warm();}).observe(button);
 }
 function refreshPermission(){
  const next=permission();
  if(busy||!stored)return;
  if(next!==previous){
   setup='';previous=next;local='unknown';prepared=null;
   paint();show(rows);
  }
  warm();void checkSubscription();
 }
 // A site grant and an existing server row do not guarantee the browser
 // still holds its subscription after permission or profile changes.
 async function checkSubscription(){
  const check=++checking;
  if(!enabled||permission()!=='granted')return;
  let state;
  try{
   const registration=await navigator.serviceWorker.getRegistration(new URL('../',import.meta.url).href);
   const sub=registration?.active?.scriptURL.split('?')[0]===sw.href.split('?')[0]?
    await registration.pushManager.getSubscription():null;
   state=sub?'present':'missing';
  }catch{state='unavailable';}
  if(check!==checking||busy||!stored||!enabled||permission()!=='granted')return;
  if(local!==state){local=state;paint();show(rows);}
 }
 if(supported()){
  navigator.permissions?.query?.({name:'notifications'}).then(status=>{
   status.addEventListener('change',refreshPermission);
  }).catch(()=>{});
  document.addEventListener?.('visibilitychange',()=>{if(!document.hidden)refreshPermission();});
  window.addEventListener?.('focus',refreshPermission);
 }
 const ready=()=>permission()==='granted'&&local==='present';
 const repair=()=>enabled&&(permission()!=='granted'||local==='missing'||local==='unavailable');
 const phoneGuide=document.getElementById('drive-phone-guide');
 let scroll=new URL(location.href).searchParams.get('delivery')==='1';
 pair.onclick=async()=>{
  if(booking||!stored||waiting&&!waiting.here)return;
  const ticket=epoch;
  booking=true;pair.disabled=send.disabled=true;pairError.textContent='';
  try{
   const report=await request(waiting?'push-cancel':'push-pair',{});
   if(ticket!==epoch)return;
   waiting=report.waiting;rows=report.delivery;
  }catch(e){
   if(ticket===epoch)pairError.textContent=e.status===429?'目前測試還在進行，請稍後再試。':'預約未完成，請更新狀態並確認登入。';
  }finally{
   if(ticket===epoch){booking=false;show(rows);}
  }
 };
 function showReservation(){
  const here=rows.find(row=>row.here);
  const canBook=stored&&here?.kind==='desktop'&&rows.filter(row=>row.kind==='phone'&&row.enabled).length<=1;
  pair.hidden=waiting?!waiting.here:!canBook;
  pair.disabled=booking||!waiting&&rows.some(row=>['scheduled','accepted'].includes(row.probe?.state));
  pair.textContent=waiting?'取消尚未發送的預約':'預約兩台關頁測試';
  if(!waiting){
   pairNote.textContent=canBook?'可預約這台電腦與同帳戶的一台手機。24 小時內，各自訂閱後 60 秒發送一次模擬失敗通知。已訂閱者立即倒數，請關閉平台所有分頁。':'';
   return;
  }
  const devices=[waiting.desktop?'電腦':'',waiting.phone?'手機':''].filter(Boolean);
  const until=new Date(waiting.until).toLocaleString('zh-TW',{timeZone:'Asia/Taipei',hourCycle:'h23'});
  pairNote.textContent=devices.length?'已預約，等待'+devices.join('、')+'訂閱，期限為台灣時間 '+until+'。各自訂閱後 60 秒發送一次，請在倒數內關閉平台所有分頁。':
   '兩台均已排定，請關閉平台所有分頁，收到測試通知後再開啟。';
 }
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
 function show(current){
  rows=current;
  const items=rows.map(row=>{
   const li=document.createElement('li');
   const label=row.here&&row.enabled&&!ready()?
    (permission()!=='granted'?'伺服器已登記，網站通知未允許':local==='missing'?'本機訂閱已失效，請重新訂閱':'伺服器已登記，尚未確認本機訂閱'):
    row.probe?(row.enabled?'已訂閱':'未訂閱')+' · '+probeText(row):probeText(row);
   const last=row.here&&row.probe&&row.enabled&&!ready()?' · '+probeText(row):'';
   li.textContent=deviceNames[row.kind]+(row.here?'（這台）':'')+' · '+label+last;
   return li;
  });
  if(!rows.some(row=>row.kind==='phone')){
   const li=document.createElement('li');
   li.textContent='手機 · 尚無手機登入紀錄。請在手機瀏覽器連接同一帳戶並確認顯示「已記住這台裝置」。';items.push(li);
  }
  phoneGuide.hidden=!stored||!rows.some(r=>r.here&&r.kind==='desktop')||rows.some(r=>r.kind==='phone'&&r.enabled);
  if(!phoneGuide.hidden&&scroll)phoneGuide.open=true;
  list.replaceChildren(...items);
  const pending=rows.some(row=>row.probe?.state==='scheduled');
  if(scheduled&&!pending){message.textContent='';scheduled=false;}
  send.hidden=!stored;
  showReservation();
  send.disabled=booking||pending||rows.some(row=>row.probe?.state==='accepted')||!rows.some(row=>row.enabled&&(!row.here||ready()));
  if(scroll&&stored){scroll=false;list.scrollIntoView({block:'center'});}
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
   if(ticket===epoch&&(e.status===409||e.status===502))document.getElementById('drive-device-refresh').click();
   if(ticket===epoch)result.textContent=e.status===429?'請間隔 30 秒後再試。':'測試推播未送達，請確認權限或重新訂閱。';
  }finally{if(ticket===epoch)test.disabled=false;}
 };
 function paint(){
  button.hidden=!stored||!supported();
  button.disabled=busy||enabled&&permission()==='granted'&&local==='unknown';
  test.hidden=button.hidden||!enabled||!ready();
  if(!enabled){expected=null;result.textContent='';}
  button.textContent=repair()?'重新訂閱推播':enabled?'關閉背景推播':'開啟失敗推播';
  note.textContent=setup||(!stored?'站內提醒已開啟。保持登入後可設定背景推播。':
   !supported()?'站內提醒已開啟。此瀏覽器無法啟用推播，iPhone 可從主畫面開啟平台再試。':
   Notification.permission==='denied'?'此網站的通知已封鎖。請在 '+location.hostname+' 的網站設定將「通知」改為「允許」。':
   enabled&&Notification.permission==='default'?'伺服器有登記，網站通知已退回「詢問」。請按「重新訂閱推播」。':
   enabled&&local==='unavailable'?'無法讀取瀏覽器訂閱，請更新狀態。伺服器登記仍保留。':
   repair()?'伺服器已登記，但瀏覽器未保留訂閱。請按「重新訂閱推播」。':
   enabled&&Notification.permission==='granted'&&!ready()?'伺服器已登記，尚未確認本機訂閱。請按「更新狀態」再確認。':
   enabled&&Notification.permission==='granted'?'這台裝置已訂閱續期與同步失敗通知。':
   Notification.permission==='granted'?'已允許通知，尚未訂閱。請按「開啟失敗推播」，等候顯示已訂閱再關頁。':
   '站內提醒已開啟。允許通知後，請等候這台裝置顯示已訂閱再關頁。');
 }
 button.onclick=async()=>{
  const ticket=epoch;
  if(!stored||busy||button.disabled)return;
  const disable=enabled&&!repair();
  checking++;
  let active,step=disable?'disable':'permission';
  setup=disable?'正在移除推播訂閱…':'請在瀏覽器的通知提示中選擇「允許」。';
  busy=true;paint();
  try{
   if(disable){
    await request('push',{subscription:null});
    if(ticket!==epoch)return;
    enabled=false;local='unknown';prepared=null;
    rows=rows.map(row=>row.here?{...row,enabled:false,probe:null}:row);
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
    setup='已允許通知，正在建立訂閱。請先不要關頁。';paint();
    const plan=prepared||await prepare();
    if(ticket!==epoch)return;
    if(plan.failure){setup=plan.failure;return;}
    const {registration,options,current}=plan;
    prepared=null;
    step='subscribe';
    const old=current?.options?.applicationServerKey;
    if(old){
     const bytes=new Uint8Array(old),key=options.applicationServerKey;
     if(bytes.length!==key.length||bytes.some((b,i)=>b!==key[i])){
      // A previous server key cannot receive new pushes. Only remove
      // this app's stale subscription after an explicit enable click.
      await current.unsubscribe();
      if(ticket!==epoch)return;
      setup='已清除本平台舊公鑰的訂閱，請再按一次建立新訂閱。';return;
     }
    }
    active=navigator.userActivation?.isActive;
    const sub=current||await registration.pushManager.subscribe(options);
    if(ticket!==epoch)return;
    if(Notification.permission!=='granted'){setup=setupError(step);return;}
    step='register';
    const response=await request('push',{subscription:sub.toJSON()});
    if(ticket!==epoch)return;
    enabled=response.enabled===true;
    if(enabled){
     local='present';
     const probe=response.scheduled?{state:'scheduled',due:response.scheduled}:null;
     rows=rows.map(row=>row.here?{...row,enabled:true,probe}:row);
     const here=rows.find(row=>row.here);
     if(waiting&&probe&&here)waiting={...waiting,[here.kind]:false};
    }
    setup=enabled?'':setupError(step);
   }
  }catch(error){
   if(ticket===epoch)setup=setupError(step,error,active);
  }finally{if(ticket===epoch){
   busy=false;previous=permission();paint();show(rows);warm();
   if(!setup||step==='disable')document.getElementById('drive-device-refresh').click();
  }}
 };
 return {
  update(persistent,value,rows=[],plan=null){
   if(busy||booking)return;
   waiting=plan;
   if(!persistent||enabled!==!!value||previous!==permission()){
    setup='';local='unknown';prepared=null;
   }
   previous=permission();
   stored=persistent;enabled=!!value;paint();show(rows);
   warm();if(stored)void checkSubscription();
   if(stored&&enabled&&supported()&&!upgraded&&Notification.permission==='granted'){
    upgraded=true;
    navigator.serviceWorker.register(sw.href,{scope:new URL('../',import.meta.url).href})
     .catch(()=>{upgraded=false;note.textContent='推播程式未更新，請確認網路後重新整理。';});
   }
  },
  reset(){
   waiting=null;booking=false;phoneGuide.hidden=pair.hidden=true;pairNote.textContent=pairError.textContent='';
   epoch++;checking++;prepared=preparing=null;setup='';rows=[];local='unknown';stored=enabled=busy=test.disabled=scheduled=false;
   list.replaceChildren();message.textContent='';paint();
  }
 };
}
