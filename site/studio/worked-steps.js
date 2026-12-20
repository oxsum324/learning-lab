import {engineeringInput} from './engineering-inputs.js?v=0.33.0';
import {torsionSteps} from '../rc-torsion.js?v=0.33.0';
import {shearSteps} from '../rc-shear.js?v=0.33.0';
import {beamFactors} from '../rc-strength.js?v=0.33.0';
import {beamLayout} from '../beam-depth.js?v=0.33.0';
import {reinforcement} from '../rebar.js?v=0.33.0';
import {concreteGrades,concreteBeta1Kgf,betaDerivation} from '../rc-units.js?v=0.33.0';
import {followUp} from './follow-up.js?v=0.33.0';
import {MODELS,evaluate} from './models.js?v=0.33.0';
import {beamResults,compact,twoLoads} from './variant-bank.js?v=0.33.0';

// Compute from the physical givens, never from the subset of graded fields.
// Keep intermediate precision until display. The same notation feeds text and matrix views.
function eq(strings,...values){
 return strings.reduce((s,t,i)=>s+(typeof values[i-1]==='number'?compact(values[i-1]):values[i-1])+t);
}
const {PI:pi,sin,tan,log,log10,sqrt,min}=Math;
const rad=pi/180;

export function shearModes(){
 return [
  '令 u₁、u₂ 為兩樓相對地面向右的位移。底層彈簧伸長 u₁，上層伸長 u₂−u₁。上層彈簧對兩樓施力方向相反。',
  '>一樓　mü₁＝−ku₁＋k(u₂−u₁)，移項得 mü₁＋2ku₁−ku₂＝0。',
  '>二樓　mü₂＝−k(u₂−u₁)，移項得 mü₂−ku₁＋ku₂＝0。',
  '各列依序抄入 u₁、u₂ 的係數。只推一樓會牽動兩根彈簧，所以左上角為 2k。兩個 −k 來自同一根層間彈簧。',
  '>M＝m@1,0;0,1@，K＝k@2,-1;-1,1@。',
  '自由振動時設 u＝φ cos(ωt)。微分兩次，ü＝−ω²u，故 Mü＋Ku＝0 化成 (K−ω²M)φ＝0。',
  '若係數矩陣可逆，解只有 φ＝0，樓層就沒有振動。要找非零振形，須令行列式為零。',
  '>全式除以 k，令 λ＝mω²/k，得到 @2−λ,-1;-1,1−λ@ @φ₁;φ₂@＝@0;0@。',
  '>二階行列式取主對角乘積減副對角乘積，(2−λ)(1−λ)−(−1)(−1)＝0。',
  '>展開得 2−2λ−λ＋λ²−1＝0，整理成 λ²−3λ＋1＝0。',
  '>判別式為 (−3)²−4×1×1＝5。λ₁＝(3−√5)/2 ≈ 0.381966，λ₂＝(3＋√5)/2 ≈ 2.618034。',
  '兩根的和為 3、乘積為 1。還原 ω²＝λk/m，取正平方根才是圓頻率。'
 ];
}

export function modalProjection(m,r){
 const g=m*(1+r*r),l=m*(1+r);
 return [
  '地面同向運動，輸入向量 ι 的兩項都取 1。把運動方程左乘 φᵀ，慣性項係數為廣義質量 G，地動項係數為 L。',
  eq`>φ＝@1;${r}@，Mφ＝@${m},0;0,${m}@ @1;${r}@＝@${m};${m*r}@。`,
  eq`>G＝φᵀMφ＝1×${m}＋(${r})×(${m*r})＝${g}。`,
  eq`>Mι＝@${m};${m}@，L＝φᵀMι＝${m}＋(${r})×${m}＝${l}。`,
  eq`>除以 G 得 Γ＝L/G＝${l}/${g}＝${l/g}。各層等效慣性力加總後，對應質量 M*＝ΓL＝${l*l/g}。`,
  eq`>檢查 M*/(2m)＝${100*l*l/g/(2*m)}%。Γ 保留方向，M*＝L²/G 必為非負。`
 ];
}

export function dampingSystem(u,v,z){
 const b=2*z/(u+v),a=b*u*v;
 return [
  '比例阻尼 C＝αM＋βK。振態投影後，因 Kφ＝ω²Mφ，廣義阻尼為 (α＋βω²) 乘廣義質量。除以臨界阻尼 2ω 倍廣義質量，得 ζ。',
  eq`兩目標的 ζ＝${z}。把 2ζω＝α＋βω² 按頻率各寫一列，第一欄是 α 的係數，第二欄是 β 的係數。`,
  eq`>@1,${u*u};1,${v*v}@ @α;β@＝@${2*z*u};${2*z*v}@。`,
  eq`>第二列減第一列，(${v*v}−${u*u})β＝${2*z*v}−${2*z*u}。`,
  eq`>ω₂²−ω₁²＝(ω₂−ω₁)(ω₂＋ω₁)。頻率不同才能約去 ω₂−ω₁，β＝2ζ/(ω₂＋ω₁)＝${b} s。`,
  eq`>回第一列，α＝${2*z*u}−${u*u}×${b}＝${a} s⁻¹。`,
  eq`>回第二列，(${a}＋${b}×${v*v})/(2×${v}) ≈ ${z}。只有這兩個指定頻率保證符合目標。`
 ];
}

