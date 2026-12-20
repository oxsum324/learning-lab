import {compare} from './beam-cost.js?v=0.47.0';
import {costExamples,costQuote,priceRules,blankSteps,priceSteps,rankSteps,costFields} from './cost-exercise.js?v=0.47.0';
import {wholeSteps,wholeRules} from './whole-exercise.js?v=0.47.0';
import {stockRules} from './stock-exercise.js?v=0.47.0';
import {schedule} from './continuous-bank.js?v=0.47.0';
import {name,spanName} from './continuous.js?v=0.47.0';
import {endings,connections} from './beam-anchors.js?v=0.47.0';
import {profiles,projectRules} from './couplers.js?v=0.47.0';
import {trendNumber} from './trends.js?v=0.47.0';
import {barTable} from '../rebar.js?v=0.47.0';
import {formulaReview} from './formula-review.js?v=0.47.0';

const code=i=>String.fromCharCode(65+i);
function layout({input,plans}){
 const lines=plans.map((s,i)=>spanName(i)+'　'+schedule(s));
 for(const face of ['top','bottom']){
  const {ends,cuts,links}=input[face];
  const title=face==='top'?'頂筋':'底筋';
  lines.push(title+' 左右端依序為 '+ends.map(k=>endings[k]).join('、')+'。'+cuts.map((c,i)=>spanName(i)+(c.cut?' 截 '+c.cut+' 支，x＝'+c.points.join('、')+' m':' 不截')).join('。'));
  links.forEach((l,i)=>{
   let s=name(i+1)+title+'　'+connections[l.mode]+'。';
   if(l.rods){
    s+=profiles[l.profile]+'，'+projectRules[l.rule]+'。'+(l.critical!=null?'降伏斷面 X＝'+l.critical+' m。':'');
    s+=l.rods.map((p,k)=>'筋位 '+(k+1)+(p.integrity?'（整體性）':'')+' '+(p.kind==='lap'?'搭接 X＝'+p.x+' m，長 '+p.length+' mm':p.kind+' 筒心 X＝'+p.x+' m')).join('。');
   }else if(l.batches)s+=l.batches.map(b=>b.count+' 支自 X＝'+b.start+' m 搭 '+b.length+' mm').join('。');
   else if(l.length)s+='自 X＝'+l.start+' m 搭 '+l.length+' mm。';
   lines.push(s);
  });
 }
 return lines;
}

// Only compare snapshots made for the same detailing requirements.
function context(input){
 return JSON.stringify(['top','bottom'].map(f=>input[f].links.map(j=>[
  j.profile??'ordinary',j.rule??'none',j.critical??null,
  j.rods?.flatMap((p,k)=>p.integrity?[k]:[])??[]
 ])));
}

function quoteForm({node,button},tc,onEdit,onRun){
 const q=costQuote(tc),box=node('div',undefined,'cost-quote');
 const inputs=[];
 function grid(title){
  const row=node('div',undefined,'beam-choices');
  box.append(node('strong',title),row);return row;
 }
 function field(row,obj,key,title,tag=key){
  const label=node('label',title),el=node('input');
  el.type='text';el.inputMode='numeric';el.maxLength=7;el.dataset.quote=tag;
  el.setAttribute('aria-label',title);
  el.value=obj[key];label.append(el);row.append(label);
  inputs.push({el,obj,key,initial:obj[key]});
 }
 const offers=grid('定尺及鋼筋報價');
 q.offers.forEach((o,i)=>{
  field(offers,o,'length','定尺 '+(i+1)+'（mm）','length'+i);
  field(offers,o,'price','單價 '+(i+1)+'（元/kg）','price'+i);
 });
 const inventory=grid('期初同材質庫料 · 各一支，填 0 表示無庫存');
 for(const size of Object.keys(q.inventory))field(inventory,q.inventory,size,'D'+size+'（mm）','old'+size);
 const cuts=grid('加工耗長與餘料');
 for(const [k,label] of Object.entries({kerf:'鋸縫 mm/刀',thread:'車牙 mm/端',threshold:'回庫下限 mm',transfer:'領退元/kg'}))field(cuts,q,k,label);
 const costs=grid('五金與加工 · 元');
 for(const [k,label] of Object.entries({P:'P／只',Q:'Q／只',R:'R／只',anchor:'機錨／只',saw:'鋸切／刀',tap:'車牙／端',lap:'綁搭／對',bend:'彎折／處'}))field(costs,q,k,label);
 box.oninput=onEdit;
 const run=button('依報價出題',()=>{
  for(const {el,obj,key} of inputs)obj[key]=trendNumber(el.value);
  onRun(structuredClone(q));
 });
 run.classList.add('price-run');
 box.append(run,button('還原題給單價及加工條件',()=>{
  for(const {el,initial} of inputs)el.value=initial;
  onEdit();
 }));
 return box;
}

