import {wholeBeam} from './beam-run.js?v=0.55.0';
import {exampleWhole} from './whole-exercise.js?v=0.55.0';
import {hybridPlans} from './coupler-exercise.js?v=0.55.0';
import {analyseBeam} from './continuous.js?v=0.55.0';
import {stockPlan} from './beam-stock.js?v=0.55.0';
import {bars} from '../rebar.js?v=0.55.0';

export const stockRules=[
 '全梁縱筋計頂、底及兩側，箍筋另計。側筋按每側支數、每跨獨立端錨估料，錨具另驗。端柱從柱面用滿柱寬減 40 mm，內柱分側各用半柱寬減 30 mm。直筋、機錨量到切面。伸展需求是下限，不能再加到實配長上。',
 'A 軸為零。全梁 X＝（前面各跨長總和＋本跨 x）×1000 mm。逐格由左至右追到實際切面。直通合成同一支，頂加筋留左右兩段、底加筋留中段。搭接時左支到重疊右端，右支從重疊左端起。套筒兩端筋均量到筒心，假設無端隙，毛料加工損失另按題設加入。筒長只供淨空檢核。',
 '表 25.3.1 的 90° 標準彎鉤取最小內徑，中心半徑 R＝(內徑＋db)/2。實放投影 P 量至鉤外緣，先扣 R＋db/2 才到起彎點。柱面至尾端展長＝P−R−db/2＋πR/2＋12db。§25.4.3 的 ℓdh 查投影，與弧長及直尾分開。',
 '題設來筋在柱寬 W 內以兩段反向等半徑圓弧及中間公切線預成形。R 同上，Δ 為上方搭接公式的筋心偏移合量，套筒取兩排原筋心差。W＝2R sinθ＋T cosθ，Δ＝2R(1−cosθ)＋T sinθ。移項後平方相加得 T＝√(W²＋Δ²−4RΔ)。θ＝atan2(Δ−2R,W)＋atan2(2R,T) 用弧度。來筋才加 2Rθ＋T−W，直通不加。',
 '每一成品將兩端與折彎合計後向上取整至 mm。不得拆段拼料。限相同號數及材質在各跨間共用原材，不扣鋸縫、不計外案餘料。先分號數，各號原材支數至少為總裁長除以定尺向上取整，也至少為超過半支長的成品支數。逐支試排證明能否達到下限。',
 '損耗率按本梁未利用餘料占購入量的百分比。總長口徑用 Σ餘長/Σ購入長，重量口徑用 Σ餘重/Σ購入重。假設密度 7850 kg/m³，A 用 cm²，長用 mm，質量＝A×長×0.000785 kg。不可直接平均各號百分比。'
];

export function stockExample(tc){
 const plans=hybridPlans(tc),beam=analyseBeam(plans);
 const {input}=exampleWhole(tc,beam,plans,'mixed');
 if(tc.id==='rc-cont-1')input.top.links[0]={mode:'mixRight',profile:'ordinary',rule:'none',rods:Array.from({length:4},()=>({kind:'P',x:6.85,integrity:false}))};
 if(tc.id==='rc-cont-4')input.top.links[1]={mode:'split'};
 if(tc.id==='rc-cont-5')input.top.links[0].rods[0].x=1.15;
 if(tc.id==='rc-cont-5')input.bottom.links[0].rods[3].x=8.75;
 const result=wholeBeam(tc,beam,plans,input);
 return {plans,beam,input,result,plan:stockPlan(result)};
}

export function stockFields(plan){
 const fields=[];
 function field(part,id,label,unit,value){
  fields.push({part,id:'stock-'+id,label,unit,value,integer:unit!=='%',absoluteTolerance:.000500001});
 }
 for(const p of plan.pieces)field('D'+p.size,p.id,p.id+'　'+p.route,'mm',p.mm);
 fields.push({part:'總計',id:'stock-fit',label:'每一成品均能由單支原材裁出？',choices:['可以','須重排接頭或更換定尺'],value:plan.over.length?2:1});
 for(const g of plan.groups??[]){
  const d='D'+g.size;
  field(d,d+'net','裁長合計','mm',g.net);
  field(d,d+'count','最少原材','支',g.bins.length);
  field(d,d+'rest','餘長合計','mm',g.rest);
  field(d,d+'loss','本號損耗率','%',g.loss);
 }
 if(plan.all){
  const a=plan.all;
  field('總計','count','各號合計最少原材','支',a.count);
  field('總計','loss','全梁長度損耗率','%',a.loss);
  field('總計','mass','全梁重量損耗率','%',a.massLoss);
 }
 return fields;
}