// Return the physical reason, the rearrangement for the inverse problem,
// then the forward derivation. Y always denotes the first physical result.
function derive(c,results){
 const {model:id,params:p,condition:h}=c;
 const [A,B]=results.map(f=>f.value);
 const {L,P,q,m,k,EI,EA,d,fy,fc,As,Fy,Fu,H}=p;
 const twice=h?2:1,half=h?.5:1;
 switch(id){
 case 'two-dof':{
  const K=k*twice;
  return ['兩樓透過層間彈簧互相牽動。用矩陣保留這個耦合，才能同時找出兩個自然頻率。',
   ['ω₁²＝λ₁k/m，兩側乘 m 再除以較小根，k＝mY²/λ₁。',eq`>k＝${m}×${A}²/0.381966…，單位 (kN·s²/m)×s⁻²＝kN/m。`],
   ...(h?[eq`本段矩陣的 k 代表補強後各層勁度。k＝2×${k}＝${K} kN/m。`]:[]),...shearModes(),
   eq`>k/m＝${K}/${m}＝${K/m} s⁻²。第一振態 ω₁＝√(0.381966…×${K/m}) ≈ ${A} rad/s。`,
   eq`>第二振態 ω₂＝√(2.618034…×${K/m}) ≈ ${B} rad/s。以 ω₁²＋ω₂²＝${3*K/m} s⁻² 核對。`];
 }
 case 'rayleigh':return ['兩個獨立的阻尼比條件能決定質量與勁度兩個權重。',['由 α＝2ζω₁ω₂/(ω₁＋ω₂)，得 ζ＝Y(ω₁＋ω₂)/(2ω₁ω₂)。',eq`>ζ＝${A}×(${p.w1}＋${p.w2})/(2×${p.w1}×${p.w2})。`],...dampingSystem(p.w1,p.w2,p.z*twice)];
 case 'modal':return ['同一地動下，各樓的慣性力可能互相抵銷，須用帶號振形投影。',['先用 M＝mI 展開，φᵀMι＝m(1＋r)，φᵀMφ＝m(1＋r²)。','M*＝m(1＋r)²/(1＋r²)，故 m＝Y(1＋r²)/(1＋r)²。',eq`>m＝${A}×(1＋${p.r}²)/(1＋${p.r})²。`],...modalProjection(m,h?-p.r:p.r)];
 case 'period':case 'isolation':case 'bridge':{
  const mass=id==='period'?m*twice:m;
  const K=id==='bridge'?B:id==='isolation'?k*half:k;
  return ['回復力與慣性力平衡，勁度決定同樣位移能提供多少回復力，質量決定加速度。',
   id==='period'?'ω²＝k/m，故 k＝mY²。':id==='bridge'?'T²＝4π²mL³/(3EI)，故 EI＝4π²mL³/(3Y²)。':'(T/2π)²＝m/k，故 k＝4π²m/Y²。',
   ...(id==='bridge'?[eq`懸臂柱頂 δ＝PL³/(3EI)，故每柱 P/δ＝3EI/L³。並聯柱同位移，合計 k＝${twice}×3×${EI}/${L}³＝${K} kN/m。`]:[]),
   '把 u＝U cos(ωt) 代入 mü＋ku＝0，得 (k−mω²)U＝0。振幅非零時 k＝mω²。',
   eq`>ω＝√(${K}/${mass})＝${sqrt(K/mass)} rad/s。轉一圈是 2π rad，T＝2π/ω＝${2*pi*sqrt(mass/K)} s。`,
   ...(id==='isolation'?[eq`在指定振幅取割線勁度，F＝${K}×${p.D}＝${B} kN。`]:[])];
 }
 case 'free':return ['無阻尼自由振動由初始位移與速度共同決定，兩個分量相差四分之一週期。','u₀²＝Y²−(v₀/ω)²，按本題初位移方向取正根。',
  '通解 u＝a cos(ωt)＋b sin(ωt)。令 t＝0 得 a＝u₀。微分後令 t＝0 得 bω＝v₀。',
  eq`>把兩項合成單一餘弦，振幅 A＝√(a²＋b²)＝√[${p.u0}²＋(${h?0:p.v0}/${p.omega})²]＝${A} m。`];
 case 'damping':{
  const delta=log(p.ratio)/twice;
  return ['同方向峰值的相位相同，振幅比只剩指數包絡的衰減。','δ²(1−Y²)＝4π²Y²。取正根 δ＝2πY/√(1−Y²)，相鄰峰值比為 exp(δ)。',
   eq`>每週期對數遞減率 δ＝ln(${p.ratio})/${twice}＝${delta}。`,
   '包絡為 exp(−ζωₙt)。經一週期 Td＝2π/ωd，δ＝ζωₙTd＝2πζ/√(1−ζ²)。',
   eq`>平方整理 δ²＝(4π²＋δ²)ζ²，得 ζ＝${delta}/√(4π²＋${delta}²)＝${A}，ωd＝${p.omega}√(1−${A}²)＝${B} rad/s。`];
 }
 case 'harmonic':{
  const r=h?1:p.r;
  return ['穩態下，彈力與慣性力同軸反向，黏滯阻尼力與位移相差 90°，須作向量合成。','令 D＝1/√[(1−r²)²＋(2ζr)²]，由 Y＝DF/k 得 F＝Yk/D。',
   eq`除以 kU 後，同相項為 1−r²＝${1-r*r}，正交項為 2ζr＝2×${p.z}×${r}＝${2*p.z*r}。`,
   eq`>D＝1/√[(${1-r*r})²＋${2*p.z*r}²]＝${B}。靜位移乘倍率，U＝(${p.F}/${k})×${B}＝${A} m。`];
 }
 case 'impulse':return ['短脈衝期間位移很小，對運動方程積分先得到速度跳量。','由 Y＝I/(mω) 得 I＝mωY。',
  eq`>mΔv＝∫F dt＝I。由靜止起動，v₀＝${twice*p.I}/${m}＝${B} m/s。`,
  eq`脈衝後自由振動，動能全部轉為彈性能時 m v₀²＝k umax²。故 umax＝${B}/${p.omega}＝${A} m。`];
 case 'spectrum':return ['偽譜加速度以最大相對位移所生彈力除以質量定義，可用 k/m＝ω² 還原位移。','由 Y＝Sa/ω² 得 Sa＝Y(2π/T)²。',
  eq`>ω＝2π/${p.T*twice}＝${2*pi/(p.T*twice)} rad/s。`,
  eq`>Sd＝${p.Sa}/${2*pi/(p.T*twice)}²＝${A} m，Sv＝ωSd＝${B} m/s。`];
 case 'srss':return ['各振態的峰值通常不同時出現，依題給相關程度決定是否保留交叉項。','獨立組合時 Y²＝R₁²＋R₂²，峰值取 R₁＝√(Y²−R₂²)。',
  eq`>兩個平方項為 ${p.R1**2}、${p.R2**2}。交叉項 2ρR₁R₂＝2×${h?p.rho:0}×${p.R1}×${p.R2}＝${h?2*p.rho*p.R1*p.R2:0}。`,
  eq`>平方和加交叉項再開根號得 ${A} kN。與兩峰值同向同時出現的上界 ${B} kN 比較。`];
 case 'newmark':{
  const t=p.dt*half,avg=(p.a0+p.a1)/2;
  return ['平均加速度法以步內常數加速度近似，對時間積分一次得速度，再積分一次得位移增量。','Y−v₀＝Δt(a₀＋a₁)/2，故 a₀＝2(Y−v₀)/Δt−a₁。',
   eq`>ā＝[${p.a0}＋(${p.a1})]/2＝${avg}，v₁＝${p.v0}＋${t}×(${avg})＝${A} m/s。`,
   eq`>Δu＝v₀Δt＋āΔt²/2＝${p.v0}×${t}＋(${avg})×${t}²/2＝${B} m。`];
 }
 case 'base-shear':{
  const a=p.w1*p.h,b=p.w2*p.h*(h?3:2);
  return ['側力按題給重量乘高度分配。各層比例除以同一總和，才能維持總剪力平衡。','將 Y＝V W₂h₂/ΣWh 兩邊同乘 ΣWh/(W₂h₂) 得 V。',
   eq`>W₁h₁＝${p.w1}×${p.h}＝${a}，W₂h₂＝${p.w2}×${p.h*(h?3:2)}＝${b}。`,
   eq`>F₂＝${p.V}×${b}/${a+b}＝${A}，F₁＝${p.V}−${A}＝${B}。`];
 }
 case 'drift':return ['層間變位角量測幾何變形，穩定係數則比較附加力矩與一階力矩。','由 Y＝Δ/h 得 Δ＝Yh。',
  eq`>變位角＝${p.delta*twice}/${p.h}＝${A}。再乘 P/V，PΔ/(Vh)＝${A}×${P}/${p.V}＝${B}。`];
 case 'udl':return ['先以合力求支承反力，再找剪力變號處或固定端的控制彎矩。','Y＝qL²/8，故 q＝8Y/L²。',
  eq`全跨合力 qL＝${q}×${L}＝${q*L} kN，作用在距 A 為 ${L/2} m 處。`,
  h?eq`只有固定端提供反力。取 A 點力矩，|Mₐ|＝${q*L}×${L/2}＝${A} kN·m。`:
   eq`兩端均分，Rₐ＝${B} kN。V(x)＝Rₐ−qx 在 L/2 為零。截面左側 M＝${B}×${L/2}−${q}×${L/2}²/2＝${A} kN·m。`];
 case 'point':case 'influence':{
  const r=h?1-p.r:p.r;
  return ['對 B 取矩可消去 B 反力。單位力移動時，A 反力的影響線就是力臂與跨度的比。','Y＝P(1−r)，除以非零縱距得 P＝Y/(1−r)。',
   eq`>由 A 量起，x＝${r}×${L}＝${r*L} m。RₐL＝P(L−x)，故 ηₐ＝(${L}−${r*L})/${L}＝${1-r}。`,
   eq`>Rₐ＝${P}×${1-r}＝${A} kN。`,
   ...(id==='point'?[eq`鉛直力平衡得 Rᵦ＝${P}−${A}＝${B} kN。載重處切開，M＝${A}×${r*L}＝${results[2].value} kN·m。`]:[])];
 }
 case 'two-loads':{
  const [a,b]=twoLoads(p,h),x=L/2;
  return ['對右支點取矩求左反力，再取跨中左側自由體，只有切面左邊的力對截面有力矩。','RₐL＝P₁(L−x₁)＋P₂(L−x₂)，所以 P₁＝[YL−P₂(L−x₂)]/(L−x₁)。',
   eq`>由 A 量起，x₁＝${a}、x₂＝${b} m。Rₐ＝[${p.P1}×${L-a}＋${p.P2}×${L-b}]/${L}＝${A} kN。`,
   eq`>跨中距 A 為 ${x} m。右側載重在左側自由體的貢獻記零，M＝${A}×${x}−${p.P1}×${Math.max(0,x-a)}−${p.P2}×${Math.max(0,x-b)}＝${B} kN·m。`];
 }
 case 'stability':return ['每根平面剛架桿有六個端力分量，扣掉桿件自身三個平衡式，剩三個獨立未知量。','Y＝r＋3m−3j，故 r＝Y−3m＋3j。',
  eq`桿端未知量加外反力共 ${3*m}＋${B}＝${3*m+B}。每節點可列兩力一矩，合計 3×${p.j}＝${3*p.j} 式。`,
  eq`>相減得 ${3*m+B}−${3*p.j}＝${A}。計數假設方程獨立，仍須檢查拘束方向及機構。`];
 case 'frame':return ['整個折架只受一個鉛直力，對基底取矩應用垂直於力線的水平距離。','Y＝Pa，故 P＝Y/a。',
  eq`由鉛直平衡，支承反力與柱軸力大小均為 ${P} kN。力臂為 ${p.a*twice} m，|Mₐ|＝${P}×${p.a*twice}＝${A} kN·m。`];
 case 'truss':case 'truss-displacement':{
  const t=id==='truss'&&h?60:p.theta,n=1/(2*sin(t*rad));
  return ['節點只有鉛直外力。對稱斜桿的水平分量抵銷，鉛直分量相加。',id==='truss'?'由 2N sinθ＝P 得 P＝2Y sinθ。':'由 Y＝PL/(2EA sin²θ) 得 P＝2EA sin²θ·Y/L。',
   eq`>每桿承擔 P/2＝${P/2} kN。角度自水平起算，N＝${P/2}/sin(${t}°)＝${P*n} kN。`,
   ...(id==='truss'?[eq`>水平分力 H＝${P*n}×cos(${t}°)＝${B} kN。`]:[
    eq`向下施單位力，同樣平衡得 n＝1/(2sin${t}°)＝${n}。真實伸長 NL/EA 需乘 n 才能換成外力點的位移貢獻。`,
    eq`>兩根相加 δ＝2×${P*n}×${n}×${L}/${EA*twice}＝${A} m。`])];
 }
 case 'axial':return ['單軸應變為伸長除以原長。並聯時各桿伸長相同，所以可把各桿勁度相加。','由 Y＝PL/EA 得 P＝Y·EA/L。',
  eq`由 P/A＝E(u/L)，得 k＝EA/L＝${EA*twice}/${L}＝${B} kN/m。故 u＝${P}/${B}＝${A} m。`];
 case 'joint':return ['剛接使相連構件共用一個轉角，各桿端抵抗矩按轉動勁度分配。','由 M＝(k₁＋k₂)θ 得 M＝(k₁＋k₂)Y。',
  eq`>M₁＋M₂＝k₁θ＋k₂θ＝M。θ＝${p.M}/(${p.k1}＋${h?0:p.k2})＝${A} rad。`,
  eq`>M₁＝${p.k1}×${A}＝${B} kN·m，另一端分擔 ${p.M-B} kN·m。`];
 case 'cantilever':case 'point-deflection':{
  const fixed=id==='cantilever',e=EI*(fixed?twice:half);
  return ['在線彈性撓曲下，欲求某點位移，可在該方向施單位力。真實曲率 M/EI 乘虛彎矩 m 再沿梁積分。',fixed?'3EI·Y＝PL³，故 P＝3EI·Y/L³。':'48EI·Y＝PL³，故 P＝48EI·Y/L³。',
   ...(fixed?['從自由端量 x，M、m 同號，大小為 Px、x。改施單位端矩求轉角時，虛彎矩為 1。',
    eq`>δ＝∫₀ᴸ Px² dx/EI＝P[x³/3]₀ᴸ/EI＝${P}×${L}³/(3×${e})＝${A} m。`,
    eq`>θ＝∫₀ᴸ Px dx/EI＝${P}×${L}²/(2×${e})＝${B} rad。`]:
    ['左支點起算，左半跨 M＝Px/2、m＝x/2。右半跨對稱，兩半跨積分相等。',
     eq`>δ＝2∫₀ᴸ⁄² Px²/(4EI) dx＝P(L/2)³/(6EI)＝${P}×${L}³/(48×${e})＝${A} m。`,
     eq`>跨中矩＝左反力×半跨長＝${P/2}×${L/2}＝${B} kN·m。`])];
 }
 case 'beam-deflection':case 'service':{
  const e=EI*(id==='service'?half:twice);
  return ['全跨均佈且兩端簡支，左右對稱。由彎矩積分求轉角與位移，用支點及跨中條件定積分常數。','384EI·Y＝5qL⁴，故 q＝384EI·Y/(5L⁴)。',
   '取撓度向下為正，左反力 qL/2，正彎矩使下緣受拉。EI v″＝−M＝−q(Lx−x²)/2。',
   '>積分一次得 EI v′＝−q(Lx²/4−x³/6)＋C。跨中 v′(L/2)＝0，故 C＝qL³/24。',
   '>再積分得 EI v＝−q(Lx³/12−x⁴/24)＋Cx。左端 v(0)＝0，常數為零。',
   ...(id==='beam-deflection'?[eq`>令 x＝0，端轉角大小＝C/EI＝${q}×${L}³/(24×${e})＝${B} rad。`]:[]),
   eq`>令 x＝L/2，取下撓大小 |v|＝5×${q}×${L}⁴/(384×${e})＝${A} m。`];
 }
 case 'force-flexibility':case 'propped':case 'settlement':{
  const e=EI*(id==='force-flexibility'?twice:1),f=L**3/(3*e);
  const inv={'force-flexibility':'Y＝qL⁴/(8EI)，故 q＝8EI·Y/L⁴。',propped:'由 Y＝3qL/8 得 q＝8Y/(3L)。',settlement:'−fΔRᵦ＝s，故 s＝−YL³/(3EI)。'};
  return ['支承反力要由位移相容決定。先釋放 B 的鉛直拘束，用懸臂基本系統計算單位力造成的位移。',inv[id],
   eq`從自由端量 x。向下單位力的彎矩大小為 x，柔度 f＝∫₀ᴸ x² dx/EI＝${L}³/(3×${e})＝${f} m/kN。`,
   ...(id==='settlement'?[eq`沉陷向下為正，反力向上為正。−fΔRᵦ＝s，故 ΔRᵦ＝−(${h?-p.delta:p.delta})/${f}＝${A} kN。荷載不變，ΔRₐ＝−ΔRᵦ。`]:
    [eq`截面至自由端的均佈載重合力為 qx，力臂 x/2。δ₀＝∫₀ᴸ (qx²/2)x dx/EI＝${q}×${L}⁴/(8×${e})＝${q*L**4/(8*e)} m。`,
     ...(id==='propped'?[h?'移除支承後 B 可自由下撓，Rᵦ＝0，不能再令端點位移為零。':
      eq`>有支承時 δ₀−fRᵦ＝0，故 Rᵦ＝${q*L**4/(8*e)}/${f}＝${A} kN。`,
      eq`>Rₐ＝${q*L}−${A}＝${B} kN，|Mₐ|＝${q*L}×${L/2}−${A}×${L}＝${results[2].value} kN·m。`]:[])])];
 }
 case 'rc-flexure':case 'tbeam':{
  const t=id==='tbeam',b=t?p.bf:p.b*twice,hf=t?p.hf*half:0;
  const stress=.85*fc/100,T=As*fy/100,trial=T/(stress*b),wide=t&&trial>hf;
  const Cf=wide?stress*(b-p.bw)*hf:0,Cw=T-Cf,x=B/p.beta1,eps=p.ecu*(d-x)/x;
  const nearest=beamLayout(p)?.inner??d,epsMin=p.ecu*(nearest-x)/x;
  const inverse=['先令 s＝0.85f′c/100（kgf/mm²），壓力塊寬 b。以拉筋取矩，sba(d−a/2)＝Y×10⁶ kgf·mm。'];
  const target=c.target?.value;
  if(c.unknown){
   const rem=target*1e6-Cf*(d-hf/2),width=wide?p.bw:b;
   if(t)inverse.push(eq`令 a＝hf 算分界彎矩 ${stress*b*hf*(d-hf/2)/1e6} tf·m，與目標 ${target} tf·m 比較。`+
    (wide?eq`目標較大，先扣外伸翼板壓力 ${Cf} kgf 乘力臂 ${d-hf/2} mm，剩餘彎矩由寬 ${width} mm 的腹板區承擔。`:'目標落在翼板內，用有效翼板全寬。'));
   inverse.push(eq`以剩餘彎矩 M＝${rem} kgf·mm，展開 a²−2da＋2M/(sb)＝0。大根超過 d，取 a＝${d}−√(${d}²−2×${rem}/(${stress}×${width}))＝${B} mm。`,
    eq`由 C＝T，As＝100×(${stress}×${width}×${B}＋${Cf})/${fy}。`);
  }
  return ['純彎時軸向合力為零，先用拉壓平衡找受壓範圍。壓力合力通過壓力塊形心，力臂由形心量到拉筋。',inverse,
   eq`應力從 kgf/cm² 換到 kgf/mm² 要除以 100。試取鋼筋降伏，T＝${As}×${fy}/100＝${T} kgf，s＝0.85×${fc}/100＝${stress} kgf/mm²。`,
   eq`>所需面積 T/s＝${T/stress} mm²。試算深度＝${T/stress}/${b}＝${trial} mm。`,
   ...(wide?[eq`超過翼厚 ${hf} mm。兩側外伸翼板 Cf＝${stress}×(${b}−${p.bw})×${hf}＝${Cf} kgf。`,
    eq`>中央 Cw＝${T}−${Cf}＝${Cw} kgf，a＝${Cw}/(${stress}×${p.bw})＝${B} mm。`]:[t?eq`未超過翼厚 ${hf} mm，整個壓力塊都在翼板內。`:'矩形壓力塊寬度全深一致，直接採用試算深度。']),
   ...(concreteGrades.includes(fc)&&p.beta1===concreteBeta1Kgf(fc)?[betaDerivation(fc)]:[]),
   eq`>中性軸 c＝a/β₁＝${B}/${p.beta1}＝${x} mm。由平截面相似三角形，εs＝${p.ecu}×(${d}−${x})/${x}＝${eps}。`,
   ...(p.gap?[eq`最靠近受壓緣的拉筋應變最小。該排深度為 ${nearest} mm，εmin＝${p.ecu}×(${nearest}−${x})/${x}＝${epsMin}。須逐排達降伏，才能用 As fy 及面積形心取矩。`]:[]),
     eq`降伏應變 fy/Es＝${fy}/${p.Es}＝${fy/p.Es}。`+(epsMin>=fy/p.Es?'拉筋達降伏，可用前述拉力。':'拉筋未降伏，須改以 Esεs 重列平衡，以下試算不可採用。'),
   eq`>Mn＝[${Cw}×(${d}−${B}/2)`+(wide?eq`＋${Cf}×(${d}−${hf}/2)`:'')+eq`]/10⁶＝${A} tf·m。kgf 和 mm 各除以 1,000。`,
   ...(p.mainSize?beamFactors(p,B,A).work:[])];
 }
 case 'rc-column':{
  const a=h?.8:p.alpha;
  return ['混凝土與縱筋共同承壓，鋼筋佔去的面積要先扣除，避免重算。','先扣鋼筋力再除混凝土應力，Ag＝Ast＋(10⁵Y−fy Ast)/(αf′c)。',
   eq`>Ac＝${p.Ag}−${p.Ast}＝${B} mm²。面積換 cm² 除以 100，kgf 換 tf 再除以 1,000。`,
   eq`>Pc＝${a}×${fc}×${B}/10⁵＝${a*fc*B/1e5} tf，Ps＝${fy}×${p.Ast}/10⁵＝${fy*p.Ast/1e5} tf。合計 ${A} tf。`];
 }
 case 'magnify':{
  const r=p.r*(h?1.5:1);
  return ['軸壓作用在彎曲後的柱上形成附加彎矩。先檢查放大式分母，再以端矩比修正曲率分布。','由端矩比與軸壓比先求 δns，再用 M₂＝Y/δns。',
   eq`>Cm＝0.6−0.4×(${m})＝${.6-.4*m}，1−r/0.75＝1−${r}/0.75＝${1-r/.75}＞0。`,
   eq`>δns＝max(1, ${.6-.4*m}/${1-r/.75})＝${B}。Mc＝${B}×${p.M2}＝${A} tf·m。`];
 }
 case 'rc-shear':return ['先依配箍量判別混凝土剪力式，再從斜裂縫傳力求箍筋貢獻，兩者合計後才折減。',
  'ΔV＝φVn−Vu。先由配筋獨立求 φVn，再以 Vu＝φVn−ΔV 反算需求。',...shearSteps(p,h)];
 case 'torsion':return ['以封閉剪流與空間桁架分別核算橫筋和縱筋能承擔的扭矩，再取控制值。','先求不依賴需求的 φTn，再用 Tu＝φTn−ΔT 反算。',...torsionSteps(p,h)];
 case 'development':if(p.barSize){
  const bar=reinforcement(id,p),tau=p.tau*(h?.8:1);
  return ['鋼筋的拉力由埋入段黏結傳遞。用標稱面積求拉力，黏結面積取圓周乘埋長。','',
   eq`>單支拉力 T＝${bar.cm2}×${p.fs}＝${bar.cm2*p.fs} kgf。每 1000 kgf 為 1 tf。`,
   eq`>有效黏結應力 τ＝${tau} kgf/cm²。周長約為 π×${p.db} mm，故 T＝πdb ld τ/100。由力平衡得到埋長 ld＝${bar.mm2}×${p.fs}/(π×${p.db}×${tau})＝${A} mm。`];
 }
 case 'development':return ['直筋拉力由埋入段周面的黏結力傳遞。以平均黏結應力乘周面積列平衡。','由 4τld＝db fs 得 db＝4τY/fs。',
  'πdb²fs/4＝πdb ld τ。兩側應力單位一致，約去 πdb，得 ld＝db fs/(4τ)。',
  eq`>ld＝${p.db}×${p.fs}/(4×${p.tau*(h?.8:1)})＝${A} mm。`];
 case 'slab':return ['先取一公尺板帶把面載重換成線載重。再由彎矩等於拉力乘內力臂求鋼筋量。','簡支板帶 Y＝qL²/8，故 q＝8Y/L²。',
  (h?'連續帶採題給係數。':'簡支由跨中取矩，(qL/2)(L/2)−(qL/2)(L/4)＝qL²/8。')+eq`M＝${q}×${L}²/${h?12:8}＝${A} tf·m/m。`,
  eq`>T＝M/z＝${A}×10⁶/${p.z} kgf。除以 ${fy} kgf/cm²，再乘 100 得 ${B} mm²/m。`];
 case 'punch':return ['穿孔剪力沿封閉周界傳遞，平均剪應力以周長乘有效深度作為受剪面積。','Vu＝Y bo d/10⁵，先把面積轉成 cm²，再將 kgf 轉成 tf。',
  eq`>Acv＝${p.bo*(h?1.2:1)}×${d}＝${B} mm²。vu＝${p.Vu*1000}/${B/100}＝${A} kgf/cm²。`];
 case 'rc-capacity':case 'steel-capacity':case 'capacity':return ['端部形成反向彎曲時，兩端彎矩大小之和需由一對剪力平衡。重力剪力方向由所取梁端決定。','先扣除重力剪力，2M/L＝Y−qL/2，故 M＝(Y−qL/2)L/2。',
  eq`>VₘL＝2M，Vₘ＝2×${p.M}/${L}＝${B}。Vg＝${q}×${L}/2＝${q*L/2}。`,
  eq`>指定方向 V＝${B}${h?'−':'＋'}${q*L/2}＝${A} ${results[0].unit}。`];
 case 'prestress':case 'prestress-range':{
  const s=P*1e5/p.A,limit=fc*half;
  return ['把偏心壓力移到形心，保留同心壓力與等效力偶 Pe。線彈性下兩項應力可疊加。',id==='prestress'?'下緣應力 Y＝P×10⁵(1/A＋e/Z)，將 Y 除以整個係數即得 P。':'兩界限都正比於 Z。令 s＝P×10⁵/A，則 Z＝Y/min(1/A, (fallow−s)/(P×10⁵))。',
   eq`>均勻壓應力 σ₀＝${P}×10⁵/${p.A}＝${s} kgf/cm²。此處 tf 換 kgf 乘 1,000，每 mm² 換每 cm² 再乘 100。`,
   ...(id==='prestress'?[eq`>偏心應力大小＝${P}×10⁵×${p.e}/${p.Z}＝${P*1e5*p.e/p.Z} kgf/cm²。`,
    eq`預力線在形心${h?'上':'下'}方，靠近的一緣加壓、遠側減壓。下緣 ${A}、上緣 ${B} kgf/cm²，平均應回到 σ₀。`]:
    [eq`上緣不得受拉，σ₀−Pe×10⁵/Z ≥ 0，故 e ≤ Z/A＝${p.Z/p.A} mm。`,
     eq`下緣壓應力受限，e ≤ (${limit}−${s})×${p.Z}/${P*1e5}＝${(limit-s)*p.Z/(P*1e5)} mm。與 e ≥ 0 取交集。`])];
 }
 case 'loss':return ['每次損失的百分比作用在該階段起始預力，兩段保留率要相乘。','逆向先除以後期保留率，再除即時保留率，P₀＝Y/[(1−rl)(1−ri)]。',
  eq`>Pi＝${p.P0}×(1−${p.ri})＝${B} tf。`,
  h?'移交當下尚無後續損失，取 Pe＝Pi。':eq`>Pe＝${B}×(1−${p.rl})＝${A} tf。`];
 case 'steel-tension':{
  const U=h?.8:1,N=.75*Fu*U*p.An;
  return ['拉桿可能全斷面先降伏，也可能沿孔洞淨斷面先斷裂。兩個上限都要符合。',c.unknown==='An'?
   eq`先算毛斷面上限 ${B} tf。目標較小，必由斷裂控制，An＝Y/(0.75 Fu U)。`:
   eq`先算斷裂上限 ${N} tf。目標較小，必由降伏控制，Ag＝Y/(0.90 Fy)。`,
   eq`>毛斷面降伏＝0.90×${Fy}×${p.Ag}＝${B} tf。有效淨面積 UAn＝${U}×${p.An}＝${U*p.An} cm²。`,
   eq`>斷裂＝0.75×${Fu}×${U*p.An}＝${N} tf。取小值，${B<N?'降伏':B>N?'斷裂':'兩模式共同'}控制。`];
 }
 case 'block':{
  const T=Fu*p.At*half,S=B;
  return ['沿同一塊體的剪面和拉面同時傳力。先比較斷裂項決定分支，再用全斷裂值限制上限。','試 S＞T，Rn＝S＋min(Fy Agt,T)。先扣除較小項，Av＝[Y−min(Fy Agt,T)]/(0.6Fu)，回算驗分支。',
   eq`>S＝0.6×${Fu}×${p.Av}＝${S} tf，T＝${Fu}×${p.At*half}＝${T} tf。`,
   ...(S>=T?[eq`>S ≥ T，候選值 S＋Fy Agt＝${S}＋${Fy}×${p.Agt}＝${S+Fy*p.Agt} tf。`]:[]),
   ...(S<=T?[eq`>T ≥ S，候選值 0.6Fy Agv＋T＝${.6*Fy*p.Agv+T} tf。`]:[]),
   eq`與 S＋T＝${S+T} tf 一起取最小值，Rn＝${A} tf。`];
 }
 case 'buckling':return ['理想柱分岔時存在非零側移。用等效雙鉸長度把端部拘束帶進最低挫屈模態。','由 (KL)²＝π²EI/Y，取正長度 L＝π√(EI/Y)/K。',
  'EI v″＋Pv＝0。令 v＝a sin(μx)，得 μ²＝P/EI。兩端側移為零，最低非零根滿足 μLₑ＝π。',
  eq`>Lₑ＝${p.K}×${L}＝${B} cm。Pcr＝EI(π/Lₑ)²＝${p.E}×${p.I}×(π/${B})²＝${A} tf。`];
 case 'steel-bending':return ['彈性分布以最外纖維先降伏為界。全斷面可塑化時，改用拉壓合力對塑性中性軸取矩。','由 Mp＝Fy Z/100 得 Z＝100Y/Fy。',
  eq`>My＝Fy S＝${Fy}×${p.S} tf·cm，除以 100 得 ${B} tf·m。`,
  h?'本次限制在彈性範圍，取 My。':eq`>可形成塑性鉸，Mp＝${Fy}×${p.Z}/100＝${A} tf·m。`];
 case 'ltb':return ['側移與扭轉耦合，題給簡化模型以弱軸撓曲勁度和扭轉勁度的幾何平均代表抗力。','100Y Lb＝π√(EIy GJ)，故 Lb＝π√(EIy GJ)/(100Y)。',
  eq`>EIy＝${p.E}×${p.Iy}＝${p.E*p.Iy} tf·cm²。√(EIy GJ)＝${sqrt(p.E*p.Iy*p.GJ)} tf·cm²。`,
  eq`乘半波波數 π/${B} 得 ${A*100} tf·cm，再除以 100 得 ${A} tf·m。`];
 case 'steel-shear':return ['腹板承受剪力。先算整片腹板達到題給剪應力的基準值，再計入穩定折減。','由 Y＝0.6Fy Aw Cv 得 Aw＝Y/(0.6Fy Cv)。',
  eq`>Vy＝0.6×${Fy}×${p.Aw}＝${B} tf。Vn＝${B}×${p.Cv*(h?.8:1)}＝${A} tf。`];
 case 'steel-interaction':case 'interaction':{
  const r=p.Pu/p.Pc,u=p.Mr*(h?1.5:1),branch=id==='steel-interaction';
  return ['軸壓已耗用部分強度，餘下能承受的彎矩要依題給互制式決定。',branch?'試高軸力分支 p＝Y−8Mr/9。若 p ≥ 0.2 且在題設範圍內，Pu＝pPc。低軸力候選為 p＝2(Y−Mr)，須另符合 p＜0.2。':'Pu/Pc＝Y−Mr，故 Pu＝Pc(Y−Mr)。',
   eq`>p＝${p.Pu}/${p.Pc}＝${r}，彎矩需求比為 ${u}。`,
   (branch?r>=.2?'p ≥ 0.2，η＝p＋8Mr/9':'p＜0.2，η＝p/2＋Mr':'線性互制 η＝p＋Mr')+eq`＝${A}。令 η＝1，移項求彎矩比上限 ${B}。`];
 }
 case 'bolt':return ['同心受剪時各栓平均分擔，雙剪還須分給兩個有效剪面。','每剪面需求乘剪面總數，V＝Y n ns。',
  eq`>有效剪面共 ${p.n}×${twice}＝${p.n*twice}。每面需求 ${p.V}/${p.n*twice}＝${A} tf，全群容量 ${p.n*twice}×${p.Rn}＝${B} tf。`];
 case 'weld':return ['等腳直角填角銲的有效喉厚取焊根到斜面的垂距，用有效喉面積傳剪。','解 100Y＝0.707w Le F，得 w＝100Y/(0.707 Le F)。',
  eq`>te＝w sin45° ≈ 0.707×${p.w}＝${B} mm。總長 ${L*twice} mm，面積＝${B*L*twice/100} cm²。`,
  eq`>R＝${B*L*twice/100}×${p.F}＝${A} tf。`];
 case 'eccentric':{
  const M=p.V*p.e*(h?-1:1);
  return ['把偏心力移至栓群形心，留下直接剪力與扭矩。等勁度栓的切向剪力與半徑成比例，Σri² 決定比例常數。','兩分量都含 V，提出後得 V＝Y/√[(eb/Jg)²＋(1/4＋ea/Jg)²]。',
   eq`>Jg＝4(${p.a}²＋${p.b}²)＝${B} cm²。帶號 M＝${M} tf·cm。`,
   eq`>指定栓水平分量依題設取 Mb/Jg＝${M*p.b/B} tf。垂直分量 V/4＋Ma/Jg＝${p.V/4}＋(${M*p.a/B})＝${p.V/4+M*p.a/B} tf。`,
   eq`兩分量垂直，平方和開根號得 ${A} tf。偏心換側會改變控制栓的位置。`];
 }
 case 'plastic':return ['崩塌機構可作微小虛位移。令兩半跨各轉 θ，用外力虛功等於塑鉸內功求極限荷重。','簡支時 YLθ/2＝2Mpθ，故 Mp＝YL/4。',
  '跨中下移 Lθ/2，跨中相對轉角為 2θ。'+(h?'兩固定端各轉 θ，內功共 4Mpθ。':'端鉸不傳矩，內功只有 2Mpθ。'),
  eq`>兩側約掉 θ，Pc＝${4*twice}×${p.Mp}/${L}＝${A} tf。`];
 case 'fatigue':return ['反覆載重檢查的是應力變動幅度。面積縮小時相同力差會造成更大的應力範圍。','由 Y＝ΔF/A 得 ΔF＝YA。',
  eq`>Δσ＝${p.dF}/${p.A*(h?.8:1)}＝${A} tf/cm²。需求比＝${A}/${p.allow}＝${B}。`];
 case 'h-section':{
  const b=p.b/10,t=p.tf/10,w=p.tw*twice/10,x=p.h/10;
  const inv=['以 cm 計，設總深為 x。令 F(x)＝[bx³−(b−tw)(x−2tf)³]/12−Y。當 x＞2tf 時，F′＝[bx²−(b−tw)(x−2tf)²]/4＞0，只有一根。'];
  if(c.unknown){
   let trial=2*b;
   inv.push('用切線近似 F(x新) ≈ F(x)＋F′(x)(x新−x)，令它等於 0 得 x新＝x−F/F′。先試兩倍翼寬。');
   for(let i=0;i<8;i++){
    const y=(b*trial**3-(b-w)*(trial-2*t)**3)/12-c.target.value,slope=(b*trial**2-(b-w)*(trial-2*t)**2)/4;
    if(Math.abs(y)<1e-6)break;
    inv.push(eq`>x新＝${trial}−(${y})/${slope}＝${trial-y/slope} cm。`);
    trial-=y/slope;
   }
   inv.push('收斂後乘 10 換成 mm。');
  }
  return ['對稱斷面的形心在半高。外矩形扣掉兩側空缺，兩者對同一水平形心軸取慣性矩。',inv,
   eq`尺寸全換成 cm。外矩形 Ix＝${b}×${x}³/12＝${b*x**3/12} cm⁴。`,
   eq`>空缺總寬 ${b-w}、淨高 ${x-2*t}。扣除 ${(b-w)*(x-2*t)**3/12} cm⁴，得 Ix＝${A} cm⁴。`,
   eq`>面積＝2×${b}×${t}＋${x-2*t}×${w}＝${B} cm²。Sx＝Ix/(h/2)＝${A}/${x/2}＝${results[2].value} cm³。`];
 }
 case 'asdlrfd':return ['同一名義強度有兩套安全度處理方式，各自搭配對應的載重組合。','題給 LRFD 容量 Y＝φRn，故 Rn＝Y/φ。',
  eq`>LRFD 乘折減係數 ${p.phi*(h?.8:1)}×${p.Rn}＝${A} tf。ASD 除安全係數 ${p.Rn}/${p.Omega}＝${B} tf。`];
 case 'classification':return ['板件越寬薄越容易局部挫屈，應以實際寬厚比和題給界限比較。','由 Y＝b/(t λlim) 得 b＝Y t λlim。',
  eq`>λ＝${p.b}/${p.t*half}＝${B}。η＝${B}/${p.limit}＝${A}，以 1 為兩者相等的分界。`];
 case 'torsional':return ['均勻扭轉與受限翹曲都抵抗扭轉失穩。翹曲項取決於扭轉半波長。','先乘 r₀² 再扣翹曲，GJ＝Y r₀²−π²ECw/L²。',
  eq`>翹曲貢獻＝π²×${p.ECw}/(${L*twice}²×${p.r0}²)＝${B} tf。`,
  eq`>加上 GJ/r₀²＝${p.GJ}/${p.r0}²＝${p.GJ/p.r0**2} tf，總計 ${A} tf。`];
 case 'phase':{
  const S=h?1:p.S;
  return ['取土粒體積為 1，孔隙體積就是 e，水體積為 Se。含水量是重量比，單位重則要除以總體積。','由 w＝Se/Gs 得 e＝Y Gs/S。',
   eq`>Vw＝${S}×${p.e}＝${S*p.e}，水重與土粒重同除 γw，w＝${S*p.e}/${p.Gs}＝${A}。`,
   eq`>總體積＝1＋e，γ＝9.81×(${p.Gs}＋${S*p.e})/${1+p.e}＝${B} kN/m³。`];
 }
 case 'effective':return ['土骨架和孔隙水共同承受總應力，有效應力只計骨架傳遞的部分。','靜水條件 Y＝(γsat−γw)z＋q，故 z＝(Y−q)/(γsat−γw)。',
  eq`>總應力＝${p.gamma}×${p.z}＋${q}＝${p.gamma*p.z+q} kPa。`,
  (h?'題設已把該點表壓降至零。':eq`>u＝9.81×${p.z}＝${B} kPa。`)+eq`扣除水壓，σ′＝${p.gamma*p.z+q}−${B}＝${A} kPa。`];
 case 'darcy':return ['滲流驅動力取每單位流徑的水頭差。達西流速乘垂直於流向的總面積才是流量。','由 Y＝kAΔh/L 得 k＝YL/(AΔh)。',
  eq`>i＝${p.dh}/${L}＝${B}。v＝ki＝${k*B} m/s，Q＝${k*B}×${p.A*twice}＝${A} m³/s。`];
 case 'seepage':return ['向上滲流時每單位體積滲流力 iγw 抵銷土粒浮重，兩者相等時有效應力降至零。','由 Y＝(Gs−1)/[(1＋e)i] 得 Gs＝1＋Yi(1＋e)。',
  eq`>ic＝γ′/γw＝(${p.Gs}−1)/(1＋${p.e})＝${B}。`,
  eq`>FS＝ic/i＝${B}/${p.i*(h?1.5:1)}＝${A}。`];
 case 'compaction':return ['壓實度要比較相同體積的乾土重量。水分會增加濕重，但不會增加土粒重量。','由 Y＝γ/[(1＋w)γd,max] 得 γ＝Y(1＋w)γd,max。',
  'w＝Ww/Ws，所以 W濕＝Ws＋Ww＝Ws(1＋w)。同除以現地體積 V，得 γ＝γd(1＋w)。',
  eq`>γd＝${p.gamma*(h?.95:1)}/(1＋${p.w})＝${B} kN/m³。`,
  eq`>RC＝${B}/${p.gdmax}＝${A}，寫成百分比為 ${100*A}%。`];
 case 'stress-increment':return ['集中力在彈性半空間內向周圍擴散。以 Boussinesq 解的徑向距離處理偏離載重軸的應力衰減。','先算 R，移項得 P＝2πR⁵Y/(3z³)。',
  eq`>R＝√(${p.z}²＋${h?0:p.r}²)＝${B} m。`,
  eq`>Δσz＝[3P/(2πz²)](z/R)⁵＝${3*P/(2*pi*p.z**2)}×(${p.z}/${B})⁵＝${A} kPa。`];
 case 'consolidation':case 'oc-consolidation':{
  const oc=id==='oc-consolidation',end=oc?(h?120:p.sf):p.s0+p.ds*half,e=oc?p.e:p.e0;
  const split=oc?min(end,p.pc):end,C=oc?p.Cr:p.Cc;
  const de=C*log10(split/p.s0),more=split<end?p.Cc*log10(end/split):0;
  return ['一維壓密時土粒體積不變。土粒等效厚度為 H/(1＋e₀)，乘孔隙比減量就是沉陷。','按有效應力路徑求各段 Δe，合計後由 Y＝HΣΔe/(1＋e₀) 得 H＝Y(1＋e₀)/ΣΔe。',
   oc?eq`初始 ${p.s0} kPa，OCR＝${p.pc}/${p.s0}＝${B}。終值 ${end} kPa ${end>p.pc?'超過預壓密壓力，須分段':'未超過預壓密壓力，只走再壓縮線'}。`:
    eq`>σ′f＝${p.s0}＋${p.ds*half}＝${end} kPa。正常壓密沿原始壓縮線。`,
   eq`在 e–log₁₀σ′ 圖，水平距離為應力比的常用對數。Δe₁＝${C}×log₁₀(${split}/${p.s0})＝${de}。`,
   ...(more?[eq`越過分界改用 Cc，Δe₂＝${p.Cc}×log₁₀(${end}/${split})＝${more}。`]:[]),
   eq`>Sc＝${H}/(1＋${e})×${de+more}＝${A} m。`];
 }
 case 'consolidation-time':return ['水壓消散由最遠的排水路徑控制。相同壓密度對應同一時間因數，時間與路徑平方成正比。','雙面排水 Y＝Tv(H/2)²/Cv，取正根 H＝2√(Y Cv/Tv)。',
  (h?'單面排水，最遠點在不透水底面。':'雙面排水，最遠點在土層中面。')+eq`Hdr＝${B} m。`,
  eq`>Tv＝Cv t/Hdr²，故 t＝${p.Tv}×${B}²/${p.Cv}＝${A} day。`];
 case 'mohr':return ['在有效應力破壞包絡線上，截距是凝聚項，斜率 tanφ′ 將正應力轉成摩擦阻力。','先扣截距，σ′n＝(Y−c′)/tanφ′。',
  eq`>摩擦項＝${p.sn*half}×tan${p.phi}°＝${B} kPa。加上凝聚項 ${p.c} kPa，得 ${A} kPa。`];
 case 'triaxial':return ['同一孔壓從各主應力等量扣除，所以軸差應力 q 不變。','由 Y＝σ₃＋q−u 得 σ₃＝Y−q＋u。',
  eq`>σ′₃＝${p.s3}−${h?0:p.u}＝${B} kPa。σ′₁＝σ′₃＋q＝${B}＋${q}＝${A} kPa。`];
 case 'bearing':return ['題設只保留土自重支承項。先以寬度與單位重形成壓力，再由極限值除安全係數。','由 Y＝γBNγ/(2FS) 得 B＝2FS·Y/(γNγ)。',
  eq`>qult＝0.5×${p.gamma}×${p.B}×${p.N}＝${B} kPa，qa＝${B}/${p.FS*(h?1.5:1)}＝${A} kPa。`];
 case 'footing-eccentric':{
  const r=6*p.e*(h?-1:1)/p.B;
  return ['全底接觸時，偏心力可分成均勻壓力與線性彎曲壓力。先確認較小邊壓不為負。','由 Y＝P(1＋6e/B)/(BL) 得 P＝YBL/(1＋6e/B)。',
   eq`>沿 B 向偏心，斷面模數 LB²/6。由 P/(BL) ± Pe/(LB²/6) 提出均壓 ${P/(p.B*L)} kPa。`,
   eq`>帶號 6e/B＝${r}，正側乘 1＋(${r}) 得 ${A} kPa，負側乘 1−(${r}) 得 ${B} kPa。若出現拉力須改算接觸區。`];
 }
 case 'pile':{
  const a=pi*p.qb/4,b=pi*L*p.fs;
  return ['端承力作用於圓底面，周面摩擦力作用於圓柱側面，兩種面積隨直徑變化的次方不同。',
   [eq`整理為 aD²＋bD−Y＝0，a＝πqb/4＝${a}，b＝πLfs＝${b}。`,'取正直徑，D＝[−b＋√(b²＋4aY)]/(2a)。'],
   eq`>端承＝π×${p.D}²×${p.qb}/4＝${a*p.D**2} kN。周面力大小＝π×${p.D}×${L}×${p.fs}＝${B} kN。`,
   (h?'負摩擦向下，需由端承扣除。負值代表抵抗缺額。':'正摩擦向上，可和端承相加。')+eq`結果為 ${A} kN。`];
 }
 case 'pile-group':return ['群樁互制用題給效率修正單樁力的總和，再由樁數求平均分攤。','由 Y＝ηnQ 得 Q＝Y/(ηn)。',
  eq`>合計 ${p.n}×${p.Q}＝${p.n*p.Q} kN，乘效率 ${p.eta*(h?.75:1)} 得 ${A} kN。每樁平均 ${A}/${p.n}＝${B} kN。`];
 case 'earth':return ['土壓係數由牆移動方向決定。自重垂直應力隨深度線性增加，水平壓力圖為三角形。','由 Y＝Ka γH²/2 得正高度 H＝√[2Y/(Ka γ)]。',
  eq`>${h?'被動 Kp':'主動 Ka'}＝tan²(45°${h?'＋':'−'}${p.phi}°/2)＝${B}。`,
  eq`>底壓＝${B}×${p.gamma}×${H}＝${B*p.gamma*H} kPa，乘高度再除以 2 得 ${A} kN/m。`];
 case 'wall':return ['基底摩擦抵抗取決於有效法向力，上舉會使可動員的摩擦下降。','由 Y＝μW/P 得 W＝YP/μ。',
  eq`>N＝${p.W*(h?.7:1)}，R＝${p.mu}×${p.W*(h?.7:1)}＝${B}。FS＝${B}/${P}＝${A}。`];
 case 'uplift':return ['水頭換成底面水壓後乘受壓面積，才能與向下重量作同量綱比較。','由 Y＝W/U 得 W＝Yγw hA。',
  eq`>u＝9.81×${p.h*(h?1.5:1)} kPa，U＝u×${p.A}＝${B} kN。FS＝${p.W}/${B}＝${A}。`];
 case 'slope':return ['沿平行坡面的滑面分解土重。摩擦力用有效法向力，驅動力用沿坡總重分量。','乾坡 Y tanβ＝tanφ′，故 β＝arctan(tanφ′/Y)，轉成角度。',
  '乾坡時 Wcosβ tanφ′/(Wsinβ)＝tanφ′/tanβ。'+(h?'平行滲流時有效法向力還須乘題給浮重比 0.50。':''),
  eq`>FS＝${half}×tan${p.phi}°/tan${p.beta}°＝${A}。`];
 case 'liquefaction':return ['抗力和地震需求須用相同基準，題給震級修正只乘在抗力側一次。','由 Y＝CRR·MSF/CSR 得 CRR＝Y CSR/MSF。',
  eq`>修正抗力＝${p.CRR}×${p.MSF}＝${B}，FS＝${B}/${p.CSR*(h?1.25:1)}＝${A}。`];
 case 'elastic-settlement':return ['在線彈性模型中，壓力與模數的比值決定應變尺度，乘基礎寬度及彈性形狀修正得到位移。','由 Y＝qB(1−ν²)I/E，得 q＝YE/[B(1−ν²)I]。',
  eq`>q/E＝${q}/${p.E}＝${B}。Se＝${B}×${p.B}×(1−${p.nu}²)×${p.I*(h?.8:1)}＝${A} m。`];
 case 'layer-k':return ['平行流時各層水力坡降相同，流量可加。垂直流時通過各層的流量相同，水頭損失可加。','等厚平行流時 k₁＝2Y−k₂。',
  eq`>kh＝(${p.k1}＋${p.k2})/2。垂直流由 2/kv＝1/${p.k1}＋1/${p.k2} 得 kv。選本題流向得 ${A} m/s。`];
 default:return null;
 }
}

