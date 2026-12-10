import {FORMULA_CARDS_EXTRA} from './formulas-extra.js?v=0.17.4';
// 五科高頻必背公式、考場常數與主動回憶抽考卡片（每科 40 張，共 200 張；單位依各科原卷規範）
export const FORMULA_CARDS={
 'structural-analysis':[
  {cat:'公式',name:'懸臂梁端彎矩 M0（轉角／撓度）',formula:'θB = M0·L / (EI)；ΔB = M0·L² / (2EI)',note:'量綱檢查：轉角 [F][L²]/EI、撓度 [F][L³]/EI。'},
  {cat:'公式',name:'懸臂梁端集中力 P0（轉角／撓度）',formula:'θB = P0·L² / (2EI)；ΔB = P0·L³ / (3EI)',note:'靜不定撐梁最常用柔度係數 fBB = L³ / (3EI)。'},
  {cat:'公式',name:'懸臂梁全跨均佈 w0（轉角／撓度）',formula:'θB = w0·L³ / (6EI)；ΔB = w0·L⁴ / (8EI)',note:'配合 fBB = L³/(3EI) 可直接秒推撐梁滾支反力 = 3wL/8。'},
  {cat:'公式',name:'懸臂梁三角形載重 q0（固定端最大）',formula:'θB = q0·L³ / (24EI)；ΔB = q0·L⁴ / (30EI)',note:'口訣：懸臂分母依序 1/2 → 2/3 → 6/8 → 24/30。'},
  {cat:'公式',name:'簡支梁端彎矩 M0（兩端轉角／跨中撓度）',formula:'θA = M0·L/(3EI)；θB = M0·L/(6EI)；ΔC = M0·L²/(16EI)',note:'遠端轉角恆為近端的一半（1/6 vs 1/3），最大撓度 M0·L²/(9√3·EI)。'},
  {cat:'公式',name:'簡支梁跨中集中力 P0（轉角／最大撓度）',formula:'θA = θB = P0·L²/(16EI)；Δmax = P0·L³/(48EI)',note:'結構學最常出現基準值：16 與 48。'},
  {cat:'公式',name:'簡支梁全跨均佈 w0（轉角／最大撓度）',formula:'θA = θB = w0·L³/(24EI)；Δmax = 5·w0·L⁴/(384EI)',note:'口訣：簡支均佈 24 與 5/384。'},
  {cat:'公式',name:'簡支梁三角形載重 q0（左端最大）',formula:'θA = q0·L³/(45EI)；θB = 7·q0·L³/(360EI)；ΔC = 5·q0·L⁴/(768EI)',note:'跨中撓度 ΔC 不等於最大撓度（最大點略偏左）。'},
  {cat:'常數',name:'常見固端彎矩 FEM（兩端固定梁）',formula:'跨中集中力 PL/8；偏心 Pab²/L²；全跨均佈 wL²/12；三角 wL²/20 與 wL²/30',note:'遠端鉸支之修正固端彎矩：均佈 wL²/8、集中力 3PL/16。'},
  {cat:'常數',name:'支承沉陷固端彎矩（兩端固定 vs 一端鉸支）',formula:'兩端固定 FEM = 6EIΔ / L²；遠端鉸支 FEM = 3EIΔ / L²',note:'順時針桿弦轉角 ψ = Δ/L 對應逆時針固端彎矩，符號務必統一。'},
  {cat:'常數',name:'圖乘法常用面積與形心係數',formula:'同側三角×三角 = Lab/3；異側 = Lab/6；二次拋物線面積 = (2/3)bh',note:'積分兩曲線中至少須有一條為一次直線才可直接圖乘。'},
  {cat:'公式',name:'傾角變位法基本方程式',formula:'MAB = (2EI/L)·(2θA + θB − 3ψ) + FEMAB',note:'遠端 B 為鉸支時改寫為 MAB = (3EI/L)·(θA − ψ) + FEM\'AB。'},
  {cat:'常數',name:'彎矩分配法勁度折減與傳遞係數',formula:'遠端固定 k = I/L（COF = 1/2）；遠端鉸支 k = 3I/(4L)（COF = 0）',note:'對稱跨取 k = I/(2L)；反對稱跨取 k = 3I/(2L) 可免迭代。'},
  {cat:'公式',name:'力法諧合方程式與柔度對稱性',formula:'Δi0 + Σ(fij·Xj) = δi；Betti-Maxwell 定理：fij = fji',note:'支承向下沉陷 δi 置於等號右側，與贅力假設方向同向為正。'},
  {cat:'門檻',name:'桁架零力桿兩大速判法則',formula:'① 兩桿非共線無外力節點 → 兩桿皆零；② 三桿兩共線無外力 → 第三桿為零',note:'拆解複雜桁架前先劃掉零力桿，可減少一半計算量。'},
  {cat:'公式',name:'桁架虛功位移（含軸力、溫差與誤差）',formula:'Δ = Σ(N·n·L / EA) + Σ(n·α·ΔT·L) + Σ(n·e)',note:'桿件受拉為正、受壓為負；溫度升高伸長取正。'},
  {cat:'公式',name:'簡支梁影響線尖峰與包絡極值',formula:'距左端 a 處彎矩尖峰 yC = ab/L；剪力左右尖峰為 −a/L 與 +b/L',note:'移動輪軸組須逐一將重軸放尖峰求 Σ(Pi·yi) 取最大。'},
  {cat:'門檻',name:'平面結構靜不定度判別式',formula:'桁架 i = (m + r) − 2j；剛架 i = (3m + r) − (3j + c)',note:'i ≥ 0 僅為必要條件，仍須目視檢查有無幾何不穩定或局部機構。'},
  {cat:'常數',name:'共軛梁支承轉換對照表',formula:'自由端↔固定端；內鉸↔內支承；簡支端維持簡支',note:'共軛梁載重為 M/(EI)，剪力即真實轉角 θ，彎矩即真實撓度 Δ。'},
  {cat:'門檻',name:'二階 P-Δ 穩定係數與放大倍率',formula:'θ = P / (K·H)；AF = 1 / (1 − θ)；Keff = K(1 − θ)',note:'θ ＞ 0.10 須計入二階效應；單位統一用 kN 與 m。'}
 ],
 'reinforced-concrete':[
  {cat:'常數',name:'混凝土彈性模數 Ec（112 新版 vs 100 舊版！）',formula:'112 新版：常重 Ec = 12000√fc\'（0.11·wc^1.5√fc\'）；100 舊版：15000√fc\'',note:'台灣本土粒料修正下修 20%（kgf/cm²），直接影響撓度、長細柱 Pc 與週期！'},
  {cat:'常數',name:'混凝土破裂模數 fr、β1 與極限壓應變',formula:'fr = 2λ√fc\'；εcu = 0.003；fc\'≤280 → β1=0.85（每增 70 減 0.05，下限 0.65）',note:'Es = 2.04×10⁶ kgf/cm²；輕質混凝土依規定乘修正因數 λ。'},
  {cat:'常數',name:'強度折減係數 φ 與 112 新版拉控門檻',formula:'拉控 φ=0.90（εt ≥ εty+0.003）；壓控橫箍 0.65／螺箍 0.75（εt ≤ εty）；剪／扭 0.75',note:'SD420W 仍約 0.005，但 SD550W（fy=5600）拉控門檻提高至 0.0057！'},
  {cat:'公式',name:'單筋梁撓曲強度與最小鋼筋量',formula:'a = As·fy/(0.85fc\'b)；Mn = As·fy·(d−a/2)；As,min = max(0.8√fc\'/fy, 14/fy)·bw·d',note:'1 tf·m = 10⁵ kgf·cm；務必驗算 a ＜ d 與拉筋應變 εt。'},
  {cat:'公式',name:'雙筋梁壓力筋降伏判別',formula:'εs\' = 0.003·(c − d\') / c ≥ εy；若未降伏則 fs\' = Es·εs\' 代入二次式解 c',note:'精算壓力筋合力時須扣除被取代混凝土應力 0.85fc\'。'},
  {cat:'公式',name:'T 形梁翼緣／腹板兩段判別',formula:'先以 bf 算 a：a≤hf 按矩形梁；a＞hf 拆 Cf = 0.85fc\'(bf−bw)hf ＋ Cw = 0.85fc\'bw·a',note:'負彎矩區翼緣受拉無效，一律按腹板寬度 bw 設計。'},
  {cat:'公式',name:'112 新版單向構材剪力強度 Vc 與尺寸效應 λs',formula:'Av≥Av,min：0.53λ√fc\'·bw·d；Av＜Av,min：2.12·λs·λ·(ρw)^(1/3)√fc\'·bw·d',note:'尺寸效應 λs = √[2/(1+0.004d)] ≤ 1.0（d 用 mm），厚構件無箍筋折減顯著！'},
  {cat:'門檻',name:'梁箍筋上限、間距減半與免配門檻',formula:'Vs ≤ 2.12√fc\'·bw·d；Vs＞1.06√fc\'·bw·d 間距減半（d/4 或 300 mm）；免配 Vu≤φ·0.265λ√fc\'·bw·d',note:'最小剪力筋 Av,min = max(0.2√fc\'·bw·s/fy, 3.5·bw·s/fy)。'},
  {cat:'公式',name:'雙向板穿孔剪力 Vc（112 新版含 λs）',formula:'無剪力筋板 Vc = 1.06·λs·λ·√fc\'·b0·d（並檢核 β 與 αs 兩式取最小）',note:'臨界斷面距柱面 d/2；αs 內柱 40、邊柱 30、角柱 20。'},
  {cat:'公式',name:'112 新版撓度有效慣性矩 Bischoff Ie',formula:'Ma ≤ (2/3)Mcr 取 Ig；Ma ＞ (2/3)Mcr 取 Ie = Icr / [1 − (2Mcr/3Ma)²(1 − Icr/Ig)]',note:'舊版為 Branson 三次方；長期撓度附加倍率 λΔ = ξ / (1 + 50ρ\')（5 年以上 ξ=2.0）。'},
  {cat:'公式',name:'RC 柱平衡破壞深度 cb 與最大軸壓截切',formula:'cb = [6120/(6120+fy)]·d；最大軸壓橫箍 0.80Pn0、螺箍 0.85Pn0',note:'Pn0 = 0.85fc\'(Ag−Ast) + fy·Ast；偏心距 e = Mn/Pn 比對 eb 速判壓控拉控。'},
  {cat:'公式',name:'長細柱臨界載重 Pc 與有側撐放大 δns',formula:'Pc = π²·EIeff/(k·lu)²；Cm = 0.6+0.4(M1/M2)≥0.4；δns = Cm/(1−Pu/0.75Pc)≥1.0',note:'分母必有 0.75；細長比門檻：有側撐 34−12(M1/M2)、無側撐 22。'},
  {cat:'公式',name:'扭力開裂門檻 Tth 與空間桁架閉合箍筋',formula:'Tth = 0.265λ√fc\'·(Acp²/pcp)；Tn = 2A0·At·fyt·cotθ / s（A0 = 0.85Aoh）',note:'相容扭力可折減至 Tcr = 4Tth 設計；平衡扭力不可折減。'},
  {cat:'公式',name:'耐震特殊梁可能彎矩 Mpr 與容量剪力 Ve',formula:'Mpr（採 1.25fy、φ=1.0）；Vsway = (Mpr1+Mpr2)/ln；Ve = Vsway + Vg',note:'當 Vsway ≥ Ve/2 且軸力 Pu ＜ 0.05Agfc\' 時取 Vc = 0。'},
  {cat:'門檻',name:'耐震強柱弱梁與梁柱接頭剪力係數',formula:'ΣMnc ≥ 1.2·ΣMnb；接頭剪力內 5.3／邊 4.0／角 3.2 √fc\'·Aj',note:'112 新版梁筋穿柱深度比：SD420W 為 h/db ≥ 20；SD550W 提高至 ≥ 26。'},
  {cat:'門檻',name:'112 新版耐震特殊柱高軸壓第三式圍束',formula:'Pu＞0.3Agfc\' 或 fc\'＞700 時增列：Ash/(s·bc) ≥ 0.2·kf·kn·Pu/(fyt·Ach)',note:'併同原本 Ag/Ach 與 fc\'/fyt 兩式取最大值控制。'},
  {cat:'公式',name:'剪力牆標稱剪力強度與 112 新版上限',formula:'Vn = (αc·λ√fc\' + ρt·fyt)·Acv ≤ 2.12√fc\'·Acv（100 舊版上限為 2.65）',note:'hw/lw ≤ 1.5 時 αc = 0.80；hw/lw ≥ 2.0 時 αc = 0.53（中間線性內插）。'},
  {cat:'公式',name:'預力斷面四項應力疊加與載重平衡法',formula:'f = Pe/A ± Pe·e/S ∓ M/S（壓正拉負）；拋物線鋼腱等效上頂力 wp = 8Pe·e/L²',note:'傳力階段用 Pi＋自重 Mg；使用階段用有效預力 Pe＋總彎矩 Mt。'},
  {cat:'公式',name:'預力瞬時損失（彈性縮短與摩擦損失）',formula:'先拉 ΔfpES = n·fcgp；後拉摩擦 ΔfpF = fpj·(1 − e^-(μα+kx))',note:'角度 α 須用弧度 rad；後拉單束同時施拉無彈性縮短損失。'},
  {cat:'公式',name:'受拉直線伸展長度 ld 與 112 新版彎鉤 ldh',formula:'直線 ld 依保護層／箍筋與上層筋 ψt=1.3 修正；112 新版彎鉤 ldh 改採 db^1.5 關係',note:'大號數鋼筋（#8 以上）新版彎鉤伸展長度顯著長於舊版線性公式。'}
 ],
 'steel-structures':[
  {cat:'常數',name:'原卷常見鋼材常數（tf/cm² 與 cm 系）',formula:'Fy = 2.5（或 2.35）tf/cm²；Fu = 4.1 tf/cm²；E = 2040 tf/cm²；G = 785 tf/cm²',note:'斷面性質 A/I/S/Z/r 與構材長採 cm 系；型鋼寬厚與銲腳採 mm。'},
  {cat:'常數',name:'LRFD 強度折減係數 φ 總表',formula:'拉降伏 0.90；拉裂 0.75；受壓 0.85；受彎 0.90；受剪 0.90；填角銲 0.75',note:'高強度螺栓受剪／受拉 φ = 0.75；承壓 φ = 0.75。'},
  {cat:'常數',name:'ASD 安全係數 Ω 與 LRFD 對應關係',formula:'拉降伏 1.67；拉裂 2.00；受壓 1.67；受彎 1.67；受剪 1.50（或 1.67）',note:'近似換算關係 Ω ≈ 1.5 / φ（例：1.5 / 0.90 = 1.67）。'},
  {cat:'公式',name:'受拉構材雙重控制與有效淨斷面',formula:'全斷面降伏 φPn = 0.90FyAg；淨斷面拉裂 φPn = 0.75FuAe（Ae = U·An）',note:'螺栓孔徑計算淨寬時須加 3 mm（1/8 in），交錯孔另加 s²/(4g)。'},
  {cat:'公式',name:'塊狀剪力破壞雙路徑公式',formula:'Rn = 0.6FuAnv + UbsFuAnt ≤ 0.6FyAgv + UbsFuAnt（φ = 0.75）',note:'比較抗剪拉裂與抗剪降伏取較小值；均勻受拉 Ubs = 1.0。'},
  {cat:'公式',name:'受壓柱臨界挫屈應力 Fcr（兩段式）',formula:'λc = (KL/rπ)√(Fy/E)；λc≤1.5 → 0.658^(λc²)·Fy；λc＞1.5 → (0.877/λc²)·Fy',note:'弱軸 ry 常控制最大細長比 KL/r；構材建議 KL/r ≤ 200。'},
  {cat:'常數',name:'柱有效長度係數 K 建議設計值',formula:'兩端固定 0.65；一固一鉸 0.80；兩端鉸支 1.0；懸臂 2.1；一固一平移 1.2',note:'剛架柱 K 值由節點勁度比 GA、GB 查列線圖（區分有／無側撐）。'},
  {cat:'公式',name:'單對稱斷面撓曲扭轉挫屈',formula:'Fe = [(Fey+Fez)/(2H)]·[1 − √(1 − 4FeyFezH/(Fey+Fez)²)]',note:'耦合係數 H = 1 − y0²/r0²；雙對稱斷面 y0=0 故解耦取最小值。'},
  {cat:'門檻',name:'工字型梁結實斷面寬厚比門檻（λp）',formula:'翼緣 bf/(2tf) ≤ 0.38√(E/Fy)；腹板 h/tw ≤ 3.76√(E/Fy)',note:'超過 λp 為非結實斷面（須檢核局部挫屈）；受壓構材限值更嚴格。'},
  {cat:'公式',name:'鋼梁塑性彎矩 Mp 與形狀因數',formula:'Mp = Fy·Z；My = Fy·S；形狀因數 f = Z/S（矩形 1.5、工字型約 1.12）',note:'Z 必大於 S（即 Mp ＞ My），單位 tf·m（tf/cm² × cm³ ÷ 100）。'},
  {cat:'公式',name:'梁側向扭轉挫屈 LTB 界限長度 Lp 與 Cb',formula:'Lp = 1.76·ry√(E/Fy)；Mn = Cb·[Mp − (Mp−Mr)(Lb−Lp)/(Lr−Lp)] ≤ Mp',note:'Cb = 12.5Mmax/(2.5Mmax+3MA+4MB+3MC)；放大後仍受 Mp 截切。'},
  {cat:'公式',name:'鋼梁腹板剪力強度 Vn',formula:'Vn = 0.6·Fy·Aw·Cv（Aw = d·tw；未加勁腹板 h/tw ≤ 2.24√(E/Fy) 時 Cv=1.0, φv=1.0）',note:'高深腹板若配置橫向加勁板可計入張力場作用提升剪力容量。'},
  {cat:'公式',name:'梁柱二階放大係數 B1 與 B2',formula:'B1 = Cm/(1−Pu/Pe1)≥1.0；B2 = 1 / [1 − ΣPu·Δoh/(ΣH·L)] ≥ 1.0',note:'總二階彎矩 Mu = B1·Mnt + B2·Mlt；無側撐剛架兩項皆須計算。'},
  {cat:'公式',name:'LRFD 梁柱雙線性互制檢核（0.2 門檻）',formula:'Pu/φPn≥0.2 → 比值+(8/9)(Mux/φMnx+Muy/φMny)≤1.0；＜0.2 → (軸力比/2)+彎矩比≤1.0',note:'先判別軸力比是否達 0.2，再決定切換哪一條互制公式。'},
  {cat:'公式',name:'高強度螺栓受剪、承壓與滑動臨界',formula:'剪力 φRn = 0.75·Fnv·Ab·m；承壓 Rn = 1.2LctFu ≤ 2.4dtFu',note:'m 為受剪面數（單剪 1、雙剪 2）；螺紋位於剪力面時 Fnv 較低。'},
  {cat:'公式',name:'螺栓拉剪複合互制修正抗拉應力',formula:'F\'nt = 1.3·Fnt − (Fnt / (φ·Fnv))·frv ≤ Fnt',note:'當剪應力 frv ≤ 0.3·φFnv 時可忽略拉剪互制直接用 Fnt。'},
  {cat:'公式',name:'填角銲道有效喉厚與單位換算',formula:'te = 0.707a；φRn = 0.75×(0.60·FEXX)·te·L / 100（tf）',note:'te 與 L 用 mm、FEXX 用 tf/cm²，乘積除以 100 才得 tf。'},
  {cat:'公式',name:'偏心接合彈性向量合成',formula:'fv = P/Ltot；ftx = T·y/Ip；fty = T·x/Ip；fR = √[ftx²+(fv+fty)²]',note:'偏心同側最遠端點垂直分量同向相加，再與水平分量做向量合成。'},
  {cat:'門檻',name:'塑性分析梁與剛架崩塌機構係數',formula:'外跨（簡支—連續）3Mp·θ；內跨（兩端固定／連續）4Mp·θ；門型剛架必檢組合機構',note:'上限定理逐一測試所有可能機構，取最小極限載重控制。'},
  {cat:'門檻',name:'耐震鋼構容量設計與翼緣削減 RBS',formula:'梁端預期塑鉸彎矩 Mpr = 1.1·Ry·Fy·Z；強柱弱梁 ΣM*pc / ΣM*pb ＞ 1.0',note:'RBS 塑鉸中心外移至削減段中點，柱面彎矩須加回剪力乘偏心距 Vh·sh。'}
 ],
 'structural-dynamics':[
  {cat:'公式',name:'單自由度基本振動週期與串並聯勁度',formula:'ωn = √(k/m)；Tn = 2π/ωn；並聯 k = k1+k2；串聯 1/k = 1/k1+1/k2',note:'質量 m 用 kg、勁度 k 用 N/m（kN/m 記得 ×1000）；兩端固定柱 k = 12EI/L³。'},
  {cat:'公式',name:'有阻尼自由振動通解與阻尼週期',formula:'ζ = c/(2mωn)；ωd = ωn√(1−ζ²)；u(t) = e^(-ζωnt)[u0·cosωdt + ((v0+ζωnu0)/ωd)·sinωdt]',note:'ζ ≤ 5% 時 Td ≈ Tn（差距小於 0.13%）。'},
  {cat:'公式',name:'對數衰減率反推阻尼比',formula:'δ = (1/n)·ln(u0 / un) = 2πζ/√(1−ζ²) ≈ 2πζ',note:'使用自然對數 ln，跨越多週期務必除以週期數 n。'},
  {cat:'公式',name:'簡諧穩態放大係數與共振極值',formula:'r = ω/ωn；Rd = 1/√[(1−r²)²+(2ζr)²]；共振 (r=1) → Rd = 1/(2ζ)',note:'阻尼比 5% 時共振靜力放大達 10 倍；相位角 tanφ = 2ζr/(1−r²)。'},
  {cat:'公式',name:'隔振基礎傳遞率 TR',formula:'TR = √[1+(2ζr)²] / √[(1−r²)²+(2ζr)²]',note:'只有當頻率比 r ＞ √2（1.414）時，基礎傳遞力才會小於外力（TR ＜ 1）。'},
  {cat:'公式',name:'短時間脈衝衝量與杜哈梅積分',formula:'衝量 I = ∫Fdt；瞬間初速 v0 = I/m → umax = I / (m·ωn)',note:'一般任意外力歷時反應：u(t) = (1/mωd)∫p(τ)e^(-ζωn(t−τ))sin[ωd(t−τ)]dτ。'},
  {cat:'常數',name:'反應譜換算鐵三角（Sd／Sv／Sa）',formula:'Sv = ω·Sd；Sa = ω·Sv = ω²·Sd = (2π/T)²·Sd',note:'記住乘一次 ω 得偽速度、乘兩次 ω 得偽加速度。'},
  {cat:'公式',name:'Rayleigh 商估算結構基頻',formula:'ω1² ≤ ({ψ}ᵀ[K]{ψ}) / ({ψ}ᵀ[M]{ψ}) = g·Σ(Wi·ui) / Σ(Wi·ui²)',note:'試探振形 {ψ} 須滿足幾何邊界；估算頻率恆大於等於真實基頻。'},
  {cat:'公式',name:'二自由度特徵值方程式與振形',formula:'det([K] − ω²[M]) = 0；均質二層剪力屋架 λ = (3∓√5)/2 ≈ 0.382、2.618',note:'第一振形比 φ21/φ11 = +1.618（同向），第二振形比 = −0.618（反向）。'},
  {cat:'門檻',name:'振態正交性檢算鐵律',formula:'{φi}ᵀ[M]{φj} = 0 且 {φi}ᵀ[K]{φj} = 0（i ≠ j）',note:'解完多自由度振形立刻做質量矩陣點積，等於 0 即確保無計算錯誤。'},
  {cat:'公式',name:'振態參與係數 Γn 與有效振態質量 M*n',formula:'Mn = {φn}ᵀ[M]{φn}；Ln = {φn}ᵀ[M]{ι}；Γn = Ln/Mn；M*n = Ln²/Mn',note:'自檢鐵律：ΣM*n = Mtot；規範要求納入足夠振態使累計達 90% 以上。'},
  {cat:'公式',name:'多振態反應組合 SRSS 與 CQC',formula:'SRSS：R = √(ΣRn²)；CQC：R = √(ΣΣρij·Ri·Rj)',note:'頻率分離良好用 SRSS；相近頻率或具扭轉耦合時必須改用 CQC。'},
  {cat:'門檻',name:'Newmark-β 數值積分穩定參數',formula:'平均加速度法 γ=1/2, β=1/4（無條件穩定）；線性加速度法 β=1/6（Δt/Tn ≤ 0.551）',note:'等效勁度 k̂ = k + (γ/βΔt)c + (1/βΔt²)m。'},
  {cat:'公式',name:'台灣建築耐震設計反應譜轉角週期',formula:'T0 = SD1 / SDS；短週期段（0.2T0～T0）SaD = SDS；中長週期段 SaD = SD1 / T',note:'工址譜加速度由震區短週期／一秒週期加速度係數乘場址放大係數 Fa、Fv。'},
  {cat:'公式',name:'台灣建築耐震設計水平總橫力 V',formula:'V = (I / (1.4·αy)) · (SaD / Fu) · W',note:'分母必有 1.4 韌性超強係數；αy 依設計法（極限強度 1.5、工作應力 1.2）。'},
  {cat:'公式',name:'地震力豎向分配與頂層集中力 Ft',formula:'T ≤ 0.7 s 時 Ft = 0；T ＞ 0.7 s 時 Ft = 0.07TV ≤ 0.25V；Fx = (V−Ft)·Wxhx/ΣWh',note:'所有樓層水平力（含 Ft）加總必嚴格等於總橫力 V。'},
  {cat:'門檻',name:'規範設計地震力上下限與動力下限',formula:'SaD/Fu 須檢核修正值 (SaD/Fu)m；動力分析基底剪力不得低於靜力規定比例（80%～90%）',note:'高週期建物仍須滿足最小設計地震力規定，不可無止境折減。'},
  {cat:'門檻',name:'容許層間變位角與韌性位移放大',formula:'設計地震下層間相對側移角檢核常以 0.005（或對應條文限值）控制',note:'檢核間距防碰撞須將彈性位移乘上 1.4·αy·R 類放大係數。'},
  {cat:'公式',name:'隔震系統有效週期與阻尼折減位移',formula:'Teff = 2π√(W/(g·Keff))；DD = (SaD / BD)·(W / Keff)',note:'有效阻尼提高使 BD ＞ 1.0（如 β=15% 約 1.35～1.40），同步降位移與剪力。'},
  {cat:'公式',name:'土構互制 SSI 有效週期拉長式',formula:'T̃ = T·√[1 + k/kx + k·h²/kθ]',note:'考慮基礎平動 kx 與搖擺 kθ 柔度後週期變長，規範限制基底剪力折減上限 30%。'}
 ],
 'soil-foundations':[
  {cat:'公式',name:'土壤三相圖核心恆等式',formula:'S·e = w·Gs；n = e/(1+e)；γ = (Gs+Se)γw/(1+e)；γd = γ/(1+w)；γ\' = γsat−γw',note:'令固體體積 Vs = 1 可秒推所有單位重；恆有 γsat ＞ γ ＞ γd ＞ γ\'。'},
  {cat:'公式',name:'砂土相對密度 Dr 與孔隙比換算',formula:'Dr = (emax − e) / (emax − emin) = [γd,max/γd]·[(γd−γd,min)/(γd,max−γd,min)]',note:'Dr ＜ 15% 極鬆散；＞ 85% 極緊密；液化潛能與 Dr 高度相關。'},
  {cat:'常數',name:'阿太堡限度（PI／LI）與統一土壤分類',formula:'PI = LL − PL；LI = (w − PL) / PI；A-Line：PI = 0.73·(LL − 20)',note:'細粒土通過 #200 篩超過 50%；在 A 線以上為黏土（C）、以下為粉土（M）。'},
  {cat:'公式',name:'夯實乾單位重與零空氣孔隙上限',formula:'γd = γ / (1 + w)；γzav = Gs·γw / (1 + w·Gs)（S = 100%）',note:'任何實測夯實點必位於零空氣孔隙曲線下方；壓實度 R = γd,field/γd,max。'},
  {cat:'公式',name:'達西定律與真實孔隙流速',formula:'q = k·i·A；達西流速 v = k·i；真實孔隙流速 vs = v / n',note:'因水只在孔隙中流動且 n ＜ 1，真實流速 vs 必大於斷面平均流速 v。'},
  {cat:'公式',name:'有效應力原理與毛細負水壓',formula:'σ\' = σ − u；毛細上升高度 hc ≈ C/(e·D10)，毛細帶孔隙水壓 u = −γw·h（負壓）',note:'毛細負水壓反而增加土壤有效應力（砂堡站立的原因）。'},
  {cat:'公式',name:'流網滲流量與抗砂湧臨界梯度',formula:'q = k·ΔH·(Nf / Nd)；ic = (Gs − 1) / (1 + e) ≈ 1.0；FS,boil = ic / iexit',note:'Nf 為流道數、Nd 為等勢能降落數；開挖出口處最易發生砂湧。'},
  {cat:'公式',name:'Boussinesq 點載重與 2:1 應力增量',formula:'2:1 簡化法 Δσ = Q / [(B + z)(L + z)]；點載重 Δσz = (3Q/2πz²)·[1+(r/z)²]^(-5/2)',note:'基礎深度起算點為「基礎底面」，計算淨壓力須扣除開挖卸除土重。'},
  {cat:'公式',name:'正常壓密飽和黏土主壓密沉陷',formula:'Sc = [Cc·H / (1 + e0)] · log10((σ\'0 + Δσ) / σ\'0)',note:'使用常用對數 log10，分母必有 1 + e0；壓縮係數法 Sc = mv·Δσ·H。'},
  {cat:'公式',name:'超壓密黏土跨 σ\'c 兩段主壓密沉陷',formula:'Sc = [H/(1+e0)]·[Cs·log10(σ\'c/σ\'0) + Cc·log10((σ\'0+Δσ)/σ\'c)]',note:'先比對 σ\'0＋Δσ 與 σ\'c；若未超過 σ\'c 則全段僅用 Cs。'},
  {cat:'公式',name:'一維壓密時間因數與排水路徑',formula:'t = Tv·Hdr² / Cv；T50 = 0.197；T90 = 0.848；U≤60% → Tv = (π/4)U²',note:'雙向排水 Hdr = H/2、單向排水 Hdr = H（平方造成時間差 4 倍！）。'},
  {cat:'公式',name:'次壓密（潛變）沉陷公式',formula:'Ss = [Cα·H / (1 + ep)] · log10(t2 / t1)',note:'發生於主壓密完成（t1 = tp）之後，有機質軟土次壓密特別顯著。'},
  {cat:'公式',name:'莫耳-庫倫破壞準則與主應力關係',formula:'τf = c\' + σ\'·tanφ\'；σ\'1 = σ\'3·tan²(45°+φ\'/2) + 2c\'·tan(45°+φ\'/2)',note:'破壞面與最大主應力面夾角 θ = 45° + φ\'/2。'},
  {cat:'常數',name:'三軸試驗 UU／CU／CD 排水條件對照',formula:'UU：不壓密不排水（φu=0）；CU：壓密不排水（測 Δu 得 c\',φ\'）；CD：慢剪（Δu=0）',note:'短期施工黏土穩定採 UU（su）；長期穩定採 CD 或 CU 有效應力參數。'},
  {cat:'公式',name:'朗金主動／被動土壓與張力裂縫深度',formula:'Ka = tan²(45°−φ\'/2)；Kp = 1/Ka；zc = 2c\' / (γ√Ka)',note:'地下水位下有效土壓用 γ\'·Ka，靜水壓 γw·hw 係數恆為 1 另行疊加。'},
  {cat:'公式',name:'庫倫土壓與地震主動土壓（Mononobe-Okabe）',formula:'計入牆背摩擦角 δ 與填土傾角 β；地震動土壓增計水平／垂直震度 kh、kv',note:'地震動土壓合力作用點較靜態（H/3）偏高，常取於 0.6H 處。'},
  {cat:'門檻',name:'擋土牆四大穩定檢核門檻',formula:'抗傾倒 Mr/Mo ≥ 2.0；抗滑動 ≥ 1.5；核內偏心 e ≤ B/6；承載 qmax ≤ qall',note:'所有力矩統一對牆趾（Toe）取矩；基底壓力 q = (ΣV/B)(1 ± 6e/B)。'},
  {cat:'公式',name:'淺基礎承載力與偏心有效寬度 B\'',formula:'qult = cNc + qNq + 0.5γBNγ；偏心基礎改用有效寬度 B\' = B − 2e、L\' = L − 2eL',note:'地下水位上升至基礎底面時，第三項 γ 降為浸水單位重 γ\'（減半）。'},
  {cat:'公式',name:'單樁、群樁效率與負摩擦力',formula:'單樁 Qult = Qp + Qs；群樁控制值 = min(η·n·Qult, Qblock)',note:'軟土發生壓密沉陷時產生向下負摩擦力，須視為外加載重扣除容許承載力。'},
  {cat:'公式',name:'深開挖抗上舉與無限邊坡平行滲流',formula:'FS,uplift = (γsat·t)/[γw(t+hw)] ≥ 1.20；滿水無限砂坡 FS = (γ\'/γsat)·(tanφ\'/tanβ)',note:'上舉水頭由黏土底面起算 (t+hw)；滿水滲流使砂坡 FS 近似減半。'}
 ]
};

