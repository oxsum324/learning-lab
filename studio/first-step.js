import {engineeringInput} from './engineering-inputs.js?v=0.59.3';
import {reinforcement} from '../rebar.js?v=0.59.3';
import {columnData,kText} from './column-length.js?v=0.59.3';
import {compact} from './variant-bank.js?v=0.59.3';
import {resultStep,compactionStep,releaseAcceleration} from './review-step.js?v=0.59.3';
import {evaluate} from './models.js?v=0.59.3';

// Use a meaningful intermediate quantity where possible. When a change
// reduces it to a given or zero, ask for a derived result instead.
export function firstStep(c){
 const p=c.params,h=c.condition,id=c.model;
 const q=(label,unit,value,rule,expression)=>({label,unit,value,rule,expression});
 const input=engineeringInput(id,p);
 if(input)return {...input,intermediate:true};
 if(c.unknown&&id==='slab'&&c.unitSystem==='taiwan-gravity'){
  const M=c.target.value;
  return {intermediate:true,...q('由指定彎矩求每公尺帶受拉鋼筋需求','mm²/m',M*1e8/(p.fy*p.z),
   '依題設內力偶臂，以 T = M/z 求拉力，再用 As = T/fy 換算鋼筋面積。',
   compact(M)+' × 10⁸ ÷ ('+compact(p.fy)+' × '+compact(p.z)+')')};
 }
 if(c.unknown&&id==='stability')return {intermediate:true,integer:true,
  ...q('節點平衡式總數','',3*p.j,'先算所有節點可列出的平衡式，再由靜不定次數反求外部約束。','3 × '+p.j)};
 if(c.unknown&&id==='prestress'&&c.unitSystem==='taiwan-gravity'){
  const {value,unit}=c.target;
  return {intermediate:true,...q('僅由同心項產生的均勻壓應力',unit,value/(1+p.A*p.e/p.Z),
   '下緣壓應力為同心壓應力的 1 + Ae/Z 倍。先拆出同心項，再乘面積反求預力。',
   compact(value)+' ÷ (1 + '+compact(p.A)+' × '+compact(p.e)+' ÷ '+compact(p.Z)+')')};
 }
 if(c.unknown)return q('回代前，先試求'+c.fields[0].label,c.fields[0].unit,c.fields[0].value,
  '先把題給目標放到等式左邊，隔離未知量，再代回檢查。',
  '依 '+c.target.formula+'，將'+c.target.label+'設為 '+compact(c.target.value)+' '+c.target.unit+'，反求 '+c.unknown);
 const steel=reinforcement(id,p);
 if(steel&&id!=='development')return {...q(steel.key+' 合計標稱面積','cm²',steel.cm2,'按號數查單支標稱面積，再乘支數。箍筋計有效肢數。',steel.work),barArea:true,intermediate:true};
 const f=compact,rad=d=>d*Math.PI/180,half=(n,label='半跨長')=>q(label,'m',n/2,'全長除以 2',f(n)+' ÷ 2');
 const load=()=>q('均佈載重合力','kN',p.q*p.L,'線載重乘受載長度',f(p.q)+' × '+f(p.L));
 const ratio=(a,b,label,rule,unit='')=>q(label,unit,a/b,rule,f(a)+' ÷ '+f(b));
 const prod=(a,b,label,rule,unit='')=>q(label,unit,a*b,rule,f(a)+' × '+f(b));
 switch(id){
 case 'udl':case 'beam-deflection':case 'propped':case 'force-flexibility':return load();
 case 'stability':return {...prod(3,p.j,'節點平衡式總數','每個平面剛架節點有三個平衡式'),integer:true};
 case 'cantilever':return prod(p.P,p.L,'固定端彎矩大小','對固定端取矩，力乘垂直力臂','kN·m');
 case 'point-deflection':case 'truss':case 'truss-displacement':return ratio(p.P,2,'對稱分攤的鉛直力大小','取對稱模型的一半，注意這是鉛直分量','kN');
 case 'rc-flexure':return ratio(p.As,100,'受拉鋼筋面積換算','100 mm² 等於 1 cm²','cm²');
 case 'torsion':return resultStep(c,1);
 case 'tbeam':return resultStep(c,1);
 case 'rc-column':return q('混凝土淨面積','mm²',p.Ag-p.Ast,'從毛面積扣除全部縱筋',f(p.Ag)+' − '+f(p.Ast));
 case 'development':return prod(Math.PI,p.db,'每根圓筋周長','黏結作用沿周面，先查標稱直徑，再乘 π。','mm');
 case 'service':return prod(p.q,p.L,'全跨服務載重合力','線載重乘跨度','tf');
 case 'loss':return prod(p.P0,p.ri,'即時損失量','用初始預力乘即時損失率','tf');
 case 'h-section':return q('淨腹板高度','cm',(p.h-2*p.tf)/10,'總高扣兩片翼板厚，再從 mm 換成 cm','('+f(p.h)+' − 2 × '+p.tf+') ÷ 10');
 case 'steel-bending':return ratio(p.Z,p.S,'同軸塑性形狀因子','塑性斷面模數除以彈性斷面模數');
 case 'steel-interaction':case 'interaction':return ratio(p.Pu,p.Pc,'軸力比','需求軸力除以可用軸力強度');
 case 'eccentric':return prod(p.V,h?-p.e:p.e,'採右偏為正的 V e','向下剪力取大小，偏心向右取正、向左取負','tf·cm');
 case 'plastic':return half(p.L);
 case 'damping':return q('每週期對數遞減率','',Math.log(p.ratio)/(h?2:1),'峰值比取自然對數，再除以相隔的週期數','ln('+f(p.ratio)+') ÷ '+(h?2:1));
 case 'harmonic':return ratio(p.F,p.k,'等值靜位移','力幅除以勁度','m');
 case 'two-dof':return ratio(p.k*(h?2:1),p.m,'每層勁度與質量比','用本題每層勁度除以單層質量','1/s²');
 case 'rayleigh':return q('兩個圓頻率之和','rad/s',p.w1+p.w2,'兩個目標圓頻率相加',p.w1+' ＋ '+p.w2);
 case 'modal':return q('兩個帶號振形分量之和','',1+(h?-p.r:p.r),'保留二樓分量正負號','1 '+(h?'−':'＋')+f(p.r));
 case 'newmark':return q('本小步的平均加速度','m/s²',(p.a0+p.a1)/2,'取兩端加速度的算術平均','('+f(p.a0)+' ＋ '+p.a1+') ÷ 2');
 case 'base-shear':return prod(p.h,h?3:2,'第二樓距地高度','確認第二樓距地高度與一樓的比值','m');
 case 'bridge':return ratio(3*p.EI,p.L**3,'單根懸臂柱勁度','先求單柱 3EI/L³，尚未加總','kN/m');
 case 'effective':return q('含超載的總應力','kPa',p.z*p.gamma+p.q,'總土重應力加地表超載',f(p.z)+' × '+p.gamma+' ＋ '+p.q);
 case 'triaxial':return q('總大主應力','kPa',p.s3+p.q,'總圍壓加軸差應力，這一步先不扣孔壓',f(p.s3)+' ＋ '+f(p.q));
 case 'footing-eccentric':return ratio(h?-6*p.e:6*p.e,p.B,'固定正側邊緣所用的 6e/B','朝右為正，保留偏心距符號');
 case 'pile':return prod(Math.PI*p.D,p.L,'樁周接觸面積','圓周長乘有效樁長','m²');
 case 'slope':return q('土壤有效摩擦角的正切','',Math.tan(rad(p.phi)),'計算機先切成角度制','tan('+f(p.phi)+'°)');
 case 'buckling':{
  const {row,k,unit}=columnData(c);
  if(k===1&&row)return resultStep(c);
  return q('鋼柱有效長度',unit,k*p.L,(row?row.ends+'，取理論 K＝'+kText(k):'依舊題指定的有效長度')+'。以 Lₑ＝KL 計算，K 只代一次。','Lₑ = '+(row?kText(k):f(k))+' × '+f(p.L));
 }
 case 'compaction':return compactionStep(c,false);
 case 'free':return h?releaseAcceleration(c):ratio(p.v0,p.omega,'初速所對應的位移係數','初速度除以自然圓頻率','m');
 case 'prestress':return q('偏心預力對形心的彎矩大小',c.unitSystem==='taiwan-gravity'?'tf·m':'kN·m',p.P*p.e/1000,
  '偏心距由 mm 換成 m，再乘預力。上下偏心改變彎矩方向，大小相同。',f(p.P)+' × '+f(p.e)+' ÷ 1000');
 case 'rc-shear':case 'punch':case 'prestress-range':case 'steel-capacity':
 case 'rc-capacity':case 'capacity':case 'period':case 'axial':case 'impulse':
 case 'seepage':case 'wall':case 'uplift':case 'consolidation':
 case 'bearing':case 'darcy':case 'weld':case 'block':case 'steel-shear':
 case 'asdlrfd':case 'mohr':return resultStep(c,1);
 default:return resultStep(c);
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
