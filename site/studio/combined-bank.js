import {combinedDesign} from '../rc-combined.js?v=0.57.0';
import {betaRule,phiRule} from '../rc-strength.js?v=0.57.0';
import {interactionRules,sectionSteps,demandSteps,longitudinalSteps,spacingSteps} from './interaction-bank.js?v=0.57.0';

const f=x=>Number(x.toPrecision(7));
const strain=x=>Number(x.toFixed(6));
const titles=['樓板邊梁跨中','外梁支承面','走廊端梁','平臺邊梁','懸臂梁固定端'];
// b, h, cover, main, tie, fc, Vu, Tu, signed Mu, top, bottom, side, original spacing
const examples=[
 [340,600,40,25,13,280,29,4.4,25,3,4,19,90],
 [350,630,45,25,13,350,26,4.7,-28,3,4,19,100],
 [360,650,40,25,13,420,28,1.8,11,3,4,19,220],
 [330,600,40,22,16,280,39,1.2,31,3,4,16,210],
 [380,650,45,25,13,350,34,6.6,-30,4,3,16,80]
];

export const combinedRules=[
 '單筋矩形梁忽略壓筋，C＝0.85f′c bw a＝As fy，內力臂 d−a/2。以拉力控制試算 φMn＝|Mu|，取 0 < a < d 的根，再驗應變。§9.6.1.2 取 As,min＝max(0.8√f′c,14)bw d/fy。',
 betaRule,phiRule,
 '§9.5.4.3 依同斷面同時作用的內力疊加鋼筋量。本題不折減壓側抗扭筋。Al,min＝1.33√f′c Acp/fy−max(At/s,1.75bw/fyt)ph fyt/fy。Al 取強度與最小量較大者。',
 '題設沿 ph 均分抗扭需求，每支分攤左右相鄰區段各半。先從受拉排扣除該排分攤量，餘額才可抵抗彎矩。本題每排抗扭份額為 Al(bo＋ho/2)/ph，每支側面中點筋為 Al ho/(2ph)。另查角隅、對面及兩側中點，周邊總面積充足仍可能有局部缺口。',
 ...interactionRules
];

function bendingSteps(p,x){
 const {g,M,k,a,calc,min,as,req}=x;
 return [
  `Mu＝${p.Mu} tf·m，${p.Mu<0?'負彎矩使頂排受拉，由梁底量 d':'正彎矩使底排受拉，由梁頂量 d'}。單排 dt＝d，彎矩以絕對值計，M＝${Math.abs(p.Mu)}×10⁵＝${M} kgf·cm。`,
  ...g.section.steps,
  `無軸力，忽略壓筋並假定拉筋降伏。矩形壓力塊 C＝ka，k＝0.85f′c bw＝0.85×${p.fc}×${g.bw}＝${f(k)} kgf/cm。由水平力平衡得 As fy＝ka。`,
  '壓力合力距壓緣 a/2，內力臂為 d−a/2。依 §9.3.3.1 先假設拉力控制，取 φ＝0.90。令 φka(d−a/2)＝M，展開得 a²−2da＋2M/(φk)＝0。',
  `取小根使壓力塊深度小於 d。a＝d−√[d²−2M/(φk)]＝${f(g.d)}−√[${f(g.d)}²−2×${M}/(0.90×${f(k)})]＝${f(a)} cm。`,
  `彎矩強度需求 As,calc＝${f(k)}×${f(a)}/${p.fy}＝${f(calc)} cm²。為避免開裂後承載力驟降，§9.6.1.2 另限 As,min＝max(0.8√${p.fc},14)×${g.bw}×${f(g.d)}/${p.fy}＝${f(min)} cm²。`,
  `${min>calc?'最小量':'彎矩強度'}控制，As＝${f(as)} cm²。用控制量重算壓力塊 a＝${f(as)}×${p.fy}/${f(k)}＝${f(as*p.fy/k)} cm，再核對降伏與 φ。`,
  ...req.derivation.slice(0,2),
  `平截面應變呈線性。εt＝0.003×(${f(g.d)}−${f(req.c)})/${f(req.c)} ≈ ${strain(req.et)}（${f(req.et*1000)}‰）。`,
  `εty＝fy/Es＝${p.fy}/${p.Es} ≈ ${strain(req.ey)}。εt ≥ εty＋0.003 ≈ ${strain(req.limit)}，拉筋已降伏，表 21.2.2 取 φ＝${req.phi.toFixed(2)}，與假設一致。`
 ];
}

