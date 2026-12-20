import {depthRule} from '../beam-depth.js?v=0.41.0';
import {stepRow,progressiveList} from './step-row.js?v=0.41.0';
import {exampleSteps} from './worked-steps.js?v=0.41.0';
import {dailyTime,dateKey,dailyExercise,retryExercise,recordRecall,recentRecall,recallSummary} from './daily-plan.js?v=0.41.0';
import {barReference,formulaReview,relatedFormulas} from './formula-review.js?v=0.41.0';
import {variant} from './variant-bank.js?v=0.41.0';
import {morningExercise} from './morning.js?v=0.41.0';
import {noonExercise} from './noon.js?v=0.41.0';
import {stepTolerance,acceptsStep,answerLines} from './review-step.js?v=0.41.0';
import {columnReference,lengthHint} from './column-reference.js?v=0.41.0';
import {formulaNode} from './formula-notation.js?v=0.41.0';
import {trendNumber} from './trends.js?v=0.41.0';
import {problemDiagram} from './diagram.js?v=0.41.0';
import {readDiagram} from './read-diagram.js?v=0.41.0';
import {variationCount} from './variant-bank.js?v=0.41.0';

const slots=['早','午','晚'];
export function dailyTask(slot,plan,course,index){
 if(slot===0)return morningExercise(plan,index);
 if(slot===1)return noonExercise(plan,course,index);
 const exercise=dailyExercise({...plan,index:index??plan.index},course);
 return {...exercise,index:exercise.item.index,title:exercise.item.title};
}
export function nextTask(slot,plan,course,lastIndex){
 if(slot===2){
  if(lastIndex==null)return dailyTask(slot,plan,course);
  const next=retryExercise(plan,course,dailyTask(slot,plan,course,lastIndex));
  return {...next,index:next.item.index,title:next.item.title};
 }
 const old=lastIndex==null?null:dailyTask(slot,plan,course,lastIndex).step;
 const evening=slot===1?dailyExercise(plan,course).step:null;
 const start=lastIndex==null?plan.index+slot:lastIndex+1;
 for(let offset=0;offset<variationCount;offset++){
  const index=(start+offset)%variationCount;
  if(evening&&index===plan.index)continue;
  const task=dailyTask(slot,plan,course,index),q=task.step;
  if(evening&&task.results.some(v=>acceptsStep(evening,v)))continue;
  if(!old||Math.abs(q.value-old.value)>stepTolerance(old)+stepTolerance(q))return task;
 }
 throw Error('缺少不同答案的變題');
}

// Separate each slot, retaining the original evening key and sandbox boundary.
export function recallStore(key,onError){
 const keys=['morning:','noon:',''].map(name=>key+':'+name+'recall-v1');
 let history=[{},{},{}],local=true;
 function unavailable(){local=false;onError();}
 function read(today){
  if(!local)return;
  try{history=keys.map(k=>recentRecall(JSON.parse(localStorage.getItem(k)??'{}'),today));}
  catch{unavailable();}
 }
 function record(slot,today,day,index,outcome){
  read(today);
  history[slot]=recordRecall(history[slot],today,day,index,outcome);
  if(local)try{localStorage.setItem(keys[slot],JSON.stringify(history[slot]));}catch{unavailable();}
 }
 function summary(today){
  const results=history.map(data=>recallSummary(data,today));
  const pending=results.flatMap((res,slot)=>res.pending.map(day=>({slot,day}))).sort((a,b)=>a.day-b.day);
  const totals=results.reduce((a,r)=>({pass:a.pass+r.pass,miss:a.miss+r.miss,seen:a.seen+r.seen}),{pass:0,miss:0,seen:0});
  return {...totals,pending};
 }
 return {read,record,summary,last:(slot,day)=>history[slot][dateKey(day)]};
}
export function recallCaption({pass,miss,seen}){
 const total=pass+miss+seen;
 return total?'近七天跨日複測 · 首次答對 '+pass+' / '+total+'　答錯 '+miss+'　先看解答或公式 '+seen:
  '跨日複測 · 隔天換數值，只記每張卡第一次作答或查看公式、解答的結果。';
}
export function pendingCaption(pending){
 const {slot,day}=pending[0];
 return '複測 '+dateKey(day).slice(5).replace('-','/')+' '+slots[slot]+'卡（待測 '+pending.length+'）';
}
export function gradeTask(task,value,choice){
 if(!Number.isFinite(value)||task.options&&!task.options.includes(choice))return null;
 const number=acceptsStep(task.step,value);
 const reason=!task.options||choice===task.reason;
 return {number,reason,ok:number&&reason};
}

