import {initialPlan,designLayout} from '../rc-redesign.js?v=0.36.0';
import {sectionSteps,demandSteps,longitudinalSteps} from './interaction-bank.js?v=0.36.0';
import {barTable} from '../rebar.js?v=0.36.0';
import {betaRule} from '../rc-strength.js?v=0.36.0';

const f=x=>Number(x.toPrecision(7));
const examples={
 'rc-mvt-1':{},'rc-mvt-2':{tSize:29},'rc-mvt-3':{spacing:200},
 'rc-mvt-4':{tSize:25,outer:3,inner:2,gap:30,spacing:120},'rc-mvt-5':{sides:2}
};
export const redesignRules=[
 '§25.2 同排淨距至少 max(25 mm, db, 4dagg/3)，兩排上下對齊，垂直淨距至少 25 mm。水平可用淨寬＝b−2(保護層＋箍筋直徑)。',
 '自受拉面量 y₁＝保護層＋箍筋直徑＋主筋半徑。雙排同徑時 y₂＝y₁＋主筋直徑＋排間淨距。由壓緣量 dᵢ＝h−yᵢ，dt＝d₁，d＝Σ(Aᵢdᵢ)/ΣAᵢ。',
 '沿用原題剪扭公式，按新 d 計算剪扭應力、Vc、Av/s、R 及間距限制。雙肢實配量＝2Ab/s，s 用 cm。實際選配間距須同時符合用量及構造上限。',
 '令每側中間筋有 n 支，直邊分段 H＝ho/(n＋1)。沿封閉箍筋中心線分配 Al，受拉外排負擔 F＝Al(bo＋H)/ph，每支側筋負擔 Al H/ph。內排只供彎曲。',
 '受拉面餘額 An＝ΣAᵢ−F，彎曲形心 df＝(ΣAᵢdᵢ−F dt)/An。按 df 反求彎曲需筋量，最小量仍用 d。各排降伏且拉力控制時，a＝An fy/(0.85f′c bw)，φMn＝0.90 An fy(df−a/2)。',
 betaRule,'由 c＝a/β₁，εt＝0.003(dt−c)/c。整排與扣筋後均須滿足 εt ≥ fy/Es＋0.003 及最內層 εi ≥ fy/Es。',barTable
];

