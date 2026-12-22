import {designInteraction} from '../rc-interaction.js?v=0.53.0';
import {barTable} from '../rebar.js?v=0.53.0';

const f=x=>Number(x.toPrecision(7));
const titles=['邊梁支承面','平臺外梁','走廊邊梁','轉換層支承梁','挑檐支承梁'];
// b, h, cover, longitudinal bar, closed stirrup, fc, Vu, Tu
const examples=[
 [340,600,40,25,13,280,29,4.4],
 [320,570,40,22,13,280,34,4.2],
 [350,650,45,25,13,350,26,1.8],
 [330,600,40,25,16,280,39,1.2],
 [360,640,40,25,13,350,45,7.3]
];
export const interactionRules=[
 '常重、實心、無軸力非預力梁。用 kgf、cm、kgf/cm²。表 21.2.1 一般剪扭 φ＝0.75。1 tf＝1000 kgf，1 tf·m＝10⁵ kgf·cm。',
 '受拉筋單排 d＝h−c−d箍−d主/2。各側箍筋中心線內縮 c＋d箍/2，沿中心線求 Aoh、ph。剪流面積 Ao＝0.85Aoh。外輪廓另算 Tth＝0.265√f′c Acp²/pcp。Tu＜φTth 得忽略扭力。',
 '表 22.5.5.1(a) 配箍達最小量時，本題取 Vc＝0.53√f′c bw d。式 22.7.7.1a 實心梁要求 √[(Vu/(bw d))²＋(Tu ph/(1.7 Aoh²))²] ≤ φ[Vc/(bw d)＋2.12√f′c]。不通過須改截面重驗。',
 '垂直箍筋 Av/s＝max(0, Vu/φ−Vc)/(fyt d)。非預力梁兩式同取 θ＝45°，At/s＝Tu/(2φ Ao fyt cotθ)。R＝max(Av/s＋2At/s, max(0.2√f′c,3.5)bw/fyt)。雙肢供給為 2Ab/s。',
 '表 9.7.6.2.2 依 Vs 是否超過 1.06√f′c bw d，未超過時沿梁長 ≤ min(d/2,60 cm)，超過時 ≤ min(d/4,30 cm)。另依 §9.7.6.3.3 取 ≤ min(ph/8,30 cm)。',
 '抗扭縱筋 Al ≥ Tu ph/(2φ Ao fy tanθ)，另依 §9.6.4.3 核最小量。設計剪力與扭力不得重複使用同一肢的全斷面。',barTable
];

const choices=['配筋量','剪力間距','扭力間距'];
export function sectionSteps(p,g){
 return [
  `箍筋中心線單側內縮 ${p.cover}＋${g.tie.diameter}/2＝${f(g.r)} mm。bo＝(${p.b}−2×${f(g.r)})/10＝${f(g.bo)} cm，ho＝(${p.h}−2×${f(g.r)})/10＝${f(g.ho)} cm。`,
  `Aoh＝${f(g.bo)}×${f(g.ho)}＝${f(g.Aoh)} cm²，ph＝2×(${f(g.bo)}＋${f(g.ho)})＝${f(g.ph)} cm。此處沿最外封閉箍筋中心線，不能用梁外框。`,
  `先判別可否忽略扭力。外輪廓 Acp＝${g.Acp} cm²、pcp＝${g.pcp} cm。表 21.2.1 一般剪扭取 φ＝0.75。表 22.7.4.1(a) 得 φTth＝0.75×0.265×√${p.fc}×${g.Acp}²/${g.pcp}/10⁵＝${f(g.threshold)} tf·m。Tu＝${f(p.Tu)} tf·m${p.Tu<g.threshold?' 低於門檻，規範允許忽略，本練習保守保留全值。':' 達到門檻，平衡扭力取全值。'}`,
  `常重、無軸力，預定配箍達最小量，表 22.5.5.1(a) 給 Vc＝0.53×√${p.fc}×${g.bw}×${f(g.d)}＝${f(g.Vc)} kgf。須於選定間距後回驗此假設。`,
  `剪力作用於腹板，vV＝Vu/(bw d)＝${f(g.V)}/(${g.bw}×${f(g.d)})＝${f(g.shear)} kgf/cm²。`,
  `扭力沿外圍形成剪流，vT＝Tu ph/(1.7 Aoh²)＝${f(g.T)}×${f(g.ph)}/(1.7×${f(g.Aoh)}²)＝${f(g.torsion)} kgf/cm²。這一步用 Aoh，不另乘 0.85。`,
  `實心斷面兩種剪應力分布不同，依式 22.7.7.1a 合成，v＝√(${f(g.shear)}²＋${f(g.torsion)}²)＝${f(g.demand)} kgf/cm²。空心斷面不適用此式。`,
  `斜壓與裂縫限制 vlim＝φ[Vc/(bw d)＋2.12√f′c]＝0.75×(0.53＋2.12)×√${p.fc}＝${f(g.limit)} kgf/cm²。比值 v/vlim＝${f(g.demand/g.limit)}，${g.ok?'尺寸足夠，續算配筋。':'尺寸不足。加密箍筋不會降低此需求，須改斷面再算。'}`
 ];
}

