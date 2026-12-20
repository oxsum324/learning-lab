import {beamActions,supportNames} from '../rc-loading.js?v=0.42.0';
import {interactionSection} from '../rc-interaction.js?v=0.42.0';
import {sectionCheck} from './resize-bank.js?v=0.42.0';

const f=n=>Number(n.toPrecision(10));
const precise={absoluteTolerance:.00050001};
const bending={
 simple:'兩端均可轉動，跨內靜力平衡得左反力 R＝wℓ/2，端彎矩 M₀＝0。切開距左端 x 的斷面，左段均布荷重 wx 的合力距切面 x/2。',
 cantilever:'自固定端切開取右側自由體。全跨合力 wℓ 作用在 ℓ/2 處，固定端剪力 R＝wℓ，梁端為負彎矩 M₀＝−wℓ²/2。',
 fixed:'對稱得 R＝wℓ/2。兩固定端轉角皆為零，EI 定值，故全跨積分 ∫M dx＝0。代 M＝M₀＋Rx−wx²/2，得 M₀ℓ＋wℓ³/4−wℓ³/6＝0，所以 M₀＝−wℓ²/12。',
 propped:'先釋放右滾支承。懸臂自由端向下撓度 wℓ⁴/(8EI) 由右反力的向上撓度 RB ℓ³/(3EI) 抵消，得 RB＝3wℓ/8。故左反力 R＝5wℓ/8，左端 M₀＝RB ℓ−wℓ²/2＝−wℓ²/8。'
};
const torsion=both=>both?
 '兩端扭轉角為零，GJ 定值。令單位長度扭矩為 m，T(x)＝TA−mx。由 ∫T/(GJ) dx＝0，得 TA ℓ＝mℓ²/2，故 TA＝mℓ/2。':
 '僅左端拘束扭轉，右端無抗扭反力。切面右方長 ℓ−x，故須傳回全部右段的偏心扭矩。';
export function loadingRules(p){
 return [
  '以 m、tf 計。梁自重 g＝γbh，總靜載重 D＝D₀＋g。僅有 D、L 時，本題比較表 5.3.1 的 1.4D 與 1.2D＋1.6L。各組分別保留同一切面的內力。',
  '組合係數為 a、l 時，垂直線載重 w＝aD＋lL。自重通過形心，分布扭矩 m＝(aD₀＋lL)e。偏心距由 cm 換成 m。',
  bending[p.loading.support],'左側切面平衡，Mu＝M₀＋Rx−wx²/2，Vu＝R−wx。正彎矩下緣受拉，負彎矩上緣受拉。',torsion(p.loading.both)
 ];
}
export function loadExercise(p){
 const {span:S,x,support,both,extra,live,e,gamma}=p.loading;
 const loads=beamActions(p);
 const field=(id,label,unit,value)=>({part:0,id,label,unit,value,...precise});
 const fields=[field('self','梁自重 g','tf/m',loads.self),field('dead','含自重靜載重 D','tf/m',loads.dead)];
 const steps=[
  `先把斷面尺寸由 mm 換成 m。每公尺梁體積為斷面面積乘 1 m。自重 g＝${gamma}×(${p.b}/1000)×(${p.h}/1000)＝${f(loads.self)} tf/m。`,
  `附加靜載重已扣除梁重，所以只加一次。D＝${extra}＋${f(loads.self)}＝${f(loads.dead)} tf/m。偏心距 e＝${e}/100＝${f(e/100)} m。`,
  '本題僅考慮同向重力 D、L。表 5.3.1(a)、(b) 分別為 1.4D、1.2D＋1.6L。梁自重通過形心，對剪心無偏心，故只把外載乘以 e。',
  bending[support],torsion(both)
 ];
 const reaction={simple:'/2',cantilever:'',fixed:'/2',propped:'×5/8'}[support];
 const divisor={cantilever:2,fixed:12,propped:8}[support];
 for(const key of ['A','B']){
  const {a,l,w,offset,m,R,M0,Mu,Vu,Tu}=loads[key];
  fields.push(field('w'+key,key+' 組合線載重','tf/m',w),field('mu'+key,key+' 設計彎矩 Mu','tf·m',Mu),
   field('vu'+key,key+' 設計剪力 Vu','tf',Vu),field('tu'+key,key+' 設計扭矩 Tu','tf·m',Tu));
  steps.push(
   `${key} 組。w＝${a}×${f(loads.dead)}＋${l}×${live}＝${f(w)} tf/m。偏心部分＝${a}×${extra}＋${l}×${live}＝${f(offset)} tf/m。`,
   `左反力 R＝${f(w)}×${S}${reaction}＝${f(R)} tf。${divisor?'左端 M₀＝−'+f(w)+'×'+S+'²/'+divisor+'＝'+f(M0)+' tf·m。':'左端 M₀＝0。'}`,
   `同一切面 x＝${x} m。Mu＝M₀＋Rx−wx²/2＝${f(M0)}＋${f(R)}×${x}−${f(w)}×${x}²/2＝${f(Mu)} tf·m，${Mu<0?'頂排':'底排'}受拉。Vu＝R−wx＝${f(R)}−${f(w)}×${x}＝${f(Vu)} tf。`,
   `分布扭矩 m＝${f(offset)}×${f(e/100)}＝${f(m)} tf·m/m。Tu＝${f(m)}×(${S}${both?'/2':''}−${x})＝${f(Tu)} tf·m。`
  );
 }
 const larger=metric=>Math.abs(loads.A[metric])>Math.abs(loads.B[metric])?'A':'B';
 steps.push(`本斷面 |Mu|、Vu 較大的是 ${larger('Mu')} 組，Tu 較大的是 ${larger('Tu')} 組。保留各自同時作用的三個內力，逐組檢核。改尺寸後自重改變，本題固定外載與相對偏心距，所以同組 Tu 不變。`);
 return {loads,fields,steps};
}

