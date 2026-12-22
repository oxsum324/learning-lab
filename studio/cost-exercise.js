import {initialQuote} from './beam-cost.js?v=0.57.0';
import {endText} from './stock-exercise.js?v=0.57.0';
import {bars} from '../rebar.js?v=0.57.0';
import {stockExample} from './stock-exercise.js?v=0.57.0';
import {wholeBeam} from './beam-run.js?v=0.57.0';

// A separate ordinary-beam cost problem. Same geometry, force envelope,
// tie pitch, anchorage and detailing requirements for all three bids.
const jobs=[
 [6.7,3500,'P',[6.85,7.4,6.85,7.4]],
 [5.45,2900,'Q',[5.475,6.025,6.575,7.125,7.675]],
 [6.1,3500,'R',[6.075,7.285,9.155,11.465]],
 [2,2900,'Q',[1,2,3.3,4.5,5.4]],
 [1.6,3200,'P',[2.45,3.55,4.1,5.2,6.3]]
];

export function costExamples(tc){
 const {plans,beam,input:base}=stockExample(tc);
 const id=Number(tc.id.split('-').at(-1));
 const [x,length,kind,locations]=jobs[id-1];
 return ['B 柱頂筋全搭接','B 柱頂筋全機續','B 柱頂筋混用'].map((title,i)=>{
  const input=structuredClone(base),j=input.top.links[0];
  j.profile=id===2||id===3?'full':'ordinary';j.critical=null;
  j.rods=locations.map((pos,k)=>({
   ...(i===0||i===2&&k%2===0?{kind:'lap',x,length}:{kind,x:pos}),
   integrity:id===5&&(k===1||k===2)
  }));
  const result=wholeBeam(tc,beam,plans,input);
  if(!result.ok)throw Error(result.issues.join('、'));
  return {title,input,result,plans,beam};
 });
}

export function costQuote(tc){
 const q=initialQuote();
 const id=Number(tc.id.at(-1));
 if(id===3){q.offers[0].price=20;q.offers[1].price=24;q.R=520;}
 if(id===4)q.Q=560;
 if(id===5){q.offers[1].price=24;q.offers[2].price=23;q.P=360;}
 return q;
}

export const priceRules=[
 '本練習按同一梁的縱筋計價。成品長 l 按中心線展開，最後向上取整至 mm。車牙耗長是題給的端面修整損失，非螺紋長。毛料 b＝l＋車牙端數×每端耗長。一組筒身只計一只，連接的兩支筋各車一端。機錨另計，不加車牙。',
 '每支原材長 L，排 n 件，鋸縫 k。若 Σb＋(n−1)k＝L，最後一件用原端，鋸 n−1 刀。其餘須能鋸滿 n 刀，餘長 r＝L−Σb−nk。尾端不足一個完整鋸縫且不能用原端時，該排法不成立。',
 '各方案的期初庫存相同，每號至多一支。同號同材質可在各跨間共料。先排完本梁各件，剩下 r 達門檻才回庫，未達者算廢短料。未領用的庫料不計費也不折抵。庫料領退同價，回庫金額代表後續可再利用的價值。',
 'A 取單支 cm²，長度用 mm，密度 7850 kg/m³。每段重量＝A×長×0.000785 kg。投入＝新購＋領庫＝成品＋鋸耗＋車耗＋廢短料＋回庫。淨損耗率＝100×(鋸耗＋車耗＋廢短料)/投入，按重量比。搭接重疊是已用成品，不能當成廢料。',
 '材料費＝新購重×該定尺單價＋領庫重×庫料單價。另扣回庫重×庫料單價。五金費按 P、Q、R 各型及機錨逐只計，分側機錨兩端分計，每支側筋兩端各一只。加工費依鋸切刀數、車牙端數、搭接對數與彎折處數計。每彎鉤一處，柱內每段非零偏移兩處。',
 '淨總成本＝材料費−回庫折抵＋五金費＋加工費。依各號數獨立排料，以最低淨總成本為目標。每次選最長未排件，分別試新料與尚未領用的同號庫料，再枚舉可同裁的組合。餘下的件重複求最低費用，不能只找最省支數的組合。每號同價依序取廢重、新購支數、領庫支數及刀數較少者。',
 '每案只採一種新料定尺，不得拼接成品。排不下者不參與比價。同價最低者任選，價差按次低減最低，並列時為零。保留原值到最後才取小數三位。只計題設縱筋費用，不含箍筋、稅運與工期。'
];

