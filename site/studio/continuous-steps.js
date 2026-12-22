import {name,spanName,fmt as f,units} from './continuous.js?v=0.58.0';
import {trialName} from './continuous-bank.js?v=0.58.0';
import {interactionRules} from './interaction-bank.js?v=0.58.0';
import {redesignRules} from './redesign-bank.js?v=0.58.0';

export const continuousRules=[
 '各跨用 m 與 tf。g＝γbh，I＝bh³/12。相同 E 與相同勁度折減因子可約去，取 rᵢ＝(Iᵢ/Lᵢ)/(I₁/L₁)。b ≤ h 時以實心矩形近似 J＝hb³[1/3−0.21(b/h)(1−(b/h)⁴/12)]，不可用極慣性矩替代。',
 '依表 5.3.1(a)(b) 僅考慮 D、L。令 a、l 為該跨靜、活載係數。梁自重通過形心，w＝a(g＋D₀)＋lq，m＝(aD₀＋lq)e，偏心距換成 m。§6.4.2 以隔跨配置檢視跨中正彎矩，以支承相鄰兩跨加載檢視負彎矩。剪力與扭矩的控制配置可能不同，本組窮舉整跨開關。',
 '彎曲轉角 θ 與桿端力矩取順時針正，u＝2EI₁θ/L₁。支點無沉陷，斜率變位式的局部矩陣為 r[[2,1],[1,2]]。均布載重固定端矩 [−F,＋F]，F＝wL²/12。各支承桿端力矩和為零，將固定端矩移至右側。',
 '切面正彎矩使底筋受拉。左端 ML＝r(2u左＋u右)−F，右端 MR＝−r(u左＋2u右)−F。由平衡求 VL＝wL/2＋(MR−ML)/L，V＝VL−wx，M＝ML＋VLx−wx²/2。',
 '扭轉與彎曲分開求解。內支承無扭矩反力。Cᵢ＝Σ前跨 mⱼLⱼ，T(x)＝TA−Cᵢ−mᵢx。兩端扭轉角固定，Σ∫T/(GJ)dx＝0，取 Hᵢ＝Lᵢ/Jᵢ，TA＝ΣHᵢ(Cᵢ＋mᵢLᵢ/2)/ΣHᵢ。G 與共用折減因子相消。',
 '每個切面各自取代數最小、最大值。兩者可同號。選出各分量絕對值最大的配置後，配筋仍按所有同時出現的內力組合逐一檢查。',
 ...interactionRules.slice(0,3),
 '非預力梁取 θ＝45°。Av/s＝max(0, |V|/φ−Vc)/(fyt d)，At/s＝|T|/(2φ Ao fyt)。',
 interactionRules[4],
 '縱橫筋同級，Al 取 (At/s)ph 與 1.33√f′c Acp/fy−max(At/s,1.75bw/fy)ph 之較大值。按此需求分配至周邊，保守保留全扭矩與最低量。',
 ...redesignRules,
 '本組兩面均為單排。As,min＝max(0.8√f′c,14)bw d/fy。拉力控制時 k＝0.85f′c bw，a＝d−√[d²−2|Mu|/(0.90k)]。彎曲需量取 ka/fy 與 As,min 之大值。'
];

