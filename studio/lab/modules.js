// The parameter experiments: three basic ones for each subject, then those built around past papers.
// play: time = the picture moves by itself; sweep = the main parameter runs back and
// forth; run = the main parameter runs from start to end, then starts again.
import {STEEL_SECTIONS} from '../mechanics-models.js?v=0.73.0';
import {COLUMN_ENDS} from './models.js?v=0.73.0';
import {EXAM_MODULES,LAB_EXAMS} from './modules-exam.js?v=0.73.0';

const sections=Object.entries(STEEL_SECTIONS).map(([k,v])=>[k,v.name]);
export const LAB_TOPICS=[['structural-analysis','結構學'],['reinforced-concrete','鋼筋混凝土'],['steel-structures','鋼結構'],['structural-dynamics','結構動力與耐震'],['soil-foundations','大地工程']];

export const LAB_MODULES=[
 {
  id:'sa-beam',topic:'structural-analysis',short:'兩跨連續梁',title:'兩跨連續梁：載重、剛度比與支承沉陷',
  subtitle:'沿梁移動的切面會即時讀出 V 與 M；增加中支承沉陷，看負彎矩怎麼反轉。',
  relatedDay:18,icon:'M4 14Q14 24 24 14T44 14M4 14l-3 6h6zM24 14l-3 6h6zM44 14l-3 6h6z',play:'time',motion:'切面沿全梁來回掃描',
  defaults:{L:6,q1:20,q2:20,stiffnessRatio:1,settlement:0},
  controls:[
   {id:'settlement',label:'中支承 B 沉陷 ΔB',unit:'mm',min:0,max:30,step:1},
   {id:'q1',label:'左跨均佈載重 q₁',unit:'kN/m',min:0,max:40,step:2},
   {id:'q2',label:'右跨均佈載重 q₂',unit:'kN/m',min:0,max:40,step:2},
   {id:'stiffnessRatio',label:'剛度比 I₂／I₁',unit:'倍',min:.5,max:3,step:.1},
   {id:'L',label:'單跨跨度 L',unit:'m',min:4,max:10,step:.5}
  ],
  presets:[
   {label:'對稱均佈載重',values:{L:6,q1:20,q2:20,stiffnessRatio:1,settlement:0}},
   {label:'只有左跨載重（右端上揚）',values:{L:6,q1:36,q2:0,stiffnessRatio:1,settlement:0}},
   {label:'中支承沉陷 24 mm（彎矩反轉）',values:{L:6,q1:20,q2:20,stiffnessRatio:1,settlement:24}},
   {label:'右跨剛度 2.5 倍',values:{L:6,q1:20,q2:8,stiffnessRatio:2.5,settlement:0}}
  ],
  formulas:['MB＝−qL²/8','RA＝qL/2＋MB/L'],
  basis:'兩端鉸接、中支承連續；左跨 EI＝60,000 kN·m²（假設值，只影響沉陷效應與變形）。公式列為兩跨相同且無沉陷的情形。變形放大顯示。'
 },
 {
  id:'sa-influence',topic:'structural-analysis',short:'移動載重與影響線',title:'移動載重：車輛過橋與影響線',
  subtitle:'車輛由左向右過橋，每個輪重乘上影響線縱距再相加，就是截面 C 的反應。',
  relatedDay:25,icon:'M2 20h44M8 20l16-14 16 14M12 24a2 2 0 1 0 .1 0M26 24a2 2 0 1 0 .1 0',play:'run',motion:'車輛由左向右過橋，下方是當下全梁的彎矩圖',main:'x',
  defaults:{x:6,ratio:.4,kind:0,L:12,P1:8,P2:16,s:4},
  controls:[
   {id:'x',label:'前軸位置 x',unit:'m',min:0,max:16,step:.05,digits:2},
   {id:'kind',label:'觀察的反應',options:[[0,'截面彎矩'],[1,'截面剪力']]},
   {id:'ratio',label:'截面 C 位置 a／L',unit:'',min:.1,max:.9,step:.05,digits:2},
   {id:'L',label:'跨度 L',unit:'m',min:8,max:20,step:1},
   {id:'P1',label:'前軸重 P₁',unit:'tf',min:0,max:20,step:1},
   {id:'P2',label:'後軸重 P₂',unit:'tf',min:2,max:20,step:1},
   {id:'s',label:'軸距 s',unit:'m',min:2,max:6,step:.5}
  ],
  presets:[
   {label:'後軸壓在截面上',values:{x:8.8,ratio:.4,kind:0,L:12,P1:8,P2:16,s:4}},
   {label:'跨中彎矩',values:{x:10,ratio:.5,kind:0,L:12,P1:8,P2:16,s:4}},
   {label:'截面剪力（正負跳躍）',values:{x:8.8,ratio:.4,kind:1,L:12,P1:8,P2:16,s:4}},
   {label:'兩軸等重',values:{x:8,ratio:.5,kind:0,L:12,P1:12,P2:12,s:3}}
  ],
  formulas:['MC＝P₁η₁＋P₂η₂','ηmax＝a(L−a)/L'],
  basis:'簡支梁、兩軸集中載重，不計衝擊係數與梁自重。向右行駛，前軸為 P₁。'
 },
 {
  id:'sa-portal',topic:'structural-analysis',short:'門型構架側移',title:'門型構架：梁柱剛度比與側移',
  subtitle:'改變梁柱剛度比，看反曲點上下移動，以及側向勁度如何接近剪力屋架。',
  relatedDay:22,icon:'M10 28V8h28v20M4 28h12M32 28h12M2 8h6M5 5l3 3-3 3',play:'time',motion:'側力往復作用，彎矩圖同步反轉（側移放大）',
  defaults:{gamma:1,base:1,H:60,h:4},
  controls:[
   {id:'gamma',label:'梁柱剛度比 γ＝(EIb/L)／(EIc/h)',unit:'',min:.1,max:8,step:.1,digits:1},
   {id:'base',label:'柱底支承',options:[[1,'固定'],[0,'鉸接']]},
   {id:'H',label:'側力 H',unit:'kN',min:10,max:100,step:5},
   {id:'h',label:'柱高 h',unit:'m',min:3,max:6,step:.2,digits:1}
  ],
  presets:[
   {label:'弱梁（γ＝0.2）',values:{gamma:.2,base:1,H:60,h:4}},
   {label:'一般構架（γ＝1）',values:{gamma:1,base:1,H:60,h:4}},
   {label:'強梁（接近剪力屋架）',values:{gamma:8,base:1,H:60,h:4}},
   {label:'柱底鉸接',values:{gamma:1,base:0,H:60,h:4}}
  ],
  formulas:['γ＝(EIb/L)/(EIc/h)','Δ＝H/K'],
  basis:'單層單跨、兩柱相同，EIc＝30,000 kN·m²、梁跨 6 m（假設值）；只計彎曲變形，不計軸向變形與 P–Δ。側移放大顯示。'
 },
 {
  id:'rc-pm',topic:'reinforced-concrete',short:'柱 P–M 互制曲線',title:'RC 柱 P–M 互制曲線與 φ 的分區',
  subtitle:'中性軸由深到淺移動，斷面由全面受壓走到拉力控制，操作點沿曲線同步移動。',
  relatedDay:4,icon:'M6 28V4M6 28h38M6 7h12q18 6 16 14t-20 7',play:'sweep',motion:'中性軸 c 由淺到深往復移動',main:'c',
  defaults:{c:24,fc:280,fy:4200,rho:2,h:50,spiral:0,b:40},
  controls:[
   {id:'c',label:'中性軸深度 c',unit:'cm',min:8,max:70,step:.5,digits:1},
   {id:'spiral',label:'橫向鋼筋',options:[[0,'橫箍筋'],[1,'螺箍筋']]},
   {id:'fc',label:'混凝土強度 f′c',unit:'kgf/cm²',min:210,max:420,step:70},
   {id:'fy',label:'鋼筋降伏強度 fy',unit:'kgf/cm²',min:2800,max:4900,step:700},
   {id:'rho',label:'總鋼筋比 ρg',unit:'%',min:1,max:6,step:.2,digits:1},
   {id:'h',label:'柱深 h',unit:'cm',min:35,max:80,step:5}
  ],
  presets:[
   {label:'軸壓上限（0.80 P₀）',values:{c:62,fc:280,fy:4200,rho:2,h:50,spiral:0}},
   {label:'平衡點（εt＝εty）',values:{c:25.8,fc:280,fy:4200,rho:2,h:50,spiral:0}},
   {label:'拉力控制門檻（εty＋0.003）',values:{c:16,fc:280,fy:4200,rho:2,h:50,spiral:0}},
   {label:'高強度螺箍柱',values:{c:22,fc:420,fy:4900,rho:3,h:60,spiral:1}}
  ],
  formulas:['εt＝0.003(d−c)/c','e＝Mn/Pn'],
  basis:'112 年混凝土結構設計規範；b＝40 cm、兩側對稱配筋、鋼筋中心距邊緣 6.5 cm（假設值），Es＝2.04×10⁶ kgf/cm²。'
 },
 {
  id:'rc-slender',topic:'reinforced-concrete',short:'長細柱彎矩放大',title:'RC 長細柱：P–δ 彎矩放大與 Ec 差異',
  subtitle:'軸力越接近 0.75Pc，側撓和彎矩越快失控；可切換新舊版 Ec 比較。',
  relatedDay:5,icon:'M20 29q14-12 0-24M20 29V5M20 5l-4-4M20 5l4-4M34 29q0-20 10-24',play:'sweep',motion:'軸壓力 Pu 往復加載',main:'Pu',
  defaults:{Pu:180,codeYear:112,klu:480,h:40,mRatio:-.6,betaDns:.6,fc:280},
  controls:[
   {id:'Pu',label:'軸壓力 Pu',unit:'tf',min:20,max:360,step:2},
   {id:'codeYear',label:'Ec 採用版本',options:[[112,'112 年：12000√f′c'],[100,'100 年：15000√f′c']]},
   {id:'klu',label:'有效長度 k·lu',unit:'cm',min:240,max:760,step:20},
   {id:'h',label:'方柱邊長 h',unit:'cm',min:30,max:65,step:5},
   {id:'mRatio',label:'端彎矩比 M₁／M₂（負＝單曲率）',unit:'',min:-1,max:1,step:.1,digits:1},
   {id:'betaDns',label:'持續軸載重比 βdns',unit:'',min:0,max:1,step:.1,digits:1}
  ],
  presets:[
   {label:'短柱（雙曲率）',values:{h:45,klu:360,betaDns:.6,mRatio:.8,codeYear:112,Pu:150}},
   {label:'長細柱（112 年）',values:{h:40,klu:480,betaDns:.6,mRatio:-.6,codeYear:112,Pu:180}},
   {label:'同條件改用 100 年 Ec',values:{h:40,klu:480,betaDns:.6,mRatio:-.6,codeYear:100,Pu:180}},
   {label:'接近 0.75 Pc',values:{h:35,klu:540,betaDns:.8,mRatio:-1,codeYear:112,Pu:120}}
  ],
  formulas:['δ＝Cm/(1−Pu/(0.75Pc))','Pc＝π²(EI)eff/(klu)²'],
  basis:'無側移方柱，(EI)eff＝0.4EcIg/(1＋βdns)，f′c＝280 kgf/cm²（假設值）。彎矩比採 112 年版符號：單曲率為負。側撓放大顯示。'
 },
 {
  id:'rc-mphi',topic:'reinforced-concrete',short:'梁的彎矩與曲率',title:'RC 梁：從開裂、降伏到壓碎',
  subtitle:'逐步加大曲率，看裂縫往上延伸、中性軸上移，以及鋼筋量如何決定延展性。',
  relatedDay:2,icon:'M4 28V4M4 28h40M4 28l5-10 9-9q12-3 24-3M20 28v-5M28 28v-7M36 28v-5',play:'run',motion:'曲率由零加到混凝土壓碎',main:'load',
  defaults:{load:60,As:25,Asp:5,fc:280,fy:4200},
  controls:[
   {id:'load',label:'加載進度（曲率 κ／κu）',unit:'%',min:0,max:100,step:.5},
   {id:'As',label:'拉力鋼筋 As',unit:'cm²',min:3,max:90,step:1},
   {id:'Asp',label:'壓力鋼筋 A′s',unit:'cm²',min:0,max:40,step:1},
   {id:'fc',label:'混凝土強度 f′c',unit:'kgf/cm²',min:210,max:420,step:70},
   {id:'fy',label:'鋼筋降伏強度 fy',unit:'kgf/cm²',min:2800,max:4900,step:700}
  ],
  presets:[
   {label:'適量配筋',values:{load:60,As:25,Asp:5,fc:280,fy:4200}},
   {label:'配筋過少',values:{load:40,As:3,Asp:0,fc:280,fy:4200}},
   {label:'配筋過多（無預警）',values:{load:100,As:85,Asp:0,fc:280,fy:4200}},
   {label:'加壓力鋼筋改善',values:{load:100,As:60,Asp:35,fc:280,fy:4200}}
  ],
  formulas:['κ＝εc/c','μ＝κu/κy'],
  basis:'斷面 40×60 cm、有效深度 53.5 cm（假設值）。混凝土採拋物線接平台（ε₀＝0.002、εcu＝0.003），開裂後不計混凝土拉力；規範 Mn 另以等值矩形壓力塊計算。'
 },
 {
  id:'steel-ltb',topic:'steel-structures',short:'梁側扭挫屈',title:'H 型鋼梁側扭挫屈：Lb 與 Cb',
  subtitle:'立體圖顯示受壓翼板側移並扭轉；側撐越疏，強度越低。',
  relatedDay:11,icon:'M4 24q20-14 40-4M4 14q20-14 40-4M4 14v10M44 10v10M22 7l3 9',play:'time',motion:'挫屈形狀往復擺動（變形放大）',
  defaults:{Lb:450,Cb:1,Fy:3.5,section:'H500x200'},
  controls:[
   {id:'Lb',label:'無支撐長度 Lb',unit:'cm',min:100,max:1200,step:10},
   {id:'Cb',label:'彎矩梯度係數 Cb',unit:'',min:1,max:2.3,step:.05,digits:2},
   {id:'Fy',label:'降伏應力 Fy',unit:'tf/cm²',min:2.5,max:4.2,step:.1,digits:1},
   {id:'section',label:'斷面',options:sections}
  ],
  presets:[
   {label:'塑性區（Lb ≤ Lp）',values:{section:'H500x200',Fy:3.5,Cb:1,Lb:150}},
   {label:'非彈性挫屈',values:{section:'H500x200',Fy:3.5,Cb:1,Lb:420}},
   {label:'提高 Cb 到 Mp 上限',values:{section:'H500x200',Fy:3.5,Cb:1.67,Lb:420}},
   {label:'彈性挫屈（Lb ＞ Lr）',values:{section:'H500x200',Fy:3.5,Cb:1,Lb:850}}
  ],
  formulas:['Lp＝1.76ry√(E/Fy)','Mp＝FyZx'],
  basis:'採 AISC 360 的 Lp、Lr 公式；國內極限設計法的 Lp、Lr 寫法不同，作答時依題目給定的公式。E＝2040 tf/cm²，φb＝0.9。'
 },
 {
  id:'steel-column',topic:'steel-structures',short:'壓桿挫屈與 K 值',title:'鋼柱挫屈：端部束制與柱強度曲線',
  subtitle:'換端部條件，看挫屈形狀、反曲點間距和強度怎麼跟著變。',
  relatedDay:6,icon:'M16 29q16-12 0-24M10 29h12M10 5h12M16 1v3M34 29V5M30 9h8M30 25h8',play:'time',motion:'挫屈形狀往復擺動（變形放大）',
  defaults:{L:5,end:'pinned',Fy:2.5,section:'H400x200'},
  controls:[
   {id:'L',label:'柱長 L',unit:'m',min:1,max:12,step:.1,digits:1},
   {id:'end',label:'端部條件',options:Object.entries(COLUMN_ENDS).map(([k,v])=>[k,v.name])},
   {id:'Fy',label:'降伏應力 Fy',unit:'tf/cm²',min:2.5,max:4.2,step:.1,digits:1},
   {id:'section',label:'斷面',options:sections}
  ],
  presets:[
   {label:'兩端鉸接 5 m',values:{L:5,end:'pinned',Fy:2.5,section:'H400x200'}},
   {label:'改為兩端固定',values:{L:5,end:'fixed',Fy:2.5,section:'H400x200'}},
   {label:'懸臂柱',values:{L:3.5,end:'cantilever',Fy:2.5,section:'H400x200'}},
   {label:'細長柱換高強度鋼',values:{L:8,end:'pinned',Fy:3.5,section:'H400x200'}}
  ],
  formulas:['λc＝(KL/r)√(Fy/E)/π','Fe＝π²E/(KL/r)²'],
  basis:'弱軸撓曲挫屈，採國內極限設計法柱公式，φc＝0.85。K 取設計建議值，挫屈形狀與反曲點依理想支承。未檢核局部挫屈。'
 },
 {
  id:'steel-bolts',topic:'steel-structures',short:'螺栓群偏心剪力',title:'螺栓群偏心剪力：向量疊加',
  subtitle:'每支螺栓同時承受直接剪力與扭轉剪力，兩個向量相加後找出最不利的那一支。',
  relatedDay:18,icon:'M8 4h20v26H8zM14 10h.1M22 10h.1M14 24h.1M22 24h.1M28 17h14v10M39 24l3 4 3-4',play:'time',motion:'接合板繞瞬心轉動，各螺栓受力同步增減（轉角放大）',
  defaults:{e:15,P:20,rows:3,pitch:8,gage:10,cap:10},
  controls:[
   {id:'e',label:'偏心距 e',unit:'cm',min:0,max:40,step:.5,digits:1},
   {id:'P',label:'載重 P',unit:'tf',min:5,max:60,step:1},
   {id:'rows',label:'螺栓列數（每列 2 支）',unit:'列',min:2,max:5,step:1},
   {id:'pitch',label:'縱向間距 p',unit:'cm',min:6,max:10,step:1},
   {id:'gage',label:'橫向間距 g',unit:'cm',min:8,max:16,step:1},
   {id:'cap',label:'單支設計剪力強度',unit:'tf',min:4,max:30,step:1}
  ],
  presets:[
   {label:'無偏心',values:{e:0,P:20,rows:3,pitch:8,gage:10,cap:10}},
   {label:'偏心 15 cm',values:{e:15,P:20,rows:3,pitch:8,gage:10,cap:10}},
   {label:'偏心過大',values:{e:30,P:20,rows:3,pitch:8,gage:10,cap:10}},
   {label:'增加為 5 列',values:{e:30,P:20,rows:5,pitch:8,gage:10,cap:10}}
  ],
  formulas:['Rx＝Pey/Σr²','Ry＝P/n＋Pex/Σr²'],
  basis:'彈性向量法、螺栓相同、接合板視為剛體。單支設計剪力強度為假設值，請依題目的螺栓等級與剪力面數調整。'
 },
 {
  id:'dyn-resonance',topic:'structural-dynamics',short:'共振與隔震',title:'共振放大 Rd 與傳遞率 TR',
  subtitle:'地盤持續搖動，比較地盤與上部質量的振幅；頻率比超過 √2 才有隔震效果。',
  relatedDay:5,icon:'M2 28h44M4 26q12-2 16-20 4 18 26 19',play:'time',motion:'地盤諧和振動與結構穩態反應（播放速度經調整）',
  defaults:{r:1,zeta:5},
  controls:[
   {id:'r',label:'頻率比 r＝ω／ωn',unit:'',min:.05,max:3.5,step:.05,digits:2},
   {id:'zeta',label:'阻尼比 ζ',unit:'%',min:1,max:30,step:.5,digits:1}
  ],
  presets:[
   {label:'準靜態（r＝0.3）',values:{r:.3,zeta:5}},
   {label:'共振（r＝1）',values:{r:1,zeta:5}},
   {label:'隔震區（r＝2.5）',values:{r:2.5,zeta:5}},
   {label:'隔震區加高阻尼',values:{r:2.5,zeta:25}}
  ],
  formulas:['Rd＝1/√((1−r²)²＋(2ζr)²)','TR＝√(1＋(2ζr)²)/√((1−r²)²＋(2ζr)²)'],
  basis:'線性單自由度、穩態反應，不含起始暫態。實景圖為質量的絕對位移（對應 TR）；時間已放慢，自振週期以 1.6 秒顯示。'
 },
 {
  id:'dyn-free',topic:'structural-dynamics',short:'自由振動與阻尼',title:'自由振動：阻尼與對數遞減',
  subtitle:'推開後放手，看振幅怎麼衰減、能量被阻尼消耗，以及臨界阻尼為什麼不再來回。',
  relatedDay:4,icon:'M2 16h44M2 6q5 0 8 10t8 5 7-9 7 2 7 2 7 0',play:'time',motion:'放手後的自由振動，每 8 個週期重播（播放速度經調整）',
  defaults:{zeta:5,T:1,u0:4,v0:0},
  controls:[
   {id:'zeta',label:'阻尼比 ζ',unit:'%',min:0,max:150,step:1},
   {id:'T',label:'自振週期 Tn',unit:'s',min:.2,max:3,step:.1,digits:1},
   {id:'u0',label:'初始位移 u₀',unit:'cm',min:1,max:10,step:.5,digits:1},
   {id:'v0',label:'初始速度 v₀',unit:'cm/s',min:0,max:60,step:5}
  ],
  presets:[
   {label:'無阻尼',values:{zeta:0,T:1,u0:4,v0:0}},
   {label:'一般 RC 構造（5%）',values:{zeta:5,T:1,u0:4,v0:0}},
   {label:'高阻尼（20%）',values:{zeta:20,T:1,u0:4,v0:0}},
   {label:'臨界阻尼（100%）',values:{zeta:100,T:1,u0:4,v0:0}}
  ],
  formulas:['δ＝2πζ/√(1−ζ²)','ωD＝ωn√(1−ζ²)'],
  basis:'線性單自由度、黏性阻尼、無外力。能量以放手瞬間的總能量為 100%。動畫每輪約 14 秒。'
 },
 {
  id:'dyn-modes',topic:'structural-dynamics',short:'兩層屋架振態',title:'兩層剪力屋架：振態與疊加',
  subtitle:'切換第一、第二振態與疊加反應，調整上下層勁度比，看週期和有效質量改變。',
  relatedDay:9,icon:'M10 30q2-12 6-14t2-14M34 30q8-8 4-14t-6-14M10 16h26M14 2h20',play:'time',motion:'依選定振態自由振動（播放速度經調整）',
  defaults:{rk:1,mode:1,rm:1,W1:100,k1:100},
  controls:[
   {id:'rk',label:'勁度比 k₂／k₁',unit:'',min:.1,max:3,step:.05,digits:2},
   {id:'mode',label:'顯示',options:[[1,'第一振態'],[2,'第二振態'],[3,'兩振態疊加']]},
   {id:'rm',label:'質量比 m₂／m₁',unit:'',min:.2,max:2,step:.1,digits:1},
   {id:'W1',label:'一樓重量 W₁',unit:'tf',min:20,max:300,step:10},
   {id:'k1',label:'一樓側向勁度 k₁',unit:'tf/cm',min:20,max:300,step:10}
  ],
  presets:[
   {label:'等質量等勁度',values:{rk:1,rm:1,mode:1,W1:100,k1:100}},
   {label:'第二振態',values:{rk:1,rm:1,mode:2,W1:100,k1:100}},
   {label:'頂層輕又軟（甩動）',values:{rk:.1,rm:.2,mode:1,W1:100,k1:100}},
   {label:'兩振態疊加',values:{rk:1,rm:1,mode:3,W1:100,k1:100}}
  ],
  formulas:['Γ＝Σmφ/Σmφ²','M*＝(Σmφ)²/Σmφ²'],
  basis:'樓板剛性、質量集中於樓層、無阻尼；振態以屋頂位移為 1 正規化，g＝981 cm/s²。時間已放慢，第一週期以 2.4 秒顯示。'
 },
 {
  id:'soil-rankine',topic:'soil-foundations',short:'擋土牆與地下水',title:'擋土牆主動土壓力與地下水位',
  subtitle:'水位上升時土壓變小、水壓變大，總推力反而增加很多。',
  relatedDay:19,icon:'M14 4v24M8 28h18M14 4l8 24M26 10h20M26 18h20M26 26h20',play:'sweep',motion:'地下水位往復升降',main:'zw',
  defaults:{zw:3,phi:30,c:0,q:1,H:6},
  controls:[
   {id:'zw',label:'地下水位深度 zw',unit:'m',min:0,max:6,step:.1,digits:1},
   {id:'phi',label:'內摩擦角 φ′',unit:'°',min:20,max:42,step:1},
   {id:'c',label:'凝聚力 c′',unit:'tf/m²',min:0,max:2.5,step:.1,digits:1},
   {id:'q',label:'地表超載 q',unit:'tf/m²',min:0,max:4,step:.2,digits:1},
   {id:'H',label:'牆高 H',unit:'m',min:3,max:9,step:.5,digits:1}
  ],
  presets:[
   {label:'無地下水',values:{H:6,phi:30,c:0,zw:6,q:1}},
   {label:'水位在半高',values:{H:6,phi:30,c:0,zw:3,q:1}},
   {label:'滿水位（排水阻塞）',values:{H:6,phi:30,c:0,zw:0,q:1}},
   {label:'黏性土張力裂縫',values:{H:6,phi:24,c:1.5,zw:6,q:0}}
  ],
  formulas:['Ka＝tan²(45°−φ/2)','σa＝Kaσv−2c√Ka'],
  basis:'Rankine 主動土壓、牆背垂直光滑、地表水平。水位上 γ＝1.8、水位下 γsat＝2.0、γw＝1.0 tf/m³（假設值）；張力區不計拉力，也不計裂縫積水。'
 },
 {
  id:'soil-consol',topic:'soil-foundations',short:'單向度壓密',title:'黏土壓密：孔隙水壓消散與沉陷',
  subtitle:'加載瞬間由水承擔全部載重，水慢慢排出後才轉給土粒，地表隨之下沉。',
  relatedDay:10,icon:'M4 6h40M4 28h40M10 6q26 11 0 22M10 6q12 11 0 22M34 24V12M31 15l3-3 3 3',play:'run',motion:'時間由加載瞬間走到接近完成；越藍表示水壓越高，管內水位是剩餘水壓的比例',main:'t',
  defaults:{t:1,drain:2,H:6,cv:2,q:10,mv:.004},
  controls:[
   {id:'t',label:'經過時間 t',unit:'年',min:0,max:5.4,step:.01,digits:2},
   {id:'drain',label:'排水條件',options:[[2,'上下雙向'],[1,'只有上方']]},
   {id:'H',label:'黏土層厚 H',unit:'m',min:2,max:12,step:.5,digits:1},
   {id:'cv',label:'壓密係數 cv',unit:'m²/年',min:.5,max:10,step:.5,digits:1},
   {id:'q',label:'載重增量 Δσ',unit:'tf/m²',min:2,max:20,step:1},
   {id:'mv',label:'體積壓縮係數 mv',unit:'m²/tf',min:.001,max:.01,step:.001,digits:3}
  ],
  presets:[
   {label:'加載不久',values:{t:.1,drain:2,H:6,cv:2,q:10,mv:.004}},
   {label:'U＝50%',values:{t:.89,drain:2,H:6,cv:2,q:10,mv:.004}},
   {label:'U＝90%',values:{t:3.82,drain:2,H:6,cv:2,q:10,mv:.004}},
   {label:'同時間改單向排水',values:{t:3.82,drain:1,H:6,cv:2,q:10,mv:.004}}
  ],
  formulas:['Tv＝cvt/Hdr²','S＝mvΔσH'],
  basis:'Terzaghi 單向度壓密，初始超額孔隙水壓沿深度均勻，Hdr 為最長排水路徑，cv 與 mv 視為常數。沉陷放大顯示。'
 },
 {
  id:'soil-mohr',topic:'soil-foundations',short:'三軸試驗與莫爾圓',title:'三軸試驗：莫爾圓與破壞包絡線',
  subtitle:'逐步加大軸差應力，直到有效應力圓碰到包絡線；不排水時整個圓會左移。',
  relatedDay:12,icon:'M2 28h44M2 24l40-20M12 28a11 11 0 0 1 22 0M34 28h8',play:'run',motion:'軸差應力由零加到破壞',main:'load',
  defaults:{load:60,A:0,s3:10,phi:30,c:0},
  controls:[
   {id:'load',label:'加載進度（占破壞軸差應力）',unit:'%',min:0,max:100,step:.5},
   {id:'A',label:'孔隙水壓係數 A（0＝排水）',unit:'',min:0,max:1,step:.1,digits:1},
   {id:'s3',label:'圍壓 σ₃',unit:'tf/m²',min:4,max:40,step:1},
   {id:'phi',label:'內摩擦角 φ′',unit:'°',min:15,max:42,step:1},
   {id:'c',label:'凝聚力 c′',unit:'tf/m²',min:0,max:6,step:.5,digits:1}
  ],
  presets:[
   {label:'排水破壞',values:{load:100,A:0,s3:10,phi:30,c:0}},
   {label:'不排水（A＝0.8）',values:{load:100,A:.8,s3:10,phi:30,c:0}},
   {label:'提高圍壓',values:{load:100,A:0,s3:25,phi:30,c:0}},
   {label:'有凝聚力',values:{load:100,A:0,s3:10,phi:22,c:4}}
  ],
  formulas:['σ₁＝σ₃Kp＋2c√Kp','θf＝45°＋φ/2'],
  basis:'三軸壓縮、Mohr–Coulomb 破壞準則、飽和土（B＝1）；孔隙水壓 u＝A·Δσd，A 在加載中視為常數。'
 }
]
.concat(EXAM_MODULES).map(m=>({...m,exams:LAB_EXAMS[m.id].map(([year,no])=>({year,no,id:`past-${m.topic}-${year}-${no}`})),subject:LAB_TOPICS.find(([id])=>id===m.topic)[1],main:m.main??m.controls[0].id}));