const f=x=>Number(x.toFixed(6));
const pct=x=>x.toFixed(3)+'%';
export function endText(e){
 let t=e.label+' X＝'+f(e.x);
 if(e.available!=null)t+='（柱面 '+f(e.face)+'，投影 '+e.available+'）';
 if(e.hook){
  const h=e.hook;
  t+=`，R＝${f(h.radius)}，扣 ${f(h.trim)}，加弧 ${f(h.arc)} 及尾 ${f(h.tail)}`;
 }
 if(e.offset){
  const c=e.offset;
  t+=`，來筋 W＝${c.width}，Δ＝${f(c.rise)}，R＝${f(c.radius)}，T＝${f(c.tangent)}，θ＝${f(c.angle)} rad，弧與切線扣柱寬後加 ${f(e.extra)}`;
 }
 return t;
}
export function stockSteps(plan){
 const {stock,pieces,over,all}=plan;
 const steps=[`定尺 ${stock} mm。逐支以全梁投影差加兩端修正。負 X 在 A 軸左方，顯示值僅供核對，最後才進位。`,...stockRules.slice(0,4)];
 for(const p of pieces){
  const {a,b,route,id,mm,size}=p;
  steps.push(`${id}　D${size} ${route}。${endText(a)}。${endText(b)}。展長（mm）＝${f(b.x)}−(${f(a.x)})＋${f(a.extra)}＋${f(b.extra)} ≈ ${f(p.raw)}，裁 ${mm} mm。`);
 }
 if(over.length){
  steps.push('須重排。'+over.map(p=>p.id+' 超出 '+(p.mm-stock)+' mm').join('、')+'。增加原材支數無法補足單件長度。回到整梁配置，改用合格接頭或移動位置，重新檢核傳力、淨距與另一側成品，或更換定尺。');
  return steps;
 }
 steps.push('全部成品可裁。固定這組接頭與截點，才比較最少原材支數。',...stockRules.slice(4));
 for(const g of plan.groups){
  const n=g.bins.length,bought=n*stock;
  const q=g.proof;
  const proof=q?`另只看至少 ${q.t} mm 的成品。長於 ${stock-q.t} mm 的 ${q.alone} 件各需一支，餘下 ${q.rest} 件每支最多裁 ${q.per} 件，故至少 ${q.alone}＋⌈${q.rest}/${q.per}⌉＝${g.lower} 支。`:'';
  steps.push(`D${g.size}　${g.list.length} 件共 ${g.net} mm。長度下限 ⌈${g.net}/${stock}⌉＝${Math.ceil(g.net/stock)} 支，超半支者 ${g.list.filter(p=>p.mm>stock/2).length} 件。${proof}先由長到短試排，每件遍試不同餘長的原材，餘長相同只試一次。`+
   (n>g.lower?`從下限 ${g.lower} 到 ${n-1} 支皆無法排入。`:'下限可達。')+`最少 ${n} 支，以下為一種排法。`);
  g.bins.forEach((b,i)=>steps.push(`D${g.size} 第 ${i+1} 支　${b.items.map(p=>p.id+'（'+p.mm+'）').join('＋')}，餘 ${stock}−${stock-b.rest}＝${b.rest} mm。`));
  const A=bars(1,g.size).one;
  steps.push(`D${g.size} 購入 ${n}×${stock}＝${bought} mm，餘 ${bought}−${g.net}＝${g.rest} mm。損耗 ${g.rest}/${bought}×100% ≈ ${pct(g.loss)}。A＝${A} cm²，購入 ${f(bought*A*.000785)} kg，餘 ${f(g.rest*A*.000785)} kg。`);
 }
 steps.push(`合計購入 ${all.count} 支，長度損耗 (${all.bought}−${all.net})/${all.bought}×100% ≈ ${pct(all.loss)}。重量損耗 (${f(all.boughtMass)}−${f(all.netMass)})/${f(all.boughtMass)}×100% ≈ ${pct(all.massLoss)}。僅比較本題裁料，不代表含接頭成本的最佳設計。`);
 return steps;
}