function verdictSteps(p,x){
 const {row,mid,g,m,upper,lower}=x;
 const yes=ok=>ok?'足夠':'不足';
 return [
  `受拉排 ${row.mark}，CNS 560 單支 ${row.one} cm²，合計 ${row.cm2} cm²。依 §9.5.4.3 同一排需求＝As＋該排抗扭份額＝${f(x.as)}＋${f(x.face)}＝${f(x.need)} cm²，原受拉排${yes(row.cm2>=x.need)}。`,
  `先留抗扭用量，餘 As,net＝${row.cm2}−${f(x.face)}＝${f(x.net)} cm²。整排皆作彎曲時 c 最大，c＝${row.cm2}×${p.fy}/(${f(x.k)}×${x.gross.beta})＝${f(x.gross.c)} cm。此時 εt＝0.003×(${f(g.d)}−${f(x.gross.c)})/${f(x.gross.c)} ≈ ${strain(x.gross.et)}，仍達拉力控制。扣筋後亦可用 φ＝0.90。`,
  `以餘額回驗，a＝${f(x.net)}×${p.fy}/${f(x.k)}＝${f(x.ar)} cm。φMn＝0.90×${f(x.net)}×${p.fy}×(${f(g.d)}−${f(x.ar)}/2)/10⁵＝${f(x.capacity)} tf·m，${x.capacity>=Math.abs(p.Mu)?'達到':'低於'} |Mu|＝${Math.abs(p.Mu)} tf·m，另須滿足彎曲最小量。`,
  `沿中心線各排水平分段 L＝bo/(支數−1)，頂排 ${f(upper.pitch)} cm、底排 ${f(lower.pitch)} cm。每支內筋分攤 L，角筋分攤 L/2＋ho/4。各長度乘 Al/ph 得角筋及內筋需求，頂排依序 ${f(upper.corner)}、${f(upper.inner)} cm²，底排 ${f(lower.corner)}、${f(lower.inner)} cm²。均以單支 ${row.one} cm² 比較，${yes(row.one>=x.maxBar)}。`,
  `側面各一支 D${p.sideSize}，每支 ${mid.one} cm²，相較需求 ${f(x.side)} cm²，${yes(mid.one>=x.side)}。${mid.one<x.side?'即使頂底排有剩餘，依本題分配也不能補足側筋。':''}`,
  `周邊分段最長 max(L頂,L底,ho/2)＝${f(x.pitch)} cm ≤ 30 cm。§9.7.5.2 原箍距下最小縱筋直徑 max(0.95,0.042×${p.spacing/10})＝${f(x.minDiameter)} cm，實配最小 ${f(x.diameter)} cm。原縱筋${yes(x.longOK)}。`,
  `原雙肢量＝2×${g.tie.one}/${p.spacing/10}＝${f(x.original)} cm²/cm，與 R＝${f(m.rate)} cm²/cm 比較，${yes(x.amountOK)}。原間距 ${p.spacing} mm ${x.spacingOK?'≤':'>'} 構造上限 ${f(m.detailMax*10)} mm，${x.spacingOK?'符合':'超限'}。原箍筋${yes(x.tieOK)}。`,
  `原配筋綜合判斷為${yes(x.ok)}。${x.longOK?'':'須調整縱筋並重新核對 d 與應變。'}${x.tieOK?'原箍筋可保留。':'原箍筋需加密，維持本題斷面及號數時可採 '+m.s*10+' mm。'}`
 ];
}