function chart(node,row){
 const box=node('div',undefined,'stock-strips');
 for(const b of row.bins){
  const band=node('div',undefined,'stock-band');
  band.setAttribute('aria-hidden','true');
  for(const p of b.items){
   const el=node('span',p.blank/b.cap>.12?p.id:'');
   el.style.width=(100*p.blank/b.cap)+'%';
   band.append(el);
  }
  const note=b.returned?'回庫':b.rest?'廢短料':'無餘料';
  box.append(node('small',`D${b.size} ${b.use?'領庫':'新料'} ${b.cap}　${b.items.map(p=>p.id).join('＋')}　${b.cuts} 刀，${note} ${b.rest} mm`),band);
 }
 return box;
}

function rankedTable(node,bid){
 const table=node('table',undefined,'price-table');
 table.append(node('caption','可行方案依淨總成本排序'));
 const line=(tag,cells)=>{
  const tr=node('tr');
  for(const value of cells)tr.append(node(tag,value));
  table.append(tr);
  return tr;
 };
 line('th',['方案','損耗率','總價（元）']);
 const sorted=bid.rows.filter(r=>r.ok).sort((a,b)=>a.t.total-b.t.total);
 for(const row of sorted){
  const tr=line('td',[row.label,row.t.loss.toFixed(3)+'%',row.t.total.toFixed(3)]);
  if(bid.winners.includes(row))tr.className='price-best';
 }
 return table;
}

function patternHint(v){
 const list=v.parts.map(p=>p.id+'　D'+p.size+' '+p.route);
 return [...list,...v.bins.map(b=>'D'+b.size+(b.use?' 領庫':' 新料')+'　'+b.items.map(p=>p.id).join('＋'))];
}

function exercises({node,trendForm,solution},body,options,q,bid){
 const fields=costFields(bid),extra=node('div'),progress=node('p'),done=new Set();
 const status=()=>{progress.textContent='核對正確 '+done.size+' / '+new Set(fields.map(f=>f.part)).size+' 組';};
 status();progress.setAttribute('role','status');
 function quiz(part){
  const list=fields.filter(f=>f.part===part);
  function update(ok){
   if(ok)done.add(part);else done.delete(part);
   if(part==='fit')extra.hidden=!ok;
   status();
  }
  const form=trendForm({fields:list,practice:true},(_,r)=>{
   update(r.correct===list.length);
   return part==='fit'&&!extra.hidden?(bid.winners.length?'請繼續核算成本。':'請更改定尺或配置。'):'';
  });
  form.addEventListener('input',()=>update(false));
  return form;
 }
 body.append(node('h4','先判斷各案能否排完'),node('p','字母為配置，數字為定尺編號。將鋸縫與車牙算入後逐一判斷，整組答對再填費用。重量、百分比及金額取小數 3 位。可選用排料提示，再自行計價。'),progress,quiz('fit'),extra);
 extra.hidden=true;
 for(const v of bid.rows)if(v.ok){
  const d=node('details',undefined,'cost-row');
  d.append(node('summary',v.label+'　'+options[v.i].title+' · '+v.offer.length/1000+' m'),solution('排料提示 · 只列成品編號及分組',()=>patternHint(v)),quiz(v.label));
  extra.append(d);
 }
 if(bid.winners.length)extra.append(node('h4','比較全梁縱筋淨總成本'),quiz('rank'));
 body.append(solution('查看各案損耗、成本排名與差額',()=>rankSteps(bid),()=>bid.winners.length?[rankedTable(node,bid)]:[]));
 for(let i=0;i<options.length;i++){
  const rows=bid.rows.filter(v=>v.i===i),tag=code(i);
  body.append(solution(tag+'　整梁及接頭檢核詳解',()=>wholeSteps(options[i].result)),
   solution(tag+'　逐支展開與車牙前毛料長度',()=>blankSteps(rows[0],q)));
  for(const row of rows)body.append(solution(row.label+'　排料圖、耗損與單價代入',()=>priceSteps(row,q),()=>row.ok?[chart(node,row)]:[]));
 }
}

