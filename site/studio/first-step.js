import {columnData,kText} from './column-length.js?v=0.22.2';
import {compact,twoLoads} from './variant-bank.js?v=0.22.2';
import {evaluate} from './models.js?v=0.22.2';

// A separate intermediate quantity for each model. All loads and distances
// refer to the current exercise, including its condition change.
export function firstStep(c){
 const p=c.params,h=c.condition,id=c.model;
 const q=(label,unit,value,rule,expression)=>({label,unit,value,rule,expression});
 if(c.unknown)return q('回代前，先試求'+c.fields[0].label,c.fields[0].unit,c.fields[0].value,
  '先把題給目標放到等式左邊，隔離未知量，再代回檢查。',
  '依 '+c.target.formula+'，將'+c.target.label+'設為 '+compact(c.target.value)+' '+c.target.unit+'，反求 '+c.unknown);
 const f=compact,rad=d=>d*Math.PI/180,half=(n,label='半跨長')=>q(label,'m',n/2,'全長除以 2',f(n)+' ÷ 2');
 const load=()=>q('均佈載重合力','kN',p.q*p.L,'線載重乘受載長度',f(p.q)+' × '+f(p.L));
 const ratio=(a,b,label,rule,unit='')=>q(label,unit,a/b,rule,f(a)+' ÷ '+f(b));
 const prod=(a,b,label,rule,unit='')=>q(label,unit,a*b,rule,f(a)+' × '+f(b));
 switch(id){
 case 'udl':case 'beam-deflection':case 'propped':case 'force-flexibility':return load();
 case 'point':case 'influence':return prod(h?p.r:1-p.r,p.L,'集中力到 B 的力臂','由 B 向左量，等於全長減去自 A 起算的距離','m');
 case 'two-loads':{
  const b=twoLoads(p,h)[1];
  return q('第二個力 P₂ 到 B 的力臂','m',p.L-b,'找到 P₂ 的作用線，計算它到 B 的水平距離',f(p.L)+' − '+f(b));
 }
 case 'stability':return prod(3,p.j,'節點平衡式總數','每個平面剛架節點有三個平衡式');
 case 'frame':return prod(h?2:1,p.a,'豎桿軸線到端力的水平距離','垂直力取水平力臂','m');
 case 'cantilever':return prod(p.P,p.L,'固定端彎矩大小','對固定端取矩，力乘垂直力臂','kN·m');
 case 'point-deflection':case 'truss':case 'truss-displacement':return ratio(p.P,2,'對稱分攤的鉛直力大小','取對稱模型的一半，注意這是鉛直分量','kN');
 case 'settlement':return q('支承位移，向下為正','m',h?-p.delta:p.delta,'先定向下為正，向上為負',(h?'−':'＋')+f(p.delta));
 case 'joint':return q('節點總轉動勁度','kN·m/rad',p.k1+(h?0:p.k2),'與節點共同轉動的構件勁度相加',p.k1+' ＋ '+(h?0:p.k2));
 case 'axial':return prod(h?2:1,p.EA,'並聯後的總 EA','各桿伸長相同，EA 相加','kN');
 case 'rc-flexure':case 'tbeam':return ratio(p.As,100,'受拉鋼筋面積換算','100 mm² 等於 1 cm²','cm²');
 case 'rc-column':return q('混凝土淨面積','mm²',p.Ag-p.Ast,'從毛面積扣除全部縱筋',f(p.Ag)+' − '+f(p.Ast));
 case 'magnify':return q('端矩修正係數 Cₘ（未套下限）','',.6-.4*p.m,'依本題符號約定使用 0.6 − 0.4m','0.6 − 0.4 × ('+f(p.m)+')');
 case 'rc-shear':return q('斜壓桿水平投影長','mm',p.d/Math.tan(rad(h?30:45)),'以有效深度除以斜壓桿角的正切',f(p.d)+' ÷ tan('+(h?30:45)+'°)');
 case 'torsion':return prod(p.Ao,h?.75:1,'剪流中心線有效包圍面積','將原面積乘題給的幾何變化倍率','mm²');
 case 'development':return prod(Math.PI,p.db,'每根圓筋周長','黏結作用沿周面，先算 π 乘直徑','mm');
 case 'service':return prod(p.q,p.L,'全跨服務載重合力','線載重乘跨度','tf');
 case 'slab':return prod(p.q,1,'每米板帶的線載重','面載重乘一公尺帶寬','tf/m');
 case 'punch':return prod(p.bo,h?1.2:1,'實際臨界周長','留意柱和基腳幾何是否改變','mm');
 case 'rc-capacity':case 'steel-capacity':case 'capacity':return q('重力端剪力的大小',id==='capacity'?'kN':'tf',p.q*p.L/2,'重力均佈載重由兩端平均分攤',f(p.q)+' × '+f(p.L)+' ÷ 2');
 case 'prestress':case 'prestress-range':return ratio(p.Z,p.A,'核距 Z/A','斷面模數除以斷面積','mm');
 case 'loss':return prod(p.P0,p.ri,'即時損失量','用初始預力乘即時損失率','tf');
 case 'asdlrfd':return prod(p.phi,h?.8:1,'當前折減係數','依題給變化更新 φ，保持 Ω 不變');
 case 'h-section':return q('淨腹板高度','cm',(p.h-2*p.tf)/10,'總高扣兩片翼板厚，再從 mm 換成 cm','('+f(p.h)+' − 2 × '+p.tf+') ÷ 10');
 case 'steel-tension':return prod(h?.8:1,p.An,'有效淨面積','剪力遲滯係數乘淨面積','cm²');
 case 'block':return prod(h?.5:1,p.At,'受拉淨面積','增孔時只依題設縮減指定面積','cm²');
 case 'buckling':{
  const {row,k,unit}=columnData(c);
  return q('鋼柱有效長度',unit,k*p.L,(row?row.ends+'，取理論 K＝'+kText(k):'依舊題指定的有效長度')+'。以 Lₑ＝KL 計算，K 只代一次。','Lₑ = '+(row?kText(k):f(k))+' × '+f(p.L));
 }
 case 'torsional':return prod(p.L,h?2:1,'扭轉有效長度','題給改變的是扭轉有效長度','cm');
 case 'classification':return prod(p.t,h?.5:1,'可用厚度','檢查局部減薄條件','mm');
 case 'steel-bending':return ratio(p.Z,p.S,'同軸塑性形狀因子','塑性斷面模數除以彈性斷面模數');
 case 'ltb':return prod(p.Lb,h?2:1,'實際無側撐長度','量相鄰有效側撐之間的長度','cm');
 case 'steel-shear':return prod(p.Cv,h?.8:1,'目前的腹板剪力係數','只修正 Cv，先不乘腹板面積');
 case 'steel-interaction':case 'interaction':return ratio(p.Pu,p.Pc,'軸力比','需求軸力除以可用軸力強度');
 case 'bolt':return prod(p.n,h?2:1,'全部有效剪面數','螺栓支數乘每支的有效剪面數');
 case 'weld':return prod(p.L,h?2:1,'有效銲長總和','各道銲的有效長度相加','mm');
 case 'eccentric':return prod(p.V,h?-p.e:p.e,'採右偏為正的 V e','向下剪力取大小，偏心向右取正、向左取負','tf·cm');
 case 'plastic':return half(p.L);
 case 'fatigue':return prod(p.A,h?.8:1,'實際有效面積','套用腐蝕或減面後保留的比例','cm²');
 case 'period':return prod(p.m,h?2:1,'參與運動的總質量','附加質量與原有質量合計','kN·s²/m');
 case 'free':return ratio(h?0:p.v0,p.omega,'初速所對應的位移係數','初速度除以自然圓頻率，靜止釋放時取零','m');
 case 'damping':return q('每週期對數遞減率','',Math.log(p.ratio)/(h?2:1),'峰值比取自然對數，再除以相隔的週期數','ln('+f(p.ratio)+') ÷ '+(h?2:1));
 case 'harmonic':return ratio(p.F,p.k,'等值靜位移','力幅除以勁度','m');
 case 'impulse':return prod(p.I,h?2:1,'總衝量','同向同時作用的脈衝直接相加','kN·s');
 case 'spectrum':return ratio(2*Math.PI,p.T*(h?2:1),'振子圓頻率','2π 除以實際週期','rad/s');
 case 'two-dof':return ratio(p.k*(h?2:1),p.m,'每層勁度與質量比','用本題每層勁度除以單層質量','1/s²');
 case 'rayleigh':return q('兩個圓頻率之和','rad/s',p.w1+p.w2,'兩個目標圓頻率相加',p.w1+' ＋ '+p.w2);
 case 'modal':return q('兩個帶號振形分量之和','',1+(h?-p.r:p.r),'保留二樓分量正負號','1 '+(h?'−':'＋')+f(p.r));
 case 'srss':return q('相關交叉項','kN²',2*(h?p.rho:0)*p.R1*p.R2,'兩倍相關係數乘兩反應，不相關時係數取零','2 × '+(h?p.rho:0)+' × '+p.R1+' × '+p.R2);
 case 'newmark':return q('本小步的平均加速度','m/s²',(p.a0+p.a1)/2,'取兩端加速度的算術平均','('+f(p.a0)+' ＋ '+p.a1+') ÷ 2');
 case 'base-shear':return prod(p.h,h?3:2,'第二樓距地高度','確認第二樓距地高度與一樓的比值','m');
 case 'drift':return prod(p.delta,h?2:1,'受檢位置層間位移','先依指定位置選用形心或邊緣位移','m');
 case 'bridge':return ratio(3*p.EI,p.L**3,'單根懸臂柱勁度','先求單柱 3EI/L³，尚未加總','kN/m');
 case 'isolation':return prod(p.k,h?.5:1,'等效水平勁度','依隔震層變化修正勁度','kN/m');
 case 'phase':return prod(p.e,h?1:p.S,'固體體積取 1 m³ 時的水體積','孔隙體積乘飽和度','m³');
 case 'effective':return q('含超載的總應力','kPa',p.z*p.gamma+p.q,'總土重應力加地表超載',f(p.z)+' × '+p.gamma+' ＋ '+p.q);
 case 'darcy':return prod(p.A,h?2:1,'總通水面積','平行通道面積相加','m²');
 case 'seepage':return prod(p.i,h?1.5:1,'出口實際水力坡降','先考慮題給出口梯度的變化');
 case 'compaction':return prod(p.gamma,h?.95:1,'現地濕單位重','現地濕重先乘題給保留比例','kN/m³');
 case 'stress-increment':return ratio(h?0:p.r,p.z,'水平偏距與深度之比','正下方的水平偏距為零');
 case 'oc-consolidation':return ratio(h?120:p.sf,p.pc,'終值相對先期壓密壓力之比','最後有效應力除以先期壓密壓力');
 case 'consolidation-time':return ratio(p.H,h?1:2,'最長排水距離','只計至最近排水邊界的最大距離','m');
 case 'mohr':return prod(p.sn,h?.5:1,'有效正應力','依排水條件修正有效應力','kPa');
 case 'triaxial':return q('總大主應力','kPa',p.s3+p.q,'總圍壓加軸差應力，這一步先不扣孔壓',f(p.s3)+' ＋ '+f(p.q));
 case 'consolidation':return prod(p.ds,h?.5:1,'本階段施加的有效應力增量','辨認分期載重所占比例','kPa');
 case 'bearing':return prod(p.FS,h?1.5:1,'指定安全係數','先確認題給安全係數是否提高');
 case 'footing-eccentric':return ratio(h?-6*p.e:6*p.e,p.B,'固定正側邊緣所用的 6e/B','朝右為正，保留偏心距符號');
 case 'pile':return prod(Math.PI*p.D,p.L,'樁周接觸面積','圓周長乘有效樁長','m²');
 case 'pile-group':return prod(p.eta,h?.75:1,'修正後群樁效率','依題給互制條件調整群樁效率');
 case 'earth':return q('計算土壓係數的半角組合','°',45+(h?1:-1)*p.phi/2,'主動採減，被動採加','45 '+(h?'＋':'−')+p.phi+' ÷ 2');
 case 'wall':return prod(p.W,h?.7:1,'有效法向力','先扣除上舉影響','kN/m');
 case 'uplift':return prod(p.h,h?1.5:1,'實際承壓水頭','以底版底面為基準考慮水頭變化','m');
 case 'slope':return q('土壤有效摩擦角的正切','',Math.tan(rad(p.phi)),'計算機先切成角度制','tan('+f(p.phi)+'°)');
 case 'liquefaction':return prod(p.CSR,h?1.25:1,'本次地震需求','將題給變動倍率作用於需求端');
 case 'elastic-settlement':return q('彈性式的泊松比修正項','',1-p.nu**2,'1 減去泊松比的平方','1 − '+p.nu+'²');
 default:return null;
 }
}
export function reverseCheck(c,n){
 if(!c.unknown||!Number.isFinite(n))return '';
 try{
  const r=evaluate(c.model,{...c.params,[c.unknown]:n},c.condition)[0];
  if(Number.isFinite(r.value)){
   const diff=r.value-c.target.value;
   const delta=Math.abs(diff)<1e-10*Math.max(1,Math.abs(c.target.value))?'與目標一致。':
    (diff>0?'比目標高 ':'比目標低 ')+compact(Math.abs(diff))+' '+r.unit+'。';
   return '代回原式得 '+compact(r.value)+' '+r.unit+'，題給目標為 '+compact(c.target.value)+' '+c.target.unit+'。'+delta;
  }
 }catch{}
 return '這個值無法代回題給模型，請檢查範圍。';
}
