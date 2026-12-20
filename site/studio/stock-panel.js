import {stockPlan,checkLayout} from './beam-stock.js?v=0.47.0';
import {stockSteps,stockFields} from './stock-exercise.js?v=0.47.0';
import {trendNumber} from './trends.js?v=0.47.0';

export function strips(node,groups,stock){
 const box=node('div',undefined,'stock-strips');
 for(const g of groups){
  box.append(node('strong','D'+g.size+' · '+g.bins.length+' 支原材'));
  g.bins.forEach(({id,items,rest},i)=>{
   const band=node('div',undefined,'stock-band');
   band.setAttribute('aria-hidden','true');
   for(const p of items){
    const part=node('span',p.mm/stock>.15?p.id:'');
    part.style.width=(100*p.mm/stock)+'%';
    band.append(part);
   }
   box.append(node('small',`第 ${id??i+1} 支　${items.map(p=>p.id).join('＋')}　餘 ${rest} mm`),band);
  });
 }
 return box;
}

function manual(node,button,plan){
 const panel=node('details',undefined,'stock-manual'),grid=node('div',undefined,'beam-choices'),inputs=[];
 const message=node('p'),chart=node('div');
 message.setAttribute('role','status');
 panel.append(node('summary','自己排料，檢查每支原材的利用情形'),
  node('p','在各成品下填原材編號。同號鋼筋填相同編號即共用一支原材，不同號數各自從 1 編起。接受任何可行的排法。'));
 for(const g of plan.groups)for(const p of g.list){
  const label=node('label',`D${p.size} · ${p.id} ${p.route}`),el=node('input');
  el.inputMode='numeric';el.maxLength=5;el.dataset.piece=p.id;
  el.setAttribute('aria-label',label.textContent+' 原材編號');
  label.append(el);grid.append(label);inputs.push(el);
 }
 panel.oninput=()=>{chart.replaceChildren();message.textContent='';};
 panel.append(grid,button('檢查我的排料',()=>{
  chart.replaceChildren();
  try{
   const layout=checkLayout(plan,Object.fromEntries(inputs.map(el=>[el.dataset.piece,trendNumber(el.value)])));
   const {all,best}=layout;
   message.textContent=(best?'可行，已達本配置最少支數。':'可行，還有減少支數的空間。')+
    `共 ${all.count} 支，長度損耗 ${all.loss.toFixed(3)}%，重量損耗 ${all.massLoss.toFixed(3)}%。`;
   chart.append(strips(node,layout.groups,plan.stock));
  }catch(e){message.textContent=e.message;}
 }),message,chart);
 return panel;
}

export function stockPanel({node,button,trendForm,solution,result}){
 const root=node('section',undefined,'stock-lab'),label=node('label','原材定尺（m）'),input=node('input'),body=node('div');
 input.type='text';input.inputMode='decimal';input.maxLength=10;input.value='12';
 input.setAttribute('aria-label','原材定尺（m）');label.append(input);
 root.append(node('h4','縱筋定尺與裁切'),label,button('依此定尺重新出題',draw),body);
 input.oninput=()=>body.replaceChildren();
 function draw(){
  body.replaceChildren();
  const mm=trendNumber(input.value)*1000;
  let plan;
  try{
   plan=stockPlan(result,Math.abs(mm-Math.round(mm))<1e-8?Math.round(mm):mm);
  }catch(e){
   body.append(node('p',e.message));
   if(!result.ok)body.append(...result.issues.map(t=>node('p',t)));
   return;
  }
  const fields=stockFields(plan),extra=node('div'),progress=node('p'),passed=new Set();
  const sets=new Set(fields.map(f=>f.part));
  const update=()=>{progress.textContent='裁長與判斷已答對 '+passed.size+' / '+sets.size+' 組。';};
  update();progress.setAttribute('role','status');
  body.append(node('p','依原格位自梁寬左側編號。每個 L 編號代表一件成品。先算各件展長，最後向上取整至 mm，再判斷是否要重排。任一支超長都不可拆料。'),progress);
  function quiz(list,callback){
   const form=trendForm({fields:list,practice:true},(_,r)=>callback(r.correct===list.length));
   form.addEventListener('input',()=>callback(false));
   return form;
  }
  const parts=[...sets].filter(d=>d!=='總計').sort((a,b)=>Number(a.slice(1))-Number(b.slice(1)));
  for(const d of parts){
   const cuts=fields.filter(f=>f.part===d&&f.id.startsWith('stock-L'));
   body.append(node('h4',d+'　各成品裁長'),quiz(cuts,ok=>{
    if(ok)passed.add(d);else passed.delete(d);
    update();return '';
   }));
  }
  const fit=fields.filter(f=>f.id==='stock-fit');
  body.append(quiz(fit,ok=>{
   if(!ok){passed.delete('總計');update();extra.hidden=true;return '';}
   passed.add('總計');update();extra.hidden=false;
   return plan.over.length?'請展開詳解定位超長成品，再調整接頭。':'可進行排料與損耗計算。';
  }),extra);
  extra.hidden=true;
  if(plan.all){
   extra.append(node('p','同號餘料可以留給其他跨。先自行試排，再填固定配置下的最少原材支數及損耗率。百分數填至小數 3 位。'),manual(node,button,plan));
   for(const d of [...parts,'總計']){
    const list=fields.filter(f=>f.part===d&&!f.id.startsWith('stock-L')&&f.id!=='stock-fit');
    extra.append(node('h4',d+'　原材與損耗'),quiz(list,()=>''));
   }
  }
  body.append(solution('查看逐支展開、超長檢核與排料詳解',()=>stockSteps(plan),()=>plan.all?[strips(node,plan.groups,plan.stock)]:[]));
 }
 draw();
 return root;
}
