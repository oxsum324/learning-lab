import {columnReference,lengthHint} from './column-reference.js?v=0.30.0';
import {appliedCase,independent,visibleNumbers} from './applied-practice.js?v=0.30.0';
import {formulaReview,relatedFormulas} from './formula-review.js?v=0.30.0';
import {trendNumber} from './trends.js?v=0.30.0';
import {firstStep,reverseCheck} from './first-step.js?v=0.30.0';
import {stepRow,progressiveList} from './step-row.js?v=0.30.0';
import {workedSteps} from './worked-steps.js?v=0.30.0';
import {acceptsStep} from './review-step.js?v=0.30.0';
import {variant,variationCount,compact} from './variant-bank.js?v=0.30.0';
import {problemDiagram} from './diagram.js?v=0.30.0';
import {readDiagram} from './read-diagram.js?v=0.30.0';

const node=(tag,text='',cls='')=>{
 const el=document.createElement(tag);
 el.textContent=text;el.className=cls;
 if(tag==='button')el.type='button';
 return el;
};
function depthTrial(root,p,onHint){
 const details=node('details','','primer'),form=node('form'),label=node('label','有效深度 d（mm）');
 const answer=node('input'),submit=node('button','核對有效深度'),result=node('p','','primer-result');
 answer.type='text';answer.inputMode='decimal';answer.maxLength=32;submit.type='submit';
 result.setAttribute('role','status');answer.oninput=()=>result.textContent='';
 form.onsubmit=ev=>{
  ev.preventDefault();
  const n=trendNumber(answer.value);
  if(!Number.isFinite(n)){result.textContent='請填數值，單位為 mm。';return;}
  onHint?.(1);
  result.textContent=Math.abs(n-p.d)<=.05+1e-9?'有效深度正確，後續計算請保留精度。':
   (n>p.d?'偏大。':'偏小。')+(p.gap?'請檢查各排面積權重及排間淨距。':'檢查保護層、箍筋全徑和主筋半徑。');
 };
 label.append(answer);form.append(label,submit,result);
 details.append(node('summary','試算有效深度 d'),node('small','取至 0.1 mm。'+(onHint?'核對記協助 1，不代填正式答案。':'')),form);
 root.append(details);root.hidden=false;
}
export function mountPrimer(root,c,onHint){
 root.replaceChildren();root.hidden=true;
 if(!c||!c.params||c.unknown&&!c.target)return;
 if(c.params.mainSize)depthTrial(root,c.params,onHint);
 const q=firstStep(c);
 if(!q||!independent(q,visibleNumbers(c.prompt)))return;
 root.hidden=false;
 const details=node('details','','primer'),form=node('form'),answer=node('input'),sign=node('button','±','secondary');
 const inverse=c.unknown&&!q.intermediate;
 details.append(node('summary',inverse?'試填反算值，代回核對':'先算一步 · '+q.label));
 const label=node('label',q.label+(q.unit?'（'+q.unit+'）':''));
 const pair=node('div','','signed-value'),submit=node('button','核對這一步');
 answer.type='text';answer.inputMode='decimal';answer.maxLength=60;
 sign.setAttribute('aria-label','切換試算值正負號');
 sign.onclick=()=>{
  const raw=answer.value.trim();
  answer.value=/^[-−－]/.test(raw)?raw.slice(1):'-'+raw.replace(/^\+/,'');
  answer.dispatchEvent(new Event('input'));answer.focus();
 };
 label.append(answer);pair.append(label,sign);submit.type='submit';
 const result=node('p','','primer-result'),hints=node('div','','primer-hints');
 result.setAttribute('role','status');
 answer.oninput=()=>result.textContent='';
 form.onsubmit=ev=>{
  ev.preventDefault();
  const n=trendNumber(answer.value);
  if(!Number.isFinite(n)){result.textContent='請輸入數值，單位不用填。';answer.focus();return;}
  const exact=inverse?c.fields[0].integer:q.integer;
  const ok=acceptsStep({...q,integer:exact},n);
  const feedback=exact&&!Number.isInteger(n)?'本步需填整數。':n*q.value<0?'方向相反，先檢查正負號。':n>q.value?'試填值偏大。':'試填值偏小。';
  result.textContent=(ok?'這一步符合，可以接著算。':lengthHint(c,n)||feedback)+(inverse?reverseCheck(c,n):'');
  onHint?.(1);
 };
 const helper=node('button','觀念提示','secondary');
 const rebar=q.barArea;
 const levels=[['列式提示',q.rule],['看本步答案',rebar?'合計面積＝支數（或有效肢數）×單支標稱面積。':q.expression],['',rebar?q.expression:q.label+' ＝ '+compact(q.value)+' '+q.unit]];
 let shown=0;
 helper.onclick=()=>{
  const [next,text]=levels[shown++];
  hints.append(node('p',text));
  helper.hidden=!next;helper.textContent=next;
  onHint?.(shown);
 };
 form.append(pair,submit,result);
 details.append(form,hints,helper);
 if(onHint)details.append(node('small','核對或看觀念記協助 1，列式記 2，揭示答案記 3。這裡的數值不會填入正式答案。'));
 root.prepend(details);
}

