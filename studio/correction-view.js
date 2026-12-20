import {attemptsFor,entriesFor,personalFields,subjectSummary,currentSubmission} from './corrections.js?v=0.47.0';
import {TOPICS} from '../topics.js?v=0.47.0';

const make=(tag,text,cls)=>{
 const e=document.createElement(tag);
 if(text!==undefined)e.textContent=text;
 if(cls)e.className=cls;
 return e;
};
function button(label,cls,activate){
 const b=make('button',label,cls);
 b.type='button';
 b.onclick=activate;
 return b;
}
const shortNames={'structural-analysis':'結構學','reinforced-concrete':'鋼筋混凝土','steel-structures':'鋼結構','structural-dynamics':'結構動力學','soil-foundations':'土力與基礎'};
const format=n=>String(Number(n.toFixed(6))).replace(/^-/,'−');
function quantity(label,value,cls){
 const e=make('div',undefined,cls);
 e.append(make('span',label),make('strong',value));
 return e;
}

function showAttempt(container,group,entry,lesson,recordId,onRecord){
 const {item,records}=entry;
 const body=make('div',undefined,'rev-history');
 const describe=r=>new Date(r.submittedAt).toLocaleString('zh-TW',{dateStyle:'short',timeStyle:'short'})+
  (currentSubmission(group,item,r)?' · 修正版':' · 原紀錄');
 function display(r){
  onRecord(r);
  if(group.kind==='check'){
   body.replaceChildren();
   for(const {question:q,answer,result} of attemptsFor(r,item.id)){
    const ids=Array.isArray(answer)?answer:[answer];
    body.append(make('p',q.prompt));
    if(q.numericInitial?.status==='submitted')body.append(quantity('首次數值',q.numericInitial.value+' '+q.numericMeta.unit,'rev-saved'));
    const chosen=ids.map(k=>q.options?.find(o=>o.id===k)?.text).filter(Boolean);
    body.append(quantity('當時的作答',chosen.join(q.type==='order'?' → ':'、')||'目前不知道','rev-saved'),make('p',result.correct?'當時核對正確':'當時需訂正','rev-note'));
   }
   return;
  }
  const fields=personalFields(r,lesson);
  body.replaceChildren(make('p',fields.length?'當時填寫的數值':'這份提交沒有填寫本題數值。'));
  for(const f of fields)body.append(quantity(f.label,f.value+' '+(f.unit==='ratio'?'':f.unit??''),'rev-saved'));
  if(r.reasoning)body.append(make('p',r.reasoning,'preserve-lines'));
  body.append(make('p','當時核對結果　'+r.assessment.text,'rev-note'));
 }
 const r=records.find(r=>r.id===recordId)??records.find(r=>!currentSubmission(group,item,r))??records[0];
 container.append(make('h4','我的作答 · '+records.length+' 次'));
 if(records.length>1){
  const select=make('select');
  select.setAttribute('aria-label','切換提交紀錄');
  for(const a of records)select.append(new Option(describe(a),a.id));
  select.value=r.id;
  select.onchange=()=>display(records[select.selectedIndex]);
  container.append(select);
 }else container.append(make('p',describe(r),'rev-note'));
 container.append(body);
 display(r);
}

function comparison(group,entry,lesson,recordId,onRecord){
 const details=make('details',undefined,'rev-diff');
 const summary=make('summary','查看修正前後'+(entry.records.length?'與我的作答':''));
 details.append(summary);
 const words=make('div',undefined,'rev-words');
 words.append(quantity('修正前',group.notes[0],'rev-before'),quantity('修正後',group.notes[1],'rev-after'));
 details.append(words);
 if(entry.changes.length){
  for(const f of entry.changes){
   const units=f.unit&&f.unit!=='ratio'&&f.unit!=='—'?'（'+f.unit+'）':'';
   const row=make('div',undefined,'rev-values');
   row.append(quantity('原答案',format(f.before),'rev-before'),quantity('新答案',format(f.value),'rev-after'));
   details.append(make('h4',f.label+units),row);
  }
 }else if(group.kind!=='check')details.append(make('p','這一組的標準數值沒有變動。','rev-note'));
 if(entry.records.length)showAttempt(details,group,entry,lesson,recordId,onRecord);
 return details;
}