// 台灣混凝土結構設計規範 112 年版（土木 401-112 / ACI 318-19）vs 100 年舊版（土木 401-100）24 項關鍵參數比對表（重力制 kgf/cm², tf, mm）
export const RC_CODE_DIFFS=[
 {item:'1. 常重混凝土彈性模數 Ec',oldVal:'Ec = 15,000√fc\' kgf/cm²',newVal:'Ec = 12,000√fc\' kgf/cm²（19.2.2.1(b)）',tip:'台灣本土粒料修正大幅下修 20%！直接改變撓度、長細柱 Pc、結構週期與裂縫勁度。'},
 {item:'2. 一般單位重彈性模數 Ec(wc)',oldVal:'Ec = 0.138·wc^1.5·√fc\'（wc 單位 kg/m³）',newVal:'Ec = 0.11·wc^1.5·√fc\'（wc 介於 1440～2560 kg/m³）',tip:'112 年版依國內實測數據同步下修常數由 0.138 改為 0.11。'},
 {item:'3. 拉力控制淨拉應變門檻 εt',oldVal:'固定 εt ≥ 0.005（φ = 0.90）；壓控 εt ≤ 0.002',newVal:'隨鋼筋連動 εt ≥ εty + 0.003；壓控 εt ≤ εty',tip:'SD420W 仍約 0.005；改用 SD550W（fy=5600）時門檻提高至 0.0057，不可誤套舊值。'},
 {item:'4. 過渡區折減係數 φ 內插',oldVal:'以固定區間 0.002～0.005 線性內插',newVal:'以 εty～(εty+0.003) 線性內插（橫箍 0.65→0.90；螺箍 0.75→0.90）',tip:'鋼筋等級提高時過渡區整段右移，柱低軸力段折減更嚴格。'},
 {item:'5. 鋼筋設計降伏強度 fy 上限',oldVal:'一般主筋 5600、剪力箍筋 4200、耐震主筋 4200 kgf/cm²',newVal:'非耐震主／剪筋放寬至 5600～7000；耐震特殊主筋放寬至 SD550W（5600）、圍束箍筋最高 7000 kgf/cm²',tip:'高強鋼筋已正式納入耐震設計，但須同步套用更嚴格之應變與錨定細則。'},
 {item:'6. 單向構材混凝土剪力 Vc（有最小箍筋）',oldVal:'單一簡化式 0.53·λ·√fc\'·bw·d',newVal:'Av ≥ Av,min 時可用 0.53λ√fc\'·bw·d 或 2.12λ(ρw)^(1/3)√fc\'·bw·d（含軸力修正）',tip:'縱向鋼筋比 ρw 較低之寬淺梁，新版公式更反映骨材連鎖折減。'},
 {item:'7. 單向構材混凝土剪力 Vc（無最小箍筋）',oldVal:'同 0.53·λ·√fc\'·bw·d（無尺寸效應折減）',newVal:'Av ＜ Av,min 強制導入尺寸效應：2.12·λs·λ·(ρw)^(1/3)·√fc\'·bw·d',tip:'無剪力筋厚板／深梁（d ＞ 250 mm）須乘 λs = √[2/(1+0.004d)] ≤ 1.0（d 用 mm）。'},
 {item:'8. 剪力尺寸效應係數 λs',oldVal:'舊規範無此係數（一律視同 1.0）',newVal:'λs = √[2 / (1 + 0.004·d)] ≤ 1.0（d 採 mm；d ≤ 250 mm 時 λs = 1.0）',tip:'例：d = 1000 mm 時 λs = √(2/5) = 0.632，無箍筋剪力強度直接打 63 折！'},
 {item:'9. 梁免配最小剪力筋門檻',oldVal:'梁 Vu ≤ 0.5·φVc 可免配最小剪力筋',newVal:'收緊為 Vu ≤ φ·0.265·λ·√fc\'·bw·d（9.6.3.1，柱亦同 10.6.2.1）',tip:'改以固定門檻 0.265λ√fc\' 判定，高剪力或深梁更容易觸發最小箍筋配置。'},
 {item:'10. 雙向板穿孔剪力 Vc（無剪力筋）',oldVal:'1.06·λ·√fc\'·b0·d（不計尺寸效應）',newVal:'強制乘上 λs：1.06·λs·λ·√fc\'·b0·d（併同 β 與 αs 兩式取小）',tip:'厚基礎板、筏基或無梁板 d 超過 250 mm 時，衝剪強度明顯低於舊規範！'},
 {item:'11. 雙向板配置剪力筋後之 Vc 上限',oldVal:'配置箍筋時 Vc = 0.53·λ·√fc\'·b0·d，總 Vn 上限 1.59√fc\'·b0·d',newVal:'配置剪力釘（Stud）時 Vc 可取 0.80λ√fc\'·b0·d、總 Vn 上限達 2.12√fc\'·b0·d',tip:'剪力釘錨定效率優於傳統閉合箍筋，新版大幅拉開兩者強度上限差距。'},
 {item:'12. 剪力牆水平斷面剪力上限 Vn',oldVal:'單一牆段 Vn ≤ 2.65·√fc\'·Acv',newVal:'單一牆段上限調降至 Vn ≤ 2.12·√fc\'·Acv（11.5.4.2，防斜壓破壞）',tip:'群牆平均仍維持 2.12、單牆上限由 2.65 降至 2.12（降幅 20%！）。'},
 {item:'13. 梁撓度開裂有效慣性矩 Ie',oldVal:'Branson 三次方：(Mcr/Ma)³·Ig + [1−(Mcr/Ma)³]·Icr',newVal:'Bischoff 平方（Ma＞2Mcr/3）：Icr / [1 − (2Mcr/3Ma)²·(1−Icr/Ig)]',tip:'舊公式對低配筋率梁嚴重高估剛度；新公式改採 2/3·Mcr 為開裂起始門檻。'},
 {item:'14. 單向板／梁免算撓度最小厚度修正',oldVal:'表列基準為 fy = 4200 kgf/cm²，其他鋼筋乘 (0.4 + fy/7000)',newVal:'維持 fy=4200 基準，採用 SD550W（5600）須乘 1.20 放大最小板厚／梁深',tip:'搭配新版 Ec 下修至 12000√fc\'，實務撓度控制比舊規範更為關鍵。'},
 {item:'15. 受拉標準彎鉤伸展長度 ldh',oldVal:'線性公式 ldh = (0.075·ψe·fy / (λ√fc\'))·db',newVal:'改採 db^1.5 非線性式，導入圍束 ψr、位置 ψo、強度 ψc 係數',tip:'大號數鋼筋（#8 以上）所需彎鉤伸展長度較舊版顯著加長，檢核邊柱錨定必查。'},
 {item:'16. 擴頭鋼筋受拉伸展長度 ldt',oldVal:'僅適用於有限尺寸與強度（fy ≤ 4200、fc\' ≤ 420 kgf/cm²）',newVal:'放寬適用範圍並改採 db^1.5 公式，導入平行筋間距與圍束修正 ψp、ψo',tip:'取代擁擠接頭內的標準彎鉤，高強鋼筋與大號數鋼筋設計彈性大增。'},
 {item:'17. 直線受拉伸展長度 ld（高強筋係數）',oldVal:'主要含位置 ψt、塗層 ψe、尺寸 ψs 係數',newVal:'新增鋼筋強度等級係數 ψg（SD420W 取 1.0；SD550W 取 1.15；SD690 取 1.30）',tip:'改用高強鋼筋時除 fy 本身放大外，須再額外乘 ψg，伸展與搭接長度大幅拉長。'},
 {item:'18. 輕質混凝土修正因數 λ',oldVal:'全輕質 0.75、砂輕質 0.85（或由 fct 計算）',newVal:'改依平衡密度 wc 連續或分級判定（0.75～1.0），並與尺寸效應 λs 獨立並乘',tip:'高強度輕質骨材計算剪力與伸展時須同時保留 λ 與 λs。'},
 {item:'19. 長細柱無側撐門檻與有效剛度 EIeff',oldVal:'無側撐 k·lu/r ＞ 22 須計細長效應；簡化 EIeff = 0.4EcIg/(1+βdns)',newVal:'納入開裂矩陣剛度選項（柱 0.7Ig、梁 0.35Ig）並搭配新版 Ec = 12000√fc\'',tip:'因新版 Ec 降 20%，柱臨界挫屈載重 Pc 同步降 20%，長細柱放大係數 δns 明顯變大！'},
 {item:'20. 耐震特殊柱高軸壓第三式圍束',oldVal:'僅由兩式控制：0.3(Ag/Ach−1)(fc\'/fyt) 與 0.09(fc\'/fyt)',newVal:'當 Pu ＞ 0.3Agfc\' 或 fc\' ＞ 700 kgf/cm²，新增第三式 0.2·kf·kn·Pu/(fyt·Ach)',tip:'高層建築低樓層高軸壓柱圍束箍筋需求大幅增加，且橫向支撐間距 hx 更嚴格。'},
 {item:'21. 耐震梁柱接頭穿柱深度比 h/db',oldVal:'梁縱筋穿過柱深 h/db ≥ 20（SD420W）',newVal:'SD420W 維持 20；改用 SD550W 時須提高至 h/db ≥ 26',tip:'接頭剪力基準仍為內 5.3／邊 4.0／角 3.2 √fc\'·Aj，但採用高強筋直接逼大柱寬。'},
 {item:'22. 耐震特殊剪力牆邊界構材檢核',oldVal:'以中性軸深度 c ≥ lw / [600(δu/hw)] 判定，δu/hw 下限 0.007',newVal:'收緊位移角檢核並強化邊界構材橫向鋼筋細則、防縱筋挫屈與牆端最小寬度規定',tip:'細長薄牆若未設適當邊界寬度，強震下極易發生面外挫屈破壞。'},
 {item:'23. 地震載重組合垂直地震項',oldVal:'1.2D + 1.0E + 1.0L；0.9D + 1.0E',newVal:'明確併入垂直地震 ±0.2·SDS·D → (1.2+0.2SDS)D 與 (0.9−0.2SDS)D',tip:'檢核柱軸壓上限與基礎抗傾倒拉拔時，須留意垂直地震對靜載重 D 之加減效應。'},
 {item:'24. 耐久性暴露類別與最小 fc\' 門檻',oldVal:'依傳統環境分級規定最小保護層與水膠比',newVal:'改採 F（凍融）／S（硫酸鹽）／W（滲水）／C（腐蝕）系統化暴露類別對應最小 fc\' 與最大水膠比',tip:'海濱與地下室構件須依暴露類別直接查最小設計強度 fc\'（常見 350 kgf/cm² 以上）。'}
];