export function loadSection(a,b){
 const cases=[['A',a],['B',b]];
 const ok=cases.every(([,c])=>c.fields.find(f=>f.id==='section').value===1);
 const fields=a.fields.filter(f=>!['stress','section'].includes(f.id)).map(f=>({...f,part:1}));
 for(const [key,c]of cases){
  const stress=c.fields.find(f=>f.id==='stress');
  fields.push({...stress,...precise,part:1,id:'stress'+key,label:key+' 組剪扭合成應力'});
 }
 fields.push({...a.fields.find(f=>f.id==='section'),part:1,label:'兩組尺寸綜合判斷',value:ok?1:2});
 const steps=cases.flatMap(([key,c])=>[key+' 組斷面檢核。',...c.steps]);
 steps.push(ok?'兩組均未超限，續核縱筋與箍筋。':'至少一組超限。請先調整斷面，再由自重開始重算。');
 return {fields,steps,ok};
}

const examples=[
 [310,560,40,25,13,280,3,4,19,150,6.2,1.1,"simple",true,4.2,2.65,31],
 [350,590,45,25,13,350,3,4,19,140,3.3,0,"cantilever",false,3.15,1.9,24],
 [330,580,40,22,10,280,4,4,16,130,6.4,0,"fixed",true,6.7,0.42,22],
 [320,610,40,25,16,280,4,3,16,150,5.2,0,"propped",false,3.4,2.7,14],
 [310,570,40,25,13,350,3,4,19,180,6.6,1.05,"simple",false,5.8,0.795,13.5]
];
const titles=['走廊邊梁','雨遮懸臂梁','機房邊梁','平臺支承梁','外廊端梁'];
function exercise([b,h,cover,mainSize,tieSize,fc,top,bottom,sideSize,spacing,span,x,support,both,extra,live,e],i){
 const loading={span,x,support,both,extra,live,e,gamma:2.4};
 const p={b,h,cover,mainSize,tieSize,fc,top,bottom,sideSize,spacing,fy:4200,Es:2040000,loading};
 const prompt=[
  `${supportNames[support]}，梁跨 ℓ＝${span} m，${both?'兩端均拘束扭轉':'僅左端拘束扭轉'}。取距左端 x＝${x} m 的梁內側切面。梁為等斷面，EI、GJ 沿跨不變，忽略翹曲及支承沉陷。`,
  `原梁寬 b＝${b} mm、梁深 h＝${h} mm。四面保護層 ${cover} mm 至箍筋外緣。垂直雙肢封閉箍筋 D${tieSize}，原間距 ${spacing} mm。頂排 ${top}-D${mainSize}、底排 ${bottom}-D${mainSize}，均為單排含角筋，兩側中點各一支 D${sideSize}。`,
  `全跨均布使用載重。附加靜載重 D₀＝${extra} tf/m（不含梁自重），活載重 L＝${live} tf/m，兩者作用線同側，距梁中心 e＝${e} cm。梁自重通過形心。鋼筋混凝土單位重 γ＝${loading.gamma} tf/m³。`,
  `常重實心矩形非預力梁，無軸力及耐震特殊要求。f′c＝${fc} kgf/cm²，fy＝fyt＝4200 kgf/cm²，Es＝2040000 kgf/cm²。採 112 年版規範，僅計 D、L。平衡扭矩取全值，忽略壓筋貢獻及箍筋圓角，預設配箍達最小量，Vc 採表 22.5.5.1(a)。`
 ].join('\n');
 const load=loadExercise(p);
 const geometry=loadSection(...[load.loads.A,load.loads.B].map(actions=>{
  const section={...p,...actions};
  return sectionCheck(section,interactionSection(section));
 }));
 return {id:'rc-load-'+(i+1),title:titles[i],params:p,prompt,interaction:true,combined:true,resize:true,loading:true,
  trendTag:'自重與內力',relatedDays:[1,6,8,26],fields:[...load.fields,...geometry.fields],
  parts:[
   {points:9,ask:'算梁自重與總靜載重，再按表 5.3.1(a) 為 A 組、(b) 為 B 組，求同一切面內力。正彎矩下緣受拉，剪力及扭矩填絕對值。填至小數第 3 位，過程勿先取整。',steps:load.steps},
   {points:6,ask:'依原配筋求 d 與箍筋中心線幾何，分別核對兩組合成應力。d 取小數第 2 位，合成應力取第 3 位。',steps:geometry.steps}
  ],check:'下一步請重選斷面與配筋。改尺寸後須由自重重新計算兩組內力。'};
}
export const loadCases=examples.map(exercise);
