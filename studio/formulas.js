// 五科高頻必背公式、考場常數與主動回憶抽考卡片（通用工程教材，單位依各科原卷規範）
export const FORMULA_CARDS={
 'structural-analysis':[
  {cat:'公式',name:'懸臂梁端彎矩 M0（轉角／撓度）',formula:'θB = M0·L / (EI)；ΔB = M0·L² / (2EI)',note:'量綱檢查：轉角 [F][L²]/EI、撓度 [F][L³]/EI。'},
  {cat:'公式',name:'懸臂梁端集中力 P0（轉角／撓度）',formula:'θB = P0·L² / (2EI)；ΔB = P0·L³ / (3EI)',note:'靜不定撐梁最常用柔度係數 fBB = L³ / (3EI)。'},
  {cat:'公式',name:'懸臂梁全跨均佈 w0（轉角／撓度）',formula:'θB = w0·L³ / (6EI)；ΔB = w0·L⁴ / (8EI)',note:'配合 fBB = L³/(3EI) 可直接秒推撐梁滾支反力 = 3wL/8。'},
  {cat:'公式',name:'懸臂梁三角形載重 q0（固定端最大）',formula:'θB = q0·L³ / (24EI)；ΔB = q0·L⁴ / (30EI)',note:'口訣：懸臂分母依序 1/2 → 2/3 → 6/8 → 24/30。'},
  {cat:'公式',name:'簡支梁端彎矩 M0（兩端轉角／跨中撓度）',formula:'θA = M0·L/(3EI)；θB = M0·L/(6EI)；ΔC = M0·L²/(16EI)',note:'遠端轉角恆為近端的一半（1/6 vs 1/3），最大撓度為 M0·L²/(9√3·EI)。'},
  {cat:'公式',name:'簡支梁跨中集中力 P0（轉角／最大撓度）',formula:'θA = θB = P0·L²/(16EI)；Δmax = P0·L³/(48EI)',note:'結構學最常出現基準值：16 與 48。'},
  {cat:'公式',name:'簡支梁全跨均佈 w0（轉角／最大撓度）',formula:'θA = θB = w0·L³/(24EI)；Δmax = 5·w0·L⁴/(384EI)',note:'口訣：簡支均佈 24 與 5/384。'},
  {cat:'公式',name:'簡支梁三角形載重 q0（左端最大）',formula:'θA = q0·L³/(45EI)；θB = 7·q0·L³/(360EI)；ΔC = 5·q0·L⁴/(768EI)',note:'跨中撓度 ΔC 不等於最大撓度（最大點略偏左）。'},
  {cat:'常數',name:'常見固端彎矩 FEM（兩端固定梁）',formula:'跨中集中力 PL/8；偏心 Pab²/L²；全跨均佈 wL²/12；支承沉陷 6EIΔ/L²',note:'遠端鉸支之修正固端彎矩：均佈 wL²/8、沉陷 3EIΔ/L²。'},
  {cat:'常數',name:'圖乘法常用面積與形心係數',formula:'同側三角×三角 = Lab/3；異側 = Lab/6；二次拋物線面積 = (2/3)bh',note:'積分兩曲線中至少須有一條為一次直線才可直接圖乘。'},
  {cat:'門檻',name:'二階 P-Δ 穩定係數與放大倍率',formula:'θ = P / (K·H)；AF = 1 / (1 − θ)',note:'θ ＞ 0.10 須計入二階效應；單位統一用 kN 與 m。'}
 ],
 'reinforced-concrete':[
  {cat:'常數',name:'混凝土材料常數（台灣重力制 kgf/cm²）',formula:'Ec = 15000√fc\'；fr = 2√fc\'；Es = 2.04×10⁶；εcu = 0.003',note:'fc\' ≤ 280 kgf/cm² 時 β1 = 0.85；每增 70 減 0.05（下限 0.65）。'},
  {cat:'常數',name:'強度折減係數 φ 速背表',formula:'拉控 0.90；剪力/扭力 0.75；橫箍柱壓控 0.65；螺箍柱 0.75；承壓 0.65',note:'最外層拉筋 εt ≥ 0.005 才屬拉力控制（φ = 0.90）。'},
  {cat:'公式',name:'單筋梁撓曲強度與最小鋼筋量',formula:'a = As·fy/(0.85fc\'b)；Mn = As·fy·(d−a/2)；As,min = max(0.8√fc\'/fy, 14/fy)·bw·d',note:'1 tf·m = 10⁵ kgf·cm；務必驗算 a ＜ d 與拉筋降伏。'},
  {cat:'公式',name:'混凝土剪力強度與箍筋間距',formula:'Vc = 0.53√fc\'·bw·d；Vs = Av·fyt·d / s ≤ 2.12√fc\'·bw·d',note:'當 Vs ＞ 1.06√fc\'·bw·d 時，最大箍筋間距由 d/2（600 mm）減半為 d/4（300 mm）。'},
  {cat:'公式',name:'長細柱臨界載重與有側撐放大 δns',formula:'Pc = π²·EIeff/(k·lu)²；Cm = 0.6+0.4(M1/M2)≥0.4；δns = Cm/(1−Pu/0.75Pc)≥1.0',note:'分母必有 0.75；細長比門檻：有側撐 34−12(M1/M2)、無側撐 22。'},
  {cat:'公式',name:'耐震特殊梁可能彎矩與容量剪力',formula:'Mpr（採 1.25fy、φ=1.0）；Vsway = (Mpr1+Mpr2)/ln；Ve = Vsway + Vg',note:'強柱弱梁檢核：ΣMnc ≥ 1.2·ΣMnb；Vsway ≥ Ve/2 且低軸力時 Vc = 0。'},
  {cat:'公式',name:'預力斷面四項應力疊加式',formula:'f = Pe/A ± Pe·e/S ∓ M/S（壓正拉負）',note:'傳力階段用初始預力 Pi＋自重 Mg；使用階段用有效預力 Pe＋總彎矩 Mt。'},
  {cat:'門檻',name:'雙向板穿孔剪力臨界周長與強度',formula:'臨界斷面距柱面 d/2；Vc = 1.06√fc\'·b0·d（內柱矩形簡化基準）',note:'角柱僅兩邊、邊柱三邊、內柱四邊計入臨界周長 b0。'}
 ],
 'steel-structures':[
  {cat:'常數',name:'原卷常見鋼材常數（tf/cm² 與 cm 系）',formula:'Fy = 2.5（或 2.35）tf/cm²；Fu = 4.1 tf/cm²；E = 2040 tf/cm²',note:'斷面性質 A/I/S/Z/r 與構材長採 cm 系；型鋼寬厚與銲腳採 mm。'},
  {cat:'常數',name:'LRFD 強度折減係數 φ 速背表',formula:'拉降伏 0.90；拉裂 0.75；受壓 0.85；受彎 0.90；受剪 0.90；填角銲 0.75',note:'軸拉同時比對全斷面降伏（0.9FyAg）與有效淨斷面拉裂（0.75FuAe）。'},
  {cat:'公式',name:'受壓柱臨界挫屈應力 Fcr',formula:'λc = (KL/rπ)√(Fy/E)；λc≤1.5 → 0.658^(λc²)·Fy；λc＞1.5 → (0.877/λc²)·Fy',note:'弱軸 ry 常控制最大細長比 KL/r；有效長度係數 K 視側撐條件。'},
  {cat:'公式',name:'鋼梁塑性彎矩與側扭屈曲 LTB 門檻',formula:'Mp = Fy·Z；Lp = 1.76·ry√(E/Fy)；Mn = Cb·[線性折減] ≤ Mp',note:'無論彎矩梯度係數 Cb 多大，標稱彎矩絕不可超過 Mp。'},
  {cat:'公式',name:'梁柱二階放大 B1 與 LRFD 雙線性互制',formula:'B1 = Cm/(1−Pu/Pe1)≥1.0；Pu/φPn≥0.2 → 比值+(8/9)(Mux/φMnx+Muy/φMny)≤1.0',note:'當 Pu/(φcPn) ＜ 0.2 時，軸力比改除以 2 再加彎矩比（不乘 8/9）。'},
  {cat:'公式',name:'填角銲道有效喉厚與單位換算',formula:'te = 0.707a；φRn = 0.75×(0.60·FEXX)·te·L / 100（tf）',note:'te 與 L 用 mm、FEXX 用 tf/cm²，乘積記得除以 100 轉為 tf。'},
  {cat:'公式',name:'偏心接合彈性向量合成',formula:'fv = P/Ltot；ftx = T·y/Ip；fty = T·x/Ip；fR = √[ftx²+(fv+fty)²]',note:'偏心同側最遠角點之垂直分量與直接剪力同向相加。'},
  {cat:'門檻',name:'塑性分析梁崩塌機構係數',formula:'外跨（簡支—連續）內功 = 3Mp·θ；內跨（兩端固定／連續）內功 = 4Mp·θ',note:'上限定理逐一測試所有可能機構，取最小載重控制。'}
 ],
 'structural-dynamics':[
  {cat:'公式',name:'單自由度基本振動週期與阻尼週期',formula:'ωn = √(k/m)；Tn = 2π/ωn；ζ = c/(2mωn)；Td = Tn/√(1−ζ²)',note:'質量 m 用 kg、勁度 k 用 N/m（kN/m 記得 ×1000）。'},
  {cat:'公式',name:'對數衰減率反推阻尼比',formula:'δ = (1/n)·ln(u0 / un)；小阻尼 ζ ≈ δ / (2π)',note:'使用自然對數 ln，跨越多週期務必除以週期數 n。'},
  {cat:'公式',name:'簡諧穩態放大係數與共振極值',formula:'r = ω/ωn；Rd = 1/√[(1−r²)²+(2ζr)²]；共振 (r=1) → Rd = 1/(2ζ)',note:'阻尼比 5% 時共振靜力放大達 10 倍。'},
  {cat:'常數',name:'反應譜換算鐵三角（Sd／Sv／Sa）',formula:'Sv = ω·Sd；Sa = ω·Sv = ω²·Sd = (2π/T)²·Sd',note:'記住乘一次 ω 得偽速度、乘兩次 ω 得偽加速度。'},
  {cat:'公式',name:'多自由度特徵值、振態參與與有效質量',formula:'det(K−ω²M)=0；Γn = ({φn}ᵀMι)/({φn}ᵀM{φn})；M*n = Ln²/Mn',note:'自檢鐵律：{φ1}ᵀM{φ2}=0 且 ΣM*n = Mtot。'},
  {cat:'公式',name:'台灣建築耐震設計水平總橫力與豎向分配',formula:'V = (I / (1.4·αy))·(SaD / Fu)·W；Fx = (V−Ft)·(Wx·hx)/Σ(Wi·hi)',note:'分母必有 1.4；當 T ＞ 0.7 s 時頂層集中力 Ft = 0.07TV ≤ 0.25V。'},
  {cat:'公式',name:'隔震系統有效週期與阻尼折減位移',formula:'Teff = 2π√(W/(g·Keff))；DD = (SaD / BD)·(W / Keff)',note:'有效阻尼提高使 BD ＞ 1.0，同步降低設計位移與剪力。'},
  {cat:'門檻',name:'Newmark-β 數值積分穩定參數',formula:'平均加速度法：γ = 1/2、β = 1/4（無條件穩定）；線性加速度法：β = 1/6',note:'線性加速度法步長門檻 Δt/Tn ≤ 0.551。'}
 ],
 'soil-foundations':[
  {cat:'公式',name:'土壤三相圖必背恆等式',formula:'S·e = w·Gs；n = e/(1+e)；γ = (Gs+Se)γw/(1+e)；γd = γ/(1+w)',note:'令 Vs = 1 可秒推所有單位重；恆有 γsat ＞ γ ＞ γd ＞ γ\'。'},
  {cat:'公式',name:'滲流流速、有效應力與抗砂湧安全係數',formula:'σ\' = σ − u；v = k·i；vs = v/n；ic = (Gs−1)/(1+e)；FS = ic / iexit',note:'孔隙水壓 u = γw·hw；真實孔隙流速 vs 必大於達西流速 v。'},
  {cat:'公式',name:'超壓密黏土跨 σ\'c 兩段主壓密沉陷',formula:'Sc = [H/(1+e0)]·[Cs·log10(σ\'c/σ\'0) + Cc·log10((σ\'0+Δσ)/σ\'c)]',note:'使用常用對數 log10，分母必為 1 + e0。'},
  {cat:'公式',name:'一維壓密時間因數與排水路徑',formula:'t = Tv·Hdr² / Cv；T50 = 0.197；T90 = 0.848；U≤60% → Tv = (π/4)U²',note:'雙向排水 Hdr = H/2、單向排水 Hdr = H（平方造成時間差 4 倍！）。'},
  {cat:'常數',name:'三軸試驗排水條件對照表（UU／CU／CD）',formula:'UU：不壓密不排水（φu=0）；CU：壓密不排水（測 Δu 得 c\',φ\'）；CD：慢剪（Δu=0）',note:'短期黏土穩定用 UU，長期穩定用 CD 或 CU 有效應力參數。'},
  {cat:'公式',name:'朗金主動／被動土壓與張力裂縫深度',formula:'Ka = tan²(45°−φ\'/2)；Kp = 1/Ka；zc = 2c\'/(γ√Ka)',note:'地下水位下有效土壓用 γ\'·Ka，靜水壓 γw·hw 係數恆為 1 另行疊加。'},
  {cat:'門檻',name:'擋土牆穩定與淺基礎偏心檢核門檻',formula:'抗傾倒 ≥ 2.0；抗滑動 ≥ 1.5；核內偏心 e ≤ B/6；有效寬度 B\' = B − 2e',note:'所有力矩統一對牆趾（Toe）取矩最不易正負號混亂。'},
  {cat:'公式',name:'深開挖抗上舉與平行滲流無限邊坡',formula:'FS,uplift = (γsat·t)/[γw(t+hw)] ≥ 1.20；滿水砂坡 FS = (γ\'/γsat)·(tanφ\'/tanβ)',note:'上舉水頭由黏土底面起算 (t+hw)；滿水滲流使砂坡 FS 近似減半。'}
 ]
};

