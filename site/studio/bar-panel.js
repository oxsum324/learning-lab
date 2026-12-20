import {spanName} from './continuous.js?v=0.42.0';
import {checkSpan,schedule} from './continuous-bank.js?v=0.42.0';
import {barEnvelope} from './bar-envelope.js?v=0.42.0';
import {checkDetail} from './bar-check.js?v=0.42.0';
import {barPlot} from './bar-plot.js?v=0.42.0';
import {limitFields,limitSteps,decisionFields,decisionSteps} from './bar-practice.js?v=0.42.0';

export function detailPanel({tc,beam,i,s,top,node,pick,solution,button,trendForm,mark}){
 const result=node('div'),count=top?s.top:s.bottom;
 const key=spanName(i)+(top?' 頂筋':' 底筋');
 const controls=node('div',undefined,'beam-choices'),limits=node('div'),decision=node('div');
 const baseOK=checkSpan(tc,beam,i,s).ok;
 let m,geometryOK=false,decisionOK=false;
 const chosen=pick('本面截斷支數',Array.from({length:count-1},(_,j)=>j),count>2?1:0,selectCount,
  v=>v?'截 '+v+' 支，保留 '+(count-v)+' 支':'全部續通');
 const label=node('label',key+'　選擇內側加筋支數');
 label.style.gridColumn='1 / -1';
 label.append(chosen);controls.append(label);
 const trial=node('form'),inputGrid=node('div',undefined,'beam-choices');
 const inputs=['左','右'].map(side=>{
  const l=node('label',side+'截點 x（m）'),input=node('input');
  input.type='text';input.inputMode='decimal';input.maxLength=16;
  input.setAttribute('aria-label',side+'截點 x（m）');
  l.append(input);inputGrid.append(l);return input;
 });
 const issue=node('p');issue.setAttribute('role','status');
 const apply=button('依我的截點出題',()=>trial.requestSubmit());
 trial.append(inputGrid,apply,issue);
 function reset(){
  decisionOK=false;mark(false);decision.replaceChildren();issue.textContent='';
 }
 trial.oninput=reset;
 function selectCount(){
  geometryOK=false;reset();
  inputs.forEach(el=>{el.value='';});
  m=barEnvelope(tc,beam,i,s,top,Number(chosen.value));
  const first=trendForm({fields:limitFields(m),practice:true},(_,res)=>{
   geometryOK=res.correct===res.total;mark(geometryOK&&decisionOK);return '';
  });
  first.addEventListener('input',()=>{geometryOK=false;mark(false);});
  limits.replaceChildren(first,solution('查看留筋容量、需筋區間與彎矩包絡圖',()=>limitSteps(m),
   ()=>[barPlot(tc,beam,i,null,m)]));
  trial.hidden=!m.cut;
  if(!m.cut)assessPoints([]);
 }
 function assessPoints(points){
  reset();
  const r=checkDetail(m,points,baseOK);
  const form=trendForm({fields:decisionFields(m,r),practice:true},(_,res)=>{
   decisionOK=res.correct===res.total;mark(geometryOK&&decisionOK);
   return r.ok?'此面通過題設檢核。':'此面仍須調整，展開詳解可查原因。';
  });
  form.addEventListener('input',()=>{decisionOK=false;mark(false);});
  decision.append(node('h4',m.cut?'核對續伸、錨定及兩截點剪力':'核對連續筋與錨定'),
   node('p','錨定餘裕取各組適用檢核的最小值。無簡支或反曲點適用時該欄填 0。比值按每組同時剪扭逐一計算後取大。'),
   form,solution('查看逐組錨定、剪力與截斷判斷',()=>decisionSteps(m,r),()=>[barPlot(tc,beam,i,null,m,points)]));
 }
 trial.onsubmit=ev=>{
  ev.preventDefault();
  const x=inputs.map(el=>/^(?:\d+\.?\d*|\.\d+)$/.test(el.value.trim())?Number(el.value):NaN);
  reset();
  if(!(x[0]>m.left&&x[1]<m.right&&x[0]<x[1])){
   issue.textContent='兩點請以 m 填在淨跨內。皆自本跨左支承中心起算，左點須小於右點。';return;
  }
  assessPoints(x);
  decision.querySelector('input')?.focus({preventScroll:true});
 };
 result.append(node('p',spanName(i)+'　'+schedule(s)),controls,
  node('p',top?'負筋由兩端支承各向跨內伸，中央兩截點間只留連續筋。':'正筋中央加筋保留在兩截點之間，外側兩段只留連續筋。'),
  node('p','保留角筋，將其餘連續筋均分於原排位置，不能整除時取最近格，半格向右。先按全跨固定抗扭份額求留筋容量與理論界線，再自行選擇實際截點。無需筋界線填 0，淨筋非正或不符拉力控制時可採用容量填 0。'),
  limits,trial,decision);
 selectCount();
 return result;
}
