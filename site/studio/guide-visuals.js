// 高頻／魔王題型向量工程教學圖解（SVG）與白話係數速查表
import {trendVisuals} from './trend-visuals.js?v=0.36.0';
const NS='http://www.w3.org/2000/svg';
const el=(tag,attrs={},text)=>{
 const e=document.createElementNS(NS,tag);
 for(const[k,v]of Object.entries(attrs))e.setAttribute(k,String(v));
 if(text!==undefined)e.textContent=text;
 return e;
};

// Plot the actual η=1 boundary in normalized force (p) and moment (b).
function interactionVisual(steel){
 const label=steel?'鋼梁柱互制｜軸力比 p＝0.2 時切換分支':'題設線性相加｜軸力比與彎矩比的合計上限為 1';
 return {
  title:label,
  coeffs:steel?[
   ['p＝Pu/(φcPn)','軸力需求與設計強度的比值','壓力取 φc＝0.85，p＝0.2 歸入高軸力比分支'],
   ['b＝Mu/(φbMn)','題設單軸彎曲的彎矩比','Mu 已計入二階效應，φb＝0.90'],
   ['η≤1','p＜0.2 時檢查 p/2＋b','p≥0.2 時檢查 p＋(8/9)b']
  ]:[
   ['p＝Pu/Pc','軸力比','分子分母使用同一力單位'],
   ['b＝Mu/Mc','彎矩比','彎矩增加時重新計算'],
   ['η＝p＋b','題設線性相加','以 η≤1 檢查']
  ],
  draw(svg){
   const text=(x,y,s,fill='#203a4a')=>el('text',{x,y,fill,'font-size':16},s);
   svg.append(
    el('path',{d:steel?'M48 169 V39 L92 52 L268 169 Z':'M48 169 V39 L268 169 Z',fill:'#e0f2eb'}),
    el('path',{d:'M48 27 V169 H280',stroke:'#203a4a','stroke-width':2,fill:'none'}),
    el('path',{d:steel?'M48 39 L92 52 L268 169':'M48 39 L268 169',stroke:'#256d62','stroke-width':3,fill:'none'}),
    text(17,25,'b'),text(25,46,'1'),text(28,187,'0'),text(264,190,'1'),text(284,175,'p'),
    text(76,143,'η ≤ 1','#256d62'),text(300,58,'彎矩比上限'),
    text(300,92,steel?'p ＜ 0.2　1 − p/2':'0 ≤ p ≤ 1'),
    text(300,125,steel?'p ≥ 0.2　9(1 − p)/8':'b ≤ 1 − p'));
   if(steel)svg.append(el('path',{d:'M92 169 V52 H48',stroke:'#a14c22','stroke-dasharray':'4 3',fill:'none'}),
    el('circle',{cx:92,cy:52,r:4,fill:'#a14c22'}),text(80,190,'0.2'),text(105,42,'(0.2, 0.9)','#a14c22'));
  }
 };
}
const extraVisuals=trendVisuals(el);
export const VISUAL_GROUPS={
 ...extraVisuals,
 'interaction':interactionVisual(false),
 'steel-interaction':interactionVisual(true),
 'torsional':{
  title:'純扭轉臨界力｜扭轉有效長加倍，只有翹曲項變為四分之一',
  coeffs:[
   ['GJ/r0²','聖維南扭轉項','不隨扭轉有效長改變'],
   ['π²ECw/(Lt² r0²)','翹曲項','反比於 Lt 的平方'],
   ['Pcr,t','純扭轉臨界力','兩項相加，另比較撓曲挫屈']
  ],
  draw(svg){
   svg.append(el('text',{x:30,y:34,'font-size':17,fill:'#203a4a'},'扭轉項固定，翹曲項隨有效長改變（示意）'));
   for(const [i,y] of [62,128].entries()){
    svg.append(el('text',{x:32,y:y+24,'font-size':18},i?'2Lt':'Lt'),
     el('rect',{x:86,y,width:124,height:36,fill:'#256d62'}),
     el('rect',{x:210,y,width:i?56:224,height:36,fill:'#94411f'}),
     el('text',{x:116,y:y+24,'font-size':17,fill:'#fff'},'扭轉項'),
     el('text',{x:i?221:289,y:y+24,'font-size':17,fill:'#fff'},i?'1/4':'翹曲項'));
   }
  }
 },
 'p-delta':{
  title:'剛架二階 P-Δ 效應：垂直軸力透過側移產生附加傾倒力矩',
  coeffs:[
   ['Δ1 = V / K','未考慮垂直載重時的純彈性水平側移','先把水平力除以層勁度算一階基準側移'],
   ['θ = P / (K·H)','樓層穩定係數（軸力軟化水平勁度的比例）','本題限 θ＜1，AF = 1/(1−θ)'],
   ['AF = 1/(1−θ)','二階幾何放大倍率（位移與彎矩同步放大）','分母是 1 − θ；θ 越接近 1 剛架越易失穩']
  ],
  draw(svg){
   svg.append(
    el('rect',{x:8,y:8,width:504,height:194,rx:8,fill:'#fffdf8',stroke:'#d7dbd0'}),
    el('text',{x:22,y:28,fill:'#256d62','font-size':12,'font-weight':700},'二階 P-Δ 機制：水平力推歪柱子，屋頂重量順勢加碼推倒'),
    // Original frame
    el('line',{x1:56,y1:170,x2:56,y2:68,stroke:'#8a9a95','stroke-dasharray':'4 3'}),
    el('line',{x1:166,y1:170,x2:166,y2:68,stroke:'#8a9a95','stroke-dasharray':'4 3'}),
    el('line',{x1:56,y1:68,x2:166,y2:68,stroke:'#8a9a95','stroke-dasharray':'4 3'}),
    // Displaced frame
    el('path',{d:'M56,170 C56,126 96,112 96,68',fill:'none',stroke:'#a14c22','stroke-width':2.5}),
    el('path',{d:'M166,170 C166,126 206,112 206,68',fill:'none',stroke:'#a14c22','stroke-width':2.5}),
    el('line',{x1:96,y1:68,x2:206,y2:68,stroke:'#a14c22','stroke-width':3}),
    // V arrow
    el('line',{x1:42,y1:68,x2:88,y2:68,stroke:'#256d62','stroke-width':2.5}),
    el('polygon',{points:'94,68 85,63 85,73',fill:'#256d62'}),
    el('text',{x:36,y:60,fill:'#256d62','font-size':11,'font-weight':700},'水平力 V'),
    // P arrow
    el('line',{x1:151,y1:38,x2:151,y2:62,stroke:'#a14c22','stroke-width':2.5}),
    el('polygon',{points:'151,67 146,58 156,58',fill:'#a14c22'}),
    el('text',{x:160,y:50,fill:'#a14c22','font-size':11,'font-weight':700},'垂直載重 P'),
    // Delta annotation
    el('line',{x1:56,y1:52,x2:96,y2:52,stroke:'#ba8942','stroke-width':1.5}),
    el('text',{x:68,y:48,fill:'#ba8942','font-size':11,'font-weight':700},'Δ'),
    // Right summary box
    el('rect',{x:248,y:50,width:244,height:126,rx:8,fill:'#eef3eb'}),
    el('text',{x:262,y:76,fill:'#203a4a','font-size':12,'font-weight':700},'等效勁度折減：'),
    el('text',{x:262,y:98,fill:'#256d62','font-size':12,'font-weight':700},'Keff = K − P / H = K(1 − θ)'),
    el('text',{x:262,y:124,fill:'#a14c22','font-size':12,'font-weight':700},'Δ2 = Δ1 / (1 − θ)'),
    el('text',{x:262,y:152,fill:'#61726f','font-size':11},'附加剪力 ΔV = P·Δ / H')
   );
  }
 },
 'influence-line':{
  title:'彎矩影響線（三角形）與雙軸移動載重包絡定位',
  coeffs:[
   ['yC = a·b / L','斷面 C 處彎矩影響線最高尖峰值','a、b 為 C 點距左右支承距離，單位為 m'],
   ['MC = Σ(Pi·yi)','各輪軸載重乘以輪下影響線高度再相加','重軸放尖峰、次軸放較平緩長跨側通常最大'],
   ['包絡檢核','移動載重須比較「前軸在 C」與「後軸在 C」','取所有工況最大值，不可只試單一車位']
  ],
  draw(svg){
   svg.append(
    el('rect',{x:8,y:8,width:504,height:194,rx:8,fill:'#fffdf8',stroke:'#d7dbd0'}),
    el('text',{x:22,y:28,fill:'#256d62','font-size':12,'font-weight':700},'雙軸移動載重影響線：重輪踩尖峰、次輪踩長跨高坡'),
    // Beam
    el('line',{x1:44,y1:76,x2:444,y2:76,stroke:'#203a4a','stroke-width':3}),
    el('polygon',{points:'44,76 36,88 52,88',fill:'#203a4a'}),
    el('circle',{cx:444,cy:82,r:5.5,fill:'none',stroke:'#203a4a','stroke-width':2}),
    // Axles
    el('line',{x1:177,y1:44,x2:177,y2:70,stroke:'#a14c22','stroke-width':3}),
    el('polygon',{points:'177,75 172,66 182,66',fill:'#a14c22'}),
    el('text',{x:150,y:40,fill:'#a14c22','font-size':11,'font-weight':700},'重軸 P2'),
    el('line',{x1:244,y1:50,x2:244,y2:70,stroke:'#256d62','stroke-width':2.5}),
    el('polygon',{points:'244,75 239,66 249,66',fill:'#256d62'}),
    el('text',{x:232,y:46,fill:'#256d62','font-size':11,'font-weight':700},'軸 P1'),
    el('line',{x1:177,y1:56,x2:244,y2:56,stroke:'#ba8942'}),
    el('text',{x:204,y:53,fill:'#ba8942','font-size':10},'軸距 d'),
    // Influence triangle
    el('line',{x1:44,y1:168,x2:444,y2:168,stroke:'#8a9a95'}),
    el('polygon',{points:'44,168 177,104 444,168',fill:'#e4f0ec',stroke:'#256d62','stroke-width':2}),
    el('line',{x1:177,y1:76,x2:177,y2:168,stroke:'#a14c22','stroke-dasharray':'3 3'}),
    el('line',{x1:244,y1:76,x2:244,y2:168,stroke:'#256d62','stroke-dasharray':'3 3'}),
    el('circle',{cx:177,cy:104,r:4,fill:'#a14c22'}),
    el('circle',{cx:244,cy:120,r:4,fill:'#256d62'}),
    el('text',{x:184,y:106,fill:'#a14c22','font-size':11,'font-weight':700},'yC = ab/L'),
    el('text',{x:252,y:126,fill:'#256d62','font-size':11},'y2（線性內插）'),
    el('text',{x:96,y:186,fill:'#61726f','font-size':11},'a'),
    el('text',{x:300,y:186,fill:'#61726f','font-size':11},'b = L − a')
   );
  }
 },
 'rc-capacity':{
  title:'耐震特殊抗彎矩構架：梁端雙向塑鉸 Mpr 與容量剪力 Ve',
  coeffs:[
   ['1.25 fy','特殊梁可能彎矩的縱筋拉應力下限','拉應力至少 1.25fy，且強度折減 φ = 1.0'],
   ['Vsway','兩端同時形成塑鉸時迫使梁承受的地震剪力','(Mpr1 + Mpr2) / ln（ln 為柱面淨跨）'],
   ['Ve 取兩向包絡','有號疊加重力、垂直地震及塑鉸剪力','限 §18.3.4.1 區段，地震剪力至少占一半且 Pu＜0.05Ag f′c 才取 Vc=0']
  ],
  draw(svg){
   svg.append(
    el('rect',{x:8,y:8,width:504,height:194,rx:8,fill:'#fffdf8',stroke:'#d7dbd0'}),
    el('text',{x:22,y:28,fill:'#256d62','font-size':12,'font-weight':700},'強剪弱彎容量設計：假設梁端已達 1.25fy 塑鉸，反推箍筋需求'),
    // Columns
    el('rect',{x:42,y:48,width:38,height:124,fill:'#dce0d6',stroke:'#203a4a','stroke-width':2}),
    el('rect',{x:340,y:48,width:38,height:124,fill:'#dce0d6',stroke:'#203a4a','stroke-width':2}),
    // Beam
    el('rect',{x:80,y:88,width:260,height:40,fill:'#f2efe6',stroke:'#203a4a','stroke-width':2}),
    // Plastic hinges
    el('circle',{cx:92,cy:108,r:13,fill:'#fae4d8',stroke:'#a14c22','stroke-width':2}),
    el('circle',{cx:328,cy:108,r:13,fill:'#fae4d8',stroke:'#a14c22','stroke-width':2}),
    el('text',{x:84,y:146,fill:'#a14c22','font-size':11,'font-weight':700},'Mpr1'),
    el('text',{x:308,y:146,fill:'#a14c22','font-size':11,'font-weight':700},'Mpr2'),
    // Gravity load
    el('line',{x1:80,y1:64,x2:340,y2:64,stroke:'#256d62','stroke-width':1.5}),
    el('text',{x:178,y:58,fill:'#256d62','font-size':11,'font-weight':700},'重力載重 wu'),
    el('line',{x1:80,y1:168,x2:340,y2:168,stroke:'#61726f'}),
    el('text',{x:190,y:184,fill:'#61726f','font-size':11},'淨跨 ln'),
    // Formula box
    el('rect',{x:392,y:54,width:108,height:112,rx:6,fill:'#eef3eb'}),
    el('text',{x:400,y:78,fill:'#203a4a','font-size':11,'font-weight':700},'容量剪力：'),
    el('text',{x:400,y:100,fill:'#a14c22','font-size':11,'font-weight':700},'Vsway ='),
    el('text',{x:400,y:116,fill:'#a14c22','font-size':10},'(Mpr1+Mpr2)/ln'),
    el('text',{x:400,y:142,fill:'#256d62','font-size':11,'font-weight':700},'Ve 取兩向包絡')
   );
  }
 },
 'steel-plastic':{
  title:'連續鋼梁塑性崩塌機構：簡支端 2 鉸（3Mp）vs 固定端 3 鉸（4Mp）',
  coeffs:[
   ['Mp = Fy·Z','全斷面全部進入降伏時的塑性彎矩上限','形狀因數 Z/S 依斷面而定，矩形為 1.5'],
   ['3Mp vs 4Mp','跨中集中力，一端鉸、一端固定時內功係數 3Mp；兩端連續／固定跨 4Mp','簡支端無法形成塑性鉸，最常少減一個 Mp'],
   ['上限定理','逐一測試每一跨可能崩塌機構，取「最小」載重控制','最先形成機構的那一跨決定全梁極限載重 Pu']
  ],
  draw(svg){
   svg.append(
    el('rect',{x:8,y:8,width:504,height:194,rx:8,fill:'#fffdf8',stroke:'#d7dbd0'}),
    el('text',{x:22,y:28,fill:'#256d62','font-size':12,'font-weight':700},'上限定理：比較各跨崩塌機構虛功（外功 ΣP·δ ＝ 內功 ΣMp·θ）'),
    // Span 1: 2 hinges (3Mp)
    el('line',{x1:36,y1:86,x2:230,y2:86,stroke:'#8a9a95','stroke-dasharray':'3 3'}),
    el('polyline',{points:'36,86 133,128 230,86',fill:'none',stroke:'#256d62','stroke-width':2.5}),
    el('circle',{cx:133,cy:128,r:5,fill:'#a14c22'}),
    el('circle',{cx:230,cy:86,r:5,fill:'#a14c22'}),
    el('text',{x:44,y:152,fill:'#256d62','font-size':11,'font-weight':700},'外跨（簡支—連續）：2 個塑鉸'),
    el('text',{x:44,y:170,fill:'#61726f','font-size':11},'內功 = Mp(2θ + θ) = 3Mp·θ'),
    // Span 2: 3 hinges (4Mp)
    el('line',{x1:276,y1:86,x2:482,y2:86,stroke:'#8a9a95','stroke-dasharray':'3 3'}),
    el('polyline',{points:'276,86 379,128 482,86',fill:'none',stroke:'#a14c22','stroke-width':2.5}),
    el('circle',{cx:276,cy:86,r:5,fill:'#a14c22'}),
    el('circle',{cx:379,cy:128,r:5,fill:'#a14c22'}),
    el('circle',{cx:482,cy:86,r:5,fill:'#a14c22'}),
    el('text',{x:284,y:152,fill:'#a14c22','font-size':11,'font-weight':700},'內跨（連續—固定）：3 個塑鉸'),
    el('text',{x:284,y:170,fill:'#61726f','font-size':11},'內功 = Mp(θ + 2θ + θ) = 4Mp·θ')
   );
  }
 },
 'sdof-resonance':{
  title:'單自由度系統：阻尼自由衰減與簡諧共振放大曲線',
  coeffs:[
   ['Tn = 2π√(m/k)','結構天生的自然振動週期（秒）','質量用 kg、勁度用 N/m（kN/m 記得 ×1000）'],
   ['r = ω / ωn','外力頻率與結構自然頻率之比值','ζ＞0 時 r=1 對應 1/(2ζ)，位移峰另求'],
   ['ζ（阻尼比）','黏滯阻尼係數與臨界阻尼係數的比值','對數衰減率 δ = (1/n)·ln(u0/un) ≈ 2πζ']
  ],
  draw(svg){
   svg.append(
    el('rect',{x:8,y:8,width:504,height:194,rx:8,fill:'#fffdf8',stroke:'#d7dbd0'}),
    el('text',{x:22,y:28,fill:'#256d62','font-size':12,'font-weight':700},'單自由度 SDOF：左圖看共振尖峰｜右圖看自由阻尼衰減'),
    // Resonance
    el('line',{x1:42,y1:168,x2:234,y2:168,stroke:'#203a4a','stroke-width':1.5}),
    el('line',{x1:42,y1:48,x2:42,y2:168,stroke:'#203a4a','stroke-width':1.5}),
    el('path',{d:'M42,140 C84,138 99,55 116,55 C131,55 135,151 228,162',fill:'none',stroke:'#a14c22','stroke-width':2.5}),
    el('line',{x1:124,y1:65,x2:124,y2:168,stroke:'#ba8942','stroke-dasharray':'3 3'}),
    el('text',{x:114,y:184,fill:'#a14c22','font-size':11,'font-weight':700},'r = 1'),
    el('text',{x:134,y:66,fill:'#a14c22','font-size':11},'Rd = 1/(2ζ)'),
    // Damped free decay
    el('line',{x1:274,y1:114,x2:492,y2:114,stroke:'#8a9a95'}),
    el('path',{d:'M274,60 Q296,60 306,114 Q316,158 336,158 Q356,158 366,114 Q376,82 396,82 Q416,82 426,114 Q436,134 456,134 Q476,134 486,114',fill:'none',stroke:'#256d62','stroke-width':2}),
    el('path',{d:'M274,60 Q360,72 486,102',fill:'none',stroke:'#ba8942','stroke-dasharray':'4 3'}),
    el('text',{x:346,y:64,fill:'#ba8942','font-size':11},'包絡線 e^(-ζωnt)'),
    el('text',{x:320,y:184,fill:'#256d62','font-size':11},'對數衰減率 δ = ln(u1/u2)')
   );
  }
 },
 'mdof-modes':{
  title:'多自由度剪力屋架：第 1／第 2 正交振態與有效振態質量',
  coeffs:[
   ['det(K−ω²M)=0','解出各階自然頻率 ω1 ＜ ω2 的特徵方程式','M、K 對稱正定時有 N 個正特徵值，含重根'],
   ['{φ1}ᵀ[M]{φ2}=0','不同振態之間的質量正交性（檢算鐵律）','用質量矩陣加權，另驗 Kφ=ω²Mφ'],
   ['M*n（有效質量）','每階振態實際貢獻到基底剪力的等效質量','全部振態加總 ΣM*n 必嚴格等於總質量 Mtot']
  ],
  draw(svg){
   svg.append(
    el('rect',{x:8,y:8,width:504,height:194,rx:8,fill:'#fffdf8',stroke:'#d7dbd0'}),
    el('text',{x:22,y:28,fill:'#256d62','font-size':12,'font-weight':700},'二自由度 2-DOF：第 1 振態同向搖擺（主導剪力）｜第 2 振態反向扭擺'),
    // Mode 1
    el('line',{x1:88,y1:170,x2:88,y2:56,stroke:'#8a9a95','stroke-dasharray':'3 3'}),
    el('polyline',{points:'88,170 124,114 148,56',fill:'none',stroke:'#256d62','stroke-width':3}),
    el('circle',{cx:124,cy:114,r:6,fill:'#256d62'}),
    el('circle',{cx:148,cy:56,r:6,fill:'#256d62'}),
    el('text',{x:158,y:60,fill:'#256d62','font-size':11,'font-weight':700},'φ21 = +1.618'),
    el('text',{x:134,y:118,fill:'#256d62','font-size':11},'φ11 = +1.0'),
    el('text',{x:62,y:188,fill:'#256d62','font-size':11,'font-weight':700},'第 1 振態（低頻 T1）'),
    // Mode 2
    el('line',{x1:310,y1:170,x2:310,y2:56,stroke:'#8a9a95','stroke-dasharray':'3 3'}),
    el('polyline',{points:'310,170 350,114 285,56',fill:'none',stroke:'#a14c22','stroke-width':3}),
    el('circle',{cx:350,cy:114,r:6,fill:'#a14c22'}),
    el('circle',{cx:285,cy:56,r:6,fill:'#a14c22'}),
    el('text',{x:360,y:118,fill:'#a14c22','font-size':11},'φ12 = +1.0'),
    el('text',{x:320,y:60,fill:'#a14c22','font-size':11,'font-weight':700},'φ22 = −0.618'),
    el('text',{x:278,y:188,fill:'#a14c22','font-size':11,'font-weight':700},'第 2 振態（高頻 T2）')
   );
  }
 },
 'seismic-base-shear':{
  title:'台灣建築耐震規範：設計水平總橫力 V 與倒三角形豎向分配',
  coeffs:[
   ['SaD','工址設計譜加速度係數（依震區與週期 T 查定）','無因次譜係數，隨工址與結構週期變化'],
   ['1.4·αy','結構從起始降伏到完全形成塑鉸的超強折減分母','先按 §2.2 分段修正 SaD/Fu'],
   ['Fu','結構系統地震力折減係數（依韌性容量 R 換算）','韌性越好的系統 Fu 越大，設計地震力可越低'],
   ['Wi·hi / ΣWh','以重量乘高度分攤 V−Ft','屋頂另加 Ft，T≤0.7 s 可取 Ft=0']
  ],
  draw(svg){
   svg.append(
    el('rect',{x:8,y:8,width:504,height:194,rx:8,fill:'#fffdf8',stroke:'#d7dbd0'}),
    el('text',{x:22,y:28,fill:'#256d62','font-size':12,'font-weight':700},'建築耐震靜力法：總橫力 V 按樓高倒三角形向上放大分配'),
    // 4-story building
    el('rect',{x:164,y:50,width:96,height:126,fill:'#f2efe6',stroke:'#203a4a','stroke-width':2}),
    el('line',{x1:164,y1:82,x2:260,y2:82,stroke:'#203a4a'}),
    el('line',{x1:164,y1:114,x2:260,y2:114,stroke:'#203a4a'}),
    el('line',{x1:164,y1:146,x2:260,y2:146,stroke:'#203a4a'}),
    // Inverted triangle arrows
    el('line',{x1:54,y1:54,x2:156,y2:54,stroke:'#a14c22','stroke-width':3}),
    el('polygon',{points:'162,54 153,49 153,59',fill:'#a14c22'}),
    el('text',{x:24,y:58,fill:'#a14c22','font-size':11,'font-weight':700},'F4 (40%)'),
    el('line',{x1:80,y1:84,x2:156,y2:84,stroke:'#a14c22','stroke-width':2.4}),
    el('polygon',{points:'162,84 153,79 153,89',fill:'#a14c22'}),
    el('text',{x:48,y:88,fill:'#a14c22','font-size':10},'F3'),
    el('line',{x1:106,y1:114,x2:156,y2:114,stroke:'#a14c22','stroke-width':2}),
    el('polygon',{points:'162,114 153,109 153,119',fill:'#a14c22'}),
    el('text',{x:76,y:118,fill:'#a14c22','font-size':10},'F2'),
    el('line',{x1:132,y1:146,x2:156,y2:146,stroke:'#a14c22','stroke-width':1.5}),
    el('polygon',{points:'162,146 153,141 153,151',fill:'#a14c22'}),
    el('text',{x:102,y:150,fill:'#a14c22','font-size':10},'F1'),
    // Base shear box
    el('rect',{x:282,y:52,width:214,height:122,rx:8,fill:'#eef3eb'}),
    el('text',{x:294,y:76,fill:'#203a4a','font-size':11,'font-weight':700},'設計水平總橫力：'),
    el('text',{x:294,y:98,fill:'#256d62','font-size':12,'font-weight':700},'V = I·(SaD/Fu)修正·W/(1.4αy)'),
    el('text',{x:294,y:126,fill:'#203a4a','font-size':11,'font-weight':700},'樓層豎向分配（Ft=0）：'),
    el('text',{x:294,y:148,fill:'#a14c22','font-size':11,'font-weight':700},'Fx = V · (Wx·hx) / Σ(Wi·hi)')
   );
  }
 },
 'base-isolation':{
  title:'隔震設計雙重機制：拉長週期 Teff 避尖峰 ＋ 阻尼 BD 壓譜加速度',
  coeffs:[
   ['Keff','隔震墊在設計位移處的等效割線水平勁度','越軟（Keff 越小）週期拉得越長，地震力越小'],
   ['Teff','隔震後系統拉長的有效自然週期（常見 2～3 秒）','把建物從高加速度高原區移到長週期低加速度區'],
   ['BD','高阻尼隔震層對應之譜加速度折減係數','按譜段選係數，15% 時 BS＝1.465、B1＝1.375']
  ],
  draw(svg){
   svg.append(
    el('rect',{x:8,y:8,width:504,height:194,rx:8,fill:'#fffdf8',stroke:'#d7dbd0'}),
    el('text',{x:22,y:28,fill:'#256d62','font-size':12,'font-weight':700},'隔震原理：週期拉長避開尖峰 ＋ 阻尼折減 BD，位移集中於隔震層'),
    // Spectrum curve
    el('line',{x1:44,y1:168,x2:278,y2:168,stroke:'#203a4a','stroke-width':1.5}),
    el('line',{x1:44,y1:48,x2:44,y2:168,stroke:'#203a4a','stroke-width':1.5}),
    el('path',{d:'M44,104 L68,62 L134,62 Q178,108 268,144',fill:'none',stroke:'#a14c22','stroke-width':2}),
    el('path',{d:'M134,88 Q182,126 268,156',fill:'none',stroke:'#256d62','stroke-width':2.5}),
    el('circle',{cx:92,cy:62,r:4.5,fill:'#a14c22'}),
    el('circle',{cx:224,cy:142,r:5,fill:'#256d62'}),
    el('path',{d:'M98,64 Q168,78 218,136',fill:'none',stroke:'#ba8942','stroke-dasharray':'4 3','stroke-width':1.8}),
    el('text',{x:72,y:54,fill:'#a14c22','font-size':10,'font-weight':700},'固定基礎 T0'),
    el('text',{x:184,y:132,fill:'#256d62','font-size':10,'font-weight':700},'隔震譜值 ÷BD'),
    el('text',{x:256,y:184,fill:'#203a4a','font-size':10},'週期 T'),
    // Isolated building schematic
    el('rect',{x:336,y:54,width:118,height:74,fill:'#f2efe6',stroke:'#203a4a','stroke-width':2}),
    el('text',{x:356,y:96,fill:'#203a4a','font-size':11,'font-weight':700},'上部剛體平移'),
    el('rect',{x:346,y:128,width:24,height:18,fill:'#256d62'}),
    el('rect',{x:420,y:128,width:24,height:18,fill:'#256d62'}),
    el('line',{x1:320,y1:146,x2:470,y2:146,stroke:'#203a4a','stroke-width':2}),
    el('text',{x:334,y:168,fill:'#256d62','font-size':11,'font-weight':700},'隔震墊位移 DD = (SaD/BD)·W/Keff')
   );
  }
 },
 'soil-uplift-slope':{
  title:'左：深開挖承壓水頭抗上舉（σv/u）｜右：無限邊坡平行滲流折減',
  coeffs:[
   ['Hw = t + hw','承壓水頭須從「不透水黏土底面」起算總水頭','最常漏加黏土層厚度 t 而高估抗上舉安全係數'],
   ['FS,uplift','黏土覆土總重壓力 γsat·t 除以承壓水壓 γw·Hw','規範常要求 ≥ 1.20，不足須抽水降壓'],
   ['γ\' / γsat','無限砂坡滿水位平行滲流之有效應力折減比','用 (γsat−γw)/γsat 計算，本例為 0.5095']
  ],
  draw(svg){
   svg.append(
    el('rect',{x:8,y:8,width:504,height:194,rx:8,fill:'#fffdf8',stroke:'#d7dbd0'}),
    el('text',{x:22,y:28,fill:'#256d62','font-size':12,'font-weight':700},'左：深開挖抗上舉（總重壓 vs 底面水壓）｜右：無限邊坡平行滲流'),
    // Left: Excavation uplift
    el('rect',{x:34,y:76,width:180,height:48,fill:'#e3ece7',stroke:'#256d62','stroke-width':1.5}),
    el('text',{x:62,y:104,fill:'#203a4a','font-size':11,'font-weight':700},'黏土層 t（γsat·t ↓）'),
    el('rect',{x:34,y:124,width:180,height:44,fill:'#d5eaf5',stroke:'#2b7399','stroke-width':1.5}),
    el('text',{x:52,y:150,fill:'#2b7399','font-size':11,'font-weight':700},'承壓含水層 u = γw(t+hw) ↑'),
    el('line',{x1:22,y1:52,x2:222,y2:52,stroke:'#2b7399','stroke-dasharray':'4 3'}),
    el('text',{x:64,y:48,fill:'#2b7399','font-size':10},'▼ 承壓水頭高出開挖面 hw'),
    el('text',{x:48,y:186,fill:'#256d62','font-size':11,'font-weight':700},'FS = (γsat·t) / [γw(t+hw)]'),
    // Right: Infinite slope with seepage
    el('polygon',{points:'284,168 486,168 486,74',fill:'#efe6cf',stroke:'#ba8942','stroke-width':2}),
    el('line',{x1:284,y1:168,x2:486,y2:74,stroke:'#2b7399','stroke-width':2.5,'stroke-dasharray':'5 3'}),
    el('text',{x:344,y:104,fill:'#2b7399','font-size':11,'font-weight':700},'平行滿水位滲流'),
    el('text',{x:310,y:160,fill:'#624c24','font-size':11},'傾角 β'),
    el('text',{x:288,y:186,fill:'#a14c22','font-size':11,'font-weight':700},'FS = (γ\'/γsat)·(tanφ\'/tanβ)')
   );
  }
 },
 'soil-foundation':{
  title:'偏心基礎有效寬度（B\'=B−2e）與群樁塊體破壞比較',
  coeffs:[
   ['|e| ≤ B / 6','基礎基底維持全壓縮（不產生拉離）的核內門檻','B/6＜|M/P|＜B/2 時改採不承拉三角形接觸壓力'],
   ['B\' = B − 2e','Meyerhof 偏心基礎承載力折減後的有效寬度','沿 B 偏心時用 |e|，有效面積與實際接觸面積分別計算'],
   ['min(ηnQs, Qg)','群樁控制強度取「樁數×單樁×效率」與「塊體破壞」較小值','黏土中群樁常由外圍大塊體破壞控制']
  ],
  draw(svg){
   svg.append(
    el('rect',{x:8,y:8,width:504,height:194,rx:8,fill:'#fffdf8',stroke:'#d7dbd0'}),
    el('text',{x:22,y:28,fill:'#256d62','font-size':12,'font-weight':700},'左：偏心基礎核內壓力與 B\' 折減｜右：群樁塊體破壞面'),
    // Eccentric footing
    el('rect',{x:42,y:76,width:166,height:26,fill:'#dce0d6',stroke:'#203a4a','stroke-width':2}),
    el('line',{x1:142,y1:44,x2:142,y2:72,stroke:'#a14c22','stroke-width':2.5}),
    el('polygon',{points:'142,76 137,67 147,67',fill:'#a14c22'}),
    el('text',{x:148,y:58,fill:'#a14c22','font-size':11,'font-weight':700},'P (偏心 e)'),
    el('polygon',{points:'42,106 208,106 208,158 42,126',fill:'#e4f0ec',stroke:'#256d62','stroke-width':1.5}),
    el('text',{x:54,y:178,fill:'#256d62','font-size':11,'font-weight':700},'核內 e≤B/6；B\' = B − 2e'),
    // Pile group block
    el('rect',{x:294,y:60,width:164,height:20,fill:'#dce0d6',stroke:'#203a4a','stroke-width':2}),
    el('rect',{x:312,y:80,width:14,height:76,fill:'#61726f'}),
    el('rect',{x:368,y:80,width:14,height:76,fill:'#61726f'}),
    el('rect',{x:424,y:80,width:14,height:76,fill:'#61726f'}),
    el('rect',{x:306,y:80,width:138,height:80,fill:'none',stroke:'#a14c22','stroke-width':2,'stroke-dasharray':'5 3'}),
    el('text',{x:302,y:180,fill:'#a14c22','font-size':11,'font-weight':700},'塊體外周 Bg × Lg 整體破壞')
   );
  }
 },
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
   ['εt 與 φ','最外層拉筋拉應變決定延性與強度折減係數','用 dt 求 εt，與 εty 和 εty＋0.003 比較後決定 φ']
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
    el('text',{x:42,y:190,fill:'#61726f','font-size':11},'斷面 b × h'),
    // Strain
    el('line',{x1:190,y1:48,x2:190,y2:174,stroke:'#61726f'}),
    el('polygon',{points:'190,48 152,48 190,92',fill:'#fae4d8',stroke:'#a14c22','stroke-width':1.5}),
    el('polygon',{points:'190,92 246,156 190,156',fill:'#d8ece4',stroke:'#256d62','stroke-width':1.5}),
    el('text',{x:138,y:44,fill:'#a14c22','font-size':10},'εcu = 0.003'),
    el('text',{x:200,y:170,fill:'#256d62','font-size':10,'font-weight':700},'εt = εcu(dt−c)/c'),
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
   ['EIeff','柱子開裂後的有效抗彎剛度','0.4EcIg/(1+βdns)，βdns=0.6 時才是 0.25EcIg'],
   ['0.75·Pc','臨界挫屈載重 Pc 再打 75 折的安全門檻','分母 1 − Pu/(0.75·Pc) 最常漏寫 0.75'],
   ['Cm','端矩比 M1/M2 單曲率負、雙曲率正','0.6 − 0.4(M1/M2)，柱間有橫載取 1.0'],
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
    el('text',{x:54,y:96,fill:'#a14c22','font-size':10,'font-weight':700},'箍筋柱壓控 φ=0.65'),
    el('text',{x:54,y:156,fill:'#256d62','font-size':10,'font-weight':700},'拉控 φ=0.90'),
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
    el('text',{x:347,y:146,fill:'#61726f','font-size':11},'δns = Cm/[1−Pu/(0.75Pc)] ≥ 1')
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
   ['B1（梁柱）','有斜撐無橫載，m=M1/M2，單曲率負','取 max[1, 0.64(1−m)/(1−Pu/Pe1)+0.32m]']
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
   ['r = ω/ωn','外力頻率與結構自然頻率之比值','0＜ζ＜1/√2 時位移峰在 r=√(1−2ζ²)'],
   ['ζ（阻尼比）','黏滯阻尼係數與臨界阻尼係數的比值','鋼構約 2%、RC 約 5%；阻尼越大共振尖峰越矮'],
   ['M*n（有效質量）','每一階振態實際貢獻到地震基底剪力的質量','全部振態加總必等於總質量 Mtot（自檢鐵律）']
  ],
  draw(svg){
   svg.append(
    el('rect',{x:8,y:8,width:504,height:194,rx:8,fill:'#fffdf8',stroke:'#d7dbd0'}),
    el('text',{x:22,y:28,fill:'#256d62','font-size':12,'font-weight':700},'左：位移放大曲線（有阻尼）｜右：2-DOF 兩階正交振形'),
    // Resonance curve
    el('line',{x1:42,y1:168,x2:234,y2:168,stroke:'#203a4a','stroke-width':1.5}),
    el('line',{x1:42,y1:48,x2:42,y2:168,stroke:'#203a4a','stroke-width':1.5}),
    el('path',{d:'M42,140 C84,138 99,55 116,55 C131,55 135,151 228,162',fill:'none',stroke:'#a14c22','stroke-width':2.5}),
    el('line',{x1:124,y1:65,x2:124,y2:168,stroke:'#ba8942','stroke-dasharray':'3 3'}),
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
   ['Pw（靜水壓）','水的側向壓力係數恆為 1.0（不會折減！）','水壓另計，推力比還取決於單位重、土壓係數和水位']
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
    el('text',{x:388,y:96,fill:'#203a4a','font-size':11,'font-weight':700},'長期檢核摘例'),
    el('text',{x:388,y:116,fill:'#61726f','font-size':11},'1. 抗傾覆 ＞ 2.0'),
    el('text',{x:388,y:134,fill:'#61726f','font-size':11},'2. 抗滑動 ＞ 1.5'),
    el('text',{x:388,y:152,fill:'#61726f','font-size':11},'3. 全接觸 |e|≤B/6')
   );
  }
 }
};

