import {TOPICS} from '../topics.js?v=0.64.0';
import {focusStore} from './focus-records.js?v=0.64.0';
import {localDay} from './formula-memory.js?v=0.64.0';
import {stepRow} from './step-row.js?v=0.64.0';
import {dailyThree,reviewState,rubric,sumMarks,firstLoss,variant} from './exam-plan.js?v=0.64.0';

const date=e=>localDay(new Date(e.at));
const subject=t=>TOPICS[t].name;
const title=({q})=>q.year?q.year+' 年第 '+q.no+' 題':q.day?'D'+q.day+' 加練':'趨勢特訓';
const short=src=>subject(src.topic)+' · '+title(src)+' · '+src.q.title;
function button(node,name,fn,cls='secondary'){
 const b=node('button',name,cls);
 b.type='button';b.onclick=fn;
 return b;
}

export function examCoach({root,log,topic,sandbox,node,trendForm,openOriginal,navigate}){
 const books=()=>Object.keys(TOPICS).map(t=>(t===topic?log:focusStore(t,sandbox)).book());
 const current=()=>reviewState([log.book()]);
 const entry=id=>current().pending.find(s=>s.q.id===id);
 const labels=new Map();
 function nextText(id){
  const s=entry(id);
  if(!s)return current().passed.some(x=>x.q.id===id)?'閉卷重測通過':'';
  if(s.pastTest&&!s.pastTest.grade)return '重測已交卷，請完成分步自評';
  return (s.next<=localDay()?'重測已到期':'七日重測 '+s.next)+' · 每日必學牌組查看';
 }
 function lastScore(id){
  return log.book().reviews?.findLast(e=>e.source===id&&e.kind==='score'&&!e.parent);
 }
 function markBox(q,update=()=>{},test=null){
  const id=test?.source??q.id,criteria=rubric(q),wrap=node('fieldset',undefined,'step-score');
  const grid=node('div',undefined,'score-grid'),msg=node('p',undefined,'score-feedback');
  msg.setAttribute('role','status');
  wrap.append(node('legend','分步自評 · '+(q.points??25)+' 分（非官方）'),
   node('p','僅依本題要求評分。先找出第一處失分，同一錯誤沿用到後續步驟時避免重複扣分。','muted'),grid);
  const inputs=criteria.map(({name,max,help})=>{
   const label=node('label',name+' ／ '+max),input=node('input');
   input.type='number';input.min='0';input.max=String(max);input.step='1';input.inputMode='numeric';
   input.placeholder='0～'+max;input.setAttribute('aria-label',name+' 得分');
   label.append(input,node('small',help));grid.append(label);
   return input;
  });
  const parent=test?.id;
  const submit=button(node,'儲存分步自評',()=>{
   const invalid=inputs.find(i=>!i.value||!i.validity.valid);
   if(invalid){msg.textContent='四項均須填寫範圍內的整數分，未得分請填 0。';invalid.focus();return;}
   const marks=inputs.map(i=>i.valueAsNumber);
   try{
    const saved=log.addReview({source:id,kind:'score',marks,...(test?{parent}:{})});
    editing=false;show(saved);refresh();
   }catch(err){msg.textContent='未儲存。'+err.message;}
  },'');
  function show(e){
   if(!e)return;
   const total=sumMarks(e.marks);
   update(total);
   inputs.forEach((input,i)=>{input.value=String(e.marks[i]);input.disabled=!!test;});
   submit.disabled=true;
   msg.textContent=date(e)+' · 已存 '+total+' 分 · '+firstLoss(q,e.marks)+'。'+(test?.ok.includes(false)?'數值仍有錯誤。':'')+nextText(id);
  }
  let editing=false;
  wrap.addEventListener('input',()=>{
   editing=true;submit.disabled=false;
   msg.textContent='尚未儲存本次自評。';
  });
  wrap.append(submit,msg);
  if(!test){
   const restore=()=>{if(!editing)show(lastScore(q.id));};
   labels.set(wrap,restore);
   restore();
  }
  return wrap;
 }

 function numeric(q,res){
  try{
   const ok=res.checks.map(c=>c.ok);
   log.addReview({source:q.id,kind:'numeric',ok});
   return nextText(q.id);
  }catch(err){return '核對結果未存入重測排程。'+err.message;}
 }

 function solution(q){
  const answers=node('section',undefined,'transfer-answer');
   answers.append(node('h2','逐步詳解與參考答案'),node('p',q.rule));
   for(const [i,p] of q.parts.entries()){
    const list=node('ol');
    list.append(...p.steps.map(line=>stepRow(line,node)));
    answers.append(node('h3','第 '+(i+1)+' 小題 · '+p.ask),list);
   }
   answers.append(node('p','驗算　'+q.check,'past-note'));
   return answers;
 }

 function reviewLast(src){
  const {event,grade}=src.pastTest,q=variant(src,event.cycle);
  const dialog=node('dialog',undefined,'transfer-exam');
  dialog.setAttribute('aria-label','已交卷的重測紀錄');
  const head=node('header',undefined,'transfer-title');
  head.append(node('strong',date(event)+' · '+q.title),button(node,'關閉',()=>dialog.close()));
  dialog.append(head,node('p',short(src)),node('p',q.prompt,'trend-stem'),
   node('p',rubric(q).map((r,i)=>r.name+' '+grade.marks[i]+'/'+r.max).join('　')),
   node('p',firstLoss(q,grade.marks)));
  for(const [i,field] of q.fields.entries()){
   dialog.append(node('p',field.label+'　'+event.values[i]+' '+field.unit+'　'+(event.ok[i]?'符合':'需訂正')));
  }
  dialog.append(solution(q));
  dialog.onclose=()=>dialog.remove();
  document.body.append(dialog);
  dialog.showModal();
 }

 function openTest(id){
  log.refresh();
  const s=entry(id);
  if(!s||s.next>localDay())return refresh();
  const old=s.pastTest&&!s.pastTest.grade?s.pastTest.event:null;
  const q=variant(s,old?.cycle??s.cycle);
  const dialog=node('dialog',undefined,'transfer-exam');
  dialog.setAttribute('aria-label','七日閉卷變式重測');
  const close=button(node,'關閉',()=>dialog.close());
  const heading=node('header',undefined,'transfer-title');
  heading.append(node('strong','七日閉卷重測 · '+subject(topic)),close);
  dialog.append(heading,node('p',title(s)+' 延伸 · 25 分 · 建議 30 分鐘 · 自編題','muted'),
   node('h2',q.title),node('p',q.prompt,'trend-stem'),
   node('p','請先在紙上畫圖、列式，寫出假設與推導。三小題一次交卷，數值請填至少四位有效數字，容許誤差 1%。'));
  for(const [i,p] of q.parts.entries())dialog.append(node('p','（'+(i+1)+'）'+p.ask+'（'+p.points+' 分）'));
  const draftKey=log.key+':closed:'+id+':'+q.id;
  const state=node('p',undefined,'muted');
  const form=trendForm({...q,practice:true},(values,res)=>{
   log.refresh();
   const latest=entry(id);
   if(!latest||latest.next>localDay()||latest.cycle!==s.cycle||latest.pastTest&&!latest.pastTest.grade)
    return '另一份交卷紀錄已存在，請關閉後重開。';
   try{
    const e=log.addReview({source:id,kind:'test',cycle:s.cycle,values:q.fields.map(f=>values[f.id]),ok:res.checks.map(c=>c.ok)});
    reveal(e);refresh();
    return '已鎖定本次答案。';
   }catch(err){return '交卷未完成。'+err.message;}
  });
  const inputs=[...form.querySelectorAll('[data-tfield]')];
  const submit=form.querySelector('button[type=submit]');
  submit.textContent='交卷並展開詳解';
  dialog.append(form,state);
  function reveal(e){
   for(const el of form.querySelectorAll('input,button'))el.disabled=true;
   submit.hidden=true;
   try{localStorage.removeItem(draftKey);}catch{}
   state.textContent='原始作答已保存。數值全對且四項自評滿分才通過，未通過則七天後換題。';
   const answers=solution(q);
   answers.append(markBox(q,()=>{},e),button(node,'回到每日三題',()=>dialog.close()));
   dialog.append(answers);
   if(!old)answers.scrollIntoView({block:'start'});
  }
  if(old){
   inputs.forEach((el,i)=>{
    el.value=old.values[i];
    el.closest('label').append(node('small',old.ok[i]?'符合':'需訂正',old.ok[i]?'is-ok':'is-bad'));
   });
   reveal(old);
  }else{
   try{
    const prior=JSON.parse(localStorage.getItem(draftKey));
    if(Array.isArray(prior))inputs.forEach((el,i)=>el.value=prior[i]??'');
   }catch{}
   form.addEventListener('input',()=>{
    try{
     localStorage.setItem(draftKey,JSON.stringify(inputs.map(el=>el.value)));
     state.textContent='未交卷草稿只保存在這台裝置。';
    }catch{state.textContent='本機草稿無法保存，請勿關閉。';}
   });
  }
  dialog.addEventListener('close',()=>{dialog.remove();refresh();});
  document.body.append(dialog);dialog.showModal();
 }

 let filter='';
 const box=node('details',undefined,'paper exam-coach'),head=node('summary');
 const selector=node('select'),container=node('div');
 selector.setAttribute('aria-label','每日三題範圍');
 selector.append(new Option('五科綜合',''),...Object.entries(TOPICS).map(([id,t])=>new Option(t.name,id)));
 selector.onchange=()=>{filter=selector.value;refresh();};
 box.append(head,selector,node('p','到期重測優先，五科綜合另輪讀一科。按 105～115 年出題年數 ×（0.2＋同考點近三次失分率）排序，優先未練原題。自評或核對後七天換題，當天清單固定。','muted'),container);
 root.append(box);
 function retry(s){
  if(s.topic!==topic)return navigate(s.topic,s.q.id);
  openTest(s.q.id);
 }
 function refresh(){
  const all=books(),today=localDay(),plan=dailyThree(all,today,filter),data=reviewState(all,today);
  const pending=data.pending.filter(s=>!filter||s.topic===filter),due=pending.filter(s=>s.next<=today);
  const passed=data.passed.filter(s=>!filter||s.topic===filter);
  const expanded=container.querySelector('details')?.open;
  head.textContent='每日三題　'+plan.filter(s=>s.complete).length+' / '+plan.length+' 完成　·　'+due.length+' 題重測到期';
  container.replaceChildren();
  for(const s of plan){
   const row=node('div',undefined,'exam-pick'),info=node('div');
   const btn=button(node,s.complete?'本日已完成':s.retest?'閉卷重測':'練原題',()=>s.retest?retry(s):openOriginal(s.q));
   btn.disabled=s.complete;
   info.append(node('strong',short(s)),node('small',s.stat.name+' · '+s.stat.freq+'/11 年 · '+(s.loss===null?'尚無失分資料':'近期失分 '+Math.round(100*s.loss)+'%')+(s.retest?' · 到期 '+s.next:'')));
   row.append(info,btn);container.append(row);
  }
  if(plan.length<3)container.append(node('p','其餘題目已排入七日重測。'));
  const list=node('details');
  list.open=!!expanded;
  list.append(node('summary','重測進度 · 待測 '+pending.length+' · 已通過 '+passed.length));
  for(const s of [...pending,...passed]){
   const row=node('div',undefined,'exam-pick');
   const unscored=s.pastTest&&!s.pastTest.grade;
   row.append(node('span',short(s)+' · '+(!s.next?'通過':unscored?'已交卷':s.next+' 重測')+(s.pastTest?.grade?' · 上次 '+sumMarks(s.pastTest.grade.marks)+'/25 分，數值 '+s.pastTest.event.ok.filter(Boolean).length+'/'+s.pastTest.event.ok.length:'')));
   if(s.pastTest?.grade)row.append(button(node,'上次詳解',()=>reviewLast(s)));
   if(s.next&&s.next<=today)row.append(button(node,unscored?'繼續自評':'閉卷重測',()=>retry(s)));
   list.append(row);
  }
  container.append(list);
 }
 function show(){
  refresh();box.open=true;box.scrollIntoView({block:'start'});
 }
 function restore(){
  for(const fn of labels.values())fn();
 }
 return {markBox,numeric,refresh,show,restore,openTest};
}