export function planLabel(p,q){
 const face=p.Mu<0?'頂':'底';
 const layout=q.inner?'（外 '+q.outer+'、內 '+q.inner+'，淨距 '+q.gap+' mm）':' 單排';
 return face+'筋 '+(q.outer+q.inner)+'-D'+q.tSize+layout+'，對面 '+q.opp+'-D'+q.oppSize+
  '，每側 '+q.sides+'-D'+q.sideSize+'，封閉 D'+p.tieSize+' @ '+q.spacing+' mm';
}
export function reference(c){
 const q={...initialPlan(c.params),...examples[c.id]};
 const answer=redesignAnswer(c.params,q);
 if(!answer.x.ok)throw Error('範例未通過 '+c.id);
 return {q,...answer};
}
export function redesignAnswer(p,q){
 const x=designLayout(p,q);
 if(x.errors.length)return {x};
 const {g,m,main,back,mid,front,rear,layout,net,edge,df,dt,di,face,vertical,side,flex,gross,residual}=x;
 const {fy,fc}=p;
 const field=(id,label,unit,value,extra)=>({id,label,unit,value,...extra});
 const precision={absoluteTolerance:.00500001};
 const fields=[
  field('area','受拉面縱筋總面積','cm²',main.cm2),
  field('d','新有效深度 d','cm',g.d,precision),
  field('net','扣除抗扭後 An','cm²',net),
  ...(q.inner?[field('df','扣筋後彎曲形心 df','cm',df,precision)]:[]),
  field('as','彎曲所需 As（含最小量）','cm²',flex.as),
  field('et','整排最外層應變 εt','‰',gross.et*1000),
  field('rate','雙肢需求 R','cm²/cm',m.rate),
  field('limit','間距上限（取整前）','mm',m.ceiling*10,precision),
  field('supply','選配雙肢量','cm²/cm',x.supply),
  field('ok','選配後綜合判斷','',x.ok?1:2,{integer:true,choices:['足夠','不足，須再調整']})
 ];
 const steps=[
  planLabel(p,q).replace(' @ ','，間距 ')+'。固定斷面、內力和箍筋號數。先查 CNS 560，縱筋號數須換成標稱直徑與面積。',
  `箍內淨寬＝${p.b}−2×(${p.cover}＋${g.tie.diameter})＝${f(x.inside)} mm。受拉外排淨距＝(${f(x.inside)}−${q.outer}×${main.diameter})/(${q.outer}−1)＝${f(x.frontFit.clear)} mm ≥ ${f(x.frontFit.min)} mm。對面淨距 ${f(x.backFit.clear)} mm ≥ ${f(x.backFit.min)} mm。`,
  `外排與內排同號時可按支數加權。受拉面 ${main.mark}，總面積＝${main.count}×${main.one}＝${main.cm2} cm²。`,
  ...layout.steps,
  `d 供剪力與最小量計算。應變另用最外層 dt＝${f(dt)} cm。${q.inner?'內排深度 d₂＝'+f(di)+' cm。':'單排 d＝dt。'}`,
  ...sectionSteps(p,g),...demandSteps(p,g,m),...longitudinalSteps(p,g,m),
  `取 Al＝${f(m.al)} cm²。每側 ${q.sides} 支中間筋把直邊分成 ${q.sides+1} 段，H＝${f(g.ho)}/${q.sides+1}＝${f(vertical)} cm。每支側筋需 ${f(m.al)}×${f(vertical)}/${f(g.ph)}＝${f(side)} cm²，D${mid.size} 實有 ${mid.one} cm²。`,
  `水平分段 L＝bo/(外排支數−1)。角筋分攤 (L＋H)/2，中間筋分攤 L。乘以 Al/ph 得受拉面單支最大需求 ${f(front.peak)} cm²、對面 ${f(rear.peak)} cm²，單支實有 ${main.one}、${back.one} cm²。周邊最大分段 ${f(x.pitch)} cm，限 30 cm。縱筋直徑至少 max(9.5,0.042×${q.spacing})＝${f(x.minDiam)} mm。`,
  `兩端角筋各分攤半段 H，所以外排抗扭份額 F＝${f(m.al)}×(${f(g.bo)}＋${f(vertical)})/${f(g.ph)}＝${f(face)} cm²。An＝${main.cm2}−${f(face)}＝${f(net)} cm²。`,
  q.inner?`外排扣筋後餘 ${f(edge)} cm²，內排仍有 ${f(q.inner*main.one)} cm²。彎曲形心 df＝(${f(edge)}×${f(dt)}＋${f(q.inner*main.one)}×${f(di)})/${f(net)}＝${f(df)} cm。外排扣筋後形心向內移。`:'單排扣除部分面積後形心不變，df＝d。',
  `忽略壓筋，取 k＝0.85×${fc}×${g.bw}＝${f(flex.k)} kgf/cm。由 0.90ka(df−a/2)＝|Mu|×10⁵ 取小根 a＝${f(df)}−√[${f(df)}²−2×${flex.M}/(0.90×${f(flex.k)})]＝${f(flex.a)} cm。`,
  `As,calc＝ka/fy＝${f(flex.calc)} cm²。As,min＝max(0.8√${fc},14)×${g.bw}×${f(g.d)}/${fy}＝${f(flex.min)} cm²。取大得 ${f(flex.as)} cm²，與 An 比較。`,
  gross.derivation[0],
  ...[['整排',gross,main.cm2],['扣筋後',residual,net]].flatMap(([name,r,area])=>[
   `${name}試算 a＝${f(area)}×${fy}/${f(flex.k)}＝${f(r.a)} cm，c＝a/β₁＝${f(r.c)} cm。平截面應變為線性，εt＝3×(${f(dt)}−${f(r.c)})/${f(r.c)}＝${f(1000*r.et)}‰。`,
   `最內層 εi＝3×(${f(di)}−${f(r.c)})/${f(r.c)}＝${f(1000*r.ei)}‰。須達降伏 ${f(1000*r.ey)}‰，最外層須達拉力控制 ${f(1000*r.limit)}‰。${r.valid?'兩者符合。':'假設不成立，須調整。'}`
  ]),
  x.capacity==null?'扣筋後不滿足拉力控制或內排降伏，不能套用此彎矩強度簡式。':
   `扣筋後 φMn＝0.90×${f(net)}×${fy}×(${f(df)}−${f(residual.a)}/2)/10⁵＝${f(x.capacity)} tf·m，${x.capacity>=Math.abs(p.Mu)?'達到':'低於'} |Mu|＝${Math.abs(p.Mu)} tf·m。整排應變亦須通過。`,
  `用量限距＝2×${g.tie.one}/${f(m.rate)}×10＝${f(10*m.quantityMax)} mm。Vs 與 1.06√f′c bw d＝${f(2*g.Vc)} kgf 比較，剪力限距取 ${m.high?'d/4':'d/2'}＝${f(m.shearMax*10)} mm。橫向肢距 ${f(g.bo)} cm，限 ${f(m.crossMax)} cm。`,
  `扭力限距 min(ph/8,30 cm)＝${f(g.sMax*10)} mm。三限取小得 ${f(m.ceiling*10)} mm，與自選 ${q.spacing} mm 比較。實配雙肢量＝2×${g.tie.one}/${q.spacing/10}＝${f(x.supply)} cm²/cm，須達 R＝${f(m.rate)} cm²/cm。`,
  `按需求保留剪力 Av/s，已達最小量 ${f(m.minRate)} cm²/cm。每壁可供扭力 (${f(x.supply)}−${f(m.av)})/2＝${f(x.available)} cm²/cm，須達 ${f(m.at)} cm²/cm。若為負值，連剪力需求都不足。`,
  x.ok?'此配置通過題設檢核。其他滿足同樣限制的配置也可採用。':'此配置不足。'+x.issues.join('。')+'。'
 ];
 return {x,fields,steps};
}
