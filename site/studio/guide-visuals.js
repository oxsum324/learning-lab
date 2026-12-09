// 高頻／魔王題型向量工程教學圖解（SVG）與白話係數速查表
const NS='http://www.w3.org/2000/svg';
const el=(tag,attrs={},text)=>{
 const e=document.createElementNS(NS,tag);
 for(const[k,v]of Object.entries(attrs))e.setAttribute(k,String(v));
 if(text!==undefined)e.textContent=text;
 return e;
};

export const VISUAL_GROUPS={
 'beam-vm':{
  title:'梁載重 → 剪力圖 V → 彎矩圖 M 關係圖',
  coeffs:[
   ['dV/dx = −w','載重越大，剪力圖斜率越陡','均佈載重→剪力斜線；集中力→剪力垂直跳躍'],
   ['dM/dx = V','剪力值就是彎矩圖的切線斜率','剪力穿過 0 的位置＝彎矩最大（或極值）處'],
   ['ΔM = ∫Vdx','兩點間彎矩差＝該區段剪力圖面積','用面積法算極值比硬積分快且不易算錯']
  ],
  draw(svg){
   svg.append(
    el('rect',{x:8,y:8,width:504,height:194,rx:8,fill:'#fffdf8',stroke:'#d7dbd0'}),
    el('text',{x:22,y:28,fill:'#256d62','font-size':12,'font-weight':700},'載重 → 剪力 V → 彎矩 M 對應法則'),
    // Beam
    el('line',{x1:40,y1:66,x2:230,y2:66,stroke:'#203a4a','stroke-width':3}),
    el('polygon',{points:'40,66 32,78 48,78',fill:'#203a4a'}),
    el('circle',{cx:230,cy:72,r:6,fill:'none',stroke:'#203a4a','stroke-width':2}),
    el('path',{d:'M40,46 L230,46 M55,46 L55,63 M95,46 L95,63 M135,46 L135,63 M175,46 L175,63 M215,46 L215,63',stroke:'#a14c22','stroke-width':1.5}),
    el('text',{x:122,y:42,fill:'#a14c22','font-size':11},'均佈載重 w'),
    // Shear
    el('line',{x1:40,y1:118,x2:230,y2:118,stroke:'#8a9a95','stroke-dasharray':'3 3'}),
    el('polygon',{points:'40,96 135,118 40,118',fill:'#d8ece4',stroke:'#256d62','stroke-width':1.5}),
    el('polygon',{points:'135,118 230,140 230,118',fill:'#fae4d8',stroke:'#a14c22','stroke-width':1.5}),
    el('circle',{cx:135,cy:118,r:3.5,fill:'#8c3214'}),
    el('text',{x:240,y:122,fill:'#203a4a','font-size':11},'V = 0（極值點）'),
    // Moment
    el('line',{x1:40,y1:184,x2:230,y2:184,stroke:'#8a9a95','stroke-dasharray':'3 3'}),
    el('path',{d:'M40,184 Q135,134 230,184',fill:'#e4f0ec',stroke:'#256d62','stroke-width':2}),
    el('line',{x1:135,y1:66,x2:135,y2:184,stroke:'#ba8942','stroke-dasharray':'4 3'}),
    el('text',{x:240,y:178,fill:'#256d62','font-size':11,'font-weight':700},'Mmax = wL² / 8'),
    el('text',{x:240,y:66,fill:'#61726f','font-size':11},'對齊垂直虛線：'),
    el('text',{x:240,y:84,fill:'#61726f','font-size':11},'V 為正 → M 往上爬'),
    el('text',{x:240,y:100,fill:'#61726f','font-size':11},'V 為負 → M 往下掉')
   );
  }
 },
 'indeterminate':{
  title:'靜不定結構拆解：基本結構 Δ0 ＋ 贅力 f11·X ＝ 0',
  coeffs:[
   ['Δ0','拿掉多餘支承後，外載重造成的自由變位','先算這個，方向通常往下（順著載重）'],
   ['f11','在同一個點施 1 單位力造成的變位（柔度）','數值一定為正，代表結構有多「軟」'],
   ['X（贅力）','要把變位頂回原位所需的多餘反力','諧合式：Δ0 + f11·X = 0（若有沉陷 δ 則右端＝δ）']
  ],
  draw(svg){
   svg.append(
    el('rect',{x:8,y:8,width:504,height:194,rx:8,fill:'#fffdf8',stroke:'#d7dbd0'}),
    el('text',{x:22,y:28,fill:'#256d62','font-size':12,'font-weight':700},'力法諧合核心：把未知支承拆開，再把位移補回來'),
    // Left: Delta0
    el('rect',{x:26,y:52,width:10,height:54,fill:'#61726f'}),
    el('line',{x1:36,y1:78,x2:156,y2:78,stroke:'#8a9a95','stroke-dasharray':'3 3'}),
    el('path',{d:'M36,78 Q106,82 156,104',fill:'none',stroke:'#a14c22','stroke-width':2.5}),
    el('line',{x1:156,y1:78,x2:156,y2:104,stroke:'#a14c22','stroke-width':1.5}),
    el('text',{x:46,y:126,fill:'#a14c22','font-size':11,'font-weight':700},'① 外力造成下垂 Δ0'),
    // Plus
    el('text',{x:184,y:86,fill:'#203a4a','font-size':20,'font-weight':700},'+'),
    // Middle: f11 * X
    el('rect',{x:210,y:52,width:10,height:54,fill:'#61726f'}),
    el('line',{x1:220,y1:78,x2:340,y2:78,stroke:'#8a9a95','stroke-dasharray':'3 3'}),
    el('path',{d:'M220,78 Q290,74 340,54',fill:'none',stroke:'#256d62','stroke-width':2.5}),
    el('line',{x1:340,y1:102,x2:340,y2:82,stroke:'#256d62','stroke-width':2.5}),
    el('polygon',{points:'340,76 335,85 345,85',fill:'#256d62'}),
    el('text',{x:226,y:126,fill:'#256d62','font-size':11,'font-weight':700},'② 贅力 X 往上頂 f11·X'),
    // Equals
    el('text',{x:364,y:86,fill:'#203a4a','font-size':20,'font-weight':700},'='),
    // Right: result
    el('rect',{x:394,y:52,width:10,height:54,fill:'#61726f'}),
    el('line',{x1:404,y1:78,x2:492,y2:78,stroke:'#203a4a','stroke-width':3}),
    el('circle',{cx:492,cy:84,r:5,fill:'none',stroke:'#203a4a','stroke-width':2}),
    el('text',{x:398,y:126,fill:'#203a4a','font-size':11,'font-weight':700},'③ 支承淨位移 = 0'),
    el('rect',{x:26,y:146,width:468,height:42,rx:6,fill:'#eef3eb'}),
    el('text',{x:38,y:171,fill:'#203a4a','font-size':12,'font-weight':600},'白話口訣：先放手讓它掉下去 (Δ0)，再算頂回原位要花多少力 (X = Δ0 / f11)。')
   );
  }
 },
 'rc-strain':{
  title:'RC 梁斷面應變圖 → 等值矩形壓力塊 → 內力偶 C = T',
  coeffs:[
   ['0.85 fc\'','壓碎前混凝土矩形應力塊之平均有效強度','規範統一係數 0.85，讓不規則曲線變矩形好算'],
   ['β1','實際中性軸深度 c 折算為矩形塊深度 a 的比例','fc\'≤280 kgf/cm² 取 0.85；每增 70 減 0.05（下限 0.65）'],
   ['εt 與 φ','最外層拉筋拉應變決定延性與強度折減係數','εt ≥ 0.005 為拉力控制，φ = 0.90（最理想延性）']
  ],
  draw(svg){
   svg.append(
    el('rect',{x:8,y:8,width:504,height:194,rx:8,fill:'#fffdf8',stroke:'#d7dbd0'}),
    el('text',{x:22,y:28,fill:'#256d62','font-size':12,'font-weight':700},'RC 撓曲三連圖：斷面幾何 → 線性應變 → 等值壓力塊'),
    // Section
    el('rect',{x:34,y:48,width:70,height:126,fill:'#f2efe6',stroke:'#203a4a','stroke-width':2}),
    el('circle',{cx:52,cy:156,r:4.5,fill:'#203a4a'}),
    el('circle',{cx:69,cy:156,r:4.5,fill:'#203a4a'}),
    el('circle',{cx:86,cy:156,r:4.5,fill:'#203a4a'}),
    el('line',{x1:26,y1:92,x2:480,y2:92,stroke:'#ba8942','stroke-dasharray':'4 3'}),
    el('text',{x:42,y:190,fill:'#61726f','font-size':11},'斷面 b × d'),
    // Strain
    el('line',{x1:190,y1:48,x2:190,y2:174,stroke:'#61726f'}),
    el('polygon',{points:'190,48 152,48 190,92',fill:'#fae4d8',stroke:'#a14c22','stroke-width':1.5}),
    el('polygon',{points:'190,92 246,156 190,156',fill:'#d8ece4',stroke:'#256d62','stroke-width':1.5}),
    el('text',{x:138,y:44,fill:'#a14c22','font-size':10},'εcu = 0.003'),
    el('text',{x:200,y:170,fill:'#256d62','font-size':10,'font-weight':700},'εt ≥ 0.005'),
    el('text',{x:196,y:76,fill:'#61726f','font-size':10},'c'),
    // Stress block
    el('line',{x1:320,y1:48,x2:320,y2:174,stroke:'#61726f'}),
    el('rect',{x:320,y:48,width:68,height:36,fill:'#fae4d8',stroke:'#a14c22','stroke-width':1.5}),
    el('text',{x:326,y:70,fill:'#a14c22','font-size':10,'font-weight':700},'0.85fc\''),
    el('text',{x:394,y:70,fill:'#a14c22','font-size':11},'a = β1·c → C'),
    el('line',{x1:320,y1:156,x2:392,y2:156,stroke:'#256d62','stroke-width':2.5}),
    el('polygon',{points:'398,156 389,151 389,161',fill:'#256d62'}),
    el('text',{x:404,y:160,fill:'#256d62','font-size':11,'font-weight':700},'T = As·fy'),
    el('text',{x:326,y:126,fill:'#203a4a','font-size':11,'font-weight':700},'力臂 jd = d − a/2')
   );
  }
 },
 'rc-pm':{
  title:'RC 柱 P-M 互制曲線與長細柱二階放大（δns）',
  coeffs:[
   ['EIeff','柱子開裂後的有效抗彎剛度','常用簡化 0.25·Ec·Ig 或 0.4·Ec·Ig/(1+βdns)'],
   ['0.75·Pc','臨界挫屈載重 Pc 再打 75 折的安全門檻','分母 1 − Pu/(0.75·Pc) 最常漏寫 0.75'],
   ['Cm','端彎矩彎曲形狀係數（單曲率危險、雙曲率較緩）','0.6 + 0.4(M1/M2) ≥ 0.4；跨間有橫載取 1.0'],
   ['δns','軸力將端彎矩額外撐大的放大倍率','必 ≥ 1.0；Pu 越接近 0.75Pc 放大越劇烈']
  ],
  draw(svg){
   svg.append(
    el('rect',{x:8,y:8,width:504,height:194,rx:8,fill:'#fffdf8',stroke:'#d7dbd0'}),
    el('text',{x:22,y:28,fill:'#256d62','font-size':12,'font-weight':700},'左：P-M 強度包絡（壓控／拉控分界）｜右：長細柱 P-δ 放大'),
    // P-M axes
    el('line',{x1:46,y1:44,x2:46,y2:176,stroke:'#203a4a','stroke-width':1.5}),
    el('line',{x1:46,y1:176,x2:236,y2:176,stroke:'#203a4a','stroke-width':1.5}),
    el('path',{d:'M46,56 L112,56 Q198,92 178,124 Q142,158 98,176',fill:'#e4f0ec',stroke:'#256d62','stroke-width':2.5}),
    el('circle',{cx:178,cy:124,r:4,fill:'#a14c22'}),
    el('line',{x1:46,y1:124,x2:178,y2:124,stroke:'#a14c22','stroke-dasharray':'3 3'}),
    el('text',{x:54,y:96,fill:'#a14c22','font-size':10,'font-weight':700},'壓控區 (φ=0.65)'),
    el('text',{x:54,y:156,fill:'#256d62','font-size':10,'font-weight':700},'拉控區 (φ→0.90)'),
    el('text',{x:186,y:126,fill:'#a14c22','font-size':10},'平衡點 (Pb,Mb)'),
    el('text',{x:30,y:50,fill:'#203a4a','font-size':11},'P'),
    el('text',{x:226,y:190,fill:'#203a4a','font-size':11},'M'),
    // Slender column P-delta
    el('line',{x1:320,y1:50,x2:320,y2:174,stroke:'#8a9a95','stroke-dasharray':'3 3'}),
    el('path',{d:'M320,50 Q356,112 320,174',fill:'none',stroke:'#a14c22','stroke-width':2.5}),
    el('line',{x1:320,y1:112,x2:338,y2:112,stroke:'#203a4a','stroke-width':1.5}),
    el('text',{x:344,y:116,fill:'#a14c22','font-size':11,'font-weight':700},'δ → 產生 P·δ'),
    el('text',{x:368,y:76,fill:'#203a4a','font-size':11},'放大後設計彎矩：'),
    el('text',{x:368,y:94,fill:'#256d62','font-size':12,'font-weight':700},'Mc = δns · M2'),
    el('text',{x:368,y:146,fill:'#61726f','font-size':11},'δns = Cm / (1 − Pu/0.75Pc)')
   );
  }
 },
 'prestress':{
  title:'預力梁三項應力疊加圖（軸壓 ＋ 偏心彎矩 − 外載彎矩）',
  coeffs:[
   ['Pi 與 Pe','初始預力 Pi 扣除瞬時＋長期損失後為有效預力 Pe','總損失率常見 15%～25%，使用階段必用 Pe'],
   ['Pe/A ＋ Pe·e/S','預力在梁底預先儲存的「壓應力庫存」','壓力為正、拉力為負；單位統一用 kgf 與 cm'],
   ['− M / S','外載重彎矩在梁底造成的「拉應力消耗」','合成應力仍為壓（或小於容許拉應力）即合格']
  ],
  draw(svg){
   svg.append(
    el('rect',{x:8,y:8,width:504,height:194,rx:8,fill:'#fffdf8',stroke:'#d7dbd0'}),
    el('text',{x:22,y:28,fill:'#256d62','font-size':12,'font-weight':700},'預力應力疊加：先存壓應力庫存，再抵消載重拉力'),
    // Axial
    el('rect',{x:34,y:56,width:56,height:96,fill:'#d8ece4',stroke:'#256d62','stroke-width':1.5}),
    el('text',{x:42,y:108,fill:'#256d62','font-size':11,'font-weight':700},'+Pe/A'),
    el('text',{x:42,y:170,fill:'#61726f','font-size':10},'軸向均壓'),
    el('text',{x:102,y:108,fill:'#203a4a','font-size':16,'font-weight':700},'+'),
    // Eccentricity
    el('line',{x1:156,y1:56,x2:156,y2:152,stroke:'#61726f'}),
    el('polygon',{points:'156,56 128,56 156,104',fill:'#fae4d8',stroke:'#a14c22'}),
    el('polygon',{points:'156,104 196,152 156,152',fill:'#d8ece4',stroke:'#256d62'}),
    el('text',{x:130,y:170,fill:'#61726f','font-size':10},'偏心 ±Pe·e/S'),
    el('text',{x:210,y:108,fill:'#203a4a','font-size':16,'font-weight':700},'+'),
    // Load moment
    el('line',{x1:264,y1:56,x2:264,y2:152,stroke:'#61726f'}),
    el('polygon',{points:'264,56 306,56 264,104',fill:'#d8ece4',stroke:'#256d62'}),
    el('polygon',{points:'264,104 224,152 264,152',fill:'#fae4d8',stroke:'#a14c22'}),
    el('text',{x:236,y:170,fill:'#61726f','font-size':10},'外載 ±M/S'),
    el('text',{x:320,y:108,fill:'#203a4a','font-size':16,'font-weight':700},'='),
    // Final
    el('line',{x1:360,y1:56,x2:360,y2:152,stroke:'#61726f'}),
    el('polygon',{points:'360,56 436,56 382,152 360,152',fill:'#d8ece4',stroke:'#256d62','stroke-width':2}),
    el('text',{x:372,y:106,fill:'#203a4a','font-size':11,'font-weight':700},'全斷面檢核'),
    el('text',{x:356,y:170,fill:'#256d62','font-size':10,'font-weight':700},'頂底緣不超容許限值')
   );
  }
 },
 'steel-ltb':{
  title:'鋼梁側向扭轉挫屈（LTB）強度分區曲線',
  coeffs:[
   ['Lp 與 Lr','決定梁落在塑性區、非彈性挫屈區或彈性挫屈區的兩個長度門檻','Lb≤Lp 直接達 Mp；Lb 越長強度折減越多'],
   ['Cb','非均勻彎矩圖帶來的有利放大係數（均勻彎矩為 1.0）','Cb 可放大 LTB 曲線，但絕不可超過上限 Mp'],
   ['B1（梁柱）','有側撐梁柱二階放大係數 Cm/(1−Pu/Pe1)','必 ≥ 1.0；軸力比 ≥0.2 時互制彎矩項乘 8/9']
  ],
  draw(svg){
   svg.append(
    el('rect',{x:8,y:8,width:504,height:194,rx:8,fill:'#fffdf8',stroke:'#d7dbd0'}),
    el('text',{x:22,y:28,fill:'#256d62','font-size':12,'font-weight':700},'無支撐長度 Lb 越長，受壓翼緣越早側向挫屈'),
    el('line',{x1:46,y1:44,x2:46,y2:168,stroke:'#203a4a','stroke-width':1.5}),
    el('line',{x1:46,y1:168,x2:472,y2:168,stroke:'#203a4a','stroke-width':1.5}),
    // Curve Cb=1
    el('path',{d:'M46,66 L154,66 L296,118 Q380,146 460,156',fill:'none',stroke:'#256d62','stroke-width':2.5}),
    // Curve Cb>1 capped at Mp
    el('path',{d:'M154,66 L218,66 L296,92 Q370,124 460,142',fill:'none',stroke:'#a14c22','stroke-width':2,'stroke-dasharray':'5 3'}),
    el('line',{x1:154,y1:66,x2:154,y2:168,stroke:'#ba8942','stroke-dasharray':'3 3'}),
    el('line',{x1:296,y1:118,x2:296,y2:168,stroke:'#ba8942','stroke-dasharray':'3 3'}),
    el('text',{x:20,y:70,fill:'#203a4a','font-size':11,'font-weight':700},'Mp'),
    el('text',{x:148,y:184,fill:'#203a4a','font-size':11},'Lp'),
    el('text',{x:290,y:184,fill:'#203a4a','font-size':11},'Lr'),
    el('text',{x:436,y:184,fill:'#203a4a','font-size':11},'Lb'),
    el('text',{x:68,y:112,fill:'#256d62','font-size':11},'① 塑性區'),
    el('text',{x:184,y:134,fill:'#203a4a','font-size':11},'② 非彈性 LTB'),
    el('text',{x:344,y:110,fill:'#a14c22','font-size':11},'Cb＞1 放大（受 Mp 截切）')
   );
  }
 },
 'steel-conn':{
  title:'偏心接合向量合成（直接剪力 ＋ 扭矩分量）',
  coeffs:[
   ['te = 0.707a','填角銲道 45° 最薄弱剪斷面（有效喉厚）','銲腳與銲長用 mm、應力用 tf/cm²，乘積記得 ÷100'],
   ['Ip','螺栓群或銲道群抵抗扭轉的極慣性矩','Ip = Σ(x²+y²) 或線段 ∫r²dL（含平行軸項）'],
   ['fR','最遠且偏心同側端點的向量合成總剪力','fR = √[ftx² + (fv + fty)²]，不可直接算術相加']
  ],
  draw(svg){
   svg.append(
    el('rect',{x:8,y:8,width:504,height:194,rx:8,fill:'#fffdf8',stroke:'#d7dbd0'}),
    el('text',{x:22,y:28,fill:'#256d62','font-size':12,'font-weight':700},'偏心載重 = 直接向下剪力 fv ＋ 順時針扭矩 T = P·e'),
    // Weld plate
    el('rect',{x:46,y:54,width:104,height:112,fill:'#f2efe6',stroke:'#8a9a95'}),
    el('line',{x1:54,y1:64,x2:54,y2:156,stroke:'#203a4a','stroke-width':5}),
    el('line',{x1:142,y1:64,x2:142,y2:156,stroke:'#203a4a','stroke-width':5}),
    el('circle',{cx:98,cy:110,r:3.5,fill:'#256d62'}),
    el('text',{x:84,y:126,fill:'#256d62','font-size':10},'形心 CG'),
    // Eccentric load
    el('line',{x1:98,y1:110,x2:212,y2:110,stroke:'#ba8942','stroke-dasharray':'3 3'}),
    el('text',{x:164,y:104,fill:'#ba8942','font-size':11,'font-weight':700},'偏心 e'),
    el('line',{x1:212,y1:76,x2:212,y2:142,stroke:'#a14c22','stroke-width':3}),
    el('polygon',{points:'212,148 206,138 218,138',fill:'#a14c22'}),
    el('text',{x:220,y:114,fill:'#a14c22','font-size':12,'font-weight':700},'P'),
    // Vector synthesis at top-right corner
    el('circle',{cx:334,cy:76,r:5,fill:'#a14c22'}),
    el('text',{x:274,y:62,fill:'#a14c22','font-size':11,'font-weight':700},'最不利右上端點'),
    el('line',{x1:334,y1:76,x2:412,y2:76,stroke:'#256d62','stroke-width':2}),
    el('text',{x:418,y:80,fill:'#256d62','font-size':11},'ftx = Ty/Ip'),
    el('line',{x1:334,y1:76,x2:334,y2:150,stroke:'#256d62','stroke-width':2}),
    el('text',{x:268,y:164,fill:'#256d62','font-size':11},'fv + fty（同向相加）'),
    el('line',{x1:334,y1:76,x2:412,y2:150,stroke:'#a14c22','stroke-width':3}),
    el('text',{x:418,y:154,fill:'#a14c22','font-size':12,'font-weight':700},'合成 fR')
   );
  }
 },
 'dynamics-mode':{
  title:'結構動力兩大核心：共振放大曲線與二自由度振態',
  coeffs:[
   ['r = ω/ωn','外力頻率與結構自然頻率之比值','r = 1 發生共振，位移放大倍率 Rd = 1/(2ζ)'],
   ['ζ（阻尼比）','系統消耗振動能量的比例（無因次）','鋼構約 2%、RC 約 5%；阻尼越大共振尖峰越矮'],
   ['M*n（有效質量）','每一階振態實際貢獻到地震基底剪力的質量','全部振態加總必等於總質量 Mtot（自檢鐵律）']
  ],
  draw(svg){
   svg.append(
    el('rect',{x:8,y:8,width:504,height:194,rx:8,fill:'#fffdf8',stroke:'#d7dbd0'}),
    el('text',{x:22,y:28,fill:'#256d62','font-size':12,'font-weight':700},'左：共振放大曲線（r＝1 尖峰）｜右：2-DOF 兩階正交振形'),
    // Resonance curve
    el('line',{x1:42,y1:168,x2:234,y2:168,stroke:'#203a4a','stroke-width':1.5}),
    el('line',{x1:42,y1:48,x2:42,y2:168,stroke:'#203a4a','stroke-width':1.5}),
    el('path',{d:'M42,140 Q106,136 124,56 Q142,138 228,162',fill:'none',stroke:'#a14c22','stroke-width':2.5}),
    el('line',{x1:124,y1:56,x2:124,y2:168,stroke:'#ba8942','stroke-dasharray':'3 3'}),
    el('text',{x:114,y:184,fill:'#a14c22','font-size':11,'font-weight':700},'r = 1'),
    el('text',{x:134,y:66,fill:'#a14c22','font-size':11},'Rd = 1/(2ζ)'),
    el('text',{x:48,y:134,fill:'#61726f','font-size':10},'1.0'),
    // Mode 1
    el('line',{x1:304,y1:168,x2:304,y2:64,stroke:'#8a9a95','stroke-dasharray':'3 3'}),
    el('polyline',{points:'304,168 334,116 354,64',fill:'none',stroke:'#256d62','stroke-width':2.5}),
    el('circle',{cx:334,cy:116,r:5,fill:'#256d62'}),
    el('circle',{cx:354,cy:64,r:5,fill:'#256d62'}),
    el('text',{x:286,y:186,fill:'#256d62','font-size':11,'font-weight':700},'第 1 振態（同向）'),
    // Mode 2
    el('line',{x1:424,y1:168,x2:424,y2:64,stroke:'#8a9a95','stroke-dasharray':'3 3'}),
    el('polyline',{points:'424,168 456,116 404,64',fill:'none',stroke:'#a14c22','stroke-width':2.5}),
    el('circle',{cx:456,cy:116,r:5,fill:'#a14c22'}),
    el('circle',{cx:404,cy:64,r:5,fill:'#a14c22'}),
    el('text',{x:396,y:186,fill:'#a14c22','font-size':11,'font-weight':700},'第 2 振態（反向）')
   );
  }
 },
 'soil-consol':{
  title:'超壓密黏土雙斜率壓密曲線（Cs／Cc）與排水路徑 Hdr',
  coeffs:[
   ['σ\'c（預壓密壓力）','土壤歷史上曾經承受過的最大有效壓力','像「記憶門檻」：超過前很硬（Cs），超過後變軟（Cc）'],
   ['Cs 與 Cc','回脹指數（平緩）與壓縮指數（陡峭）','跨過 σ\'c 一定要拆成兩段 log10 分別計算再相加'],
   ['Hdr（排水路徑）','孔隙水逃出黏土層的最長距離','雙向排水 Hdr = H/2；單向排水 Hdr = H（時間差 4 倍！）']
  ],
  draw(svg){
   svg.append(
    el('rect',{x:8,y:8,width:504,height:194,rx:8,fill:'#fffdf8',stroke:'#d7dbd0'}),
    el('text',{x:22,y:28,fill:'#256d62','font-size':12,'font-weight':700},'左：e–log σ\' 兩段壓密折線｜右：雙向排水 Hdr = H/2'),
    // e-log sigma
    el('line',{x1:46,y1:48,x2:46,y2:168,stroke:'#203a4a','stroke-width':1.5}),
    el('line',{x1:46,y1:168,x2:270,y2:168,stroke:'#203a4a','stroke-width':1.5}),
    el('polyline',{points:'68,72 152,86 244,152',fill:'none',stroke:'#256d62','stroke-width':2.5}),
    el('circle',{cx:152,cy:86,r:4.5,fill:'#a14c22'}),
    el('line',{x1:152,y1:86,x2:152,y2:168,stroke:'#a14c22','stroke-dasharray':'3 3'}),
    el('text',{x:92,y:70,fill:'#256d62','font-size':11,'font-weight':700},'斜率 Cs（硬）'),
    el('text',{x:192,y:112,fill:'#a14c22','font-size':11,'font-weight':700},'斜率 Cc（軟）'),
    el('text',{x:142,y:184,fill:'#a14c22','font-size':11,'font-weight':700},'σ\'c'),
    el('text',{x:62,y:184,fill:'#61726f','font-size':10},'σ\'0'),
    el('text',{x:232,y:184,fill:'#61726f','font-size':10},'σ\'0+Δσ'),
    // Drainage
    el('rect',{x:320,y:54,width:154,height:20,fill:'#efe6cf',stroke:'#ba8942'}),
    el('text',{x:370,y:68,fill:'#624c24','font-size':10},'透水砂層'),
    el('rect',{x:320,y:74,width:154,height:72,fill:'#e3ece7',stroke:'#256d62'}),
    el('line',{x1:320,y1:110,x2:474,y2:110,stroke:'#256d62','stroke-dasharray':'4 3'}),
    el('line',{x1:396,y1:106,x2:396,y2:78,stroke:'#256d62','stroke-width':2}),
    el('line',{x1:396,y1:114,x2:396,y2:142,stroke:'#256d62','stroke-width':2}),
    el('text',{x:406,y:96,fill:'#256d62','font-size':11,'font-weight':700},'Hdr = H/2'),
    el('rect',{x:320,y:146,width:154,height:20,fill:'#efe6cf',stroke:'#ba8942'}),
    el('text',{x:370,y:160,fill:'#624c24','font-size':10},'透水砂層（雙向）')
   );
  }
 },
 'soil-wall':{
  title:'擋土牆有效主動土壓（Ka）與靜水壓（係數 1）分開疊加',
  coeffs:[
   ['Ka','土體往外微移時的側向土壓折減係數','砂土 φ\'=30° 時 Ka = 1/3（土只推三分之一）'],
   ['γ\' = γsat−γw','水位下浮力折減後的有效單位重','水位下土壓必用 γ\'·Ka，不可用總重 γsat'],
   ['Pw（靜水壓）','水的側向壓力係數恆為 1.0（不會折減！）','水推力是同高度土推力的 3 倍，背填積水最易滑動']
  ],
  draw(svg){
   svg.append(
    el('rect',{x:8,y:8,width:504,height:194,rx:8,fill:'#fffdf8',stroke:'#d7dbd0'}),
    el('text',{x:22,y:28,fill:'#256d62','font-size':12,'font-weight':700},'擋土牆背填含水位：有效土壓 (Ka) ＋ 靜水壓 (係數 1) 分開算'),
    // Wall
    el('polygon',{points:'44,54 74,54 88,166 44,166',fill:'#dce0d6',stroke:'#203a4a','stroke-width':2}),
    el('line',{x1:88,y1:94,x2:230,y2:94,stroke:'#2b7399','stroke-dasharray':'4 3'}),
    el('text',{x:164,y:88,fill:'#2b7399','font-size':10,'font-weight':700},'▼ 地下水位'),
    // Effective earth pressure
    el('polygon',{points:'100,54 128,94 166,166 100,166',fill:'#efe6cf',stroke:'#ba8942','stroke-width':1.5}),
    el('text',{x:108,y:146,fill:'#624c24','font-size':11,'font-weight':700},'有效土壓 Pa'),
    el('text',{x:246,y:126,fill:'#203a4a','font-size':16,'font-weight':700},'+'),
    // Water pressure
    el('line',{x1:284,y1:54,x2:284,y2:166,stroke:'#61726f'}),
    el('polygon',{points:'284,94 374,166 284,166',fill:'#d5eaf5',stroke:'#2b7399','stroke-width':1.5}),
    el('text',{x:294,y:154,fill:'#2b7399','font-size':11,'font-weight':700},'靜水壓 Pw (×1)'),
    el('text',{x:388,y:96,fill:'#203a4a','font-size':11,'font-weight':700},'四大檢核：'),
    el('text',{x:388,y:116,fill:'#61726f','font-size':11},'1. 抗傾倒 ≥ 2.0'),
    el('text',{x:388,y:134,fill:'#61726f','font-size':11},'2. 抗滑動 ≥ 1.5'),
    el('text',{x:388,y:152,fill:'#61726f','font-size':11},'3. 核內偏心 e≤B/6')
   );
  }
 }
};