export function demandSteps(p,r,m){
 const {fc}=p;
 return [
   `Vc＝${f(r.Vc)} kgf＝${f(r.Vc/1000)} tf。先把需求換成標稱強度，再扣混凝土貢獻。Vs,req＝max(0, Vu/φ−Vc)＝max(0, ${f(r.V)}/0.75−${f(r.Vc)})＝${f(m.Vs)} kgf。`,
   `垂直箍筋跨越斜裂縫，長度 d 內約有 d/s 組。Vs＝Av fyt d/s，故 Av/s＝${f(m.Vs)}/(${p.fy}×${f(r.d)})＝${f(m.av)} cm²/cm，為剪力所需的全部有效肢合計。`,
   `§22.7.6 由封閉剪流 T＝2Ao q 反求橫筋。剪流面積 Ao＝0.85×${f(r.Aoh)}＝${f(r.Ao)} cm²。非預力梁取 θ＝45°，兩式的 cotθ 與 tanθ 均為 1。`,
   `每一壁取一肢。At/s＝Tu/(φ×2Ao fyt cotθ)＝${f(r.T)}/(0.75×2×${f(r.Ao)}×${p.fy})＝${f(m.at)} cm²/cm。`,
   ...(m.shearRate>m.av?[`本練習另為剪力保留最低量，取 max(${f(m.av)},${f(m.minRate)})＝${f(m.shearRate)} cm²/cm。再加兩壁抗扭量，合計 ${f(m.shearRate)}＋2×${f(m.at)}＝${f(m.rate)} cm²/cm。`]:[`兩側各需一份抗扭筋，依 R9.5.4.3 合計 Av/s＋2At/s＝${f(m.av)}＋2×${f(m.at)}＝${f(m.av+2*m.at)} cm²/cm。不能只取兩者中的較大值。`]),
   `§9.6.4.2 最小量＝max(0.2√${fc},3.5)×${r.bw}/${p.fy}＝${f(m.minRate)} cm²/cm。與合計量取大值，R＝${f(m.rate)} cm²/cm。`
 ];
}
export function longitudinalSteps(p,r,m){
 return [
   `縱筋與橫筋同級，沿周長平衡，Al,強度＝Tu ph/(φ×2Ao fy tanθ)＝${f(m.at)}×${f(r.ph)}＝${f(m.at*r.ph)} cm²。`,
   `依 §9.6.4.3，兩式共用 1.33√f′c Acp/fy＝${f(m.al0)} cm²，取小值等同扣除較大項。Al,min＝${f(m.al0)}−max(${f(m.at)},1.75×${r.bw}/${p.fy})×${f(r.ph)}＝${f(m.alMin)} cm²。`
 ];
}
export function spacingSteps(p,r,m){
 const {tieSize}=p;
 return [
   `CNS 560 查 D${tieSize} 單肢 Ab＝${r.tie.one} cm²。每道雙肢可用 2Ab，令 2Ab/s ≥ R。用量上限 s量＝2×${r.tie.one}/${f(m.rate)}×10＝${f(10*m.quantityMax)} mm。`,
   `表 9.7.6.2.2 以 Vs,req＝${f(m.Vs)} kgf 比較 1.06√f′c bw d＝${f(2*r.Vc)} kgf，${m.high?'超過，沿長度取 min(d/4,30 cm)':'未超過，沿長度取 min(d/2,60 cm)'}＝${f(m.shearMax*10)} mm。橫跨梁寬兩肢中心距 ${f(r.bo)} cm ≤ ${f(m.crossMax)} cm。`,
   `為使裂縫沿周界受約束，§9.7.6.3.3 取 min(ph/8,30 cm)＝min(${f(r.ph)}/8,30)＝${f(r.sMax)} cm。剪力與扭力兩項構造上限取小為 ${f(m.detailMax*10)} mm。`,
   `用量及兩種間距上限取小，${choices[['quantity','shear','torsion'].indexOf(m.control)]}控制。上限 ${f(m.ceiling*10)} mm，向下取 10 mm 整倍數，採雙肢封閉 D${tieSize}，間距 ${m.s*10} mm。`
 ];
}

