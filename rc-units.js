import {beamSection} from './beam-depth.js?v=0.30.0';
import {bars} from './rebar.js?v=0.30.0';
// Original sources and mechanics stay SI; current RC answer fields use Taiwan gravity units.
import {createGravityUnits,GRAVITY,STRESS} from './gravity-units.js?v=0.30.0';
const rc=createGravityUnits({
 units:{
  MPa:['kgf/cm²',1/STRESS],
  'N/mm²':['kgf/cm²',1/STRESS],
  'N/mm2':['kgf/cm²',1/STRESS],
  kPa:['tf/m²',1/GRAVITY],
  'kN/m²':['tf/m²',1/GRAVITY],
  'kN/m2':['tf/m²',1/GRAVITY],
  kN:['tf',1/GRAVITY],
  'kN·m':['tf·m',1/GRAVITY],
  'kN-m':['tf·m',1/GRAVITY],
  'kN·m/m':['tf·m/m',1/GRAVITY],
  'kN-m/m':['tf·m/m',1/GRAVITY],
  'kN/m':['tf/m',1/GRAVITY],
  'kN·m²':['tf·m²',1/GRAVITY],
  'kN·m2':['tf·m²',1/GRAVITY],
  'kN-m²':['tf·m²',1/GRAVITY],
  'kN-m2':['tf·m²',1/GRAVITY],
  'N/mm':['kgf/cm',10/GRAVITY],
  'N·mm':['kgf·cm',1/(GRAVITY*10)],
  'N-mm':['kgf·cm',1/(GRAVITY*10)],
  N:['kgf',1/GRAVITY]
 },
 rule:'應力用 kgf/cm²；幾何仍以 mm、mm² 提供時，代入應力乘面積或力臂公式前先將 mm÷10→cm、mm²÷100→cm²。所得力為 kgf、力矩為 kgf·cm，分別÷1000→tf、÷100000→tf·m；若全程採 tf、m，應力應先換為 tf/m²（1 kgf/cm²＝10 tf/m²），再與 m 制幾何配套。計得面積若為 cm²，乘100回報 mm²；若為 m²，乘1000000回報 mm²。',
 // This SI square-root coefficient is dimensional; changing fc alone is invalid.
 patches:[[/0\.33\s*√\s*(?:\(\s*)?(f[′']?c)(?:\s*\))?\s*(b[0o₀])\s*d/g,(_,fc,b)=>`1.053788857√${fc} ${b}d（本式 ${fc} 用 kgf/cm²，${b}、d 用 cm，Vc 得 kgf，再÷1000 得 tf）`]]
});
export const rcUnit=rc.unit;
export const rcDisplay=rc.display;
export const rcCanonical=rc.canonical;
export const rcText=rc.text;
export const rcLegacyDay=rc.legacyDay;
export const rcLegacyCourse=rc.legacyCourse;

// Keep the SI course and its first gravity-unit rendering available to existing drafts.
// New questions use the same source givens except where the current code specifies a coefficient.
export function rcPreviousDay(source){
 const day=rcLegacyDay(source);
 function amend(from,to){
  if(!day.problem.includes(from))throw Error('RC 短題與校訂來源不符 D'+day.day);
  day.problem=day.problem.replace(from,to);
 }
 function key(values){
  for(const [id,value] of Object.entries(values)){
   const field=day.fields.find(f=>f.id===id);
   if(!field)throw Error('找不到 RC 核對欄位 '+id);
   field.value=value;
  }
 }
 if(day.day===4||day.day===7){
  amend("混凝土合力 Cc=0.85f'cba","毛壓力塊 Cc=0.85f'cba。壓筋距受壓緣 50 mm，位於 a 內，取淨力 Cs=As′(fs′−0.85f'c)，拉筋在塊外，取有號力 Ts=As fs。Pn=Cc+Cs+Ts");
  amend('三者彎矩同向，φ=0.65','Mn=Cc×115+Cs×150−Ts×150（力用 kgf，力臂用 mm，除以 10⁶ 得 tf·m），題給 φ=0.65');
  const block=.85*28*400*170/1000,net=(420-.85*28)*1200/1000,tension=420*1200/1000;
  const pn=rcDisplay(block+net-tension,'kN'),mn=rcDisplay(block*.115+(net+tension)*.15,'kN·m');
  key({pn,mn,phi_pn:.65*pn,phi_mn:.65*mn});
 }
 if(day.day===5){
  amend('此縮減題指定 δ=1/[1-Pu/(0.75Pc)]，設計彎矩 Mu=δM2','柱間無橫載，單曲率 M1/M2=−0.5，M2 已滿足最小偏心彎矩。依 §6.6.4.5，Cm=0.6−0.4(M1/M2)，Pu＜0.75Pc 時 δ=max(1,Cm/[1−Pu/(0.75Pc)])，試算 Mu=δM2');
  amend('求 δ、Mu。','求 δ、Mu，並檢查是否超過一階彎矩的 1.4 倍（§6.2.5.3，超限須調整設計，不得截斷）。');
  const delta=Math.max(1,(.6-.4*(-.5))/(1-400/(.75*1000)));
  key({delta,mu:rcDisplay(delta*120,'kN·m')});
 }
 if(day.day===14){
  amend('閉合箍筋中心線所包圍面積 Ao=120,000 mm²','閉合箍筋中心線包圍面積 Aoh=120,000 mm²，剪流包圍面積取 Ao=0.85Aoh');
  amend('採 Tn=2Ao At fy/s','取 θ=45°，題設縱筋足夠，由閉合箍筋控制，採 Tn=2Ao At fy cotθ/s');
  amend('此縮減題指定 Vc=1.053788857','常重非預力板，無剪力筋，d=20 cm 得 λs=1。題設已核對 §22.6.5.2 另兩式不控制，取 Vc=1.06');
  const tn=rcDisplay(2*.85*120000*71*420/150/1e6,'kN·m'),vc=1.06*Math.sqrt(rcDisplay(28,'MPa'))*180*20/1000;
  key({tn,phi_tn:.75*tn,vc,phi_vc:.75*vc});
 }
 return day;
}
export function rcPreviousCourse(source){
 return {...rcLegacyCourse(source),days:source.days.map(rcPreviousDay)};
}

// New exercises specify material grades directly. The physical SI converter
// stays exact for imported examples and the v1/v2 draft readers.
export const barGrades=Object.freeze([2800,4200,5600]);
export const concreteGrades=Object.freeze([210,280,350,420]);
// 表 22.2.2.4.3 的 kgf/cm² 欄。係數分界依題設單位，不能先轉為 MPa 再套另一欄。
export function concreteBeta1Kgf(fc){
 if(!Number.isFinite(fc)||fc<175)throw Error('混凝土強度須為至少 175 kgf/cm² 的有限數值');
 return fc<=280?.85:fc>=560?.65:Number((.85-.05*(fc-280)/70).toPrecision(12));
}
export function betaDerivation(fc){
 const value=concreteBeta1Kgf(fc),beta=concreteGrades.includes(fc)?value.toFixed(2):String(value);
 const rule=fc<=280?'175 ≤ '+fc+' ≤ 280':fc>=560?fc+' ≥ 560':'280 < '+fc+' < 560';
 const slope=fc>280&&fc<560?'0.85−0.05×('+fc+'−280)/70＝':'';
 return '依表 22.2.2.4.3（kgf/cm²），'+rule+'，取 β₁＝'+slope+beta+'。';
}
export const studioBarGrade=day=>day===6?barGrades[0]:day===7?barGrades[2]:barGrades[1];
// Keep the v3 grade-only questions and their stored SI predecessors reproducible.
export const rcGradeDay=source=>materialDay(source,false);
export const rcGradeCourse=source=>({...rcLegacyCourse(source),days:source.days.map(rcGradeDay)});
export const rcBarDay=source=>materialDay(source,true);
export const rcBarCourse=source=>({...rcLegacyCourse(source),days:source.days.map(rcBarDay)});
export const rcCurrentDay=source=>materialDay(source,true,true);
function materialDay(source,schedule,depth=false){
 const day=rcPreviousDay(source);
 if(![2,3,4,5,6,7,14,23].includes(day.day))return day;
 for(const f of day.fields){
  if(f.unit==='mm2')f.unit='mm²';
  if(f.unit==='ratio')f.unit='無因次';
 }
 const fy=barGrades[1],fc=concreteGrades[1],s=.85*fc;
 const factor=v=>Number(rcDisplay(v,'MPa').toPrecision(10));
 day.problem=day.problem.replaceAll(factor(420)+' kgf/cm²',fy+' kgf/cm²')
  .replaceAll(factor(28)+' kgf/cm²',fc+' kgf/cm²');
 const set=values=>{
  for(const [key,value] of Object.entries(values)){
   const field=day.fields.find(f=>f.id===key);
   if(!field||!Number.isFinite(value))throw Error('RC 材料重算失敗 D'+day.day+' '+key);
   field.value=value;
  }
 };
 const explain=line=>day.guide.worked.splice(-1,0,line);
 const n=x=>Number(x.toPrecision(8));
 function beam(legacy,count,extra=''){
  if(!depth)return legacy;
  const section=beamSection(legacy+60,40,10,[[count,25]]);
  const given=extra+section.label+'，梁底受拉主筋 D25 單排，先求 d';
  if(!day.problem.includes('d='+legacy+' mm'))throw Error('梁題題設缺漏');
  day.problem=day.problem.replace('d='+legacy+' mm',given);
  section.steps.forEach(explain);
  return section.d;
 }
 function steel(old,mark,count,size,label,area){
  if(!schedule)return area;
  const r=bars(count,size);
  if(!day.problem.includes(old))throw Error('找不到配筋題設 D'+day.day);
  day.problem=day.problem.replace(old,mark+r.mark+'（先查表求 '+label+'）');
  explain(r.mark+' 查得 D'+size+' 單支標稱面積 '+r.one+' cm²。'+label+'＝'+count+'×'+r.one+'＝'+r.cm2+' cm²＝'+r.mm2+' mm²。');
  return r.mm2;
 }
 if(day.day===5){
  explain('無側移且柱間無橫載，按端矩比求 Cm＝0.6−0.4×(−0.5)＝0.8。Pu/Pc＝0.4，低於 0.75，分母為正。');
  explain('δ＝max[1,0.8/(1−0.4/0.75)]＝12/7。Mu＝(12/7)×12.23659456 ≈ 20.977019 tf·m。δ 超過 1.4，這是試算值，須調整設計。');
 }
 if(day.day===2||day.day===3){
  const [As,b,oldDepth]=day.day===2?[steel('As=1,500 mm²','',3,25,'As',1500),300,500]:[steel('As=2,000 mm²','拉力筋 ',4,25,'As',2000),900,600];
  const d=beam(oldDepth,day.day===2?3:4);
  const T=As*fy/100,a=As*fy/(s*b),mn=T*(d-a/2)/1e6;
  set({a,mn,phi_mn:.9*mn});
  explain('拉力 T＝'+As+'×'+fy+'/100＝'+T+' kgf。C＝T 得 a＝'+n(a)+' mm。'+(day.day===3?'未超過 100 mm 翼厚，可用全翼寬。':''));
  explain('以拉筋取矩，Mn＝'+T+'×('+d+'−'+n(a)+'/2)/10⁶＝'+n(mn)+' tf·m，φMn＝'+n(.9*mn)+' tf·m。');
 }
 if(day.day===7){
  const d=beam(500,1),Mu=rcDisplay(220,'kN·m'),a=d-Math.sqrt(d**2-2*Mu*1e8/(.9*s*300));
  const As=s*300*a/fy;
  set({as_req:As,a});
  explain('梁依題設假定拉筋降伏。把 C＝0.85f′c ba/100 kgf 代入 φMn＝φC(d−a/2)/10⁶，得 0.90×238×300a('+d+'−a/2)/10⁸＝'+n(Mu)+' tf·m。');
  explain('兩邊乘 2×10⁸/(0.90×238×300) 並配方，('+d+'−a)²＝'+d+'²−2Mu×10⁸/(0.90×238×300)。大根超過有效深度，取 a＝'+n(a)+' mm。由 C＝T 得 As＝238×300a/4200＝'+n(As)+' mm²。');
 }
 if(day.day===4||day.day===7){
  const A=steel('壓、拉鋼筋面積各 1200 mm²','壓筋與拉筋各 ',3,22,'每層面積',1200)/100;
  const Cc=s*400*170/100,Cs=A*(fy-s),Ts=-A*fy;
  const pn=(Cc+Cs+Ts)/1000,mn=(Cc*115+Cs*150-Ts*150)/1e6;
  set({pn,mn,phi_pn:.65*pn,phi_mn:.65*mn});
  explain('柱以壓為正。壓筋置換混凝土，故 Cc＝'+Cc+'、Cs＝'+n(A)+'(4200−238)＝'+n(Cs)+'、Ts＝'+n(Ts)+' kgf。');
  explain('軸力平衡 Pn＝(Cc＋Cs＋Ts)/1000＝'+n(pn)+' tf。對形心取矩，Mn＝(115Cc＋150Cs−150Ts)/10⁶＝'+n(mn)+' tf·m。各乘 0.65 得 '+n(.65*pn)+' tf、'+n(.65*mn)+' tf·m。');
 }
 if(day.day===6){
  const Av=steel('2 股箍筋總面積 Av=142 mm²','每組有效箍筋肢 ',2,10,'Av',142);
  const d=beam(500,4,'梁寬 b＝300 mm、底筋 4-D25，');
  const vs=Av*fy*d/(150*1e5),phi=.75*(rcDisplay(110,'kN')+vs);
  set({vs,phi_vn:phi});
  explain('Av 已含兩肢。Vs＝'+Av+'×4200×'+d+'/(150×10⁵)＝'+n(vs)+' tf。加上 Vc 後才乘 0.75，φVn＝'+n(phi)+' tf。');
 }
 if(day.day===14){
  const At=steel('單支箍筋面積 At=71 mm²','封閉箍筋按單肢 ',1,10,'At',71);
  const tn=2*.85*120000*At*fy/(150*1e8),vc=1.06*Math.sqrt(fc)*180*20/1000;
  set({tn,phi_tn:.75*tn,vc,phi_vc:.75*vc});
  explain('Ao＝0.85×120000＝102000 mm²。45° 時 cotθ＝1，Tn＝2×102000×'+At+'×4200/(150×10⁸)＝'+n(tn)+' tf·m。');
  explain('穿孔剪力改用 cm，Vc＝1.06√280×180×20/1000＝'+n(vc)+' tf。乘 0.75 得 φTn＝'+n(.75*tn)+' tf·m，φVc＝'+n(.75*vc)+' tf。');
 }
 if(day.day===23){
  const mu=rcDisplay(100*1.3**2/2,'kN·m');
  const area=mu*1e8/(.9*fy*.9*500);
  set({mu,as_req:area});
  explain('各階段損失由同一初始預力逐項扣除。Pe＝122.3659456−9.177445917−8.157729704−7.138013491−6.118297278 ≈ '+n(rcDisplay(900,'kN'))+' tf，保留率 Pe/Pi＝0.75。');
  explain('一公尺帶均佈反力在半臂長處取矩，Mu＝'+n(mu)+' tf·m。As＝Mu×10⁸/(0.90×4200×0.90×500)＝'+n(area)+' mm²。');
 }
 return day;
}
export function rcCurrentCourse(source){
 return {...rcLegacyCourse(source),days:source.days.map(rcCurrentDay)};
}