export function mountCorrections({root,course,catalog,readState,changeTopic,retry}){
 const topic=course.topic;
 const filters={answers:false,done:false};
 const list=make('div',undefined,'rev-list'),summary=make('p',undefined,'rev-summary');
 summary.setAttribute('role','status');
 const subjects=make('div',undefined,'rev-topics');
 const controls=make('div',undefined,'rev-filters');
 const selections=new Map();
 for(const [key,text] of [['all','全部'],['done','我做過的'],['answers','答案有變']]){
  const b=button(text,'secondary',()=>{
   if(key==='all')filters.done=filters.answers=false;
   else filters[key]=!filters[key];
   renderList();
  });
  b.dataset.filter=key;
  controls.append(b);
 }
 root.append(subjects,controls,summary,list);
 function card(group,focus){
  const article=make('article',undefined,'paper rev-card');
  article.dataset.revision=group.id;
  const header=make('div',undefined,'rev-meta');
  const tag=make('span',undefined,'rev-tag');
  const status=make('span',undefined,'rev-progress');
  const id=focus?.id??selections.get(group.id);
  const first=group.entries.find(e=>e.item.id===id)??group.entries.find(e=>e.priority===group.priority);
  const isTarget=focus&&group.keys.includes(focus.id);
  header.append(make('span',group.label),tag);
  article.append(header,make('h2',group.title));
  const content=make('div',undefined,'rev-content');
  function show(entry){
   selections.set(group.id,entry.item.id);
   const count=entry.records.length;
   tag.textContent=entry.changes.length?'答案有變':'題設／詳解';
   tag.classList.toggle('numeric',!!entry.changes.length);
   if(!group.day)status.textContent='試算不留紀錄';
   else status.textContent=(count?(entry.updated?'修正版已提交':'已作答')+' · '+count+' 次':'尚無提交紀錄')+(entry.draft?' · 有草稿':'');
   let selectedRecord;
   const launch=button('重新練習','rev-retry',()=>retry(group,entry.item,selectedRecord));
   launch.setAttribute('aria-label','重新練習 · '+group.label+' '+(entry.item.type??group.title));
   const compare=comparison(group,entry,course.lessons[group.day-1],focus?.recordId,r=>{selectedRecord=r;});
   compare.open=!!isTarget&&entry.item.id===focus.id;
   const bar=make('div',undefined,'rev-actions');
   bar.append(status,launch);
   content.replaceChildren(bar,compare);
  }
  if(group.kind==='studio'||group.kind==='check'){
   const select=make('select');
   select.setAttribute('aria-label',group.label+(group.kind==='check'?' 選擇小題':' 選擇題組變式'));
   for(const e of group.entries){
    const flag=e.records.length?(e.updated?' · 新版已做':' · 已作答'):e.draft?' · 有草稿':'';
    select.append(new Option(e.item.type+flag+(e.changes.length?' · 答案有變':''),e.item.id));
   }
   select.value=first.item.id;
   select.onchange=()=>show(group.entries[select.selectedIndex]);
   if(group.entries.length>1)article.append(select);
   else article.append(make('p',first.item.type,'rev-note'));
  }
  article.append(content);
  show(first);
  if(isTarget){
   article.classList.add('rev-target');
   article.tabIndex=-1;
   requestAnimationFrame(()=>{if(article.isConnected){article.focus({preventScroll:true});article.scrollIntoView({block:'start'});}});
  }
  return article;
 }
 function renderList(focus){
  for(const b of controls.children)b.setAttribute('aria-pressed',String(b.dataset.filter==='all'?!filters.done&&!filters.answers:filters[b.dataset.filter]));
  const state=readState(topic);
  const groups=entriesFor(catalog,state??{topicId:topic,records:[],drafts:{}},filters);
  const changed=groups.flatMap(g=>g.entries).reduce((n,e)=>n+e.changes.length,0);
  summary.textContent=shortNames[topic]+'　'+groups.length+' 項修正 · '+changed+' 個答案變動'+(state?'':' · 紀錄無法讀取');
  list.replaceChildren(...groups.map(g=>card(g,focus)));
  if(!groups.length)list.append(make('p',filters.done?'這個篩選範圍還沒有可比對的提交紀錄。可改選「全部」查看其他修正。':'這一科的修正未改變標準數值。選「全部」查看題設與詳解。','paper rev-empty'));
 }
 return function render(focus){
  if(focus){filters.answers=!!focus.answers;filters.done=!!focus.done;}
  subjects.replaceChildren();
  for(const id of Object.keys(TOPICS)){
   const state=readState(id),counts=subjectSummary(id,state?.records??[]);
   const b=button(shortNames[id],'secondary',()=>{if(id!==topic)changeTopic(id);});
   b.dataset.topic=id;
   b.append(make('small',state?'已做 '+counts.done+' / '+counts.total:'紀錄無法讀取'));
   b.setAttribute('aria-pressed',String(id===topic));
   subjects.append(b);
  }
  renderList(focus);
 };
}