export const metrics=[
 ['buy','新購支數','支'],['draw','領用庫料','支'],['saw','鋸切刀數','刀'],
 ['sawKg','鋸縫耗重','kg'],['threadKg','車牙耗重','kg'],['scrapKg','廢短料','kg'],
 ['returnKg','回庫重量','kg'],['loss','淨損耗率','%'],['steel','材料費（折抵前）','元'],
 ['credit','回庫折抵','元'],['hardware','五金費','元'],['work','加工費','元'],['total','淨總成本','元']
];
export function costFields({rows,winners,gap}){
 const fields=rows.map(r=>({id:'fit-'+r.label,part:'fit',label:r.label+' 能否排完',choices:['可行','無法排完'],value:r.ok?1:2}));
 const num=(part,id,label,unit,value)=>fields.push({id,part,label,unit,value,integer:['支','刀'].includes(unit),absoluteTolerance:.000500001});
 for(const row of rows)if(row.ok){
  for(const [key,label,unit] of metrics)num(row.label,row.label+'-'+key,label,unit,row.t[key]);
 }
 if(winners.length){
  const accepted=winners.map(v=>rows.indexOf(v)+1);
  fields.push({id:'cheapest',part:'rank',label:'最低淨總成本方案',choices:rows.map(r=>r.label),value:accepted[0],accepted});
  if(gap!=null)num('rank','saving','比次低價省下','元',gap);
 }
 return fields;
}

const f=x=>Number(x.toFixed(6)),out=x=>x.toFixed(3);
export function blankSteps(row,q){
 const list=['先由截點與接頭算各件成品，再加實際車牙端面耗長。以下用 mm，X 自 A 軸起。'];
 for(const p of row.parts){
  const {a,b}=p;
  list.push(`${p.id}　D${p.size} ${p.route}。${endText(a)}。${endText(b)}。展長 ${f(b.x)}−(${f(a.x)})＋${f(a.extra)}＋${f(b.extra)} ≈ ${f(p.raw)}。進位後毛料 ${p.mm}＋${p.threads}×${q.thread}＝${p.blank}。`);
 }
 return list;
}

