import {TOPICS} from '../topics.js?v=0.59.6';
import {deviceNames,activityName,advice} from './drive-issues.js?v=0.59.6';
import {mountPush} from './drive-notify.js?v=0.59.6';

export function mountActivity({panel,request,time}){
 const box=document.createElement('div');
 box.className='drive-activity';
 box.innerHTML=`<div class="drive-push-bar"><p id="drive-push-note" role="status"></p><button type="button" class="secondary" id="drive-push" hidden>開啟失敗推播</button><button type="button" id="drive-push-test" class="secondary" hidden>測試推播</button></div><p id="drive-push-result" role="status"></p>
 <section class="drive-probe-box"><h4>關閉平台後的推播測試</h4>
 <p>60 秒後發送一則模擬同步失敗通知給已訂閱的裝置。請關閉平台所有分頁，保留登入與網路。實測不會改動作答或失敗歷程。</p>
 <ul id="drive-probe-list"></ul><button type="button" id="drive-probe" class="secondary" disabled>安排關頁測試</button>
 <p id="drive-probe-note" role="status"></p>
 <p id="drive-pair-note" role="status"></p>
 <button type="button" id="drive-pair" class="secondary" hidden>預約兩台關頁測試</button>
 <p id="drive-pair-error" role="status"></p>
 <details id="drive-phone-guide" hidden><summary>用手機掃碼開啟登入頁</summary>
  <div class="phone-connect"><img width="180" height="180" alt="手機登入頁 QR Code" src="${new URL('./phone-push.svg',import.meta.url).href}">
   <div><strong>在 Android 用 Chrome 開啟</strong>
    <p>按「連接 Google 並記住這台手機」，選擇與電腦相同的帳戶。看見「已記住這台裝置」後，按「開啟失敗推播」。</p>
    <p>已預約測試時，等手機顯示預定發送時間，再關閉手機上所有學習平台分頁。</p>
    <a href="https://oxsum324.github.io/learning-lab/studio/?view=backup&delivery=1&setup=phone">手機登入頁</a>只包含公開網址，不含登入資料。</div>
  </div></details></section>
 <details id="drive-activity"><summary>最近 30 天 · 續期與同步歷程</summary>
 <div class="drive-filters">
 <label>裝置<select id="drive-log-kind"><option value="">所有裝置</option><option value="phone">手機</option><option value="desktop">電腦</option><option value="tablet">平板</option><option value="unknown">尚未辨識</option></select></label>
 <label>紀錄<select id="drive-log-filter"><option value="">所有紀錄</option><option value="failed">只看失敗</option><option value="auto">自動續期</option><option value="sync">特訓與加練同步</option></select></label>
 <button class="secondary" type="button" id="drive-log-refresh">更新歷程</button></div>
 <p id="drive-log-note" role="status"></p><ol id="drive-log-list"></ol>
 <button type="button" class="secondary" id="drive-log-more" hidden>載入較早紀錄</button></details>`;
 panel.append(box);
 const get=id=>box.querySelector('#drive-'+id);
 const push=mountPush(request);
 const details=get('activity'),kind=get('log-kind'),filter=get('log-filter');
 const list=get('log-list'),more=get('log-more'),note=get('log-note'),refresh=get('log-refresh');
 let serial=0,cursor,active=false,latest=0,pages=0;
 function row(item){
  const li=document.createElement('li');
  const stamp=document.createElement('time');
  stamp.dateTime=new Date(item.at).toISOString();
  stamp.textContent=time(item.at)+(item.delayed?' · 離線補登':'');
  const title=document.createElement('span'),result=document.createElement('strong');
  title.textContent=deviceNames[item.kind]+' · '+activityName(item.activity)+(item.topic?' · '+TOPICS[item.topic]?.name:'');
  const failed=item.outcome==='failed',conflict=item.outcome==='conflict';
  result.textContent=failed?'失敗':conflict?'草稿待選擇':'成功';
  result.className=failed||conflict?'issue':'ok';
  li.append(stamp,title,result);
  if(failed||conflict){
   const fix=document.createElement('p');
   fix.textContent=failed?advice(item.reason):'已完成同步。請在「作答與重練」選擇要接續的草稿。';
   li.append(fix);
  }
  return li;
 }
 async function load(append=false){
  if(!active||!details.open)return;
  const ticket=++serial;
  if(!append){list.replaceChildren();cursor=null;pages=0;}
  more.hidden=true;refresh.disabled=true;note.textContent='正在讀取歷程…';
  try{
   const report=await request('history',{kind:kind.value,filter:filter.value,before:append?cursor:''});
   if(ticket!==serial)return;
   list.append(...report.events.map(row));
   cursor=report.next;
   pages++;
   note.textContent=list.childElementCount?'台灣時間 · 已顯示 '+list.childElementCount+' 筆，最新在前。':'最近 30 天沒有符合條件的紀錄。';
  }catch(e){
   if(ticket!==serial)return;
   if(e.status===401||e.status===403){list.replaceChildren();cursor=null;}
   note.textContent='無法讀取歷程，請檢查連線及登入狀態後重試。';
  }finally{
   if(ticket===serial){more.hidden=!cursor;refresh.disabled=false;}
  }
 }
 details.ontoggle=()=>{if(details.open)void load();};
 refresh.onclick=kind.onchange=filter.onchange=()=>void load();
 more.onclick=()=>void load(true);
 let fromPush=new URL(location.href).searchParams.get('history')==='1';
 return {
  update(report,remembered){
   active=true;
   push.update(remembered,report.pushEnabled,report.delivery,report.waiting);
   if(fromPush){fromPush=false;details.open=true;filter.value='failed';details.scrollIntoView({block:'start'});}
   const at=Math.max(0,...report.devices.map(d=>Math.max(d.auto?.at||0,d.sync?.at||0)));
   if(details.open&&latest!==at&&latest&&pages<=1)void load();
   latest=at;
  },
  stop(){
   active=false;serial++;latest=0;pages=0;
   list.replaceChildren();note.textContent='';more.hidden=true;details.open=false;push.reset();
  }
 };
}