function inferVisual(topic,text){
 if(topic==='structural-analysis'){
  if(/P-Δ|穩定係數|二階/.test(text))return 'p-delta';
  if(/影響線/.test(text))return 'influence-line';
  if(/固端|傾角|彎矩分配|力法|沉陷|桁架|靜不定/.test(text))return 'indeterminate';
  return 'beam-vm';
 }
 if(topic==='reinforced-concrete'){
  if(/預力/.test(text))return 'prestress';
  if(/耐震|Mpr|強柱弱梁|接頭|圍束/.test(text))return 'rc-capacity';
  if(/柱|長細|δns|平衡破壞/.test(text))return 'rc-pm';
  return 'rc-strain';
 }
 if(topic==='steel-structures'){
  if(/塑性|崩塌/.test(text))return 'steel-plastic';
  if(/銲|螺栓|偏心|塊狀/.test(text))return 'steel-conn';
  return 'steel-ltb';
 }
 if(topic==='structural-dynamics'){
  if(/隔震|土構互制|SSI/.test(text))return 'base-isolation';
  if(/總橫力|豎向|反應譜轉角|規範|變位角/.test(text))return 'seismic-base-shear';
  if(/多自由度|二自由度|振態|正交|SRSS|Newmark/.test(text))return 'mdof-modes';
  return 'sdof-resonance';
 }
 if(/上舉|邊坡|滲流|砂湧|液化/.test(text))return 'soil-uplift-slope';
 if(/擋土牆|土壓|庫倫|朗金/.test(text))return 'soil-wall';
 if(/基礎|偏心|群樁|單樁/.test(text))return 'soil-foundation';
 return 'soil-consol';
}

export function allFormulaCards(topic){
 const base=(FORMULA_CARDS[topic]??[]).map(c=>({
  ...c,
  vis:c.vis??inferVisual(topic,c.name+' '+c.formula),
  plain:c.plain??('核心觀念：'+c.note),
  mnemonic:c.mnemonic??('速記焦點：先記符號量綱與關鍵門檻，再默寫「'+c.formula.split('；')[0]+'」。')
 }));
 const extra=FORMULA_CARDS_EXTRA[topic]??[];
 return [...base,...extra];
}