export function geometrySteps({spans}){
 return spans.flatMap(({b,h,g,I,J,r,L},i)=>[
  `${spanName(i)} 先將 mm 除以 1000。每米自重 g＝2.4×${b/1000}×${h/1000}＝${f(g)} tf/m。荷重增量只進入靜載。`,
  `矩形積分 ∫y²dA 得 I＝${b/1000}×${h/1000}³/12＝${f(I*1000)} × 10⁻³ m⁴。相對勁度 r＝(${f(I*1000)}/${L})/(${f(spans[0].I*1000)}/${spans[0].L})＝${f(r)}。`,
  `實心矩形自由翹曲近似，k＝${b}/${h}＝${f(b/h)}。J＝${h/1000}×${b/1000}³×[1/3−0.21k(1−k⁴/12)]＝${f(J*1000)} × 10⁻³ m⁴。扭轉柔度與 L/J 成正比。`
 ]);
}
const vec=a=>'［'+a.map(f).join('，')+'］';
export function matrixSteps({spans},c){
 const {code,loads,system,TA,ends,reactions}=c,{K,F,a,u,elimination}=system;
 const lines=[code+' 組。以各支承順時針轉角為未知量。全程保留計算精度，下列數字僅在顯示時捨入。',
  '先看一跨。兩端垂直位移為零，積分曲率並取順時針轉角正，可得 6EIθ左/L＝2ML＋MR＋wL²/4，6EIθ右/L＝−ML−2MR−wL²/4。',
  '兩式聯立。左端切面彎矩為 (2EI/L)(2θ左＋θ右)−wL²/12，右端桿端力矩為 (2EI/L)(θ左＋2θ右)＋wL²/12。後者換成切面彎矩需反號。',
  '以 AB 跨的 2EI₁/L₁ 縮放所有 θ，故各跨轉角係數只剩 r 倍的兩列 [2,1]、[1,2]。內支承桿端力矩相消，外端只接一桿，同樣取和為零。'];
 spans.forEach(({g,dead,live,e,r,L},i)=>{
  const {D,l,w,m,f:fixed}=loads[i];
  lines.push(`${spanName(i)}　w＝${D}×(${f(g)}＋${dead})＋${l}×${live}＝${f(w)} tf/m。偏載 m＝(${D}×${dead}＋${l}×${live})×(${e}/100)＝${f(m)} tf·m/m。`,
   `將兩端鎖住，固定端矩大小 F＝${f(w)}×${L}²/12＝${f(fixed)} tf·m。${spanName(i)} 的兩列在對角各加 ${f(2*r)}，互項各加 ${f(r)}，右側分別加 ${vec([fixed,-fixed])}。`);
 });
 lines.push('支承沒有外加彎矩。相鄰跨共用同一轉角，故逐列相加。u＝2EI₁θ/L₁，依 '+u.map((_,i)=>name(i)).join('、')+' 排列。以下每列為［K 的係數］與右側荷載。');
 K.forEach((row,i)=>lines.push(`${name(i)}　${vec(row)} ｜ ${f(F[i])}　（${i?'-'+f(loads[i-1].f):0} ＋ ${i<loads.length?f(loads[i].f):0}）`));
 lines.push('矩陣為三對角。每次只需消去主元下一列的首個非零項。');
 elimination.forEach(({factor,row},i)=>lines.push(`第 ${i+1} 步。倍率＝${f(K[i+1][i])}/${f(a[i][i])}＝${f(factor)}。${name(i+1)} 列減去倍率乘 ${name(i)} 列，得 ${vec(row.slice(0,-1))} ｜ ${f(row.at(-1))}。`));
 for(let i=u.length-1;i>=0;i--){
  const sub=i===u.length-1?'':'−'+f(a[i][i+1])+'×('+f(u[i+1])+')';
  lines.push(`回代 u${name(i)}＝[${f(a[i].at(-1))}${sub}]/${f(a[i][i])}＝${f(u[i])} tf·m。`);
 }
 ends.forEach(({ML,MR,VL},i)=>{
  const {r,L}=spans[i],{w,f:fixed}=loads[i];
  lines.push(`${spanName(i)} 切面以下緣受拉為正。ML＝${f(r)}×[2×(${f(u[i])})＋(${f(u[i+1])})]−${f(fixed)}＝${f(ML)} tf·m。右端翻轉桿端正號，MR＝−${f(r)}×[(${f(u[i])})＋2×(${f(u[i+1])})]−${f(fixed)}＝${f(MR)} tf·m。`,
   `令 x＝L 時 M＝MR，得 VL＝${f(w)}×${L}/2＋[${f(MR)}−(${f(ML)})]/${L}＝${f(VL)} tf。此跨右端分擔 wL−VL＝${f(w*L-VL)} tf。`);
 });
 lines.push('加總各支承左右跨分擔量，由左至右的垂直反力為 '+vec(reactions)+' tf。內支承左右剪力之差即該反力（右減左）。'+(reactions.some(x=>x< -1e-9)?'反力為負的支承須提供下拉力。若只能承壓，支承可能脫離，須改模型重算。':''),
  '取正分布扭矩使 dT/dx＝−m。中間支承可自由扭轉，T 連續。兩端相對扭轉角為零，對每跨線性內扭矩取平均後乘扭轉柔度再加總。');
 let num=0,den=0;
 loads.forEach(({cum,m,weight},i)=>{
  const v=cum+m*spans[i].L/2;
  lines.push(`${spanName(i)}　前跨累積 C＝${f(cum)} tf·m，H＝L/J＝${f(weight)} m⁻³，H(C＋mL/2)＝${f(weight)}×[${f(cum)}＋(${f(m)})×${spans[i].L}/2]＝${f(weight*v)} tf/m²。`);
  num+=weight*v;den+=weight;
 });
 lines.push(`ΣH(TA−C−mL/2)＝0，故 TA＝${f(num)}/${f(den)}＝${f(TA)} tf·m。`);
 c.cuts.forEach(({i,label,x,M,V,T})=>{
  const {ML,VL}=ends[i],{m,w,cum}=loads[i];
  lines.push(`${label}，自本跨左端 x＝${x} m。M＝${f(ML)}＋${f(VL)}×${x}−${f(w)}×${x}²/2＝${f(M)} tf·m，V＝${f(VL)}−${f(w)}×${x}＝${f(V)} tf，T＝${f(TA)}−(${f(cum)})−(${f(m)})×${x}＝${f(T)} tf·m。`);
 });
 return lines;
}
export function envelopeSteps(st){
 return [st.label+'。按配置讀取同一切面的內力。上下界分別取有號最小與最大值。',
  ...st.rows.map(({code,M,V,T})=>`${code}　M＝${f(M)} tf·m，V＝${f(V)} tf，T＝${f(T)} tf·m。`),
  ...Object.entries(st.bounds).map(([key,b])=>`${key}u　下界 ${f(b.min)}（${b.low.join('、')}），上界 ${f(b.max)}（${b.high.join('、')}）${units[key]}。絕對值控制為 ${b.controls.join('、')}。`)];
}