function exercise([b,h,cover,mainSize,tieSize,fc,Vu,Tu],i){
 const p={b,h,cover,mainSize,tieSize,fc,Vu,Tu,fy:4200};
 const original=designInteraction(p),g=original.section;
 const chosen=g.ok?p:{...p,b:b+60};
 const {section:r,design:m}=g.ok?original:designInteraction(chosen);
 if(!m?.valid||m.av<m.minRate)throw Error('剪扭題須另檢配箍適用範圍 '+i);
 const title=titles[i]+'剪扭設計';
 const prompt=[
  '常重實心矩形梁，非預力、無軸力、無耐震例外。下列為同一臨界斷面的因數化剪力與平衡扭矩，底筋受拉。',
  `梁寬 b＝${b} mm、梁深 h＝${h} mm。四面保護層 ${cover} mm 量至箍筋外緣。垂直雙肢封閉箍筋 D${tieSize}，間距待設計。忽略彎角圓弧。`,
  `頂、底各 4-D${mainSize} 單排，兩側中點各加一支 D${mainSize}。四角與兩側中點的鋼筋專供抗扭，其餘供彎曲。f′c＝${fc} kgf/cm²，縱筋及箍筋 fy＝fyt＝${p.fy} kgf/cm²。`,
  `Vu＝${Vu} tf，Tu＝${Tu} tf·m。採 112 年版規範，預設配箍至少達最小量並於最後回驗。Vc 採表 22.5.5.1(a)，Ao 與斜壓桿角依 §22.7.6 非預力梁簡式。`,
  '先驗原斷面。若不足，僅將梁寬增加 60 mm，維持保護層、配筋號數與設計內力，重新檢核後才可設計。若足夠，沿用原尺寸。'
 ].join('\n');
 const parts=[
  {points:9,ask:'原斷面能否承受剪扭組合？由排筋求 d，畫出箍筋中心線，判斷是否需計扭力，再以應力比較尺寸。',steps:[
   ...g.section.steps,
   `單位先統一。Vu＝${Vu}×1000＝${g.V} kgf，Tu＝${Tu}×100000＝${f(g.T)} kgf·cm。`,
   ...sectionSteps(p,g)
  ]},
  {points:9,ask:'依第一小題選定梁寬並回驗。求剪力所需雙肢 Av/s、扭力所需單肢 At/s、檢核最小量後的合計需求 R，以及含最小量的抗扭縱筋需求。',steps:[
   ...(g.ok?[`原寬 ${b} mm 已通過，沿用第一小題的 d、Aoh、ph 與 Vc。`]:[`原寬無可行間距，單靠加密箍筋無法改善斷面應力上限。改取 b＝${b}＋60＝${chosen.b} mm，底筋形心高度不變，d 仍為 ${f(r.d)} cm。下列各量重新計算。`,...sectionSteps(chosen,r)]),
   ...demandSteps(p,r,m),...longitudinalSteps(p,r,m),
   `縱筋需求取強度與最小量較大者 ${f(m.al)} cm²。四角和兩側中點共 6-D${mainSize}，提供 6×${m.provided.one}＝${m.provided.cm2} cm²，符合本題縱筋量。`
  ]},
  {points:7,ask:'比較用量及構造間距上限，判斷控制條件。沿梁長採不超限的最大 10 mm 整倍數，求每單位長度實配雙肢量並回驗。中間值勿先取整。',steps:[
   ...spacingSteps(p,r,m),
   `實配 2Ab/s＝2×${r.tie.one}/${m.s}＝${f(m.supply)} cm²/cm ≥ R。分派給剪力的 ${f(m.av)} cm²/cm 已達表 9.6.3.4 最小量 ${f(m.minRate)}，原 Vc 假設成立。`,
   `扣除剪力所需量後，單壁剩餘 (${f(m.supply)}−${f(m.av)})/2＝${f(m.residual)} cm²/cm。由橫筋與縱筋較小者回驗，φTn＝0.75×2×${f(r.Ao)}×${p.fy}×min(${f(m.residual)},${m.provided.cm2}/${f(r.ph)})/10⁵＝${f(m.capacity)} tf·m ≥ Tu。`,
   `周邊縱筋最大中心距 ${f(m.longitudinalPitch)} cm ≤ 30 cm。§9.7.5.2 最小直徑 max(0.95,0.042s)＝${f(m.minDiameter)} cm，實配 ${f(m.provided.diameter/10)} cm。`
  ]}
 ];
 const field=(part,id,label,unit,value,opts)=>({part,id,label,unit,value,...opts});
 const fields=[
  field(0,'d','有效深度 d','cm',g.d),
  field(0,'aoh','原 Aoh','cm²',g.Aoh),
  field(0,'ph','原 ph','cm',g.ph),
  field(0,'threshold','原 φTth','tf·m',g.threshold),
  field(0,'stress','剪扭合成應力','kgf/cm²',g.demand),
  field(0,'limit','斷面應力上限','kgf/cm²',g.limit),
  field(0,'section','原斷面尺寸判斷','',g.ok?1:2,{integer:true,choices:['足夠，沿用原寬','不足，改寬重驗']}),
  field(1,'vc','混凝土剪力 Vc','tf',r.Vc/1000),
  field(1,'av','剪力雙肢 Av/s','cm²/cm',m.av),
  field(1,'at','扭力單肢 At/s','cm²/cm',m.at),
  field(1,'rate','合計需求 R','cm²/cm',m.rate),
  field(1,'al','抗扭縱筋需求 Al','cm²',m.al),
  field(2,'quantity','用量決定的間距上限','mm',m.quantityMax*10),
  field(2,'detail','兩項構造間距上限取小','mm',m.detailMax*10),
  field(2,'control','控制條件','',['quantity','shear','torsion'].indexOf(m.control)+1,{integer:true,choices}),
  field(2,'spacing','採用間距','mm',m.s*10,{integer:true}),
  field(2,'supply','實配雙肢量','cm²/cm',m.supply)
 ];
 return {id:'rc-vt-'+(i+1),title,prompt,parts,fields,interaction:true,params:p,trendTag:'剪扭交互',
  relatedDays:[6,8,26],check:`採用梁寬 ${chosen.b} mm。依題設定出的配箍只涵蓋此斷面，彎矩、錨定、延伸長度及耐震細節仍須另核。`};
}
export const interactionCases=examples.map(exercise);