// Recover the exact exercise datum from the finite generator, including
// previously saved v5 exercises. Do not infer it from rounded answer fields.
function extraWork(c,results){
 const {model:id,params:p,condition:h}=c;

 const [A,B]=results.map(r=>r.value);
 for(let i=0;i<47;i++){
  const {datum:x,text}=followUp(c,.86+i/100);
  if(!c.prompt.includes(text))continue;
  switch(id){
  case 'point':return [eq`>切面左側附加均佈力矩＝${x}×${p.L}²×${p.r}×${1-p.r}/2＝${x*p.L**2*p.r*(1-p.r)/2} kN·m，與原矩 ${results[2].value} kN·m 同向。`];
  case 'stability':return [eq`>新節點數 ${p.j}＋2×${x}＝${p.j+2*x}，約束仍有 ${B} 個。位移自由度為 3×${p.j+2*x}−${B}。靜不定度則為 ${A}＋3×${x}。`];
  case 'truss':return [eq`鉛直力不變，兩桿增量互為相反數。水平方向 2ΔN cosθ＝${x}，故較大值為 ${A}＋${x}/(2cos${h?60:p.theta}°)。`];
  case 'frame':return [eq`>附加力矩＝${x}×${p.h}＝${x*p.h} kN·m。合成偏心距＝(${A}＋${x*p.h})/${p.P}。`];
  case 'cantilever':return [eq`固定端轉角、位移均為零。附加曲率 M/EI 積分一次得 Mx/EI，再積分得 Mx²/(2EI)。取 x＝L，合成值為 1000×[${A}＋${x}×${p.L}²/(2×${p.EI*(h?2:1)})] mm。`];
  case 'beam-deflection':case 'service':{
   const e=id==='service'?B:p.EI*(h?2:1),d=x*p.L**3/(48*e);
   return [eq`跨中點力的半跨彎矩為 Px/2，單位力彎矩為 x/2。兩半跨虛功為 2∫₀ᴸ⁄² Px²/(4EI) dx＝PL³/(48EI)＝${d} m。`,
    eq`>合成撓度為 (${A}＋${d})×1000 mm。`+(id==='service'?eq`再扣限值 ${1000*p.L/360} mm。`:'')];
  }
  case 'point-deflection':return ['跨中因對稱而轉角為零。從支點到跨中的曲率積分就是端轉角大小。點力彎矩圖面積為 (PL/4)(L/2)/2。',eq`>θ＝1000×(${p.P*p.L**2/16}＋${x*p.L**3/24})/${p.EI*(h?.5:1)} mrad。`];
  case 'truss-displacement':return [eq`>熱伸長＝0.000012×${x}×${p.L}＝${.000012*x*p.L} m。兩桿同時伸長，故 Δu sin${p.theta}°＝熱伸長，合計 1000(${A}＋Δu) mm。`];
  case 'propped':return [eq`>無沉陷的反力為 ${3*p.q*p.L/8} kN。支承下降使反力減少 s/f＝${x/1000}/${p.L**3/(3*p.EI)} kN。`];
  case 'settlement':return [eq`>Rᵦ＝${3*x*p.L/8}＋(${A})＝${3*x*p.L/8+A} kN。支承矩＝${x*p.L**2/2}−${3*x*p.L/8+A}×${p.L}。`];
  case 'joint':return [eq`>原桿勁度合計 ${p.k1+(h?0:p.k2)}。新轉角＝${p.M}/(${p.k1+(h?0:p.k2)}＋${x}) rad，再乘 ${x} 即為彈簧矩。`];
  case 'influence':return [eq`>三角形面積＝${p.L/2}×0.5/2＝${p.L/8} m。附加反力＝${x}×${p.L/8} kN，加回原反力 ${A} kN。`];
  case 'two-loads':{
   const y=p.L/4,[a,b]=twoLoads(p,h);
   return [eq`>由 A 量 ${y} m。兩點力在左側自由體的力臂分別為 ${Math.max(0,y-a)}、${Math.max(0,y-b)} m。`,
    eq`>M＝${A}×${y}−${p.P1*Math.max(0,y-a)}−${p.P2*Math.max(0,y-b)}＋${x}×${y}×${p.L-y}/2。`];
  }
  case 'axial':return [eq`>共同位移＝${p.P}/(${B}＋${x})＝${p.P/(B+x)} m。乘新增彈簧勁度 ${x} kN/m 得其分擔力。`];
  case 'rc-column':return ['同心受壓無縱筋受拉。一般橫箍筋柱依表 21.2.2 為壓力控制，φ＝0.65。軸力上限 0.80 是另一項限制。',eq`>軸力上限＝0.80×0.65×${A}＝${.52*A} tf。1.6L ≤ ${.52*A}−${1.2*x}。`];
  case 'magnify':return [eq`>未放大容許彎矩＝${x}/${B}＝${x/B} tf·m，再扣原需求 ${p.M2} tf·m。`];
  case 'rc-shear':return [eq`>距支承面 ${p.d/1000} m 的臨界截面，剪力為 wu×(${x}/2−${p.d/1000})。令其等於 ${results[4].value} tf，wu＝${results[4].value}/${x/2-p.d/1000} tf/m。`];
  case 'torsion':return [eq`>P＝${results[6].value}/${x}＝${results[6].value/x} tf。`];
  case 'development':return [eq`>埋長比＝${x}/${A}＝${x/A}。可傳力為 ${B*x/A} tf，再扣需求 ${B} tf。`];
  case 'slab':return [eq`>As＝126.7×1000/${x}＝${126700/x} mm²/m。實配減需求＝${126700/x}×${p.fy}×${p.z}/10⁸−${A}。`];
  case 'punch':return [eq`>淨穿孔力＝${p.Vu}−18×${x}＝${p.Vu-18*x} tf。乘 10⁵ 再除 ${B} mm²，得到 kgf/cm²。`];
  case 'capacity':case 'steel-capacity':case 'rc-capacity':{
   const g=(p.q*p.L+x)/2;
   return [eq`>每端重力剪力＝(${p.q*p.L}＋${x})/2＝${g}。比較 |${g}＋${B}| 與 |${g}−${B}|。`];
  }
  case 'prestress':return [eq`>正彎矩造成的緣應力大小＝${x}×10⁸/${p.Z}＝${x*1e8/p.Z} kgf/cm²。下緣從 ${A} 扣除，上緣在 ${B} 加回。`];
  case 'loss':return [eq`拋物線 y＝4ex(L−x)/L²，曲率大小近似 8e/L²。等效向上力為 8×${A}×${x/100}/12² tf/m。`];
  case 'prestress-range':return [eq`>下緣先加偏心壓應力 ${p.P*A*1e5/p.Z}，再扣正彎矩造成的拉應力 ${x*1e8/p.Z}。基準同心應力為 ${B} kgf/cm²。`];
  case 'steel-tension':return [eq`>An需＝${x}/(0.75×${p.Fu}×${h?.8:1})＝${x/(.75*p.Fu*(h?.8:1))} cm²。原有 ${p.An} cm² 減去此值。`];
  case 'block':return [eq`>名義控制值 ${A} tf 只折減一次。設計值 ${.75*A} tf 扣除需求 ${x} tf。`];
  case 'buckling':return [eq`>正交軸為雙鉸，K＝1。該軸臨界力＝π²×${p.E}×${x}/${p.L}²＝${pi*pi*p.E*x/p.L**2} tf。從本軸 ${A} tf 扣除此值。`];
  case 'torsional':return [eq`>長度剩原來的 ${1-x/100} 倍，翹曲項由 ${B} 增至 ${B/(1-x/100)**2} tf。兩者相減。`];
  case 'classification':return [eq`>新淨寬 ${p.b*(1-x/100)} mm 除以 ${p.limit} 就是需求厚度。現況厚度為 ${p.t*(h?.5:1)} mm。`];
  case 'steel-bending':return [eq`>靜載已用 ${.65*x*x/8} tf·m。餘額 ${A-.65*x*x/8} tf·m 除以跨中點力矩係數 ${x/4} m。`];
  case 'ltb':return [eq`>由原案求常數 Mcr Lb＝${A}×${B}。新目標臨界矩為 1.4×${x}＝${1.4*x} tf·m，用常數除以新目標。`];
  case 'steel-shear':return [eq`>對右端取矩，點力分給左支點 ${x}×5/7＝${5*x/7} tf。剩餘剪力 ${A-5*x/7} tf 等於 7w/2。`];
  case 'steel-interaction':return [eq`>容許比減現有比＝${B}−${p.Mr*(h?1.5:1)}。乘設計強度 ${x} tf·m 還原為彎矩。`];
  case 'bolt':return [eq`>承壓上限＝${p.n}×${x}＝${p.n*x} tf，剪斷上限為 ${B} tf。取 ${min(B,p.n*x)} tf 再扣 ${p.V} tf。`];
  case 'weld':return [eq`>每道長度都取 ${p.L} mm 時，全群可傳 ${A} tf。新長度倍率為 ${x}/${A}＝${x/A}。`];
  case 'eccentric':return [eq`>控制側的水平分量與 V 比為 ${p.e*p.b/B}，鉛直比為 ${.25+p.e*p.a/B}。由平方和開根號得 R/V＝${Math.hypot(p.e*p.b/B,.25+p.e*p.a/B)}，以 ${x} tf 除以此比。`];
  case 'plastic':return [eq`>兩半跨虛位移從零線性增至 δ，平均 δ/2。等值跨中力＝${x}×${p.L}/2＝${x*p.L/2} tf，由 ${A} tf 扣除。`];
  case 'fatigue':return [eq`>彎曲應力範圍＝100×${x}/1300＝${100*x/1300} tf/cm²。與 ${A} 同相相加，再除 ${p.allow}。`];
  case 'period':return [eq`>先算臨界阻尼 ccr＝2×${p.m*(h?2:1)}×${A}＝${2*p.m*(h?2:1)*A} kN·s/m。乘 ${x/100} 得所需阻尼。`];
  case 'free':return [eq`>相角 ωt＝${p.omega*x} rad。位移項為 ${p.u0*Math.cos(p.omega*x)} m，速度項為 ${(h?0:p.v0)*sin(p.omega*x)/p.omega} m。保留正負相加後乘 1000。`];
  case 'damping':return [eq`>三個阻尼週期共 6π/${B}＝${6*pi/B} s。峰值剩原來的 exp(−${A*p.omega*6*pi/B}) 倍，乘 ${x} mm。`];
  case 'harmonic':return [eq`>Ω²＝${h?1:p.r}²×${p.k}/${x}＝${(h?1:p.r)**2*p.k/x} s⁻²。位移微分兩次，振幅 ${A} m 乘 Ω²。`];
  case 'impulse':{
   const t=p.omega*x;
   return [eq`>相角＝${p.omega}×${x}＝${t} rad。第二擊前 u＝${A} sin(${t})＝${A*sin(t)} m，v⁻＝${B} cos(${t})＝${B*Math.cos(t)} m/s。`,
    eq`>反向脈衝只改變速度，v⁺＝v⁻−0.6×${B}＝${B*(Math.cos(t)-.6)} m/s。新振幅＝1000√[(${A*sin(t)})²＋(${A*(Math.cos(t)-.6)})²] mm。`];
  }
  case 'spectrum':return [eq`>譜位移及層高均用 m。變位角＝${A}/${x}＝${A/x}，再與 0.005 相除。`];
  case 'srss':return [eq`>第三振態與前兩者不相關。新峰值＝√(${A}²＋${x}²)＝${Math.hypot(A,x)} kN，扣去 ${A} kN。`];
  case 'newmark':return [eq`>步末位移＝${x/1000}＋(${B})＝${x/1000+B} m。彈簧項為 ${2400*(x/1000+B)} kN，阻尼項為 ${18*A} kN，帶號相加。`];
  case 'base-shear':return [eq`>一、二樓的力臂各增加 ${x} m。M＝${B}×${p.h+x}＋${A}×${p.h*(h?3:2)+x}。`];
  case 'drift':return [eq`>θ新＝${B}/${1+x/100}＝${B/(1+x/100)}。此值小於 1，故 1＋θ新＋θ新²＋… 收斂為 1/(1−θ新)。`];
  case 'interaction':return [eq`>剩餘使用比＝1−${A}＝${1-A}。乘彎矩容量 ${x} kN·m 得餘裕。`];
  case 'bridge':return [eq`>相同水平力下，墩與基礎位移相加。總柔度 1/${B}＋1/${x}＝${1/B+1/x} m/kN，乘質量 ${p.m}，開根號再乘 2π。`];
  case 'isolation':return [eq`>割線下的三角形面積 Es＝${B}×${p.D}/2＝${B*p.D/2} kN·m。由 E圈＝4πζEs，得 ζ＝${x}/(4π×${B*p.D/2})。`];
  case 'phase':return [eq`>W濕＝${B}×${x}＝${B*x} kN。因 W濕＝(1＋w)Ws，水重占濕重比例為 ${A}/(1＋${A})。`];
  case 'effective':return [eq`>σ′h＝${x}×${A}＝${A*x} kPa。水平總應力再加孔壓 ${B} kPa。`];
  case 'darcy':return [eq`>有效通水面積只占 ${x}。粒子速度＝${p.k}×${B}/${x}＝${p.k*B/x} m/s。用 ${p.L} m 除以此速度，再除 3600。`];
  case 'seepage':return [eq`>每單位體積的有效向下淨力＝9.81×(${B}−${p.i*(h?1.5:1)}) kN/m³。乘高度 ${x} m 得底壓。`];
  case 'compaction':return [eq`>原乾土重＝${B}×${x}＝${B*x} kN。新目標乾單位重＝0.96×${p.gdmax}＝${.96*p.gdmax} kN/m³。`,
   eq`>V新＝${B*x}/${.96*p.gdmax}＝${x*A/.96} m³。新減原，負號代表體積縮小。`];
  case 'stress-increment':return [eq`>第二力正下方 R＝z，z³/R⁵ 化成 1/z²。應力增量＝3×${x}/(2π×${p.z}²)＝${3*x/(2*pi*p.z**2)} kPa，與 ${A} kPa 相加。`];
  case 'consolidation-time':return [eq`>新工期＝${A}×${1-x/100}＝${A*(1-x/100)} day。固定的 Tv Hdr²＝${p.Tv*B**2} m²，除以新工期。`];
  case 'mohr':return [eq`>目前強度餘額為 ${A}−${x} kPa。總應力不變時 Δσ′＝−Δu，餘額除以 tan${p.phi}° 即為孔壓增量。`];
  case 'consolidation':return [eq`>第二段 Δe＝${p.Cc} log₁₀(${B+x}/${B})＝${p.Cc*log10((B+x)/B)}。乘土粒厚度 ${1000*p.H/(1+p.e0)} mm。`];
  case 'bearing':return [eq`>核心半徑 B/6＝${p.B/6} m，大於 0.18 m。最大邊壓是均壓的 ${1+6*.18/p.B} 倍。把 ${A} kPa 除以此倍率再乘 ${p.B*x} m²。`];
  case 'footing-eccentric':return [eq`>最小邊壓為零時 1−6|e|/B＝0。尚可增加的力矩＝${p.P}×(${p.B/6}−${p.e})−${x} kN·m。`];
  case 'pile':return [eq`>端承需提供 ${x}${h?'＋':'−'}${B}＝${x+(h?B:-B)} kN。樁底面積＝π×${p.D}²/4＝${pi*p.D**2/4} m²，力除以面積即得應力。`];
  case 'pile-group':return [eq`>比較群效率模式 ${A} kN 與塊體模式 ${x} kN，承台自重占用其中 ${210} kN。餘額＝${min(A,x)}−210。`];
  case 'earth':return [eq`>自重項力矩＝${A}×${p.H/3}。超載項水平合力＝${B}×${x}×${p.H}＝${B*x*p.H} kN/m，乘 ${p.H/2} m 後相加。`];
  case 'wall':return [eq`>新推力＝${p.P}＋${x}＝${p.P+x} kN/m。所需總抵抗力為 ${1.6*(p.P+x)} kN/m，扣現有 ${B} kN/m。`];
  case 'uplift':return [eq`>可承上舉力＝(${p.W}＋${x})/1.25＝${(p.W+x)/1.25} kN。除以每公尺水頭產生的 ${9.81*p.A} kN。`];
  case 'slope':return [eq`>tanβ新＝${A}×${B}/${x}＝${A*B/x}。取反正切，若為弧度再乘 180/π。`];
  case 'liquefaction':return [eq`>允許 CSR＝${B}/${x}＝${B/x}。除原需求 ${p.CSR*(h?1.25:1)} 後減 1，再乘 100。`];
  case 'elastic-settlement':return [eq`>容許沉陷換成 ${x/1000} m。壓力倍率＝${x/1000}/${A}＝${x/1000/A}，倍率減 1 再乘 ${p.q} kPa。`];
  case 'two-dof':return dampingSystem(A,B,x/100);
  case 'modal':return [eq`>第一層 F₁＝mφ₁ΓSa＝${p.m}×1×(${B})×${x}。Γ 的符號決定此分量方向。`];
  case 'rayleigh':return [eq`>先分開算 α/ω＝${A/x}，βω＝${B*x}。兩項相加除以 2 得阻尼比，乘 100 轉為百分比。`];
  case 'rc-flexure':case 'tbeam':return [eq`>兩端均分 qL，跨中矩＝(qL/2)(L/2)−(qL/2)(L/4)＝qL²/8。令其等於 φMn，q＝8×${beamFactors(p,B,A).design}/${x}²。`];
  case 'udl':return [h?eq`集中力對固定端的力臂為 ${p.L/2} m。附加矩＝${x}×${p.L/2}＝${x*p.L/2} kN·m。`:
   eq`集中力兩端各分 ${x/2} kN，跨中附加矩＝${x/2}×${p.L/2}＝${x*p.L/4} kN·m。`];
  case 'h-section':return [eq`>壓力側取相加，均壓 18/${B}＝${18/B}，彎曲壓應力 ${x}×100/${results[2].value}＝${x*100/results[2].value} tf/cm²。`];
  case 'asdlrfd':return [eq`>LRFD 給 L ≤ (${A}−1.2×${x})/1.6＝${(A-1.2*x)/1.6} tf。ASD 給 L ≤ ${B}−${x}＝${B-x} tf。`];
  case 'force-flexibility':return [eq`梁被反力推回 fR，彈簧壓縮 R/k，兩者相加才是自由撓度。提出 R，得 R＝${A}/(${B}＋1/${x})。`];
  case 'oc-consolidation':{
   const start=h?120:p.sf,mid=Math.max(start,p.pc);
   return [eq`>第二階段從 ${start} 到 ${start+x} kPa。`+(start<mid?eq`先算 Δer＝${p.Cr} log₁₀(${mid}/${start})＝${p.Cr*log10(mid/start)}。`:'起點已超過預壓密壓力，Δer＝0。'),
    eq`>Δec＝${p.Cc} log₁₀(${start+x}/${mid})＝${p.Cc*log10((start+x)/mid)}。兩項相加乘 ${1000*p.H/(1+p.e)} mm，土粒厚度不變。`];
  }
  case 'triaxial':return [eq`莫爾圓圓心 C＝${(A+B)/2}、半徑 R＝${(A-B)/2} kPa。相切時圓心到強度線的垂距恰為 R。`,
   eq`令 ψ＝atan(${x}/${(A+B)/2})，以正弦加法公式得 R＝√(C²＋c′²) sin(φ′＋ψ)。兩邊同除振幅，取反正弦再扣 ψ。`];
  }
 }
 return [];
}