export function steelSteps({tests,fields,peak,ok,longitudinal}){
 const failures=new Map();
 for(const t of tests)for(const issue of [...t.x.errors,...(t.x.issues??[])])
  if(!failures.has(issue))failures.set(issue,trialName(t));
 const maximum=tests.every(t=>t.x.m);
 const governs=(key,sign)=>trialName(tests.reduce((a,b)=>sign*(b.x.m[key]-a.x.m[key])>0?b:a));
 return [`本跨共 ${tests.length} 次檢核（含零彎矩雙面）。最大合成應力在 ${trialName(peak)}，上限 ${f(peak.x.g.limit)} kgf/cm²。`,
  maximum?`R 最大見 ${governs('rate',1)}，間距上限最小見 ${governs('ceiling',-1)}。兩者可能由不同配置控制。`:'有切面超過剪扭應力上限，須先改尺寸，不提供本跨可用間距。',
  ...longitudinal.map(({face,control:t})=>face+'排由 '+trialName(t)+' 控制。彎曲需量 '+f(t.face===face?t.x.flex.as:0)+' 加該面抗扭份額 '+f(t.x.face)+' cm²。'),
  ...fields.filter(t=>!t.choices).map(t=>t.label+'＝'+f(t.value)+' '+t.unit),
  ok?'通過本跨指定切面檢核。':'此跨須調整。下列各項各列一處未通過的例子。',
  ...Array.from(failures,([issue,label])=>label+'　'+issue+'。')];
}
