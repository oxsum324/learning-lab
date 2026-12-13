// Original sources and mechanics stay SI; current RC answer fields use Taiwan gravity units.
import {createGravityUnits,GRAVITY,STRESS} from './gravity-units.js?v=0.18.1';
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
export function rcCurrentDay(source){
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
export function rcCurrentCourse(source){
 return {...rcLegacyCourse(source),days:source.days.map(rcCurrentDay)};
}