export function priceSteps(row,q){
 const {label,offer,parts,counts:c,t,bins}=row;
 const list=[`${label}　新料 ${offer.length} mm，每公斤 ${offer.price} 元。先按號數分開，再以本案價格比較排法。`];
 if(!row.ok){
  const v=parts.filter(p=>p.size===row.size),long=Math.max(...v.map(p=>p.blank));
  list.push(`D${row.size} 無法排完。最長毛料 ${long} mm，期初同號庫料 ${q.inventory[row.size]??0} mm。檢查單件超長、最後一刀所需寬度及庫料是否已用。不得以兩段拼成一件，本案不報零元。`);
  return list;
 }
 for(const size of new Set(bins.map(b=>b.size))){
  const group=bins.filter(b=>b.size===size),w=bars(1,size).one*.000785;
  list.push(`D${size}　每 mm 重 ${bars(1,size).one}×0.000785 kg。`);
  group.forEach((b,k)=>{
   const sum=b.items.reduce((a,p)=>a+p.blank,0);
   list.push(`D${size} 第 ${k+1} 支${b.use?'領庫':'新購'}　${b.items.map(p=>p.id+'（'+p.blank+'）').join('＋')}。餘 ${b.cap}−${sum}−${b.cuts}×${q.kerf}＝${b.rest} mm，${!b.rest?'無餘料':b.returned?'回庫':'廢短料'}。`);
  });
  const total=key=>group.reduce((s,b)=>s+key(b),0);
  const kg=mm=>mm+' mm（'+f(mm*w)+' kg）';
  list.push(`D${size}　新購 ${kg(total(b=>b.use?0:b.cap))}，領庫 ${kg(total(b=>b.use?b.cap:0))}，鋸耗 ${kg(total(b=>b.cuts*q.kerf))}，車耗 ${kg(total(b=>b.items.reduce((s,p)=>s+p.threads*q.thread,0)))}，廢短料 ${kg(total(b=>b.rest-b.returned))}，回庫 ${kg(total(b=>b.returned))}。`);
 }
 const input=t.newKg+t.oldKg;
 list.push(
  `新購 ${t.buy} 支、領庫 ${t.draw} 支。投入 ${f(t.newKg)}＋${f(t.oldKg)} ≈ ${f(input)} kg。扣除成品 ${f(t.netKg)} 與回庫 ${f(t.returnKg)} kg，應與鋸耗、車耗及廢短料合計相同。`,
  `淨損耗率 (${f(t.sawKg)}＋${f(t.threadKg)}＋${f(t.scrapKg)}) / ${f(input)} × 100% ≈ ${out(t.loss)}%。`,
  `材料費 ${f(t.newKg)}×${offer.price}＋${f(t.oldKg)}×${q.transfer} ≈ ${out(t.steel)} 元。回庫折抵 ${f(t.returnKg)}×${q.transfer} ≈ ${out(t.credit)} 元。`,
  `五金依序為 P、Q、R、機錨。${c.P}×${q.P}＋${c.Q}×${q.Q}＋${c.R}×${q.R}＋${c.anchor}×${q.anchor}＝${t.hardware} 元。`,
  `加工依序為鋸切、車牙、搭接及彎折。${t.saw}×${q.saw}＋${c.tap}×${q.tap}＋${c.lap}×${q.lap}＋${c.bend}×${q.bend}＝${t.work} 元。`,
  `淨總成本 ${f(t.steel)}−${f(t.credit)}＋${t.hardware}＋${t.work} ≈ ${out(t.total)} 元。`
 );
 return list;
}

export function rankSteps({rows,winners,gap}){
 const list=rows.map(r=>r.label+'　'+(r.ok?`損耗 ${out(r.t.loss)}%，材料淨額 ${out(r.t.steel-r.t.credit)}，五金 ${r.t.hardware}，加工 ${r.t.work}，合計 ${out(r.t.total)} 元。`:'無法排完，排除。'));
 if(!winners.length)return [...list,'沒有可行方案，請改定尺或接頭配置。'];
 const best=winners[0],next=rows.filter(r=>r.ok).sort((a,b)=>a.t.total-b.t.total)[1];
 list.push('本組報價最低為 '+winners.map(r=>r.label).join('、')+'。'+(next?
  `次低 ${next.label}，差額 ${f(next.t.total)}−${f(best.t.total)} ≈ ${out(gap)} 元。分解為材料淨額差 ${out(next.t.steel-next.t.credit-best.t.steel+best.t.credit)}、五金差 ${next.t.hardware-best.t.hardware}、加工差 ${next.t.work-best.t.work} 元。`:'僅此一案可行。'));
 const lean=rows.filter(r=>r.ok).sort((a,b)=>a.t.loss-b.t.loss)[0];
 if(lean.t.total>best.t.total+1e-7)list.push(`${lean.label} 損耗率最低，總價卻高 ${out(lean.t.total-best.t.total)} 元。搭接重疊屬成品，仍要購料，套筒與車牙也會影響選擇。`);
 return list;
}