export function costPanel(ctx){
 const {tc,node,button,solution}=ctx,root=node('section',undefined,'cost-lab'),panel=node('div'),body=node('div'),messages=node('p');
 const saved=[];
 let active;
 let options=[],examples;
 messages.setAttribute('role','status');
 function reset(){body.replaceChildren();messages.textContent='';}
 function show(custom,refresh=false){
  if(active===custom&&!refresh)return;
  active=custom;

  if(!custom)examples??=costExamples(tc);
  options=custom?saved:examples;
  reset();panel.replaceChildren();
  panel.append(node('h4',custom?'我的整梁方案':'獨立比價題 · 相同配筋與接頭條件'),
   node('p',custom?'下列為加入當下的配置。修改下方接頭不會覆寫已加入的方案，請另存後再比較。改動斷面或主筋會清空本步。':'本題另給一般受彎梁，沿用本題跨度、支承及載重。請依下列配筋表比較 B 柱頂筋的三種接法，其他部位固定。'),
   node('p','各案獨立領料。側縱筋逐跨各自機錨。報價為教學假設，均可調整。各欄填整數，定尺 9000 至 15000 mm。展開方案看截點、端錨與接頭位置，展開公式查計價條件。'),
   formulaReview('加工耗長、庫料領退與淨成本',[barTable,wholeRules[0],wholeRules[3],...stockRules.slice(0,4),...priceRules]));
  options.forEach((o,i)=>{
   const d=solution(code(i)+'　'+o.title+' · 題給配置',()=>layout(o));
   if(custom)d.append(button('移除此案並清空比價作答',()=>{saved.splice(i,1);show(true,true);}));
   panel.append(d);
  });
  if(options.length)panel.append(quote,messages,body);
  else panel.append(node('p','請先在整梁配置區按「加入我的比價方案」。'));
 }
 const quote=quoteForm(ctx,tc,reset,q=>{
  reset();
  try{exercises(ctx,body,options,q,compare(options,q));}
  catch(e){messages.textContent=e.message;}
 });
 const open=button('開始定尺與接頭比價',()=>show(false));
 open.classList.add('cost-start');
 root.append(node('h4','加工、餘料與成本'),node('p','比較搭接、機械續接及混用的損耗與總價。可做獨立比價題，或在下方完成整梁配置後，逐案加入自己的方案。'),
  open,button('查看我的比價方案',()=>show(true)),panel);
 if(tc.id==='rc-cont-1'&&new URLSearchParams(location.search).get('cost')==='1')show(false);
 function save(input,result,plans){
  if(!result.ok)throw Error('整梁檢核未通過，請先修正。'+result.issues.join('。'));
  if(saved.length>=3)throw Error('已加入三案，可先移除其中一案。');
  if(saved.length&&context(input)!==context(saved[0].input))throw Error('各案的構造情境、工地條件、臨界斷面及指定整體性筋須相同。');
  saved.push({input:structuredClone(input),result,plans:structuredClone(plans),title:'自選配置'});
  show(true,true);
  root.scrollIntoView({block:'start'});
 }
 return {root,save};
}