export function workedSteps(c){
 // Old work can use a different force system. Its recorded solution wins.
 if(c.contentRevision!==5||(c.model==='torsion'&&!c.params.tieSize)||(c.model==='rc-shear'&&!c.params.fc))return c.steps;
 const {model:id,params:p,condition:h,unknown:key,target}=c;
 const model=MODELS[id],custom=id==='two-loads'&&p.x1!=null;
 const results=custom?beamResults(p,h):evaluate(id,p,h);
 const guide=derive(c,results);
 if(!guide)return c.steps;
 const [why,inverse,...steps]=guide;
 const symbol=id==='torsion'?'Tu':key;
 const conditions=custom?'簡支梁，以 A 為距離原點，採題給兩個位置。':model.assumptions;
 const rows=['選式理由　'+why,'適用條件　'+(h?'原況為下列假設。':'')+conditions,...(h?['本組改用　'+model.change]:[])];
 if(c.id)rows.push(c.steps[0]);
 const input=engineeringInput(id,p);
 if(input)rows.push(input.rule,input.expression,input.label+'＝'+compact(input.value)+' '+input.unit+'。');
 const rebar=reinforcement(id,p);
 if(rebar)rows.push(rebar.work);
 if(p.mainSize)rows.push(...beamLayout(p).steps);
 if(key){
  rows.push(eq`反算　令 Y 代表指定的${target.label}，Y＝${target.value} ${target.unit}。本題要反求 ${symbol}。`);
  if(id==='two-dof')rows.push(...steps.splice(0,shearModes().length));
  if(!['two-dof','tbeam','rc-flexure','h-section'].includes(id))rows.push('原式　'+target.formula+'。');
  rows.push(...[inverse].flat());
  if(id==='torsion')rows.push(...steps.splice(0,steps.length-1),eq`>Tu＝${results[6].value}−(${target.value})＝${p.T} tf·m。`);
  if(id==='rc-shear')rows.push(...steps.splice(0,steps.length-3),eq`>Vu＝${results[4].value}−(${target.value})＝${p.Vu} tf。`);
  rows.push(eq`>解得 ${symbol}＝${p[key]} ${c.units[key]}。以下代回原式，核對指定值。`);
 }
 rows.push(...steps);
 for(const [i,r] of results.entries()){
  const label=key&&!i?'回代核對　':'';
  rows.push(label+r.formula+' → '+r.label+'＝'+compact(r.value)+(r.unit?' '+r.unit:'')+'。');
 }
 const start=c.steps.findIndex(s=>s.startsWith('延伸驗算'));
 if(start<0)return rows;
 rows.push(...c.steps.slice(0,start).filter(s=>/^(錯因核對|軸力比 Pu)/.test(s)));
 rows.push(c.steps[start]);
 for(const line of c.steps.slice(start+1)){
  if(line.startsWith(c.application)){
   if(id!=='two-dof')rows.push(c.application);
   rows.push(...extraWork(c,results));
   rows.push(line.slice(c.application.length).trim());
  }else rows.push(line);
 }
 return rows;
}

// Only for freshly generated daily examples. No stored answers are reinterpreted.
export function exampleSteps(c){
 const results=c.model==='two-loads'?beamResults(c.params,c.condition):evaluate(c.model,c.params,c.condition);
 const [why,,...steps]=derive(c,results);
 const model=MODELS[c.model];
 const condition=c.model==='two-loads'?'依圖示的載重位置，從 A 端量距。':model.assumptions;
 const input=engineeringInput(c.model,c.params);
 const rebar=reinforcement(c.model,c.params);
 return ['選式理由　'+why,'適用條件　'+condition,...(input?[input.rule,input.expression]:[]),...(rebar?[rebar.work]:[]),...(beamLayout(c.params)?.steps??[]),...(c.condition?['本組改用　'+model.change]:[]),...steps];
}
