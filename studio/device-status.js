import {mountActivity} from './drive-activity.js?v=0.58.0';
import {advice} from './drive-issues.js?v=0.58.0';
import {TOPICS} from '../topics.js?v=0.58.0';

const deviceNames={phone:'手機',desktop:'電腦',tablet:'平板',unknown:'尚未辨識'};
const clock=new Intl.DateTimeFormat('zh-TW',{timeZone:'Asia/Taipei',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});
const time=t=>clock.format(t);
const label=(tag,text,cls)=>{
 const node=document.createElement(tag);
 if(cls)node.className=cls;
 node.textContent=text;
 return node;
};

export function deviceCards({devices,asOf}){
 if(!Array.isArray(devices)||!Number.isSafeInteger(asOf))throw Error('Invalid status');
 const cards=[];
 for(const [kind,name] of Object.entries(deviceNames)){
  const group=devices.filter(d=>d.kind===kind).sort((a,b)=>a.since-b.since);
  if(!group.length&&(kind==='phone'||kind==='desktop'))cards.push({kind,name,missing:true});
  group.forEach((d,i)=>{
   const title=name+(group.length>1?' '+(i+1):'');
   const phase=d.week?.outcome==='passed'?'已通過':d.week?.outcome==='failed'?'待重試':d.due<=asOf?'已到期，待驗證':'待滿七天';
   const sync=d.sync?.outcome,subject=TOPICS[d.sync?.topic]?.name;
   const result=sync==='synced'?'成功':sync==='conflict'?'已同步，草稿待選擇':'未完成';
   const problems=[];
   if(d.auto&&!d.auto.ok)problems.push('續期失敗。'+advice(d.auto.reason));
   if(sync==='failed')problems.push('同步失敗。'+advice(d.sync.reason));
   cards.push({kind,name:title,here:d.here,phase,problems,rows:[
    ['保持登入起算',time(d.since)],
    ['預計驗證時間',time(d.due)],
    ...(d.week?[[d.week.outcome==='passed'?'驗證通過':'驗證未完成',time(d.week.at),d.week.outcome==='passed'?'ok':'issue']]:[]),
    ['最近自動續期',d.auto?(d.auto.ok?'成功':'失敗'):'尚無紀錄',d.auto?(d.auto.ok?'ok':'issue'):'',d.auto&&time(d.auto.at)],
    ['最近同步',d.sync?result+' · '+subject:'尚無回報',d.sync?(sync==='synced'?'ok':'issue'):'',d.sync&&time(d.sync.at)]
   ]});
  });
 }
 return cards;
}

function renderCard(item){
 const card=document.createElement('div');
 card.className='device-card'+(item.here?' is-here':'');
 card.dataset.kind=item.kind;
 const title=label('h4',item.name);
 if(item.here)title.append(label('span','這台裝置','device-here'));
 title.append(label('span',item.phase??'尚未回報','device-phase'));
 card.append(title);
 if(item.missing){
  card.append(label('p','請在'+item.name+'開啟新版平台，確認已勾選「在這台私人裝置保持登入」並連接 Google。'));
 }else{
  const rows=document.createElement('dl');
  for(const [term,value,cls,at] of item.rows){
   const detail=label('dd',value,cls);
   if(at)detail.append(label('small',at));
   rows.append(label('dt',term),detail);
  }
  card.append(rows);
  for(const problem of item.problems)card.append(label('p',problem,'issue'));
  if(item.kind==='unknown')card.append(label('p','這個瀏覽器尚未回報類別。下次開啟新版後會自動辨識。'));
 }
 return card;
}

// Reports use the existing device credential. A temporary login may view
// the same account's list, but cannot attribute a sync to another browser.
export function mountDeviceStatus({client,request,alerts,onUnsent}){
 const panel=document.getElementById('drive-devices');
 const history=mountActivity({panel,request,time});
 const list=document.getElementById('drive-device-list');
 const note=document.getElementById('drive-device-note');
 const button=document.getElementById('drive-device-refresh');
 let epoch=0,queue=Promise.resolve(),stamp='',active=false,remembered=false;
 function stop(){
  epoch++;active=false;remembered=false;stamp='';
  queue=Promise.resolve();
  history.stop();
  panel.hidden=true;list.replaceChildren();note.textContent='';
 }
 function send(event){
  if(!active||event&&!remembered)return;
  const ticket=epoch;
  // Keep the last completed sync in order even on slow connections. Ignore
  // outstanding responses after logout or a switch to another connection.
  queue=queue.then(async()=>{
   if(ticket!==epoch)return;
   // A failed Drive request can expire the access token. Its originating
   // device can still report failure, but must not render any private rows.
   if(!client.connected()&&event?.outcome!=='failed')return stop();
   button.disabled=true;
   try{
    const report=await request('status',event);
    if(ticket!==epoch)return;
    if(!client.connected())return stop();
    const cards=deviceCards(report);
    list.replaceChildren(...cards.map(renderCard));
    history.update(report,remembered);
    alerts.observe(report.devices);
    stamp=time(report.asOf);
    note.textContent='台灣時間 '+stamp+' 更新';
   }catch(e){
    if(ticket!==epoch)return;
    if(event?.event==='sync'&&event.outcome==='failed'&&!e.status)onUnsent(event.reason);
    if(e.status===401||e.status===403||!client.connected()){
     history.stop();
     list.replaceChildren();stamp='';
     note.textContent='無法確認登入，請重新連接後查看。';
    }else note.textContent=stamp?'無法更新，以下為 '+stamp+' 的紀錄。':'無法取得裝置狀態，請稍後再試。';
   }finally{if(ticket===epoch)button.disabled=false;}
  });
 }
 function refresh(){send();}
 button.onclick=refresh;
 function visible(){return !document.hidden&&panel.getClientRects().length>0;}
 if(typeof IntersectionObserver==='function'){
  new IntersectionObserver(entries=>{
   if(entries.some(e=>e.isIntersecting)&&stamp)refresh();
  }).observe(panel);
 }
 // With a saved login every regular sync already returns the latest list.
 setInterval(()=>{
  if(!active)return;
  if(!client.connected())return stop();
  if(!remembered&&visible())refresh();
 },60000);
 document.addEventListener('visibilitychange',()=>{if(visible())refresh();});
 return {stop,send,start(persistent,passed){
  active=true;remembered=persistent;panel.hidden=false;
  if(!stamp)note.textContent='正在讀取各裝置狀態…';
  // Re-submit a local success if the page closed after the private receipt
  // was read back. The server preserves the original report on retries.
  if(persistent&&passed)send({event:'week',outcome:'passed'});
  else refresh();
 }};
}
