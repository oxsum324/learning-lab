import {torsionAssumptions,torsionResults,torsionSteps} from './rc-torsion.js?v=0.59.6';
import {shearAssumptions,shearResults,shearSteps} from './rc-shear.js?v=0.59.6';
import {sectionFactors,shearRule} from './rc-strength.js?v=0.59.6';
import {beamSection} from './beam-depth.js?v=0.59.6';
import {bars} from './rebar.js?v=0.59.6';
// Original sources and mechanics stay SI; current RC answer fields use Taiwan gravity units.
import {createGravityUnits,GRAVITY,STRESS} from './gravity-units.js?v=0.59.6';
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
export {concreteBeta1Kgf,betaDerivation} from './rc-strength.js?v=0.59.6';
export const studioBarGrade=day=>day===6?barGrades[0]:day===7?barGrades[2]:barGrades[1];
// Keep the v3 grade-only questions and their stored SI predecessors reproducible.
export const rcGradeDay=source=>materialDay(source,false);
export const rcGradeCourse=source=>({...rcLegacyCourse(source),days:source.days.map(rcGradeDay)});
export const rcBarDay=source=>materialDay(source,true);
export const rcBarCourse=source=>({...rcLegacyCourse(source),days:source.days.map(rcBarDay)});
export const rcDepthDay=source=>materialDay(source,true,true);
export const rcDepthCourse=source=>({...rcLegacyCourse(source),days:source.days.map(rcDepthDay)});
export const rcStrengthDay=source=>materialDay(source,true,true,true);
export const rcStrengthCourse=source=>({...rcLegacyCourse(source),days:source.days.map(rcStrengthDay)});
export const rcShearCourse=source=>({...rcLegacyCourse(source),days:source.days.map(rcShearDay)});
export function rcCurrentDay(source){
 if(source.day!==14)return rcShearDay(source);
 const day=rcStrengthDay(source),p={T:3.8,b:320,h:580,cover:40,tieSize:10,s:150,fc:280,fy:4200};
 const ids=['at','aoh','ao','ph','tn','phi_tn'];
 const punch=day.fields.slice(2);
 day.fields=[...torsionResults(p).slice(1).map(({label,unit,value},i)=>({id:ids[i],label,unit,value})),...punch];
 day.problem=['D14-A｜矩形梁抗扭設計',torsionAssumptions,
  '梁寬 b＝320 mm，梁深 h＝580 mm，保護層 40 mm，封閉箍筋 D10，間距 s＝150 mm。f′c＝280 kgf/cm²，fy＝4200 kgf/cm²，Tu＝3.8 tf·m。',
  '畫剪流路徑，求 At、Aoh、Ao（cm²）、ph（cm）、Tn 與 φTn（tf·m），指出控制鋼筋並與需求比較。',
  day.problem.slice(day.problem.indexOf('D14-B'))].join('\n\n');
 day.check='先畫箍筋中心線，分別核對抗扭與穿孔剪力。';
 day.guide.worked=[...torsionSteps(p),'內柱穿孔剪力另算。臨界周界 b0＝180 cm，d＝20 cm。依題設其他兩式不控制，Vc＝1.06√280×180×20/1000＝'+punch[0].value.toFixed(6)+' tf。φVc＝0.75Vc＝'+punch[1].value.toFixed(6)+' tf，大於需求。'];
 return day;
}
export function rcShearDay(source){
 if(source.day!==6)return rcStrengthDay(source);
 const day=rcLegacyDay(source);
 const section=beamSection(560,40,10,[[4,25]]),tie=bars(2,10);
 const p={Vu:22,b:300,d:section.d,fc:280,fy:4200,Av:tie.mm2,s:150,outerCount:4,mainSize:25};
 const ids=['margin','av','vc','vs','phi_vn'];
 day.fields=shearResults(p).map(({label,unit,value},i)=>({id:ids[i],label,unit,value})).slice(1);
 day.problem=['D06-A｜RC 梁剪力筋核對',shearAssumptions,
  '梁寬 b＝300 mm，'+section.label+'，每組 2-D10（兩有效肢），間距 s＝150 mm。梁底受拉主筋 4-D25 單排。f′c＝280 kgf/cm²，箍筋 fyt＝4200 kgf/cm²，Vu＝22 tf。',
  '畫臨界截面及箍筋配置，自求 d、Av（mm²）、Vc、Vs、φVn（tf），與 Vu 比較。'].join('\n\n');
 day.check='先核最小配箍量再選 Vc，強度與間距分開檢查。';
 day.guide.worked=['有效肢數決定抗剪面積。2-D10 查得 D10 單肢面積 0.7133 cm²，Av＝2×0.7133＝1.4266 cm²＝142.66 mm²。',
  ...section.steps,...shearSteps(p)];
 return day;
}
function materialDay(source,schedule,depth=false,strength=false){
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
 const material={fc,fy,Es:2040000},strainData='Es＝2040000 kgf/cm²、εcu＝0.003，取 εty＝fy/Es。依 112 版求 β₁、最外排 εt、控制區與 φ';
 if(strength){
  day.problem=day.problem.replace(/(?:β1=0\.85、)?φ=0\.90/g,strainData)
   .replaceAll('φ=0.75','一般剪扭依表 21.2.1 查定 φ，無耐震例外');
 }
 function inverseBeam(Mu,b,d){
  explain('純彎採拉力控制作初估。表 21.2.2 的拉力控制端取 φ＝0.90，解得鋼筋量後須回驗。');
  const a=d-Math.sqrt(d*d-2*Mu*1e8/(.9*s*b)),As=s*b*a/fy;
  explain('C＝0.85f′c ba/100 kgf，力臂 d−a/2。換算 tf·m 得 φMn＝0.90×'+s+'×'+b+'a('+d+'−a/2)/10⁸＝'+n(Mu)+'。');
  explain('配方得 (d−a)²＝d²−2Mu×10⁸/(φ×0.85f′c b)。大根超出斷面，取 a＝'+n(a)+' mm。由 C＝T 得 As＝'+s+'×'+b+'×'+n(a)+'/'+fy+' ≈ '+n(As)+' mm²。');
  const r=sectionFactors(material,a,d);
  r.derivation.forEach(explain);
  if(r.zone!=='拉力控制')throw Error('配筋反算需重選斷面');
  explain('驗得拉力控制，與初估相符。回代 φMn＝'+n(r.phi*As*fy*(d-a/2)/1e8)+' tf·m。');
  return {a,As};
 }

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
  const r=sectionFactors(material,a,d);
  set({a,mn,phi_mn:(strength?r.phi:.9)*mn});
  explain('拉力 T＝'+As+'×'+fy+'/100＝'+T+' kgf。C＝T 得 a＝'+n(a)+' mm。'+(day.day===3?'未超過 100 mm 翼厚，可用全翼寬。':''));
  if(strength)r.derivation.forEach(explain);
  explain('以拉筋取矩，Mn＝'+T+'×('+d+'−'+n(a)+'/2)/10⁶＝'+n(mn)+' tf·m，φMn＝'+n((strength?r.phi:.9)*mn)+' tf·m。');
 }
 if(day.day===7){
  const d=beam(500,1),Mu=rcDisplay(220,'kN·m');
  if(strength){
   const {a,As}=inverseBeam(Mu,300,d);
   set({as_req:As,a});
  }else{
   const a=d-Math.sqrt(d**2-2*Mu*1e8/(.9*s*300));
   const As=s*300*a/fy;
   set({as_req:As,a});
   explain('梁依題設假定拉筋降伏。把 C＝0.85f′c ba/100 kgf 代入 φMn＝φC(d−a/2)/10⁶，得 0.90×238×300a('+d+'−a/2)/10⁸＝'+n(Mu)+' tf·m。');
   explain('兩邊乘 2×10⁸/(0.90×238×300) 並配方，('+d+'−a)²＝'+d+'²−2Mu×10⁸/(0.90×238×300)。大根超過有效深度，取 a＝'+n(a)+' mm。由 C＝T 得 As＝238×300a/4200＝'+n(As)+' mm²。');
  }
 }
 if(day.day===4||day.day===7){
  const A=steel('壓、拉鋼筋面積各 1200 mm²','壓筋與拉筋各 ',3,22,'每層面積',1200)/100;
  if(strength){
   const a=day.day===4?170:187,dt=350,dp=50;
   day.problem=day.problem.replace('指定受力的柱','應變相容的柱')
    .replace(/矩形柱 b=h=400 mm，壓力塊深度[\s\S]*?完整 P–M 曲線。/,
     '一般橫箍筋短柱 b＝h＝400 mm，壓力塊深度 a＝'+a+' mm。距壓緣 50、350 mm 各配 3-D22。f′c＝280、fy＝4200、'+strainData+'。鋼筋採理想彈塑性，壓為正。扣除壓力塊內鋼筋排開的混凝土，對斷面中心取矩，求 Pn、Mn、φPn、φMn。僅查此互制點。');
   const r=sectionFactors(material,a,dt);
   r.derivation.forEach(explain);
   const trial=material.Es*.003*(1-dp/r.c),cs=Math.min(fy,trial),ts=-Math.min(fy,material.Es*r.et);
   const Cc=s*400*a/100,Cs=A*(cs-s),Ts=A*ts,arm=200-a/2;
   const pn=(Cc+Cs+Ts)/1000,mn=(Cc*arm+Cs*150-Ts*150)/1e6;
   set({pn,mn,phi_pn:r.phi*pn,phi_mn:r.phi*mn});
   explain('壓正拉負，各層應力限制於 ±fy。壓筋 Es×0.003(1−50/c)＝'+n(trial)+'，取 '+n(cs)+'。拉筋 −Es εt＝'+n(-material.Es*r.et)+'，取 '+n(ts)+' kgf/cm²。');
   explain('壓筋在壓力塊內，扣除置換量。Cc＝238×400×'+a+'/100＝'+n(Cc)+' kgf，Cs＝'+A+'×('+cs+'−238)＝'+n(Cs)+' kgf。拉筋在塊外，Ts＝'+A+'×('+n(ts)+') ≈ '+n(Ts)+' kgf。');
   explain('Pn＝(Cc＋Cs＋Ts)/1000 ≈ '+n(pn)+' tf。對中心取矩，Mn＝('+arm+'Cc＋150Cs−150Ts)/10⁶ ≈ '+n(mn)+' tf·m。');
   explain('同一互制點兩座標採同一 φ。φPn ≈ '+n(r.phi*pn)+' tf，φMn ≈ '+n(r.phi*mn)+' tf·m。');
  }else{
   const Cc=s*400*170/100,Cs=A*(fy-s),Ts=-A*fy;
   const pn=(Cc+Cs+Ts)/1000,mn=(Cc*115+Cs*150-Ts*150)/1e6;
   set({pn,mn,phi_pn:.65*pn,phi_mn:.65*mn});
   explain('柱以壓為正。壓筋置換混凝土，故 Cc＝'+Cc+'、Cs＝'+n(A)+'(4200−238)＝'+n(Cs)+'、Ts＝'+n(Ts)+' kgf。');
   explain('軸力平衡 Pn＝(Cc＋Cs＋Ts)/1000＝'+n(pn)+' tf。對形心取矩，Mn＝(115Cc＋150Cs−150Ts)/10⁶＝'+n(mn)+' tf·m。各乘 0.65 得 '+n(.65*pn)+' tf、'+n(.65*mn)+' tf·m。');
  }
 }
 if(day.day===6){
  if(strength)explain(shearRule);
  const Av=steel('2 股箍筋總面積 Av=142 mm²','每組有效箍筋肢 ',2,10,'Av',142);
  const d=beam(500,4,'梁寬 b＝300 mm、底筋 4-D25，');
  const vs=Av*fy*d/(150*1e5),phi=.75*(rcDisplay(110,'kN')+vs);
  set({vs,phi_vn:phi});
  explain('Av 已含兩肢。Vs＝'+Av+'×4200×'+d+'/(150×10⁵)＝'+n(vs)+' tf。加上 Vc 後才乘 0.75，φVn＝'+n(phi)+' tf。');
 }
 if(day.day===14){
  if(strength)explain(shearRule);
  const At=steel('單支箍筋面積 At=71 mm²','封閉箍筋按單肢 ',1,10,'At',71);
  const tn=2*.85*120000*At*fy/(150*1e8),vc=1.06*Math.sqrt(fc)*180*20/1000;
  set({tn,phi_tn:.75*tn,vc,phi_vc:.75*vc});
  explain('Ao＝0.85×120000＝102000 mm²。45° 時 cotθ＝1，Tn＝2×102000×'+At+'×4200/(150×10⁸)＝'+n(tn)+' tf·m。');
  explain('穿孔剪力改用 cm，Vc＝1.06√280×180×20/1000＝'+n(vc)+' tf。乘 0.75 得 φTn＝'+n(.75*tn)+' tf·m，φVc＝'+n(.75*vc)+' tf。');
 }
 if(day.day===23){
  const mu=rcDisplay(100*1.3**2/2,'kN·m');
  explain('各階段損失由同一初始預力逐項扣除。Pe＝122.3659456−9.177445917−8.157729704−7.138013491−6.118297278 ≈ '+n(rcDisplay(900,'kN'))+' tf，保留率 Pe/Pi＝0.75。');
  if(strength){
   day.problem=day.problem.replace(/簡化取 j=0.90、fy=4200 kgf\/cm²、.*?As=Mu\/\(φfyjd\)。/,
    '底筋單排。f′c＝280、fy＝4200、'+strainData+'。按等值壓力塊反求連續需求面積，不計最小量。');
   explain('每米帶寬 b＝1000 mm，柱面設計彎矩 Mu＝qu l²/2 ≈ '+n(mu)+' tf·m。');
   set({mu,as_req:inverseBeam(mu,1000,500).As});
  }else{
   const area=mu*1e8/(.9*fy*.9*500);
   set({mu,as_req:area});
   explain('一公尺帶均佈反力在半臂長處取矩，Mu＝'+n(mu)+' tf·m。As＝Mu×10⁸/(0.90×4200×0.90×500)＝'+n(area)+' mm²。');
  }
 }
 if(strength&&day.day===4)return JSON.parse(JSON.stringify(day),(_,v)=>typeof v==='string'?v
  .replaceAll('本頁指定鋼筋應力與壓力塊','應變相容與壓力塊')
  .replaceAll('不把指定應力視為已完成相容檢查','逐層回驗應力並判斷控制區'):v);
 return day;
}
export function rcCurrentCourse(source){
 return {...rcLegacyCourse(source),days:source.days.map(rcCurrentDay)};
}
