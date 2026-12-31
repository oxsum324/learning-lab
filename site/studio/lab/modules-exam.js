// Experiments chosen from the past papers: topics asked often, or hard to picture.
import {STEEL_SECTIONS} from '../mechanics-models.js?v=0.73.0';
import {MOMENT_SHAPES,PLATE_STEELS,WELD_SHAPES} from './exam-steel.js?v=0.73.0';
import {PULSES} from './exam-dynamics.js?v=0.73.0';

const sections=Object.entries(STEEL_SECTIONS).map(([k,v])=>[k,v.name]),SA='structural-analysis',RC='reinforced-concrete',ST='steel-structures',DY='structural-dynamics',SO='soil-foundations';

// Past questions that use the idea of each experiment, as [year, question].
export const LAB_EXAMS={
 'sa-beam':[[108,3],[111,1],[112,1]],'sa-influence':[[105,2],[107,4],[110,3]],'sa-portal':[[106,3],[110,2],[114,1]],
 'rc-pm':[[108,2],[110,2],[113,3],[115,2]],'rc-slender':[[105,3]],'rc-mphi':[[111,4],[112,1]],
 'steel-ltb':[[105,4],[114,1],[114,3],[115,3]],'steel-column':[[105,3],[112,2],[115,2]],'steel-bolts':[[106,2],[109,4],[110,4]],
 'dyn-resonance':[[109,1],[110,4],[115,1]],'dyn-free':[[106,1],[108,2]],'dyn-modes':[[105,1],[108,2],[114,2],[115,2]],
 'soil-rankine':[[107,4],[109,2],[115,4]],'soil-consol':[[107,1],[108,2],[110,2],[114,1]],'soil-mohr':[[107,2],[113,1],[114,2]],
 'sa-spring':[[106,2],[110,1],[111,1],[115,1]],'sa-hinge':[[109,3],[114,2],[115,2]],'sa-uneven':[[106,3],[114,1],[115,4]],'sa-brace':[[105,4],[108,1],[112,2],[113,2]],
 'rc-prestress':[[109,4],[110,4],[113,4],[114,4]],'rc-tbeam':[[109,1],[110,1],[112,2],[113,1]],'rc-capacity':[[105,2],[114,2]],'rc-footing':[[106,3],[109,3],[114,1]],
 'steel-plastic':[[109,2],[114,4]],'steel-beamcol':[[108,3],[109,3],[111,1],[115,3]],'steel-block':[[110,2],[114,2],[115,1]],'steel-frame':[[107,2],[112,1],[115,2]],'steel-weld':[[106,4],[107,3],[110,4]],
 'dyn-pulse':[[105,1],[110,2]],'dyn-combine':[[105,4],[109,2],[109,3]],'dyn-ductility':[[108,3],[109,4],[113,3],[114,4]],'dyn-pendulum':[[105,5],[107,4],[112,3]],
 'soil-seepage':[[106,4],[109,2],[110,1]],'soil-elogp':[[105,1],[112,1],[113,3]],'soil-wall':[[105,3],[107,4],[114,3],[115,4]],'soil-pile':[[110,3],[112,3],[113,4]],'soil-compaction':[[105,2],[106,1],[108,3],[111,1]]
};