function exercise([b,h,cover,mainSize,tieSize,fc,Vu,Tu,Mu,top,bottom,sideSize,spacing],i){
 const p={b,h,cover,mainSize,tieSize,fc,Vu,Tu,Mu,top,bottom,sideSize,spacing,fy:4200,Es:2040000};
 const x=combinedDesign(p),{g,m}=x;
 const prompt=[
  '常重實心矩形梁，非預力、無軸力，無耐震特殊要求。檢核同一斷面同時作用的因數化彎矩、剪力與平衡扭矩，正彎矩下緣受拉。',
  `梁寬 b＝${b} mm、梁深 h＝${h} mm。四面保護層 ${cover} mm 量至箍筋外緣。垂直雙肢封閉箍筋 D${tieSize}，原間距 ${spacing} mm。`,
  `頂排 ${top}-D${mainSize}、底排 ${bottom}-D${mainSize}，均為單排且含角筋，兩側中點各一支 D${sideSize}。f′c＝${fc} kgf/cm²，fy＝fyt＝${p.fy} kgf/cm²，Es＝${p.Es} kgf/cm²。`,
  `Mu＝${Mu} tf·m，Vu＝${Vu} tf，Tu＝${Tu} tf·m。採 112 年版規範。彎曲忽略壓筋貢獻，依 §9.6.1.2 檢查最小量，不採超額配筋例外。配箍先假設達最小量再回驗，Vc 用表 22.5.5.1(a)，Ao 及斜壓桿角用 §22.7.6 非預力梁簡式。`,
  '本題約定沿封閉箍筋中心線均分抗扭縱筋需求，忽略圓角。四角設點，頂底各自等分水平邊，兩側各設一中點。各點分攤相鄰兩段各半，壓側不折減。抗扭縱筋最小量以扭矩所需的 At/s 計。'
 ].join('\n');
 const parts=[
  {points:7,ask:'判斷哪一排受拉，計算 d。由力平衡反求彎矩所需面積，納入最小量，驗算應變與強度折減係數。',steps:bendingSteps(p,x)},
  {points:7,ask:'先核扭力門檻及剪扭斷面尺寸，再求剪力雙肢、扭力單肢及含最小量的合計箍筋需求 R。',steps:[
   `Vu＝${Vu}×1000＝${g.V} kgf，Tu＝${Tu}×10⁵＝${f(g.T)} kgf·cm。`,
   ...sectionSteps(p,g),...demandSteps(p,g,m)
  ]},
  {points:6,ask:'求含最小量的抗扭縱筋總量 Al 及各點分攤。沿用原箍筋號數，綜合用量與構造限制，採不超限的最大 10 mm 整倍數。',steps:[
   ...longitudinalSteps(p,g,m),
   `本題以扭矩所需的 At/s 算最小縱筋，不因實配箍筋較多而減少縱筋。兩項取大，Al＝${f(m.al)} cm²，${m.alMin>m.at*g.ph?'最小量':'扭矩強度'}控制。每公分分配 Al/ph＝${f(m.al)}/${f(g.ph)}＝${f(x.density)} cm²/cm。`,
   `每排分攤水平全長，兩端角筋各另分側邊的四分之一，故每排抗扭份額＝${f(x.density)}×(${f(g.bo)}＋${f(g.ho)}/2)＝${f(x.face)} cm²。`,
   `一側中點分得上下兩段各半，需求＝${f(x.density)}×${f(g.ho)}/2＝${f(x.side)} cm²。核對兩排與兩側合計＝2×(${f(x.face)}＋${f(x.side)})＝${f(m.al)} cm²。`,
   ...spacingSteps(p,g,m),
   `採用後 2Ab/s＝2×${g.tie.one}/${m.s}＝${f(m.supply)} cm²/cm ≥ R。剪力份額 ${f(m.av)} cm²/cm 已達最小量 ${f(m.minRate)}，可用前述 Vc。扣除剪力後每壁尚有 (${f(m.supply)}−${f(m.av)})/2＝${f((m.supply-m.av)/2)} cm²/cm ≥ At/s。`
  ]},
  {points:5,ask:'疊加受拉排需求，回驗原配筋。檢查彎矩容量、各點抗扭份額、原箍筋用量與構造間距。請判斷原配置，勿代入新間距。',steps:verdictSteps(p,x)}
 ];
 const field=(part,id,label,unit,value,choices)=>({part,id,label,unit,value,...(choices?{integer:true,choices}:{})});
 const fields=[
  field(0,'tension','受拉排','',Mu<0?1:2,['頂排','底排']),
  field(0,'d','有效深度 d','cm',g.d),
  field(0,'as','彎曲所需 As（含最小量）','cm²',x.as),
  field(1,'stress','剪扭合成應力','kgf/cm²',g.demand),
  field(1,'av','剪力雙肢 Av/s','cm²/cm',m.av),
  field(1,'at','扭力單肢 At/s','cm²/cm',m.at),
  field(1,'rate','雙肢合計 R','cm²/cm',m.rate),
  field(2,'al','抗扭縱筋總需求 Al','cm²',m.al),
  field(2,'face','受拉排抗扭份額','cm²',x.face),
  field(2,'side','單側中點抗扭份額','cm²',x.side),
  {...field(2,'spacing','採用間距','mm',m.s*10),integer:true},
  field(3,'need','受拉排合計需求','cm²',x.need),
  field(3,'net','原受拉排扣除抗扭後餘額','cm²',x.net),
  field(3,'original','原箍筋雙肢量','cm²/cm',x.original),
  field(3,'long','原縱筋判斷','',x.longOK?1:x.row.cm2<x.need?2:3,['各處足夠','受拉排不足','側面中點不足']),
  field(3,'ties','原箍筋判斷','',1+Number(!x.amountOK)+2*Number(!x.spacingOK),['用量與間距均符合','僅用量不足','僅構造間距超限','用量不足且構造間距超限']),
  field(3,'result','原配置綜合判斷','',x.ok?1:2,['足夠','不足'])
 ];
 return {id:'rc-mvt-'+(i+1),title:titles[i]+'配筋檢核',prompt,parts,fields,combined:true,interaction:true,params:p,trendTag:'彎剪扭聯合設計',
  relatedDays:[1,6,8,26],check:'限本題指定斷面及分配方式。改動號數或排數須重算 d 與配筋。錨定、延伸、耐震與全梁其他斷面另核。'};
}
export const combinedCases=examples.map(exercise);