function el(tag,text='',cls=''){
 const n=document.createElement(tag);
 n.textContent=text;n.className=cls;
 if(tag==='button')n.type='button';
 return n;
}

function questionForm(host,slot,task,respond){
 const {item,givens,step:q,options}=task;
 host.append(el('p',givens,'deck-givens dp-givens preserve-lines'));
 if(item){
  const sketch=el('details','','dp-sketch');
  sketch.append(el('summary','展開本題示意圖'));
  sketch.ontoggle=()=>{
   if(sketch.open&&sketch.childElementCount===1)sketch.append(readDiagram(problemDiagram(item),item));
  };
  host.append(sketch);
 }
 const form=el('form','','deck-calc-form dp-calc');
 const radios=[];
 if(options){
  const group=el('fieldset','','daily-choices');
  group.append(el('legend','哪一項最能說明本題的控制機制？'));
  for(const option of options){
   const line=el('label'),radio=el('input');
   radio.type='radio';radio.name='mechanism';radio.value=option;
   radios.push(radio);
   line.append(radio,el('span',option));
   group.append(line);
  }
  form.append(group);
 }
 const label=el('label','求：'+q.label+(q.unit?'（'+q.unit+'）':''));
 const input=el('input');
 input.id=['morning-answer','noon-answer','evening-answer'][slot];
 label.htmlFor=input.id;
 input.autocomplete='off';input.type='text';input.inputMode='decimal';input.maxLength=60;
 input.placeholder='輸入計算數值';
 const sign=el('button','±','secondary dp-quiet');
 sign.setAttribute('aria-label','切換試算正負號');
 sign.onclick=()=>{
  const raw=input.value.trim();
  input.value=/^[-−－]/.test(raw)?raw.slice(1):'-'+raw.replace(/^\+/,'');
  input.dispatchEvent(new Event('input',{bubbles:true}));input.focus();
 };
 const check=el('button',options?'核對兩項':'核對數值','dp-main');
 check.type='submit';
 const row=el('div','','deck-calc-row dp-row');
 row.append(input,sign,check);
 const feedback=el('p','','deck-calc-feedback dp-feedback');
 feedback.setAttribute('role','status');
 form.oninput=()=>{feedback.textContent='';};
 form.onsubmit=ev=>{
  ev.preventDefault();
  const value=trendNumber(input.value);
  const grade=gradeTask(task,value,radios.find(r=>r.checked)?.value);
  if(!grade){
   const missing=options&&!radios.some(r=>r.checked);
   feedback.textContent=missing?'請先選一項判讀理由。':'請填寫有效數值，單位不需輸入。';
   (missing?radios[0]:input).focus();return;
  }
  const {ok,reason,number}=grade,independent=respond(ok?'pass':'miss');
  feedback.textContent=ok?(independent?'首次答對，可標記「記住了」。':'訂正正確。請換數值獨立重算。'):
   !reason?(number?'數值正確，請再辨認控制機制。':'理由與數值均需重檢，先分列原況與變更。'):
   q.integer&&!Number.isInteger(value)?'此題需填寫整數。':
   item?.model==='compaction'&&Math.abs(value-item.params.gamma)<1e-6?'這是濕單位重。先扣除水重，再與試驗最大乾單位重相比，答案填百分比。':
   item?.model==='compaction'&&acceptsStep(q,value*100)?'你填的是小數比值，請換成百分比。':
   value*q.value<0?'正負號相反，請檢查方向及相減順序。':
   (item&&lengthHint(item,value))||(value>q.value?'數值偏大。':'數值偏小。')+
    (options?'理由正確，請核對原況、變更後的數值與單位。':q.rule);
  feedback.className='deck-calc-feedback dp-feedback '+(ok?'is-ok':'is-bad');
  if(ok)for(const n of [input,sign,check,...radios])n.disabled=true;
 };
 form.append(label,row,feedback);
 host.append(form);
 return input;
}

function workingLine(text){
 const line=el('div','','formula-box dp-formula');
 // Allow a break between terms before the browser splits a decimal number.
 for(const part of text.split(/(?<=[＝=×÷＋−])/u)){
  if(line.hasChildNodes())line.append(document.createElement('wbr'));
  line.append(part);
 }
 return line;
}