// 台灣混凝土結構設計規範 112 年版（對齊 ACI 318-19）vs 100 年舊版關鍵參數對照表（重力制 kgf/cm², tf, mm）
export const RC_CODE_DIFFS=[
 {item:'拉力控制應變門檻 εt',oldVal:'固定 εt ≥ 0.005（φ = 0.90）；壓控 εt ≤ 0.002',newVal:'隨鋼筋連動 εt ≥ εty + 0.003；壓控 εt ≤ εty',tip:'SD420W 仍約 0.005，但改用 SD550W（fy=5600）時門檻升至 0.0057，易誤套舊值。'},
 {item:'單向構材剪力強度 Vc',oldVal:'固定 0.53·λ·√fc\'·bw·d（不計尺寸效應）',newVal:'Av≥Av,min 維持 0.53√fc\'；Av＜Av,min 改 2.12·λs·λ·(ρw)^(1/3)·√fc\'·bw·d',tip:'無剪力筋厚構件（d＞250 mm）須乘尺寸效應 λs = √[2/(1+0.004d)] ≤ 1.0（d 用 mm）。'},
 {item:'雙向板穿孔剪力 Vc',oldVal:'1.06·λ·√fc\'·b0·d（無尺寸效應折減）',newVal:'無剪力筋板須乘 λs：1.06·λs·λ·√fc\'·b0·d',tip:'厚基礎板或無梁板 d 大時 λs 顯著折減，直接影響抗衝剪檢核。'},
 {item:'撓度有效慣性矩 Ie',oldVal:'Branson 三次方：(Mcr/Ma)³·Ig + [1−(Mcr/Ma)³]·Icr',newVal:'Bischoff 平方（Ma＞2Mcr/3）：Icr / [1 − ((2Mcr/3Ma)²)·(1−Icr/Ig)]',tip:'舊公式對低配筋率梁會高估剛度、低估撓度；新公式改採 2/3·Mcr 開裂門檻。'},
 {item:'設計降伏強度 fy 上限',oldVal:'一般主筋 5600、箍筋 4200、耐震主筋 4200 kgf/cm²',newVal:'耐震特殊構材主筋放寬至 SD550W（5600）、圍束箍筋最高達 7000 kgf/cm²',tip:'採用高強鋼筋時須同步檢核 εty+0.003 與接頭穿柱深度比加嚴規定。'},
 {item:'受拉標準彎鉤伸展 ldh',oldVal:'(0.075·ψe·fy / (λ√fc\'))·db（線性 db）',newVal:'改採 db^1.5 非線性式，新增圍束 ψr、位置 ψo、強度 ψc 係數',tip:'大號數主筋（#8 以上）所需彎鉤錨定深度較舊規範明顯增加。'},
 {item:'耐震特殊柱軸壓圍束',oldVal:'兩式控制（Ag/Ach 與 fc\'/fyt）',newVal:'高軸壓（Pu＞0.3Ag·fc\' 或 fc\'＞700）新增第三式：0.2·kf·kn·Pu/(fyt·Ach)',tip:'高軸壓柱圍束箍筋量顯著提高，且須符合橫向支撐間距 hx 限制。'},
 {item:'耐震梁柱接頭深度比',oldVal:'梁主筋穿過柱深 h/db ≥ 20（SD420W）',newVal:'SD420W 維持 20；改用 SD550W 須提高至 h/db ≥ 26',tip:'接頭剪力基準仍為內 5.3／邊 4.0／角 3.2 √fc\'·Aj，但鋼筋等級直接影響柱寬。'},
 {item:'地震載重組合垂直項',oldVal:'1.2D + 1.0E + 1.0L；0.9D + 1.0E',newVal:'明確併入垂直地震 ±0.2·SDS·D → (1.2+0.2SDS)D 與 (0.9−0.2SDS)D',tip:'檢核柱軸壓上限與抗傾倒拉拔時，須留意垂直地震對 D 係數之加減。'},
 {item:'單向板／梁免配箍筋門檻',oldVal:'梁 Vu ≤ 0.5·φVc 可免配最小剪力筋',newVal:'門檻收緊為 Vu ≤ φ·λ·0.265·√fc\'·bw·d（並檢核 λs）',tip:'高剪力或深斷面構材更容易觸發最小剪力筋配置要求。'}
];