export const EXAM_MODULES=[
 {
  id:'sa-spring',topic:SA,short:'彈簧支承與贅力',title:'力法：拆掉彈簧支承，再補回來',
  subtitle:'先讓自由端自由下垂，再用反力推回去。彈簧越硬，反力越接近滾支承。',
  relatedDay:16,icon:'M4 6v20M4 12h32M36 12l-4 3 8 2-8 3 8 2-4 3v3M28 29h16',play:'time',motion:'依序示範：拆掉、補力、最後位置（變形放大）',
  defaults:{kappa:3,q:20,L:6,gap:0},
  controls:[{id:'kappa',label:'勁度比 κ＝kL³／3EI',unit:'',min:.1,max:20,step:.1,digits:1},{id:'q',label:'均佈載重 q',unit:'kN/m',min:5,max:40,step:1},{id:'L',label:'梁長 L',unit:'m',min:4,max:8,step:.5},{id:'gap',label:'彈簧與梁的間隙',unit:'mm',min:0,max:40,step:1}],
  presets:[{label:'軟彈簧',values:{kappa:.3,q:20,L:6,gap:0}},{label:'硬彈簧（接近滾支承）',values:{kappa:18,q:20,L:6,gap:0}},{label:'有 15 mm 間隙',values:{kappa:3,q:20,L:6,gap:15}},{label:'間隙太大，碰不到',values:{kappa:3,q:10,L:5,gap:30}}],
  formulas:['δ₀＝qL⁴/(8EI)','R＝δ₀/(L³/(3EI)＋1/k)'],
  basis:'左端固定、右端下方有直線彈簧，只能受壓。EI＝80,000 kN·m²（假設值），不計剪力變形。公式為沒有間隙的情形。'
 },
 {
  id:'sa-hinge',topic:SA,short:'內鉸梁影響線',title:'Müller-Breslau：放鬆一個束制，畫出影響線',
  subtitle:'選一個反應，放鬆它的束制並給 1 單位位移，梁的形狀就是影響線。',
  relatedDay:24,icon:'M2 14h20M28 14h18M25 14a2.5 2.5 0 1 0 .1 0M4 14l-3 6h6zM18 14l-3 6h6zM44 14l-3 6h6z',play:'sweep',motion:'單位載重來回移動，下方是放鬆束制後的位移形狀',main:'x',
  defaults:{x:6,hinge:1,want:'MB',a:2.5,L:10},
  controls:[{id:'x',label:'單位載重位置 x',unit:'m',min:0,max:24,step:.1,digits:1},{id:'want',label:'要畫的反應',options:[['MB','支承彎矩 MB'],['RA','反力 RA'],['RB','反力 RB'],['MD','左跨中央彎矩 MD']]},{id:'hinge',label:'右跨內鉸',options:[[1,'有內鉸（靜定）'],[0,'無內鉸（超靜定）']]},{id:'a',label:'內鉸離 B 支承',unit:'m',min:1,max:4,step:.5},{id:'L',label:'單跨跨度 L',unit:'m',min:6,max:12,step:1}],
  presets:[{label:'MB：載重在內鉸',values:{x:12.5,want:'MB',hinge:1,a:2.5,L:10}},{label:'RB：縱距超過 1',values:{x:12.5,want:'RB',hinge:1,a:2.5,L:10}},{label:'MD：左跨中央',values:{x:5,want:'MD',hinge:1,a:2.5,L:10}},{label:'拿掉內鉸，變成曲線',values:{x:14,want:'MB',hinge:0,a:2.5,L:10}}],
  formulas:['MB＝−a','RB＝1＋a/L'],
  basis:'兩等跨梁，A、B、C 三個支承，EI 相同。彎矩以下緣受拉為正。公式是單位載重壓在內鉸時的縱距，a 是內鉸到 B 的距離。'
 },
 {
  id:'sa-uneven',topic:SA,short:'不等高門架',title:'不等高門架：短柱分到多少側力',
  subtitle:'兩柱頂位移相同，柱越短越硬。改變右柱高度，看剪力往哪一根柱集中。',
  relatedDay:22,icon:'M8 29V7h30v13M4 29h8M34 20h8M1 7h5M4 4l3 3-3 3',play:'sweep',motion:'側移與彎矩圖（側移放大）',main:'h2',
  defaults:{h2:2.5,gamma:2,base:1,H:60},
  controls:[{id:'h2',label:'右柱高 h₂',unit:'m',min:1.5,max:6,step:.05,digits:2},{id:'base',label:'右柱底',options:[[1,'固定'],[0,'鉸接']]},{id:'gamma',label:'梁柱線勁度比',unit:'倍',min:.2,max:8,step:.1,digits:1},{id:'H',label:'側力 H',unit:'kN',min:20,max:120,step:5}],
  presets:[{label:'兩柱等高',values:{h2:4,base:1,gamma:2,H:60}},{label:'短柱效應',values:{h2:2,base:1,gamma:2,H:60}},{label:'短柱底改鉸接',values:{h2:2,base:0,gamma:2,H:60}},{label:'梁很軟',values:{h2:2.5,base:1,gamma:.2,H:60}}],
  formulas:['k＝12EI/h³','k＝3EI/h³'],
  basis:'左柱高 4 m、底部固定；梁跨 6 m；兩柱 EI＝30,000 kN·m²（假設值），不計軸向變形。線勁度比以左柱為準。公式依序是梁無限剛時底部固定、鉸接的柱側向勁度。'
 },
 {
  id:'sa-brace',topic:SA,short:'交叉斜撐桁架',title:'交叉斜桿桁架：多餘力、製造誤差與挫屈',
  subtitle:'兩支斜桿一拉一壓共同抵抗側力。受壓那支挫屈退出後，結構變成靜定。',
  relatedDay:26,icon:'M8 28V6h32v22M8 28L40 6M8 6l32 22M1 6h5M4 3l3 3-3 3',play:'run',motion:'側力逐漸增加，紅色受壓、藍色受拉（側移放大）',main:'H',
  defaults:{H:80,fit:0,Pcr:80,ratio:2},
  controls:[{id:'H',label:'側力 H',unit:'kN',min:0,max:200,step:1,digits:0},{id:'fit',label:'斜桿 AD 做短的量',unit:'mm',min:0,max:4,step:.5,digits:1},{id:'Pcr',label:'斜桿挫屈載重',unit:'kN',min:0,max:260,step:10},{id:'ratio',label:'柱、橫桿面積／斜桿面積',unit:'倍',min:1,max:6,step:.5,digits:1}],
  presets:[{label:'兩支斜桿都有效',values:{H:80,fit:0,Pcr:260,ratio:2}},{label:'受壓斜桿已挫屈',values:{H:150,fit:0,Pcr:60,ratio:2}},{label:'只能受拉的細桿',values:{H:100,fit:0,Pcr:0,ratio:2}},{label:'AD 做短 2 mm',values:{H:0,fit:2,Pcr:120,ratio:2}}],
  formulas:['X＝−Δ₀/δ₁','N＝N₀＋X·n'],
  basis:'寬 4 m、高 3 m，A、B 鉸支。斜桿面積 10 cm²、E＝200 GPa、降伏拉力 250 kN（假設值）。壓桿挫屈後視為不受力，張桿到降伏為止。'
 },
 {
  id:'rc-prestress',topic:RC,short:'預力可行範圍',title:'預力梁：P 與 e 要落在哪裡',
  subtitle:'傳遞時怕頂面拉裂、底面壓壞；使用時怕底面拉裂。四條限制圍出可行範圍。',
  relatedDay:21,icon:'M3 10h42v14H3zM3 13Q24 27 45 13',play:'sweep',motion:'傳遞與使用兩個階段輪流出現（變形放大）',main:'P',
  defaults:{P:150,e:24,w:2.5,L:12,loss:20},
  controls:[{id:'P',label:'初始預力 P',unit:'tf',min:65,max:300,step:1,digits:0},{id:'e',label:'偏心距 e',unit:'cm',min:0,max:32,step:1},{id:'w',label:'外加使用載重',unit:'tf/m',min:0,max:4,step:.1,digits:1},{id:'L',label:'跨度 L',unit:'m',min:8,max:16,step:.5},{id:'loss',label:'預力損失',unit:'%',min:10,max:30,step:1}],
  presets:[{label:'四項都符合',values:{P:150,e:24,w:2.5,L:12,loss:20}},{label:'預力不足，底面拉裂',values:{P:80,e:24,w:2.5,L:12,loss:20}},{label:'預力太大，頂面拉裂',values:{P:260,e:30,w:2.5,L:12,loss:20}},{label:'同心預力（e＝0）',values:{P:260,e:0,w:1.5,L:12,loss:20}}],
  formulas:['f＝P/A±P·e/S∓M/S','P＝1000/y'],
  basis:'矩形斷面 40×80 cm 的跨中，f′c＝350、f′ci＝280 kgf/cm²（假設值），單位重 2.4 tf/m³。容許值：傳遞壓 0.60f′ci、拉 0.8√f′ci；使用壓 0.60f′c（總載重）、拉 2√f′c。持續載重 0.45f′c 要另外檢核。'
 },
 {
  id:'rc-tbeam',topic:RC,short:'T 梁壓力塊',title:'T 梁：壓力塊何時跨入腹板',
  subtitle:'鋼筋越多，壓力塊越深。一超過翼板厚度，壓力就要分成翼板和腹板兩塊。',
  relatedDay:3,icon:'M6 6h36v8H29v14H19V14H6z',play:'sweep',motion:'壓力塊、應變與內力隨鋼筋量改變',main:'As',
  defaults:{As:50,bf:80,hf:12,bw:35,d:60,fc:280},
  controls:[{id:'As',label:'拉力鋼筋 As',unit:'cm²',min:10,max:140,step:.1,digits:1},{id:'bf',label:'翼板有效寬 bf',unit:'cm',min:60,max:160,step:5},{id:'hf',label:'翼板厚 hf',unit:'cm',min:8,max:20,step:1},{id:'bw',label:'腹板寬 bw',unit:'cm',min:25,max:50,step:5},{id:'d',label:'有效深度 d',unit:'cm',min:45,max:80,step:1},{id:'fc',label:'混凝土強度 f′c',unit:'kgf/cm²',min:210,max:420,step:35}],
  presets:[{label:'壓力塊在翼板內',values:{As:40,bf:100,hf:12,bw:35,d:60,fc:280}},{label:'剛好等於翼板厚',values:{As:54.4,bf:80,hf:12,bw:35,d:60,fc:280}},{label:'跨入腹板',values:{As:75,bf:80,hf:12,bw:35,d:60,fc:280}},{label:'鋼筋過多',values:{As:125,bf:80,hf:12,bw:35,d:60,fc:280}}],
  formulas:['Asf＝0.85f′c(bf−bw)hf/fy','a＝(As−Asf)fy/(0.85f′c·bw)'],
  basis:'正彎矩、單層拉力筋，不計壓力筋。fy＝4,200 kgf/cm²（假設值）。依 112 年規範，εt 達 εty＋0.003 才算拉力控制。翼板有效寬由使用者輸入，未檢核規範上限。'
 },
 {
  id:'rc-capacity',topic:RC,short:'耐震梁容量剪力',title:'耐震梁：用兩端 Mpr 算設計剪力',
  subtitle:'梁越短、主筋越多，地震引致的剪力越大。看 Vc 什麼時候要取零。',
  relatedDay:16,icon:'M6 4v24M42 4v24M6 12Q18 6 24 16T42 20M10 16a4 4 0 0 0 4-6M34 24a4 4 0 0 0 4-6',play:'time',motion:'地震左右來回，兩端輪流形成正負塑鉸（變形放大）',main:'ln',
  defaults:{ln:6,top:6,bottom:4,wu:3,legs:2},
  controls:[{id:'ln',label:'淨跨 ln',unit:'m',min:3,max:10,step:.25,digits:2},{id:'top',label:'頂層主筋 D25',unit:'支',min:3,max:9,step:1},{id:'bottom',label:'底層主筋 D25',unit:'支',min:2,max:8,step:1},{id:'wu',label:'地震組合的重力載重 wu',unit:'tf/m',min:0,max:12,step:.5},{id:'legs',label:'箍筋肢數（D13）',options:[[2,'2 肢'],[3,'3 肢'],[4,'4 肢']]}],
  presets:[{label:'一般跨度：強度控制間距',values:{ln:6,top:6,bottom:4,wu:3,legs:2}},{label:'短梁：剪力超過斷面上限',values:{ln:3,top:7,bottom:6,wu:3,legs:4}},{label:'長梁、重力大：Vc 可計入',values:{ln:10,top:4,bottom:3,wu:9,legs:4}},{label:'細部規定控制間距',values:{ln:8,top:4,bottom:3,wu:2,legs:4}}],
  formulas:['Ve＝(Mpr1＋Mpr2)/ln＋wu·ln/2','s＝Av·fy·d/Vs'],
  basis:'斷面 40×70 cm、d＝63 cm、f′c＝280、fy＝4,200 kgf/cm²（假設值）。Mpr 取 1.25fy、φ＝1.0，計入壓力筋。軸力視為很小。塑鉸區間距上限取 d/4、15 cm、6db 的最小值；剪力 φ＝0.75。'
 },
 {
  id:'rc-footing',topic:RC,short:'基腳穿孔剪力',title:'獨立基腳：穿孔與單向剪力誰控制',
  subtitle:'穿孔看離柱面 d/2 的一圈，單向看離柱面 d 的一整條。厚度增加，兩者都快速下降。',
  relatedDay:15,icon:'M19 3h10v13h15v9H4v-9h15zM14 25L19 16M34 25L29 16',play:'sweep',motion:'臨界斷面隨有效深度外移，強度不足時柱會沖下去',main:'d',
  defaults:{d:50,Pu:216,B:300,c1:40,fc:280,rho:.33},
  controls:[{id:'d',label:'有效深度 d',unit:'cm',min:25,max:90,step:.5,digits:1},{id:'Pu',label:'因數化柱軸力 Pu',unit:'tf',min:100,max:500,step:4},{id:'B',label:'方形基腳邊長 B',unit:'cm',min:200,max:450,step:10},{id:'c1',label:'柱長邊 c₁（短邊 40）',unit:'cm',min:40,max:160,step:5},{id:'rho',label:'撓曲鋼筋比 ρw',unit:'%',min:.2,max:1.5,step:.01,digits:2},{id:'fc',label:'混凝土強度 f′c',unit:'kgf/cm²',min:210,max:350,step:35}],
  presets:[{label:'Pu 216 tf、d 50 cm',values:{d:50,Pu:216,B:300,c1:40,fc:280,rho:.33}},{label:'穿孔剪力控制',values:{d:45,Pu:260,B:220,c1:40,fc:280,rho:1}},{label:'扁長柱：穿孔強度降低',values:{d:50,Pu:320,B:350,c1:160,fc:280,rho:.33}},{label:'大基腳：單向剪力控制',values:{d:50,Pu:260,B:450,c1:80,fc:210,rho:.25}}],
  formulas:['vc＝0.265(2＋40d/b₀)√f′c','vc＝0.53(1＋2/β)√f′c'],
  basis:'柱在中央、只受軸力，柱短邊 40 cm。φ＝0.75，淺基礎依規範 13.2.6.2 節取 λs＝1，內柱 αs＝40。單向剪力取 2.12(ρw)^(1/3)√f′c。未含彎矩、土壤承載力與最小鋼筋檢核。'
 },
 {
  id:'steel-plastic',topic:ST,short:'塑性鉸與崩塌',title:'塑性鉸逐一形成，直到變成機構',
  subtitle:'第一個塑性鉸不代表倒塌。彎矩會重新分配，直到塑性鉸夠多，梁才變成機構。',
  relatedDay:20,icon:'M4 8v14M44 8v14M4 14l16 9 24-9M20 23a2.5 2.5 0 1 0 .1 0M20 4v12M16 12l4 5 4-5',play:'run',motion:'載重逐漸增加，塑性鉸依序出現（變形放大）',main:'P',
  defaults:{P:12,ratio:.35,ends:2,L:8,section:'H400x200',Fy:2.5},
  controls:[{id:'P',label:'載重 P',unit:'tf',min:0,max:400,step:.1,digits:2},{id:'ratio',label:'載重位置 a／L',unit:'',min:.2,max:.8,step:.05,digits:2},{id:'ends',label:'支承',options:[[2,'兩端固定'],[1,'左固定、右滾支']]},{id:'L',label:'梁長 L',unit:'m',min:5,max:12,step:.5},{id:'section',label:'斷面',options:sections},{id:'Fy',label:'鋼材 Fy',options:[[2.5,'2.5 tf/cm²'],[3.5,'3.5 tf/cm²']]}],
  presets:[{label:'彈性階段',values:{P:15,ratio:.35,ends:2,L:8,section:'H400x200',Fy:2.5}},{label:'已形成一個塑性鉸',values:{P:32,ratio:.35,ends:2,L:8,section:'H400x200',Fy:2.5}},{label:'載重在中央，同時降伏',values:{P:30,ratio:.5,ends:2,L:8,section:'H400x200',Fy:2.5}},{label:'一端滾支，兩個鉸就倒',values:{P:24,ratio:.5,ends:1,L:8,section:'H400x200',Fy:2.5}}],
  formulas:['Pu＝2Mp·L/(a·b)','Mp＝Zx·Fy'],
  basis:'彈性完全塑性，塑性鉸集中在一點；側撐足夠、斷面為塑性設計斷面，不計軸力與剪力折減。載重可加到崩塌為止。公式為兩端固定的情形。'
 },
 {
  id:'steel-beamcol',topic:ST,short:'梁柱互制與二階效應',title:'梁柱：軸力把彎矩放大多少',
  subtitle:'軸力增加時，工作點不是直直往上，而是往右上彎，提早碰到互制線。',
  relatedDay:13,icon:'M12 28V4M12 28Q24 16 12 4M12 1v3M28 6h16M28 6l4 14 12 8',play:'sweep',motion:'虛線是一階彎曲，藍線是放大後（變形放大）',main:'Pu',
  defaults:{Pu:80,M0:20,L:6,Ly:3,Cm:1,section:'H400x200',Fy:3.5},
  controls:[{id:'Pu',label:'因數化軸力 Pu',unit:'tf',min:0,max:700,step:.5,digits:1},{id:'M0',label:'一階彎矩 M₀',unit:'tf·m',min:2,max:80,step:1},{id:'L',label:'強軸長度 L',unit:'m',min:3,max:12,step:.5},{id:'Ly',label:'弱軸側撐間距',unit:'m',min:1,max:12,step:.5},{id:'Cm',label:'彎矩分布',options:Object.entries(MOMENT_SHAPES).map(([k,v])=>[Number(k),v]).sort((a,b)=>b[0]-a[0])},{id:'section',label:'斷面',options:sections},{id:'Fy',label:'鋼材 Fy',options:[[2.5,'2.5 tf/cm²'],[3.5,'3.5 tf/cm²']]}],
  presets:[{label:'軸力小，彎矩為主',values:{Pu:25,M0:25,L:6,Ly:3,Cm:1,section:'H400x200',Fy:3.5}},{label:'軸力大，二階效應明顯',values:{Pu:110,M0:12,L:9,Ly:3,Cm:1,section:'H400x200',Fy:3.5}},{label:'兩端反向彎矩（不放大）',values:{Pu:110,M0:12,L:9,Ly:3,Cm:.2,section:'H400x200',Fy:3.5}},{label:'側撐不足',values:{Pu:35,M0:15,L:8,Ly:6,Cm:1,section:'H400x200',Fy:3.5}}],
  formulas:['B₁＝Cm/(1−Pu/Pe1)','Pu/(φcPn)＋(8/9)·Mu/(φbMn)≤1'],
  basis:'無側移構架，強軸彎曲，K＝1.0。φc＝0.85、φb＝0.90；Mn 含側扭挫屈（Cb＝1.0，採 AISC 360 的 Lp、Lr）。只算 P–δ，不含 P–Δ。第二式用於軸力比 0.2 以上。'
 },
 {
  id:'steel-block',topic:ST,short:'塊狀剪斷',title:'受拉接合：塊狀剪斷什麼時候控制',
  subtitle:'孔距太小，整塊鋼板會被撕出來。拉開孔距或增加螺栓，控制的破壞就換成斷面拉斷或降伏。',
  relatedDay:5,icon:'M4 5h40v22H4zM30 11a2 2 0 1 0 .1 0M38 11a2 2 0 1 0 .1 0M30 19a2 2 0 1 0 .1 0M38 19a2 2 0 1 0 .1 0M44 12H30v9h14',play:'sweep',motion:'紅色是最弱的撕裂塊，控制時會被拉出來',main:'s',
  defaults:{s:5.5,n:2,g:7,e1:3,e2:4,t:1.2,steel:'A36'},
  controls:[{id:'s',label:'螺栓孔距 s',unit:'cm',min:4.5,max:10,step:.1,digits:1},{id:'n',label:'每排螺栓數',unit:'支',min:2,max:5,step:1},{id:'g',label:'兩排間距 g',unit:'cm',min:5,max:14,step:.5,digits:1},{id:'e1',label:'端距',unit:'cm',min:3,max:7,step:.5,digits:1},{id:'e2',label:'邊距',unit:'cm',min:2.5,max:7,step:.5,digits:1},{id:'t',label:'板厚 t',unit:'cm',min:.8,max:2.5,step:.1,digits:1},{id:'steel',label:'鋼材（tf/cm²）',options:Object.entries(PLATE_STEELS).map(([k,v])=>[k,v[2]])}],
  presets:[{label:'每排兩支：塊狀剪斷',values:{s:5.5,n:2,g:7,e1:3,e2:4,t:1.2,steel:'A36'}},{label:'每排四支：淨斷面拉斷',values:{s:5.5,n:4,g:7,e1:3,e2:4,t:1.2,steel:'A36'}},{label:'邊距小：外緣撕開',values:{s:5,n:2,g:12,e1:4,e2:2.5,t:1.2,steel:'A36'}},{label:'高強度鋼',values:{s:6,n:3,g:7,e1:4,e2:4,t:1.2,steel:'A572'}}],
  formulas:['φRn＝0.75(0.6Fy·Agv＋Fu·Ant)','φRn＝0.75(0.6Fu·Anv＋Fy·Agt)'],
  basis:'兩排 M20 螺栓，淨面積孔徑取 2.3 cm（假設值），平板全寬受拉，有效淨面積 U＝1。Fu·Ant ≥ 0.6Fu·Anv 用第一式，否則用第二式，兩式都不超過 0.75(0.6Fu·Anv＋Fu·Ant)。未含螺栓強度。'
 },
 {
  id:'steel-frame',topic:ST,short:'構架柱有效長度',title:'構架柱：梁的勁度怎麼決定 K',
  subtitle:'可側移時 K 大於 1，梁越軟 K 越大。擋住側移，K 立刻降到 1 以下。',
  relatedDay:6,icon:'M10 28Q10 14 16 5h24Q34 14 34 28M5 28h10M29 28h10',play:'sweep',motion:'構架以挫屈形狀來回擺動（變形放大）',main:'beta',
  defaults:{beta:1,sway:1,base:0,beams:1,L:5},
  controls:[{id:'beta',label:'梁線勁度／柱線勁度',unit:'倍',min:.1,max:4,step:.01,digits:2},{id:'sway',label:'側移',options:[[1,'可側移'],[0,'無側移']]},{id:'base',label:'柱底',options:[[0,'鉸接（G＝10）'],[1,'固接（G＝1）']]},{id:'beams',label:'柱頂接幾根梁',options:[[1,'一根（邊柱）'],[2,'兩根（中柱）']]},{id:'L',label:'柱長 L',unit:'m',min:3,max:9,step:.5}],
  presets:[{label:'可側移、鉸接柱底',values:{beta:1,sway:1,base:0,beams:1,L:5}},{label:'改成固接柱底',values:{beta:1,sway:1,base:1,beams:1,L:5}},{label:'加斜撐擋側移',values:{beta:1,sway:0,base:0,beams:1,L:5}},{label:'梁很軟',values:{beta:.2,sway:1,base:0,beams:1,L:5}}],
  formulas:['G＝Σ(Ic/Lc)/Σ(Ig/Lg)','K＝√((1.6GA·GB＋4(GA＋GB)＋7.5)/(GA＋GB＋7.5))'],
  basis:'單層構架，柱 H 400×200×8×13、Fy＝2.5 tf/cm²（假設值），繞強軸挫屈，弱軸視為有足夠側撐。K 由列線圖的原方程式求解；第二式是可側移構架的近似式。'
 },
 {
  id:'steel-weld',topic:ST,short:'偏心銲道群',title:'偏心銲道群：哪個端點最危險',
  subtitle:'載重離銲道越遠，扭矩越大。離形心最遠、又跟直接剪力同方向的端點最先壞。',
  relatedDay:18,icon:'M10 6h12M10 6v20M10 26h12M10 6h30v8L22 26M36 2v8M33 7l3 4 3-4',play:'sweep',motion:'箭頭是各端點的單位力，紅色最大',main:'ex',
  defaults:{ex:15,P:12,b:10,d:20,a:8,layout:'C'},
  controls:[{id:'ex',label:'載重離銲道右端',unit:'cm',min:0,max:40,step:.5,digits:1},{id:'layout',label:'銲道配置',options:Object.entries(WELD_SHAPES)},{id:'P',label:'因數化載重 P',unit:'tf',min:2,max:30,step:1},{id:'b',label:'水平長度 b',unit:'cm',min:5,max:20,step:1},{id:'d',label:'垂直高度 d',unit:'cm',min:12,max:40,step:1},{id:'a',label:'銲腳尺寸',unit:'mm',min:5,max:14,step:1}],
  presets:[{label:'三邊銲',values:{ex:15,P:12,b:10,d:20,a:8,layout:'C'}},{label:'只銲上下兩邊',values:{ex:15,P:12,b:10,d:20,a:8,layout:'H'}},{label:'只銲左右兩邊',values:{ex:15,P:12,b:10,d:20,a:8,layout:'V'}},{label:'偏心加大到 35 cm',values:{ex:35,P:12,b:10,d:20,a:8,layout:'C'}}],
  formulas:['x̄＝b²/(2b＋d)','f＝√((T·y/Ip)²＋(P/Lw＋T·x/Ip)²)'],
  basis:'彈性向量法，銲道當成單位喉厚的線，載重垂直向下。E70 銲條 FEXX＝4.9 tf/cm²（假設值），設計強度 0.75×0.6FEXX×0.707a，不計角度增強，未檢核母材。形心公式為三邊銲的情形。'
 },
 {
  id:'dyn-pulse',topic:DY,short:'脈衝反應與震譜',title:'脈衝外力：最大位移發生在力結束前還是後',
  subtitle:'脈衝歷時和週期的比值決定一切。很短時只看衝量，很長時才看波形。',
  relatedDay:6,icon:'M2 24h8Q16 2 22 24q4 8 8 0t8 0 8 0',play:'sweep',motion:'外力作用後轉為自由振動，橘線是最大位移',main:'ratio',
  defaults:{ratio:.5,kind:'sine',T:.6,p0:100},
  controls:[{id:'ratio',label:'脈衝歷時／週期 td／T',unit:'',min:.05,max:3,step:.01,digits:2},{id:'kind',label:'波形',options:Object.entries(PULSES)},{id:'T',label:'自然週期 T',unit:'s',min:.2,max:2,step:.1,digits:1},{id:'p0',label:'外力峰值 p₀',unit:'kN',min:20,max:200,step:10}],
  presets:[{label:'很短的脈衝（衝量）',values:{ratio:.15,kind:'sine',T:.6,p0:100}},{label:'半正弦的最不利歷時',values:{ratio:.81,kind:'sine',T:.6,p0:100}},{label:'矩形波：放大到 2 倍',values:{ratio:.5,kind:'box',T:.6,p0:100}},{label:'三角波、歷時等於週期',values:{ratio:1,kind:'tri',T:.6,p0:100}}],
  formulas:['umax＝Rd·p₀/k','u＝I/(m·ω)'],
  basis:'無阻尼單自由度，原本靜止。勁度 k＝2,000 kN/m（假設值）。第二式是衝量近似，I 是外力與時間圍成的面積，td／T 小於 0.25 時才適用。'
 },
 {
  id:'dyn-combine',topic:DY,short:'SRSS 與 CQC',title:'振態組合：什麼時候不能用 SRSS',
  subtitle:'兩個週期很接近時，最大值幾乎同時發生。CQC 就是帶夾角的向量相加。',
  relatedDay:13,icon:'M4 28h26M4 28L38 6M30 28L38 6M12 28a9 9 0 0 0-2-6',play:'sweep',motion:'兩個振態的時間歷程與向量合成',main:'ratio',
  defaults:{ratio:.85,sign:1,r1:40,r2:25,zeta:5},
  controls:[{id:'ratio',label:'週期比 T₂／T₁',unit:'',min:.3,max:1,step:.01,digits:2},{id:'sign',label:'兩個反應的符號',options:[[1,'同號'],[-1,'反號']]},{id:'r1',label:'第一振態最大反應',unit:'mm',min:5,max:60,step:1},{id:'r2',label:'第二振態最大反應',unit:'mm',min:0,max:60,step:1},{id:'zeta',label:'阻尼比 ζ',unit:'%',min:1,max:20,step:.5,digits:1}],
  presets:[{label:'週期分得開',values:{ratio:.35,sign:1,r1:47,r2:25,zeta:3}},{label:'週期接近、同號',values:{ratio:.95,sign:1,r1:40,r2:35,zeta:5}},{label:'週期接近、反號',values:{ratio:.95,sign:-1,r1:40,r2:35,zeta:5}},{label:'高阻尼，影響範圍變大',values:{ratio:.7,sign:1,r1:40,r2:35,zeta:20}}],
  formulas:['ρ＝8ζ²(1＋r)r^1.5/((1−r²)²＋4ζ²r(1＋r)²)','R＝√(r₁²＋r₂²＋2ρ·r₁·r₂)'],
  basis:'兩個振態，阻尼比相同。r₁、r₂ 是反應譜算出的各振態最大值，由使用者輸入。左上的時間歷程是示意，只表示週期差異。'
 },
 {
  id:'dyn-ductility',topic:DY,short:'韌性與 Fu',title:'韌性折減：等位移與等能量',
  subtitle:'週期長用等位移，週期短用等能量。同樣的韌性，短週期能折減的比較少。',
  relatedDay:16,icon:'M4 28L18 8M4 28l9-13h29M18 8v20M42 15v13',play:'sweep',motion:'虛影是永遠彈性的構架，橘點是塑性鉸（位移放大）',main:'x',
  defaults:{x:1.2,R:4,basin:0,SaD:.6},
  controls:[{id:'x',label:'週期比 T／T₀',unit:'',min:0,max:2,step:.01,digits:2},{id:'R',label:'韌性容量 R',unit:'',min:1.6,max:4.8,step:.1,digits:1},{id:'basin',label:'工址',options:[[0,'一般工址'],[1,'臺北盆地']]},{id:'SaD',label:'設計譜加速度係數 SaD',unit:'g',min:.2,max:1,step:.05,digits:2}],
  presets:[{label:'長週期：等位移',values:{x:1.4,R:4,basin:0,SaD:.5}},{label:'短週期：等能量',values:{x:.4,R:4,basin:0,SaD:.6}},{label:'極短週期：幾乎不能折減',values:{x:.05,R:4,basin:0,SaD:.5}},{label:'臺北盆地',values:{x:1.4,R:4,basin:1,SaD:.6}}],
  formulas:['Ra＝1＋(R−1)/1.5','Fu＝√(2Ra−1)'],
  basis:'依建築物耐震設計規範第 2.9 節的 Fu 分段式；臺北盆地的 Ra 分母是 2.0。力與位移以彈性需求為 1。SaD／Fu 尚未做規範的下標 m 修正，也未含 1.4αy 與用途係數。'
 },
 {
  id:'dyn-pendulum',topic:DY,short:'摩擦單擺隔震',title:'摩擦單擺：迴圈、等效週期與復位',
  subtitle:'曲面提供回復力，摩擦消耗能量。位移太小或摩擦太大，地震後會回不來。',
  relatedDay:23,icon:'M3 10Q24 34 45 10M18 14h12v7H18z',play:'time',motion:'滑塊在曲面上來回，右圖沿迴圈移動',main:'D',
  defaults:{D:20,R:2,mu:6},
  controls:[{id:'D',label:'設計位移 D',unit:'cm',min:3,max:45,step:1},{id:'R',label:'曲率半徑 R',unit:'m',min:1,max:4,step:.1,digits:1},{id:'mu',label:'摩擦係數 μ',unit:'%',min:2,max:15,step:.5,digits:1}],
  presets:[{label:'一般設計',values:{D:20,R:2,mu:6}},{label:'位移小，可能回不來',values:{D:8,R:2,mu:6}},{label:'摩擦大，阻尼高',values:{D:25,R:2,mu:11}},{label:'半徑大，週期長',values:{D:35,R:4,mu:5}}],
  formulas:['Te＝2π√(W/(g·Ke))','ξe＝2μ/(π(μ＋D/R))'],
  basis:'單曲面支承，等速摩擦，g＝9.81 m/s²。Ke＝W/R＋μW/D。復位以 D/R 大於 μ 判斷，是靜力平衡條件，設計規範另有回復力要求。'
 },
 {
  id:'soil-seepage',topic:SO,short:'向上滲流與砂湧',title:'向上滲流：有效應力怎麼變成零',
  subtitle:'水往上流會托起砂粒。水頭差到臨界值時，有效應力歸零，發生砂湧。',
  relatedDay:5,icon:'M6 4v24h20V4M6 14h20M36 2v24H26M11 25v-7M16 25v-7M21 25v-7',play:'sweep',motion:'藍箭頭是水流方向，砂湧時砂粒會浮起',main:'h',
  defaults:{h:.8,H:2,sat:2,q:0},
  controls:[{id:'h',label:'水頭差 h（正值向上流）',unit:'m',min:-1,max:4,step:.05,digits:2},{id:'H',label:'砂層厚 H',unit:'m',min:1,max:4,step:.1,digits:1},{id:'sat',label:'飽和單位重',unit:'tf/m³',min:1.7,max:2.2,step:.05,digits:2},{id:'q',label:'濾層壓重',unit:'tf/m²',min:0,max:2,step:.1,digits:1}],
  presets:[{label:'靜水',values:{h:0,H:2,sat:2,q:0}},{label:'接近砂湧',values:{h:1.6,H:2,sat:2,q:0}},{label:'剛好砂湧',values:{h:2,H:2,sat:2,q:0}},{label:'加濾層壓重',values:{h:2,H:2,sat:2,q:1}}],
  formulas:['ic＝γ′/γw','σ′＝(γ′−i·γw)z'],
  basis:'均勻砂層，垂直向滲流，水頭在砂層中直線消散，砂面上水深 1 m。水單位重 1 tf/m³。右圖有效應力小於零時以零表示。公式為沒有濾層壓重的情形。'
 },
 {
  id:'soil-elogp',topic:SO,short:'先期壓密與沉陷',title:'跨越先期壓密壓力的沉陷量',
  subtitle:'還沒超過先期壓密壓力，沉陷很小。一超過就換成 Cc，曲線突然變陡。',
  relatedDay:9,icon:'M4 6h14L40 27M18 3v26',play:'run',motion:'填土荷重逐漸增加，黏土層下沉（沉陷放大）',main:'ds',
  defaults:{ds:16,s0:8,sp:14,Cc:.4,Cr:.06,H:4,e0:1},
  controls:[{id:'ds',label:'應力增量 Δσ',unit:'tf/m²',min:0,max:40,step:.1,digits:1},{id:'s0',label:'初始有效應力 σ′₀',unit:'tf/m²',min:5,max:20,step:.5,digits:1},{id:'sp',label:'先期壓密壓力 σ′p',unit:'tf/m²',min:5,max:40,step:.5,digits:1},{id:'Cc',label:'壓縮指數 Cc',unit:'',min:.15,max:.8,step:.01,digits:2},{id:'Cr',label:'再壓縮指數 Cr',unit:'',min:.02,max:.12,step:.01,digits:2},{id:'H',label:'黏土層厚 H',unit:'m',min:1,max:10,step:.5,digits:1},{id:'e0',label:'初始孔隙比 e₀',unit:'',min:.6,max:1.8,step:.05,digits:2}],
  presets:[{label:'正常壓密',values:{ds:16,s0:8,sp:8,Cc:.4,Cr:.06,H:4,e0:1}},{label:'沒有超過 σ′p',values:{ds:6,s0:8,sp:16,Cc:.4,Cr:.06,H:4,e0:1}},{label:'跨越 σ′p',values:{ds:20,s0:8,sp:14,Cc:.4,Cr:.06,H:4,e0:1}},{label:'高過壓密',values:{ds:20,s0:8,sp:36,Cc:.4,Cr:.06,H:4,e0:1}}],
  formulas:['S₁＝Cr·H/(1＋e₀)·log(σ′p/σ′₀)','S₂＝Cc·H/(1＋e₀)·log((σ′₀＋Δσ)/σ′p)'],
  basis:'單向度主要壓密的最終沉陷，不分層，應力取黏土層中央，log 以 10 為底。不含即時沉陷與二次壓密。'
 },
 {
  id:'soil-wall',topic:SO,short:'重力牆穩定',title:'重力式擋土牆：滑動、傾覆與偏心',
  subtitle:'加寬牆底，三項都會改善。但牆底是飽和黏土時，牆重幫不了抗滑。',
  relatedDay:20,icon:'M8 28L22 4h6v24zM44 28H28M30 8h12M30 16h12M34 5l-4 3 4 3M34 13l-4 3 4 3',play:'sweep',motion:'安全係數不足時牆會滑動或傾倒（位移放大）',main:'B',
  defaults:{B:3,clay:0,H:5,phi:32,q:1},
  controls:[{id:'B',label:'牆底寬 B',unit:'m',min:1.2,max:6,step:.05,digits:2},{id:'clay',label:'牆底土層',options:[[0,'砂（摩擦 μ＝0.5）'],[1,'黏土（ca＝4）']]},{id:'H',label:'牆高 H',unit:'m',min:3,max:8,step:.5,digits:1},{id:'phi',label:'背填砂摩擦角 φ′',unit:'度',min:26,max:42,step:1},{id:'q',label:'地表超載 q',unit:'tf/m²',min:0,max:4,step:.5,digits:1}],
  presets:[{label:'三項都符合',values:{B:3.8,clay:0,H:5,phi:32,q:1}},{label:'太窄，滑動與傾覆都不足',values:{B:1.6,clay:0,H:5,phi:32,q:1}},{label:'黏土上的牆',values:{B:3,clay:1,H:5,phi:32,q:1}},{label:'超載加大',values:{B:2.5,clay:0,H:5,phi:32,q:4}}],
  formulas:['Pa＝Ka(γH²/2＋q·H)','e＝B/2−(Mr−Mo)/V'],
  basis:'Rankine 主動土壓力，牆背垂直、無地下水、不計牆前被動土壓。頂寬 0.5 m，砂 1.8、混凝土 2.4 tf/m³（假設值）；黏土黏著力 4 tf/m²（假設值）。安全係數規定為長期載重的滑動 1.5、傾覆 2.0。'
 },
 {
  id:'soil-pile',topic:SO,short:'樁與負摩擦力',title:'單樁軸力：負摩擦力怎麼加在樁上',
  subtitle:'黏土下沉時，摩擦力由往上變成往下。最大軸力不在樁頂，在中立點。',
  relatedDay:17,icon:'M21 3h7v24l-3.500 3-3.500-3zM12 6v10M9 12l3 4 3-4M37 6v10M34 12l3 4 3-4M12 26v-7M37 26v-7',play:'time',motion:'紅箭頭向下拉、綠箭頭向上撐，藍點沿軸力圖移動',main:'L',
  defaults:{L:22,nsf:1,Q:60,Hc:10,cu:3,D:.6},
  controls:[{id:'L',label:'樁長 L',unit:'m',min:8,max:35,step:.5,digits:1},{id:'nsf',label:'黏土層',options:[[1,'持續下沉（負摩擦）'],[0,'穩定']]},{id:'Q',label:'樁頂長期載重 P',unit:'tf',min:0,max:200,step:5},{id:'Hc',label:'黏土層厚',unit:'m',min:4,max:16,step:.5,digits:1},{id:'cu',label:'黏土附著力',unit:'tf/m²',min:1,max:6,step:.5,digits:1},{id:'D',label:'樁徑 D',unit:'m',min:.4,max:1.2,step:.1,digits:1}],
  presets:[{label:'黏土穩定',values:{L:22,nsf:0,Q:60,Hc:10,cu:3,D:.6}},{label:'黏土下沉',values:{L:22,nsf:1,Q:60,Hc:10,cu:3,D:.6}},{label:'黏土很厚，負摩擦控制',values:{L:18,nsf:1,Q:60,Hc:16,cu:5,D:.6}},{label:'加長樁身',values:{L:32,nsf:1,Q:60,Hc:16,cu:5,D:.6}}],
  formulas:['P＋Pfn≤(Rp＋Qf)/1.2','Ra＝(Rp＋Qf＋Qc)/3'],
  basis:'地下水位在地表，黏土、砂的浮單位重 0.7、1.0 tf/m³；砂層 K·tanδ＝0.45、Nq＊＝40、臨界深度 20D（都是假設值）。中立點取在黏土層底。負摩擦依基礎構造設計規範式 (5.3-8)，不計樁自重與群樁效應。'
 },
 {
  id:'soil-compaction',topic:SO,short:'夯實曲線',title:'夯實：含水量剛好才壓得密',
  subtitle:'太乾壓不動，太濕擠不出水。零空氣孔隙線是任何能量都超不過的界限。',
  relatedDay:6,icon:'M4 26Q16 4 24 12T40 27M20 4Q30 14 45 20',play:'sweep',motion:'滾壓後土粒排列與三相體積比例',main:'w',
  defaults:{w:14,effort:1,target:95,wn:9,Gs:2.68},
  controls:[{id:'w',label:'滾壓時含水量 w',unit:'%',min:6,max:24,step:.1,digits:1},{id:'effort',label:'夯實能量（標準＝1）',unit:'倍',min:1,max:4.5,step:.1,digits:1},{id:'target',label:'規定相對壓實度',unit:'%',min:90,max:98,step:1},{id:'wn',label:'土料自然含水量',unit:'%',min:4,max:24,step:.5,digits:1},{id:'Gs',label:'土粒比重 Gs',unit:'',min:2.62,max:2.75,step:.01,digits:2}],
  presets:[{label:'最佳含水量',values:{w:16,effort:1,target:95,wn:9,Gs:2.68}},{label:'太乾',values:{w:8,effort:1,target:95,wn:8,Gs:2.68}},{label:'太濕',values:{w:22,effort:1,target:95,wn:22,Gs:2.68}},{label:'修正夯實（4.5 倍能量）',values:{w:12.5,effort:4.5,target:95,wn:9,Gs:2.68}}],
  formulas:['γd＝γ/(1＋w)','γzav＝Gs·γw/(1＋w·Gs)'],
  basis:'夯實曲線是假設的試驗結果：標準夯實 γd,max＝1.75 tf/m³、最佳含水量 16%；4.5 倍能量時 1.90 tf/m³、12.5%，中間依能量對數內插。實際工程要用自己的試驗曲線。'
 }
];