export const MODEL_VISUAL_MAP={
 ...Object.fromEntries(Object.keys(extraVisuals).map(id=>[id,id])),
 'udl':'beam-vm','point':'beam-vm','cantilever':'beam-vm','frame':'beam-vm','beam-deflection':'beam-vm','point-deflection':'beam-vm',
 'p-delta':'p-delta','stability':'p-delta',
 'influence':'influence-line','two-loads':'influence-line',
 'truss':'indeterminate','truss-displacement':'indeterminate','propped':'indeterminate','force-flexibility':'indeterminate','settlement':'indeterminate','joint':'indeterminate',
 'rc-flexure':'rc-strain','tbeam':'rc-strain','rc-shear':'rc-strain','torsion':'rc-strain',
 'rc-capacity':'rc-capacity',
 'rc-column':'rc-pm','magnify':'rc-pm',
 'prestress':'prestress','loss':'prestress','prestress-range':'prestress',
 'ltb':'steel-ltb','torsional':'torsional','steel-interaction':'steel-interaction','steel-capacity':'steel-ltb',
 'weld':'steel-conn','eccentric':'steel-conn',
 'plastic':'steel-plastic',
 'period':'sdof-resonance','free':'sdof-resonance','damping':'sdof-resonance','harmonic':'sdof-resonance',
 'two-dof':'mdof-modes','modal':'mdof-modes','newmark':'mdof-modes',
 'base-shear':'seismic-base-shear','capacity':'seismic-base-shear','drift':'seismic-base-shear',
 'isolation':'base-isolation','interaction':'interaction','bridge':'base-isolation',
 'phase':'soil-consol','compaction':'soil-consol','oc-consolidation':'soil-consol','consolidation-time':'soil-consol','consolidation':'soil-consol',
 'earth':'soil-wall','wall':'soil-wall',
 'uplift':'soil-uplift-slope','slope':'soil-uplift-slope',
 'footing-eccentric':'soil-foundation','pile-group':'soil-foundation','bearing':'soil-foundation'
};

export function visualForModel(model){return VISUAL_GROUPS[MODEL_VISUAL_MAP[model]]??null;}

export function renderVisualSvg(group){
 const svg=el('svg',{viewBox:'0 0 520 210',role:'img','aria-label':group.title,class:'guide-svg'});
 group.draw(svg);
 return svg;
}
