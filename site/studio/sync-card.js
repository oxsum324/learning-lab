import {readSync,answerTimes,subjectSync,timeText} from './sync-record.js?v=0.72.0';
import {readLedger,topicText} from '../mirror-sync.js?v=0.72.0';

// Browsers may clear a site's data when space runs low. Granting this exempts it from that clean-up only.
async function keepRecords(){
 try{return await navigator.storage.persisted()||await navigator.storage.persist();}catch{return false;}
}

function savedTime(){try{return readLedger(localStorage).confirmedAt;}catch{return null;}}

export function mountSyncCard(root,{topics,readState,readBook,openBackup,node}){
 // The automatic copy goes to a query database that this site cannot restore from, so only Drive and exported files settle a reminder.
 let kept=null,auto=null;
 const head=node('div',undefined,'sync-head'),text=node('div'),title=node('strong'),note=node('p');
 const more=node('details'),list=node('ul'),shield=node('p',undefined,'muted');
 note.setAttribute('role','status');
 const go=node('button','前往備份','secondary');
 go.type='button';
 text.append(title,note);head.append(text,go);
 more.append(node('summary','各科同步狀況'),list,
  node('p','連接 Google 後，五科作答與草稿會自動同步到私人資料庫，供查詢使用。可還原的備份另存於 Google 雲端硬碟：歷屆題與特訓自動備份，課程作答在提交時備份，也可到備份頁按「備份目前紀錄」。備份時間只代表這台裝置。','muted'),shield);
 root.append(head,more);

 function refresh(){
  const now=Date.now();
  const rows=Object.entries(topics).map(([id,{name}])=>({id,name,...subjectSync(answerTimes(readState(id),readBook(id)),readSync(id),now)}));
  const automatic=Date.parse(auto?auto.confirmedAt:savedTime())||0;
  const last=Math.max(automatic,...rows.map(r=>r.last??0)),open=rows.filter(r=>r.since!==null),stale=open.filter(r=>r.stale),names=rs=>rs.map(r=>r.name).join('、');
  title.textContent='最後成功同步　'+(last?timeText(last,now):'尚未同步過');
  root.classList.toggle('is-stale',!!(stale.length||auto?.error));
  note.textContent=stale.length?names(stale)+'有作答超過 3 天沒有可還原的備份，清除瀏覽器資料後無法從本站還原。請前往備份。':
   auto?.error?'自動同步未完成（'+auto.error+'），稍後自動重試。作答仍在這台裝置。':
   open.length?names(open)+'有新作答尚未備份。':
   rows.some(r=>r.answers)?'這台裝置的作答都已備份。':'目前沒有作答紀錄。';
  // One tap reaches the subject that has waited longest. The list covers the others.
  const first=[...open].sort((a,b)=>a.since-b.since)[0];
  go.hidden=!first;
  if(first){go.textContent=open.length>1?'備份'+first.name:'前往備份';go.onclick=()=>openBackup(first.id);}
  const used=rows.filter(r=>r.answers||r.last||auto&&(auto.topics[r.id].pending||auto.topics[r.id].syncedAt||auto.topics[r.id].problem));
  more.hidden=!used.length;
  list.replaceChildren(...used.map(r=>{
   const row=node('li'),info=node('div');
   const parts=[r.lessons&&'課程作答 '+r.lessons+' 筆',r.practice&&'歷屆題與特訓 '+r.practice+' 筆'].filter(Boolean);
   info.append(node('strong',r.name),node('small',(r.last?'可還原備份 '+timeText(r.last,now):r.answers?'尚無可還原備份':'尚無作答')+
    (r.exported?'　匯出 JSON '+timeText(r.exported,now):'')),
    ...(auto?[node('small','自動同步 '+topicText(auto.topics[r.id]))]:[]),
    ...(parts.length?[node('small',parts.join('、')+'待備份，最早 '+timeText(r.since,now),r.stale?'is-late':'')]:[]));
   row.append(info);
   if(parts.length){
    const open=node('button','前往備份','secondary');
    open.type='button';open.setAttribute('aria-label','前往'+r.name+'的備份頁');open.onclick=()=>openBackup(r.id);
    row.append(open);
   }
   return row;
  }));
  shield.textContent=kept===null?'':kept?'瀏覽器已同意保留本站紀錄，空間不足時不會自動清除。手動清除瀏覽資料仍會刪除。':
   '瀏覽器尚未同意長期保留本站紀錄，空間不足或久未使用時可能自動清除，請定期同步。';
  if(kept===null&&rows.some(r=>r.answers)){
   kept=false;
   keepRecords().then(ok=>{kept=ok;refresh();});
  }
 }
 // Reading five subjects on every keystroke elsewhere would be wasted work. Opening the page refreshes it.
 const update=()=>{if(!root.closest('[hidden]'))refresh();};
 window.addEventListener('learning-lab-sync',update);
 window.addEventListener('learning-lab-mirror',e=>{auto=e.detail;update();});
 return {refresh};
}
