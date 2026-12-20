import {beamFactors} from '../rc-strength.js?v=0.32.0';
import {bars} from '../rebar.js?v=0.32.0';
import {resultStep} from './review-step.js?v=0.32.0';
import {twoLoads} from './variant-bank.js?v=0.32.0';

// Each follow-up uses the base problem's actual solution, even on inverse
// and changed-boundary tasks. @ denotes a new, independent design datum.
export function followUp(c,scale=1){
 const {model:id,params:p,condition:h}=c;
 const A=resultStep(c).value,B=resultStep(c,1).value;
 const {PI:pi,sqrt,min,max,abs,sin,cos,tan,log10,atan}=Math;
 const rad=pi/180;
 function ask(base,text,label,unit,solve,method){
  const x=+((base*scale).toPrecision(4)),value=solve(x);
  return {datum:x,text:text.replaceAll('@',String(x)),label,unit,value,method};
 }
 switch(id){
 case 'udl':return ask(13,'再於跨中加向下 @ kN。以疊加法求控制截面彎矩，說明最大值位置。','合載最大彎矩絕對值','kN·m',x=>A+x*p.L/(h?2:4),h?'懸臂固定端取 M＝M原＋PL/2。':'對稱載重在跨中控制，M＝M原＋PL/4。');
 case 'point':return ask(4.2,'再滿跨加向下均佈載重 @ kN/m，用截面法檢查原點力作用處。','合載後點力處彎矩','kN·m',x=>resultStep(c,2).value+x*p.L**2*p.r*(1-p.r)/2,'以點力距左端 a 為切面，M＝M原＋qa(L−a)/2。');
 case 'stability':{
  const n=3+Math.round(9*(scale-.85));
  const r=p.r+Number(h);
  return {datum:n,text:'本架再加 '+n+' 層，每層增兩節點與三桿，均剛接，外約束不變，計入軸向變形。',label:'加層後自由度數',unit:'',value:3*(p.j+2*n)-r,integer:true,method:'各節點有兩平移與一轉角。自由度數＝3(j＋2N)−r。',extra:{label:'加層後靜不定度',unit:'',value:A+3*n,integer:true,method:'每層增加 3×3−3×2 個贅力，Ds新＝Ds原＋3N。'}};
 }
 case 'truss':return ask(11,'節點再受水平向右 @ kN，保持兩桿受拉。畫節點受力圖。','較大桿拉力','kN',x=>A+x/(2*cos((h?60:p.theta)*rad)),'水平力使兩桿拉力一增一減，Nmax＝N原＋H/(2 cosθ)。');
 case 'frame':return ask(6.7,'柱頂另受 @ kN 水平力，對柱腳與原力同向轉動。檢核柱腳偏心。','總力矩除以柱軸力之偏心距大小','m',x=>(A+x*p.h)/p.P,'先累加柱腳矩，再除軸壓力。e＝(M原＋Hh)/P。');
 case 'cantilever':return ask(17,'再施加使撓度同向的端矩 @ kN·m，分別畫曲率圖。','合成端撓度大小','mm',x=>1000*(A+x*p.L**2/(2*p.EI*(h?2:1))),'等曲率增量積分兩次，δ＝δ原＋ML²/(2EI有效)，m 換 mm。');
 case 'beam-deflection':return ask(18,'跨中另加向下集中力 @ kN，按共同變形求總位移。','合成跨中撓度','mm',x=>1000*(A+x*p.L**3/(48*p.EI*(h?2:1))),'按全系統 EI 疊加，δ＝δ原＋PL³/(48EI有效)，m 換 mm。');
 case 'point-deflection':return ask(6.8,'全跨再加向下 @ kN/m，採用本組有效勁度。','合成端轉角大小','mrad',x=>1000*(p.P*p.L**2/16+x*p.L**3/24)/(p.EI*(h?.5:1)),'依對稱半跨曲率面積，θ＝(PL²/16＋qL³/24)/EI有效，rad 換 mrad。');
 case 'truss-displacement':return ask(22,'再均勻升溫 @ °C，兩上支點固定，熱膨脹係數為 0.000012 /°C。','節點合成向下位移','mm',x=>1000*(A+.000012*x*p.L/sin(rad*p.theta)),'鉛直位移沿桿投影等於自由熱伸長，δ＝δ原＋αΔTL/sinθ，m 換 mm。');
 case 'propped':return ask(1.6,'另案將右端設為可雙向受力的滾支承，向下沉陷 @ mm。滿跨載重不變。','另案右支承有號反力，向上為正','kN',x=>3*p.q*p.L/8-3*p.EI*x/1000/p.L**3,'令懸臂端點向下總撓度等於沉陷量。RB＝(qL⁴/(8EI)−s)/(L³/(3EI))，s 用 m。');
 case 'force-flexibility':return ask(950,'自由端增設無預壓的鉛直彈簧，勁度 @ kN/m。','彈簧向上反力','kN',x=>A/(B+1/x),'端撓度需等於彈簧壓縮量，δ₀−fR＝R/k。');
 case 'settlement':return ask(10,'在同一支承變位下另施加滿跨向下 @ kN/m。','左固定端反力矩，逆時針為正','kN·m',x=>x*p.L**2/8-A*p.L,'先以相容求 RB＝3qL/8＋ΔRB，再取 MA＝qL²/2−RBL。');
 case 'joint':return ask(8300,'於節點增設無初始轉角的轉動彈簧，勁度 @ kN·m/rad。','新增彈簧抵抗矩大小','kN·m',x=>p.M*x/(p.k1+(h?0:p.k2)+x),'各桿端與彈簧共用相同轉角。Ms＝M ks/(Σk＋ks)。');
 case 'influence':return ask(7.4,'右半跨再施加 @ kN/m，不移動點力。以影響線積分。','A 支承總反力','kN',x=>A+x*p.L/8,'右半跨影響線為底 L/2、高 1/2 的三角形，RA＝RA原＋qL/8。');
 case 'two-loads':return ask(3.6,'跨上另滿布 @ kN/m，檢查距 A 為四分之一跨處。','左四分之一跨彎矩','kN·m',x=>{const a=p.L/4,[u,v]=twoLoads(p,h);return A*a-p.P1*max(0,a-u)-p.P2*max(0,a-v)+x*a*(p.L-a)/2},'取截面 x＝L/4，M＝RA原 x−ΣPi max(0,x−xi)＋qx(L−x)/2。');
 case 'axial':return ask(9300,'自由端另加一根與桿並聯的彈簧，勁度 @ kN/m，無預壓。','彈簧分擔力大小','kN',x=>x*p.P/(B+x),'由位移相容，Fs＝P ks/(ks＋桿件總勁度)。');

 case 'rc-flexure':case 'tbeam':{
  const r=beamFactors(p,B,A);
  return ask(6.4,'試作簡支梁，淨跨 @ m，總設計載重均佈。以 φMn 反求載重，另依 §9.3.3.1 判斷是否須調整斷面。','依設計彎矩試算均佈載重','tf/m',x=>8*r.design/x**2,'判定控制區，以 qL²/8＝φMn 反求 q。若未達拉力控制，只報試算值。');
 }
 case 'rc-column':return ask(84,'一般橫箍筋柱，同心壓力上限為名義值的 80%，另判定 φ。需求採 1.2D＋1.6L，D＝@ tf。','可承受活載上限','tf',x=>(.8*.65*A-1.2*x)/1.6,'先取 0.80φPn，扣除 1.2D，餘量除以 1.6。');
 case 'magnify':return ask(24,'端矩比與軸力比不變，放大後彎矩上限 @ tf·m。','原未放大大端矩尚可增加量','tf·m',x=>x/B-p.M2,'逐項核對放大係數下限，M₂可增＝M限/δns−M₂。');
 case 'rc-shear':return ask(6,'另案取相同配箍與斷面。簡支梁支承面淨跨 @ m，均佈設計載重含自重，准以距支承面 d 處為臨界截面。只按 φVn 反求載重，不採原案 Vu。','按強度試算均佈設計載重','tf/m',x=>resultStep(c,4).value/(x/2-p.d/1000),'半跨反力扣除支承面至臨界截面的均佈力，wu＝φVn/(L/2−d)。若構造不合，強度試算不能當作可用載重。');
 case 'torsion':{
  const bar=bars(1,scale<1?10:scale<1.18?13:16);
  return {datum:bar.mm2,text:'改用單肢 '+bar.mark+' 的封閉箍筋，剪流不變。只按單胞平衡。',label:'由剪流控制的間距上限',unit:'mm',value:p.s*bar.mm2/B,
   method:'抗扭取單肢，At＝'+bar.one+' cm²＝'+bar.mm2+' mm²。令 At/s 不變，以新面積乘原間距再除原需求面積。'};
 }
 case 'development':return ask(820,'可用直線埋長 @ mm。僅依本題均勻黏結模型求取拉力差。','可傳遞拉力減鋼筋需求','tf',x=>B*(x/A-1),'同一周長與黏結應力時，傳力與長度成正比。ΔT＝T(可用長度/需求長度−1)。');
 case 'service':return ask(1.6,'跨中再加集中力 @ tf，按本組同一有效勁度疊加。','總撓度超過 L/360 的有號差值','mm',x=>1000*(A+x*p.L**3/(48*B)-p.L/360),'δ合＝δ原＋PL³/(48EI有效)，減 L/360，m 換 mm。');
 case 'slab':return ask(200,'改用 D13 底筋，間距 @ mm。按同一內力偶臂計算。','實配名義彎矩減題設需求','tf·m/m',x=>126.7*1000/x*p.fy*p.z/1e8-A,'D13 單支 1.267 cm²＝126.7 mm²。每米帶 As＝126.7×1000/s，ΔM＝As fy z/10⁸−M。');
 case 'punch':return ask(1.15,'另有均勻上向淨反力 18 tf/m²，作用於周界內 @ m²。將題給 Vu 視為未扣反力的柱力。','扣除內部反力後的穿孔應力','kgf/cm²',x=>(p.Vu-18*x)*1e5/B,'以自由體扣除內部向上反力，v＝(Vu−qA內)×10⁵/(b₀d)。');
 case 'rc-capacity':case 'steel-capacity':case 'capacity':{
  const unit=id==='capacity'?'kN':'tf';
  return ask(unit==='tf'?5.4:42,'梁跨中再有向下集中力 @ '+unit+'。地震可反向，兩端可能彎矩大小不變。','兩端剪力絕對值包絡',unit,x=>abs(B)+(p.q*p.L+x)/2,'均佈與集中重力各由兩端平分，再與兩向機構剪力疊加取最大絕對值。');
 }
 case 'prestress':{
  const r=ask(9.3,'另施外加正彎矩 @ tf·m，上緣受壓。沿用本組預力方向，壓為正。','合成下緣應力','kgf/cm²',x=>A-x*1e8/p.Z,'將 M 換成 kgf·cm、Z 換成 cm³。下緣在預壓應力上扣除 M×10⁸/Z。');
  r.extra={label:'合成上緣應力',unit:'kgf/cm²',value:B+(A-r.value),method:'上緣則在預壓應力上加 M×10⁸/Z，檢查兩緣平均是否仍為 P/A。'};
  return r;
 }
 case 'loss':return ask(13,'使用本階段預力，向下偏心 @ cm，梁跨 12 m，鋼腱為兩端零偏心的拋物線。','等效向上均佈力','tf/m',x=>8*A*x/100/144,'按指定階段扣損失，取平衡載重 8Pe/L²，偏心距先換 m。');
 case 'prestress-range':return ask(11,'實配偏心距取上述最大允許值。再加正彎矩 @ tf·m。','下緣合成應力，壓為正','kgf/cm²',x=>B+(p.P*A*1e5-x*1e8)/p.Z,'先取偏心距兩界限較小者。σ下＝P/A＋Pe/Z−M/Z，統一為 kgf、cm。');
 case 'asdlrfd':return ask(24,'另給靜載 D＝@ tf。LRFD 與 ASD 分別採 1.2D＋1.6L、D＋L，要求同時符合。','兩法共同允許之最大活載','tf',x=>min((A-1.2*x)/1.6,B-x),'LRFD、ASD 分別反求 L，取 min[(φRn−1.2D)/1.6，Rn/Ω−D]。');
 case 'h-section':return ask(8.4,'再受強軸彎矩 @ tf·m 與同心軸壓 18 tf。忽略局部挫屈。','最大彈性壓應力','tf/cm²',x=>18/B+100*x/resultStep(c,2).value,'先由 I 求 S，最大壓應力＝P/A＋100M/S。');
 case 'steel-tension':return ask(52,'需承受 @ tf 的設計拉力，採本組 U 與斷裂折減係數。只評估淨斷面。','原淨面積減斷裂所需淨面積','cm²',x=>p.An-x/(.75*p.Fu*(h?.8:1)),'由 0.75Fu U An＝Tu 反推 An需求，另須檢核全斷面降伏。');
 case 'block':return ask(44,'該路徑強度折減係數題定為 0.75，另有拉力 @ tf。','塊狀剪斷設計強度減需求','tf',x=>.75*A-x,'按 S、T 大小分支並比較上限，再取 0.75Rn−Tu。');
 case 'buckling':return ask(480,'正交軸為雙鉸無側移，慣性矩 @ cm⁴。比較兩軸理想挫屈。','本組軸臨界力減正交軸臨界力','tf',x=>A-pi**2*p.E*x/p.L**2,'逐軸採用各自的理論有效長度，ΔP＝P原−π²EI正交/L²。');
 case 'torsional':return ask(16,'若再增設純扭轉支承使有效長縮短 @%，其他性質不變。','臨界力增加量','tf',x=>B*((1-x/100)**-2-1),'僅翹曲項與有效長平方成反比，GJ 項不變。ΔP＝P翹[(1−r)⁻²−1]。');
 case 'classification':return ask(13,'增設加勁材，受檢板元淨寬縮短 @%，題給分類界限維持不變。','現有有效厚度減所需最小厚度','mm',x=>p.t*(h?.5:1)-p.b*(1-x/100)/p.limit,'按受檢板元新淨寬計算 t需＝b新/λ限，與當下有效厚度比較。');
 case 'steel-bending':return ask(5.8,'梁為淨跨 @ m 的簡支梁，已有均佈靜載 0.65 tf/m。依本組彎矩上限，皆不另加係數。','跨中可再加之點力上限','tf',x=>4*(A-.65*x*x/8)/x,'本組選 Mp 或 My 後，由 PL/4＋wL²/8＝M限 反求 P。');
 case 'ltb':return ask(18,'另案均勻彎矩需求 @ tf·m，彈性臨界值至少為需求的 1.4 倍，沿用原簡化模型。','可採最大側撐間距','cm',x=>A*B/(1.4*x),'忽略翹曲時 Mcr Lb 不變，求 L許＝Mcr Lb/(1.4M需)。');
 case 'steel-shear':return ask(29,'受均佈載重的簡支梁，跨度 7 m，另在距左端 2 m 處加 @ tf。只用名義剪力。','尚可承擔均佈載重上限','tf/m',x=>(A-5*x/7)*2/7,'左端控制，Vn＝5P/7＋7w/2。');
 case 'steel-interaction':return ask(24,'已知可用彎矩強度 @ tf·m，軸力不變。','現有彎矩需求尚可增加量，超限填負值','tf·m',x=>(B-p.Mr*(h?1.5:1))*x,'按軸力比分支反推可用彎矩比上限，再扣本組需求比並乘 Mc。');
 case 'bolt':return ask(6.7,'改用每栓承壓上限 @ tf，該上限已含板件影響且不因雙剪加倍。','兩模式控制的接合強度減需求','tf',x=>min(B,x*p.n)-p.V,'剪斷按有效剪面計算，承壓按支數計算。取較小者再扣剪力。');
 case 'weld':return ask(19,'接合需傳遞 @ tf，銲腳、銲道數與可用應力均不變。','每道所需有效長度','mm',x=>p.L*x/A,'由各道有效喉面積合計反求長度。L需＝L原×需求/現有強度。');
 case 'eccentric':return ask(7.5,'各栓容許合剪力 @ tf。保持偏心距與方向，檢查四角。','栓群可承外力上限','tf',x=>x/Math.hypot(p.e*p.b/B,.25+p.e*p.a/B),'偏心反向會互換控制側。控制角栓的 R/V＝√[(eb/J)²＋(1/4＋ea/J)²]，再反求 V。');
 case 'plastic':return ask(1.3,'先施滿跨均佈載重 @ tf/m，指定沿用跨中塑鉸機構。用虛功反算。','此機構剩餘跨中集中力','tf',x=>A-x*p.L/2,'虛位移為三角形，均佈力做功為 qLδ/2。由原崩塌力扣 qL/2。');
 case 'fatigue':return ask(4.8,'同相循環彎曲使受檢邊緣另有彎矩範圍 @ tf·m，S＝1300 cm³。','合成應力範圍與容許值之比','',x=>(A+100*x/1300)/p.allow,'同相、同側疊加，η＝(ΔP/A有效＋100ΔM/S)/ΔF許。');

 case 'period':return ask(4.1,'若目標阻尼比 @%，採本組等效質量。','所需黏滯阻尼係數','kN·s/m',x=>2*x/100*p.m*(h?2:1)*A,'先求圓頻率，c＝2ζm有效ωn，阻尼比用小數。');
 case 'free':return ask(.18,'初始正向沿原位移，求開始振動後 @ s 的反應。','有號位移','mm',x=>1000*(p.u0*cos(p.omega*x)+(h?0:p.v0)*sin(p.omega*x)/p.omega),'由初始條件定相位，u＝u₀ cosωt＋(v₀/ω)sinωt，m 換 mm。');
 case 'damping':return ask(21,'由正向位移峰值 @ mm 起算，保持本組阻尼。','經三個完整阻尼週期後的正向峰值','mm',x=>x*Math.exp(-A*p.omega*6*pi/B),'由相隔週期數求每週期對數衰減，再算 u₃＝u₀ exp(−ζωn×3Td)，Td＝2π/ωd。');
 case 'harmonic':return ask(17,'等效質量 @ t。忽略暫態，求受力點穩態加速度。','加速度振幅','m/s²',x=>A*(h?1:p.r)**2*p.k/x,'激振圓頻率 Ω＝r√(k/m)，加速度振幅為 Ω²U。');
 case 'impulse':return ask(.13,'本組衝擊後經 @ s 再受反向瞬時脈衝，量值為首次總脈衝的 60%。','再衝擊後自由振動振幅','mm',x=>1000*A*Math.hypot(sin(p.omega*x),cos(p.omega*x)-.6),'第二擊時位移連續，速度跳變 −0.6v₀。以 √[u²＋(v⁺/ω)²] 求新振幅，m 換 mm。');
 case 'spectrum':return ask(3.2,'等效單層高度 @ m，以譜位移為層間位移。','層間位移角與題定限值 0.005 之比','',x=>A/x/.005,'先依本組週期將擬加速度換成位移，再求 (Sd/h)/0.005。');
 case 'two-dof':return ask(3.8,'各振態阻尼比均為 @%。採 Rayleigh 阻尼使兩個自然頻率處皆符合。','質量比例係數 α','1/s',x=>2*x/100*A*B/(A+B),'由 2ζωi＝α＋βωi² 聯立兩式，消去 β 得 α＝2ζω₁ω₂/(ω₁＋ω₂)。');
 case 'rayleigh':return ask(12,'另有一個振態圓頻率 @ rad/s。','該振態等效阻尼比','%',x=>50*(A/x+B*x),'先求 α 與 β，再用 ζ＝(α/ω＋βω)/2，轉為百分比。');
 case 'modal':return ask(3.6,'採正向譜加速度 @ m/s²，保留第二層振形及參與係數的符號。','此振態第一層樓面等效力，非層剪力','kN',x=>x*B*p.m,'振形第一分量為 1。F₁＝mφ₁ΓSa，累加樓面力才是基底剪力。');
 case 'srss':return ask(31,'另有統計獨立的第三振態反應 @ kN，前兩振態相關性不變。','三振態合成值較原增加量','kN',x=>Math.hypot(A,x)-A,'保留前兩振態原有交叉項，第三振態無交叉項。ΔR＝√(R原²＋R₃²)−R原。');
 case 'newmark':return ask(3.5,'步初位移 @ mm，k＝2400 kN/m，c＝18 kN·s/m。','步末彈簧與阻尼兩內力的代數和','kN',x=>2400*(x/1000+B)+18*A,'先以平均加速度積分，再算 k(u₀＋Δu)＋cv₁，起始位移用 m。');
 case 'base-shear':return ask(2.4,'基礎底面位於一樓柱腳下 @ m，忽略地下層慣性力。','基礎底面傾覆力矩大小','kN·m',x=>B*(p.h+x)+A*(p.h*(h?3:2)+x),'等效樓面力分別乘到底面的高度。M＝F₁(h₁＋d)＋F₂(h₂＋d)。');
 case 'drift':return ask(15,'層剪力與重力不變，側向勁度提高 @%。假定變位與勁度成反比。','改善後二階倍率，題定採幾何級數','',x=>1/(1-B/(1+x/100)),'先將原 θ 除以勁度倍率，再計 1/(1−θ新)，適用於 θ新＜1。');
 case 'interaction':return ask(190,'彎矩容量為 @ kN·m，軸力保持。','線性互制下尚可增加彎矩，超限為負','kN·m',x=>(1-A)*x,'沿用題定線性互制，剩餘彎矩為 (1−η)Mc。');
 case 'bridge':return ask(3700,'橋墩組與水平基礎彈簧串聯，基礎勁度 @ kN/m，質量不變。','柔性基礎週期','s',x=>2*pi*sqrt(p.m*(1/B+1/x)),'各段受力相同，柔度相加，T＝2π√[m(1/k墩＋1/k基)]。');
 case 'isolation':return ask(67,'每循環全系統消能 @ kN·m，以設計位移處割線勁度計。','等效黏滯阻尼比','%',x=>100*x/(2*pi*B*p.D),'最大割線彈性能 Es＝FD/2。用每圈消能除以 4πEs，轉為百分比。');
 case 'phase':return ask(2.1,'取原狀體積 @ m³，完全烘乾，忽略固體流失。','烘乾移除的水重','kN',x=>B*x*A/(1+A),'濕重 W＝γV，依乾重基準 w 求 水重為 γV×w/(1＋w)。');
 case 'effective':return ask(.53,'題定水平有效應力為鉛直有效應力的 @ 倍，水壓各向同性。','水平總應力','kPa',x=>A*x+B,'先以有效應力乘 K，再加同一位置孔隙水壓。σh＝Kσ′v＋u。');
 case 'darcy':return ask(.32,'各通道有效孔隙率 @，流況均勻。','水粒子通過一條完整路徑所需時間','h',x=>p.L*x/(p.k*B)/3600,'滲流速度 v＝ki/n，時間 L/v。各通道並聯改變總流量，單一路徑長度不變。');
 case 'seepage':return ask(3.1,'向上穩定滲流，飽和土柱高 @ m，頂面無有效覆載。水單位重 9.81 kN/m³。','柱底理論有效應力，失穩時保留負號','kPa',x=>9.81*x*(B-p.i*(h?1.5:1)),'按單位面積平衡，σ′＝(ic−i)γwH。非正值代表接觸骨架失去有效壓力。');
 case 'compaction':return ask(42,'該批土現地體積 @ m³，乾土重保持。另按相對壓實度 96% 估算體積。','達指定乾密度時體積減原體積','m³',x=>x*(A/.96-1),'由乾土重守恆，V新＝γd V原/(0.96γd,max)，再扣 V原。');
 case 'stress-increment':return ask(97,'另在計算點正上方地表加集中力 @ kN，以相同半空間模型疊加。','合計鉛直應力增量','kPa',x=>A+3*x/(2*pi*p.z**2),'第二點力水平偏距為零，總增量為 Δσ原＋3P₂/(2πz²)。');
 case 'oc-consolidation':return ask(88,'再自本組最終狀態增加 @ kPa 有效應力，沿原 e–logσ′ 曲線。','第二階段新增沉陷','mm',x=>{const f=h?120:p.sf;return 1000*p.H/(1+p.e)*(p.Cr*log10(max(f,p.pc)/f)+p.Cc*log10((f+x)/max(f,p.pc)))},'由第一階段終壓起算。未達 pc 的部分用 Cr，超過的部分用 Cc。各段加總 C log₁₀(終壓/起壓)，乘初始 H/(1＋e)，轉 mm。');
 case 'consolidation-time':return ask(31,'工期縮短 @%，排水邊界與目標壓密度不變。','所需最小壓密係數','m²/day',x=>p.Tv*B**2/(A*(1-x/100)),'按本組排水距離與原工期先求新工期，再以 Cv＝Tv Hdr²/t新 回算。');
 case 'mohr':return ask(27,'剪應力需求 @ kPa。總正應力固定，水壓由目前狀態增加。','達破壞時尚可增加的孔壓','kPa',x=>(A-x)/tan(p.phi*rad),'孔壓每增加 Δu，強度降低 Δu tanφ′，令剩餘強度等於剪應力需求。');
 case 'triaxial':return ask(13,'若視為破壞點，已知有效凝聚力 @ kPa，採 Mohr–Coulomb 包絡線。','反算有效摩擦角','度',x=>(Math.asin((A-B)/Math.hypot(A+B,2*x))-atan(2*x/(A+B)))/rad,'由圓心 C＝(σ′₁＋σ′₃)/2、半徑 R＝(σ′₁−σ′₃)/2，令 R＝C sinφ′＋c′ cosφ′。φ′＝asin(R/√(C²＋c′²))−atan(c′/C)，換度。');
 case 'consolidation':return ask(35,'再追加 @ kPa 有效應力，仍沿正規壓密線。','第二階段新增沉陷','mm',x=>1000*p.H*p.Cc/(1+p.e0)*log10((B+x)/B),'以第一階段終壓為起點，ΔS＝H Cc log₁₀[(σ′終＋Δσ)/σ′終]/(1＋e₀)，轉 mm。');
 case 'bearing':return ask(3.8,'矩形基礎另一邊長 @ m，上部軸力對 B 方向偏心 0.18 m。沿用原容許壓力，採線性全接觸。','最大邊壓達容許值時之軸力','kN',x=>A*p.B*x/(1+6*.18/p.B),'先確認 e≤B/6，再由 qmax＝P(1＋6e/B)/(BL) 反求 P。');
 case 'footing-eccentric':return ask(140,'同方向加偏心矩 @ kN·m，軸力不變。以全截面壓應力為限。','加矩後距離邊緣脫壓的彎矩餘裕，超出填負值','kN·m',x=>p.P*(p.B/6-p.e)-x,'以核心半徑 B/6 求容許矩，扣除原偏心矩絕對值及增加量。');
 case 'pile':return ask(390,'沿用本組摩擦方向，另有外加向下 @ kN。暫不計安全係數。','達平衡所需端阻應力，若側阻已足則填有號理論值','kPa',x=>(x+(h?B:-B))/(pi*p.D**2/4),'由樁端力＝外力減有號側阻，除以樁端面積。負值代表不需動員壓縮端阻。');
 case 'pile-group':return ask(3700,'另以塊體模式得容許力 @ kN，承台自重 210 kN。','兩模式控制後可承上部載重','kN',x=>min(A,x)-210,'群效率模式與塊體模式取小，扣承台自重。');
 case 'earth':return ask(16,'背填地表再加均佈超載 @ kPa，維持本組土壓狀態。','總側力對牆底力矩大小','kN·m/m',x=>A*p.H/3+B*x*p.H**2/2,'三角形自重土壓取 H/3，矩形超載土壓取 H/2，分別乘合力後相加。');
 case 'wall':return ask(27,'另加水平推力 @ kN/m，無額外垂直分力，指定安全係數 1.6。','尚需水平抗力，餘裕填負值','kN/m',x=>1.6*(p.P+x)-B,'按變更後有效正向力計摩擦力。缺額＝1.6Σ推力−可用摩擦抗力。');
 case 'uplift':return ask(420,'錨定系統另提供向下 @ kN，指定抗上舉安全係數 1.25，水壓均佈，γw＝9.81 kN/m³。','可容許總水頭','m',x=>(p.W+x)/(1.25*9.81*p.A),'令 (W＋錨力)/(γw h A)＝1.25，以 γw＝9.81 kN/m³ 反解 h。');
 case 'slope':return ask(1.42,'指定安全係數 @，不改變土性、水況與滑面假設。','允許最大坡角','度',x=>atan(A*B/x)/rad,'固定水況時 FS×tanβ 為定值。以 atan(FS原 tanβ原/FS目標) 求坡角並換度。');
 case 'liquefaction':return ask(1.28,'要求安全係數 @，修正後能力不變。','循環需求相較現況尚可變化的百分率，須降低時為負','%',x=>100*(A/x-1),'用 CRR修正/FS目標 求 CSR允許，再算 (CSR允許/CSR現況−1)×100%。');
 case 'elastic-settlement':return ask(28,'容許即時沉陷 @ mm，基礎幾何與材料參數維持本組。','可容許接觸壓力減現況壓力','kPa',x=>p.q*(x/1000/A-1),'在本組線彈性模型內，沉陷正比於壓力，q限＝q原 S限/S原，兩沉陷先統一單位。');
 default:throw Error('缺少工程延伸題 '+id);
 }
}