// Reuse the list itself so equations and the ordered numbering remain intact.
export function stepList(list,rest){progressiveList(list,node,rest);}

export function retryList(records){
 const days=new Map();
 for(const r of records){
  if(!r.studio?.selected||!r.assessment?.checks?.length)continue;
  if(!days.has(r.day)||days.get(r.day).submittedAt<=r.submittedAt)days.set(r.day,r);
 }
 return [...days.values()].map(r=>({
  day:r.day,stamp:r.submittedAt,wrong:r.assessment.checks.filter(c=>!c.ok).map(c=>c.label),
  assisted:r.hint>=2,condition:!!r.studio.workspaces?.[r.studio.selected]?.snapshot?.condition
 })).filter(r=>r.wrong.length||r.assisted)
 .sort((a,b)=>Number(!!b.wrong.length)-Number(!!a.wrong.length)||b.stamp.localeCompare(a.stamp));
}

function buildRound(c,trendForm){
 const round=node('section','','lab-round');
 const primer=node('div'),solution=node('details'),steps=node('ol'),worked=node('div');
 mountPrimer(primer,c);
 const form=trendForm({...c,practice:true},(_,result)=>{
  const wrong=result.checks.filter(f=>!f.ok);
  if(!wrong.length)return '可以改條件再試一次。';
  if(wrong.some(f=>f.actual*f.expected<0))return '有分量的正負號相反，請再確認題設方向。';
  return '先核對「'+wrong[0].label+'」的單位與題設條件。';
 });
 steps.append(...workedSteps(c).map(s=>stepRow(s,node)));
 worked.append(readDiagram(problemDiagram(c,true),c));
 if(c.columnEnd)worked.append(columnReference(c));
 solution.append(node('summary','分步看變題詳解'),steps,worked);
 stepList(steps,worked);
 round.append(node('p',c.prompt,'preserve-lines'),readDiagram(problemDiagram(c),c),primer,form,formulaReview(c.title,relatedFormulas(c)),solution);
 return round;
}

export function openLab(dialog,lesson,trendForm,startCondition=false){
 const body=dialog.querySelector('.lab-body'),header=dialog.querySelector('h2');
 header.textContent='D'+String(lesson.day).padStart(2,'0')+' · '+lesson.cases[0].title;
 const rounds=new Map(),nav=node('div','','lab-options'),host=node('div');
 const controls=['換數值','改條件'].map(s=>node('button',s,'secondary'));
 const next=node('button'),info=node('p','獨立試算，不計入課次與正式作答。切題會保留輸入，關閉後清除。','muted');
 let index=0,condition=startCondition;
 function draw(){
  const key=index+'-'+condition;
  if(!rounds.has(key))rounds.set(key,buildRound(appliedCase(variant(lesson.cases[0],index,condition),lesson.day),trendForm));
  controls.forEach((b,i)=>b.setAttribute('aria-pressed',String(!!i===condition)));
  next.textContent='換一題　'+(index+1)+' / '+variationCount;
  host.replaceChildren(rounds.get(key));dialog.scrollTop=0;
 }
 controls.forEach((b,i)=>b.onclick=()=>{condition=!!i;draw();});
 next.onclick=()=>{index=(index+1)%variationCount;draw();};
 nav.append(...controls,next);body.replaceChildren(info,nav,host);
 dialog.onclose=()=>body.replaceChildren();
 draw();dialog.showModal();dialog.scrollTop=0;
}