export const MODEL_VISUAL_MAP={
 'udl':'beam-vm','point':'beam-vm','cantilever':'beam-vm','frame':'beam-vm','beam-deflection':'beam-vm','point-deflection':'beam-vm',
 'truss':'indeterminate','truss-displacement':'indeterminate','propped':'indeterminate','force-flexibility':'indeterminate','settlement':'indeterminate','joint':'indeterminate',
 'rc-flexure':'rc-strain','tbeam':'rc-strain','rc-shear':'rc-strain','torsion':'rc-strain','rc-capacity':'rc-strain',
 'rc-column':'rc-pm','magnify':'rc-pm',
 'prestress':'prestress','loss':'prestress','prestress-range':'prestress',
 'ltb':'steel-ltb','torsional':'steel-ltb','steel-interaction':'steel-ltb','steel-capacity':'steel-ltb',
 'weld':'steel-conn','eccentric':'steel-conn','plastic':'steel-conn',
 'period':'dynamics-mode','free':'dynamics-mode','damping':'dynamics-mode','harmonic':'dynamics-mode','two-dof':'dynamics-mode','modal':'dynamics-mode','newmark':'dynamics-mode','capacity':'dynamics-mode','interaction':'dynamics-mode',
 'phase':'soil-consol','compaction':'soil-consol','oc-consolidation':'soil-consol','consolidation-time':'soil-consol','consolidation':'soil-consol',
 'footing-eccentric':'soil-wall','pile-group':'soil-wall','earth':'soil-wall','wall':'soil-wall','slope':'soil-wall'
};

export function visualForModel(model){return VISUAL_GROUPS[MODEL_VISUAL_MAP[model]]??null;}

export function renderVisualSvg(group){
 const svg=el('svg',{viewBox:'0 0 520 210',role:'img','aria-label':group.title,class:'guide-svg'});
 group.draw(svg);
 return svg;
}
