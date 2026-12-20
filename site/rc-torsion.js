import {bars} from './rebar.js?v=0.47.0';

// 112 年版 §22.7.6. Dimensions in mm, section calculations in cm and kgf.
export const torsionAssumptions='常重實心非預力矩形梁，無軸力，平衡扭力，無耐震例外。四面保護層量至最外封閉箍筋外緣，忽略彎角圓弧。另配有效抗扭縱筋 6-D16，四角各一支，兩長邊中點各一支。縱橫筋同級。依 §22.7.6 容許簡式與非預力梁建議角度，查表決定 φ。僅核抗扭強度與橫筋間距，未核剪扭交互、最低配筋及錨定。';
export const torsionChange='四面保護層均比原值增加 20 mm，配筋隨之內移，梁外尺寸與箍筋間距不變。';
export const torsionRule='以 cm、kgf 計算。箍筋中心線內縮 r＝c＋db/2，bo＝b−2r，ho＝h−2r。At 只取單肢標稱面積，Al 為有效抗扭縱筋總面積。Aoh＝bo ho，Ao＝0.85Aoh，ph＝2(bo＋ho)。非預力梁取 θ＝45°，Tn＝min(2Ao At fyt cotθ/s, 2Ao Al fy tanθ/ph)，kgf·cm 除以 10⁵ 得 tf·m。一般扭力 φ＝0.75，s≤min(ph/8,30 cm)。';
export function closedSection({b,h,cover:c,tieSize,fc}){
 const tie=bars(1,tieSize);
 const r=c+tie.diameter/2,bo=(b-2*r)/10,ho=(h-2*r)/10;
 if(![c,bo,ho].every(x=>Number.isFinite(x)&&x>0)||![210,280,350,420].includes(fc))throw Error('超出矩形梁扭力題設範圍');
 const Aoh=bo*ho,Ao=.85*Aoh,ph=2*(bo+ho);
 const Acp=b*h/100,pcp=(b+h)/5,threshold=.75*.265*Math.sqrt(fc)*Acp**2/pcp/1e5;
 return {tie,c,r,bo,ho,Aoh,Ao,ph,threshold,Acp,pcp,sMax:Math.min(ph/8,30)};
}
export function beamTorsion(p,changed=false){
 const g=closedSection({...p,cover:p.cover+(changed?20:0)});
 const {Ao,ph}=g,fy=p.fy,s=p.s/10,long=bars(6,16),At=g.tie.one,Al=long.cm2;
 if(!Number.isFinite(s)||s<=0||![2800,4200].includes(fy))throw Error('超出矩形梁扭力題設範圍');
 const transverse=2*Ao*At*fy/s/1e5,longitudinal=2*Ao*Al*fy/ph/1e5;
 const Tn=Math.min(transverse,longitudinal),design=.75*Tn;
 return {...g,long,s,At,Al,transverse,longitudinal,Tn,design};
}
export function torsionResults(p,changed=false){
 const r=beamTorsion(p,changed);
 return [
  ['扭矩餘裕 φTn−Tu','tf·m',r.design-p.T,'ΔT＝φTn−Tu'],
  ['封閉箍筋單肢面積 At','cm²',r.At,'At＝單肢標稱面積'],
  ['箍筋中心線包圍面積 Aoh','cm²',r.Aoh,'Aoh＝bo ho'],
  ['剪流包圍面積 Ao','cm²',r.Ao,'Ao＝0.85Aoh'],
  ['箍筋中心線周長 ph','cm',r.ph,'ph＝2(bo＋ho)'],
  ['標稱扭矩強度 Tn','tf·m',r.Tn,'Tn＝min(橫筋強度,縱筋強度)'],
  ['設計扭矩強度 φTn','tf·m',r.design,'φTn＝φ×Tn']
 ].map(([label,unit,value,formula])=>({label,unit,value,formula}));
}
const f=x=>Number(x.toPrecision(9));
export function torsionSteps(p,changed=false){
 const {tie,long,c,r,bo,ho,s,At,Al,Aoh,Ao,ph,transverse,longitudinal,Tn,design,threshold,Acp,pcp,sMax}=beamTorsion(p,changed);
 return [
  `查 CNS 560，D${tie.size} 標稱直徑 db＝${tie.diameter} mm。剪流沿封閉路徑繞行，每一壁只算單肢 ${tie.mark}，At＝${At} cm²。抗剪 Av 則依有效肢數加總。`,
  `保護層量至箍筋外緣，中心線再進半徑。c＝${changed?p.cover+'＋20＝':''}${c} mm，r＝${c}＋${tie.diameter}/2＝${f(r)} mm。兩側均扣，bo＝(${p.b}−2×${f(r)})/10＝${f(bo)} cm，ho＝(${p.h}−2×${f(r)})/10＝${f(ho)} cm。`,
  `Aoh＝${f(bo)}×${f(ho)}＝${f(Aoh)} cm²。開裂後剪流路徑依 §22.7.6.1.1 近似，Ao＝0.85×${f(Aoh)}＝${f(Ao)} cm²。周長仍沿箍筋中心線，ph＝2×(${f(bo)}＋${f(ho)})＝${f(ph)} cm。`,
  `封閉剪流 q 沿周界取矩，T＝2Ao q。開裂後由斜壓桿與縱橫鋼筋平衡。§22.7.6.1.2 非預力梁兩式同取 θ＝45°，cotθ＝tanθ＝1。1 tf·m＝1000 kgf×100 cm＝10⁵ kgf·cm。`,
  '斜壓桿跨過單位壁高時，沿梁長的投影為 cotθ，穿越 cotθ/s 道箍筋，得 qₜ＝At fyt cotθ/s。沿周界分攤的縱向拉力為 Al fy/ph，需平衡 q cotθ，因此 qₗ＝Al fy tanθ/ph。',
  `橫筋每單位長度可供 At fyt/s，s＝${p.s}/10＝${s} cm。Tn,t＝2Ao At fyt cotθ/s。換成 tf·m，2×${f(Ao)}×${At}×${p.fy}/${s}/10⁵＝${f(transverse)} tf·m。`,
  `縱筋沿周界分布，Al＝6×${long.one}＝${Al} cm²。Tn,l＝2Ao Al fy tanθ/ph。換成 tf·m，2×${f(Ao)}×${Al}×${p.fy}/${f(ph)}/10⁵＝${f(longitudinal)} tf·m。`,
  `同一剪流需兩者共同平衡，先達上限的是${transverse<=longitudinal?'封閉箍筋':'縱向鋼筋'}。§22.7.6.1 取較小值，Tn＝${f(Tn)} tf·m。表 21.2.1 一般扭力 φ＝0.75，φTn＝0.75×${f(Tn)}＝${f(design)} tf·m。`,
  `另核 §9.7.6.3.3，s 上限＝min(${f(ph)}/8,30)＝${f(sMax)} cm，實配 ${s} cm ${s<=sMax?'未超過':'超過'}上限。僅有強度餘裕不能認定構造合格。`,
  `f′c 用於判別能否忽略扭力。以外輪廓 Acp＝${Acp} cm²、pcp＝${pcp} cm，表 22.7.4.1 常重無軸力實心梁 φTth＝0.75×0.265×√${p.fc}×${Acp}²/${pcp}/10⁵＝${f(threshold)} tf·m。此為門檻，不能加進 Tn。`,
  ...(p.T==null?[]:[`Tu＝${p.T} tf·m ${p.T<threshold?'低於':'達到或超過'}門檻。按完整需求比較，φTn−Tu＝${f(design)}−${p.T}＝${f(design-p.T)} tf·m，${design>=p.T?'試算強度足夠':'強度不足'}。`])
 ];
}