export function mountChallenge(host,{slot,plan,course,store,today,formulaDetails,onChange,onExpired,appendLinks}){
 const valid=()=>{
  if(dailyTime().day===today)return true;
  onExpired();return false;
 };
 function render(lastIndex,notice=''){
  const prior=store.last(slot,plan.day);
  const task=nextTask(slot,plan,course,lastIndex),q=task.step;
  const delayed=prior&&prior.firstDay<today&&!prior.delayed&&lastIndex===prior.index;
  const title=task.title??'公式應用';
  const stage=delayed?'跨日複測':lastIndex!=null?'換數值重算':'獨立試算';
  const guide=el('p','','deck-attempt-note');
  guide.textContent=notice+stage+' · '+['請先在紙上列式，核對數值後再對照公式。','理由、數值兩項都對才通過。','請先列式再核對。'][slot]+
   (q.integer?'請填整數。':'建議保留 4 位有效數字。');
  host.classList.toggle('column-exercise',!!task.item?.columnEnd);
  host.replaceChildren(el('h3',title,'card-open-title'),guide);
  const show=el('button','查看列式與標準答案','secondary card-jump-btn dp-quiet');
  const retry=el('button','換數值獨立重算','card-jump-btn dp-main');
  const solution=el('div','','deck-step-solution dp-answer');
  solution.hidden=retry.hidden=true;
  let attempted=false,passed=false;
  function respond(outcome,formulaOnly=false){
   if(!valid())return false;
   if(!attempted){
    // A second tab may already have revealed this very set of numbers.
    store.read(today);
    if(store.last(slot,plan.day)?.index===task.index){
     render(task.index,'另一頁已使用本題，請用新數值作答。');
     return false;
    }
    attempted=true;passed=outcome==='pass';
    store.record(slot,today,plan.day,task.index,outcome);
    onChange(passed,task,stage);
    guide.textContent=passed?(delayed?'跨日複測首次答對。':'本題首次答對。可隔天再換數值複測。'):
     (outcome==='seen'?'已查看解答。':'首次未答對。')+'訂正後請換數值重算，或先標記「再複習」。';
    retry.hidden=false;
    if(passed)retry.textContent='再練一題';
   }
   if(formulaOnly){
    if(!passed)guide.textContent='已複習公式。可繼續驗算，換數值後再獨立作答。';
    return passed;
   }
   if(outcome!=='miss'&&solution.hidden){
    if(slot===0){
     const card=plan.card;
     solution.append(formulaNode('h3',card.name,'card-open-title'),formulaNode('div',card.formula,'formula-box dp-formula'));
    }
    if(slot!==0)solution.append(el('p',q.rule,'formula-note'));
    const examples=task.examples??(task.item?[task.item]:[]);
    function explanation(title,lines){
     const details=el('details','','worked-example'),list=el('ol');
     list.append(...lines.map(s=>stepRow(s,el)));
     details.append(el('summary',title),list);
     progressiveList(list,el);
     solution.append(details);
    }
    if(task.derivation?.length)explanation('逐步推導與矩陣驗算',task.derivation);
    examples.forEach((item,i)=>explanation((examples.length===2?(i?'變更':'原況')+' · ':'')+'選式理由與逐步推導',exampleSteps(item)));
    solution.append(...answerLines(q).map(workingLine));
    if(slot===0){
     solution.append(formulaNode('p',plan.card.note,'formula-note'));
     if(formulaDetails)solution.append(formulaDetails(plan.card,plan.formulaTopic));
    }
    if(task.item?.columnEnd)solution.append(columnReference(task.item));
    appendLinks(solution);
    solution.hidden=false;show.hidden=true;
   }
   return passed;
  }
  show.onclick=()=>respond('seen');
  retry.onclick=()=>{
   if(!valid())return;
   const focus=render(task.index);
   if(!task.options)focus.focus({preventScroll:true});
   host.scrollIntoView({block:'start'});
  };
  const input=questionForm(host,slot,task,respond);
  const reference=slot===0?null:slot===1?variant(course.lessons[plan.lessonDay-1].cases[0],task.index,false):task.item;
  const formulas=formulaReview(slot===0?plan.card.name:task.title,slot===0?[plan.card.formula,plan.card.note,...(plan.card.diag==='rc-areas'?[depthRule]:plan.formulaTopic==='reinforced-concrete'?barReference(task.givens):[])]:relatedFormulas(reference),()=>{
   if(!attempted)respond('seen',true);
   if(slot===0&&formulaDetails)formulas.append(formulaDetails(plan.card,plan.formulaTopic));
  },'複習相關公式（先看算提示）');
  host.append(formulas,show,retry,solution);
  onChange(false,task,stage);
  return input;
 }
 render(store.last(slot,plan.day)?.index);
}
