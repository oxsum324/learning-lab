import {draftsOf,focusHistory,needsRetry,pendingParts} from './focus-records.js?v=0.55.2';

const date=at=>new Date(at).toLocaleString('zh-TW');
const name=q=>(q.day?'D'+String(q.day).padStart(2,'0')+' 加練':'趨勢特訓')+' · '+q.title+' · 第 '+q.part+' 小題';
const count=a=>a.ok.filter(Boolean).length+' / '+a.ok.length;
const wrongLabels=(q,a)=>q.fields.filter((_,i)=>!a.ok[i]).map(f=>f.label).join('、');
const warning='尚未存入瀏覽器。請先匯出完整 JSON，勿關閉本頁。';
function button(node,text,click){
 const b=node('button',text,'secondary');
 b.type='button';b.onclick=click;
 return b;
}

export function bindPart({book,question,form,inputs,actions,result,showChecks,node,showHistory}){
 const values=()=>inputs.map(input=>input.value);
 const note=node('p',undefined,'focus-save');
 note.setAttribute('role','status');
 form.append(note);
 const again=button(node,'保留紀錄，再練一次',()=>{
  // A new attempt starts empty. A submitted answer is never edited in place.
  for(const input of inputs)input.value='';
  clear();
  save();
  const solution=form.closest('.exam-part').querySelector('.exam-solution');
  if(solution)solution.open=false;
  inputs[0].focus({preventScroll:true});
  form.closest('.exam-part').scrollIntoView({block:'start'});
 });
 again.classList.add('focus-again');
 const link=button(node,'作答紀錄',()=>showHistory('focus'));
 link.classList.add('focus-log');
 actions.append(again,link);
 const conflict=node('div',undefined,'focus-conflict');
 form.append(conflict);
 function versions(row){
  conflict.replaceChildren();
  const multiple=!!row?.others?.length;
  conflict.hidden=!multiple;
  for(const control of form.querySelectorAll('.trend-fields input,.trend-fields button,button[type=submit]'))control.disabled=multiple;
  if(!multiple)return;
  conflict.append(node('strong','不同裝置都有修改。請選一份接續，其他草稿將移除，歷次核對都會保留。'));
  for(const [i,draft] of draftsOf(row).entries()){
   const label=draft.values.map((v,j)=>question.fields[j].label+' '+(v||'未填')).join('、');
   const choice=button(node,'接續第 '+(i+1)+' 份',()=>{
    if(book.get(question)===row)book.update(question,draft.values);
    restore();
   });
   conflict.append(node('p','第 '+(i+1)+' 份 · '+date(draft.at)+'　'+label),choice);
  }
 }
 function clear(){
  showChecks(null);
  result.textContent='';
 }
 function status(){
  const row=book.get(question),last=row?.attempts.at(-1);
  again.hidden=!last||!!row.draft;
  link.hidden=!row;
  note.classList.toggle('warning',!book.saved());
  if(!book.saved()){
   note.textContent=book.readable()?warning:'原有特訓資料無法讀取，已停止覆寫。'+warning;
   return;
  }
  const state=row?.draft?'草稿已存':last?'已核對':'';
  note.textContent=row?state+(last?' · 共 '+row.attempts.length+' 次 · '+(needsRetry(row)?'待重練':'上次全對'):'')+' · '+date((row.draft??last).at):'';
 }
 function save(checks){
  book.update(question,values(),checks);
  status();
 }
 function restore(){
  const row=book.get(question),last=row?.attempts.at(-1);
  const previous=row?.draft??last;
  versions(row);
  clear();
  inputs.forEach((input,i)=>input.value=previous?.values[i]??'');
  if(last&&!row.draft){
   showChecks(last.ok);
   result.textContent='上次核對 '+count(last)+' 項符合'+(needsRetry(row)?'，需訂正 '+wrongLabels(question,last)+'。':'。');
  }
  status();
 }
 restore();
 return {save,restore};
}

export function renderFocusQueue(root,book,node,resume,showHistory){
 const pending=pendingParts(book);
 if(!pending.length)return;
 root.hidden=false;
 root.append(node('h3','特訓與加練 · '+pending.length+' 小題待重練'));
 for(const item of pending.slice(0,3)){
  const row=node('div',undefined,'focus-retry');
  row.append(button(node,name(item.question),()=>resume(item)),node('span','再核對 '+wrongLabels(item.question,item.attempts.at(-1))));
  root.append(row);
 }
 root.append(button(node,'查看全部待重練',()=>showHistory('review')));
}

// History is rendered from saved labels, limits and verdicts. Never regrade on load.
export function renderFocusHistory(root,book,filter,day,node,resume){
 const list=focusHistory(book,filter,day);
 if(!list.length)return 0;
 const box=node('section',undefined,'focus-history');
 const title=node('h2','特訓與加練 · '+list.length+' 筆');
 box.append(title);
 let cursor=0;
 const more=button(node,'顯示更多特訓與加練紀錄',append);
 function append(){
  const entries=list.slice(cursor,cursor+25);
  for(const {item,answer,draft,pending} of entries){
   const q=item.question;
   const card=node('details',undefined,'paper history-card focus-history-entry');
   const head=node('summary',name(q));
   const mark=draft?(item.others?.length?'請選擇草稿':'草稿'):pending?'待重練':answer.ok.every(Boolean)?'全對':'曾答錯';
   head.append(node('span',mark+(draft?'':' · '+count(answer)),'status-pill '+(draft?'is-draft':pending?'is-review':'is-done')),
    node('small',date(answer.at)));
   const retry=button(node,item.others?.length?'比較並選擇草稿':item.draft?'接續草稿':'閉卷重練這一小題',()=>resume(item));
   card.append(head,node('p',q.prompt),node('strong',q.ask));
   for(const [i,f] of q.fields.entries()){
    const value=answer.values[i];
    const line=node('p',f.label+'（'+(f.unit||'無因次')+'）　'+(value||'未填'));
    if(!draft)line.append(node('span',answer.ok[i]?'符合':'需訂正','field-check '+(answer.ok[i]?'is-ok':'is-bad')));
    card.append(line);
   }
   if(!draft){
    const details=node('details',undefined,'focus-key');
    details.append(node('summary','查看當時的核對值'));
    for(const f of q.fields)details.append(node('p',f.label+'　'+Number(f.value.toPrecision(8))+' '+f.unit));
    card.append(details);
   }
   card.append(retry);
   box.append(card);
  }
  cursor+=entries.length;
  if(cursor<list.length)box.append(more);else more.remove();
 }
 append();
 root.append(box);
 return list.length;
}
