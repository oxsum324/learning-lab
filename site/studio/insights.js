// 105～114 年結構技師歷屆試題考頻統計與題型難度索引（非官方預測，僅供複習優先序參考）
export const MODEL_INSIGHTS={
 // 結構學
 'udl':{freq:7,diff:1,pitfall:'檢查均佈載重合力位置與最大彎矩處剪力為零條件。'},
 'point':{freq:7,diff:1,pitfall:'集中力作用點剪力跳躍，左右彎矩斜率須分段檢核。'},
 'stability':{freq:6,diff:2,pitfall:'區分靜不定度、幾何不穩定與局部機構，勿只套公式。'},
 'truss':{freq:7,diff:2,pitfall:'先辨識零力桿與對稱性，再用節點法或斷面法驗算拉壓符號。'},
 'frame':{freq:7,diff:3,pitfall:'剛架轉角處彎矩須滿足節點力矩平衡，且標示受拉側。'},
 'cantilever':{freq:7,diff:2,pitfall:'懸臂端無支承反力，由自由端向固定端累積剪力與彎矩最不易出錯。'},
 'beam-deflection':{freq:9,diff:3,pitfall:'確認單位力作用方向、積分區段分界與 EI 常數是否一致。'},
 'point-deflection':{freq:9,diff:3,pitfall:'分段彎矩函數與對稱半跨倍數（×2）最容易漏乘。'},
 'truss-displacement':{freq:9,diff:3,pitfall:'逐桿核對 N、n、L、EA 單位一致，拉正壓負不可混用。'},
 'propped':{freq:7,diff:4,pitfall:'力法諧合方程式正負號須與贅力假設方向完全一致。'},
 'force-flexibility':{freq:7,diff:4,pitfall:'柔度係數須滿足對稱性（f12＝f21），代入前先檢查量綱。'},
 'settlement':{freq:3,diff:4,pitfall:'支承沉陷不產生外載重，但於靜不定結構會誘發次內力。'},
 'joint':{freq:7,diff:4,pitfall:'剛性節點分配係數總和須為 1，傳遞係數與固端彎矩符號常寫反。'},
 'influence':{freq:6,diff:3,pitfall:'影響線為單位移動載重函數，與固定載重彎矩圖意義不同。'},
 'two-loads':{freq:6,diff:3,pitfall:'雙輪載重極值須比較不同輪位放置於尖峰處的包絡值。'},
 'axial':{freq:6,diff:2,pitfall:'軸力桿相容變位與串並聯勁度分配須注意溫度或間隙條件。'},
 // 鋼筋混凝土
 'rc-flexure':{freq:8,diff:2,pitfall:'分別檢核降伏 εs≥fy/Es、拉控 εt≥εty+0.003與矩形壓力塊深度 a＜d。'},
 'tbeam':{freq:8,diff:3,pitfall:'先判別等值壓力塊位於翼緣內（a≤hf）或腹板內，再分別列平衡式。'},
 'rc-column':{freq:10,diff:4,pitfall:'核對平衡破壞點位置、壓控／拉控折減係數 φ 與偏心距 e＝M/P。'},
 'magnify':{freq:10,diff:4,pitfall:'區分有側撐（δns）與無側撐（δs）放大係數，注意臨界挫屈載重 Pc。'},
 'rc-shear':{freq:8,diff:3,pitfall:'區分 Vc 與 Vs 上限、最小箍筋量與最大間距，確認單位為 kgf/cm² 與 tf。'},
 'torsion':{freq:3,diff:4,pitfall:'先以 φTth 判斷能否忽略扭力，與 φTcr 分開，並區分平衡扭力與相容扭力。'},
 'development':{freq:1,diff:2,pitfall:'留意上層筋係數、保護層／間距比與標準彎鉤伸展長度折減。'},
 'service':{freq:1,diff:2,pitfall:'有效慣性矩 Ie 不可大於 Ig，且須確認開裂彎矩 Mcr 單位一致。'},
 'slab':{freq:2,diff:2,pitfall:'單向板與雙向板判別依長短邊比，並注意溫度收縮鋼筋上限間距。'},
 'punch':{freq:2,diff:3,pitfall:'臨界穿孔周長 b0 取距柱面至少 d/2 的最短合格周長，角柱／邊柱／內柱邊數不同。'},
 'rc-capacity':{freq:4,diff:4,pitfall:'容量剪力須以梁端可能彎矩 Mpr 計算，非設計彎矩 Mu。'},
 'prestress':{freq:10,diff:3,pitfall:'傳力階段與使用階段容許拉壓應力不同，偏心距符號須統一。'},
 'loss':{freq:10,diff:3,pitfall:'區分瞬時損失（彈性縮短、摩擦、錨定）與長期損失（潛變、乾縮、鬆弛）。'},
 'prestress-range':{freq:10,diff:4,pitfall:'同時滿足頂底緣四條不等式，取交集區間求安全偏心距範圍。'},
 // 鋼結構
 'asdlrfd':{freq:5,diff:1,pitfall:'區分 LRFD（φRn≥Ru）與 ASD（Rn/Ω≥Ra）載重組合與係數。'},
 'h-section':{freq:5,diff:1,pitfall:'確認斷面性質採用 cm 系（A、I、S、Z、r），並留意 Z＞S。'},
 'steel-tension':{freq:4,diff:2,pitfall:'同時檢核全斷面降伏（0.9FyAg）與有效淨斷面拉裂（0.75FuAe）。'},
 'block':{freq:4,diff:3,pitfall:'各路徑比較拉、剪斷裂項選式，受兩斷裂項合計的上限約束，再比較各路徑。'},
 'buckling':{freq:5,diff:3,pitfall:'分軸比較 KL/r。已給 KL 就直接用。固定－自由取理論 K＝2.0，設計建議值 2.1 另依題意。'},
 'torsional':{freq:5,diff:4,pitfall:'非雙對稱或薄壁斷面須檢核撓曲扭轉挫屈，不可只算強弱軸。'},
 'classification':{freq:5,diff:2,pitfall:'翼緣與腹板寬厚比限值不同，受彎與受壓構材限值亦不可混用。'},
 'steel-bending':{freq:6,diff:2,pitfall:'確認構材為結實斷面，並注意Fy 用 tf/cm²、Z 用 cm³，Mp＝Fy·Z/100 才是 tf·m。'},
 'ltb':{freq:6,diff:4,pitfall:'先比對無支撐長度 Lb 與 Lp、Lr 區間，並注意彎矩梯度係數 Cb 上限。'},
 'steel-shear':{freq:5,diff:2,pitfall:'腹板受剪須檢核 h/tw 是否進入非彈性挫屈區並計入 Cv。'},
 'steel-interaction':{freq:6,diff:4,pitfall:'依 Pu/Pc 是否達 0.2 切換兩條互制公式，並先完成 B1／B2 二階放大。'},
 'bolt':{freq:4,diff:3,pitfall:'分清單剪／雙剪受剪面數、螺紋是否位於剪力面及承壓控制。'},
 'weld':{freq:9,diff:3,pitfall:'填角銲有效喉厚為 0.707a，長度與寬厚採 mm，應力採 tf/cm² 須除以 100。'},
 'eccentric':{freq:9,diff:4,pitfall:'偏心接合須將直接剪力與扭矩分量做向量合成，檢核最不利螺栓／銲道端點。'},
 'plastic':{freq:8,diff:4,pitfall:'塑性分析須列出所有可能崩塌機構，取最小極限載重作為控制值。'},
 'fatigue':{freq:2,diff:3,pitfall:'疲勞檢核採應力範圍 Δf 而非最大應力，且依細節類別查門檻。'},
 'steel-capacity':{freq:2,diff:4,pitfall:'耐震接合容量設計須以預期降伏強度 RyFy 計算需求，不可用標稱 Fy。'},
 // 耐震設計及結構動力
 'period':{freq:8,diff:1,pitfall:'區分圓頻率 ω（rad/s）、頻率 f（Hz）與自然週期 T＝2π/ω。'},
 'free':{freq:8,diff:2,pitfall:'阻尼自由振動週期 Td＝Tn/√(1−ζ²)，初始位移與初速度須同時代入。'},
 'damping':{freq:8,diff:2,pitfall:'對數衰減率 δ 跨越多週期時須除以週期數 n，且阻尼比為無因次量。'},
 'harmonic':{freq:8,diff:3,pitfall:'ζ＞0 時 r＝1 的倍率為 1/(2ζ)。0＜ζ＜1/√2 時位移峰在 r＝√(1−2ζ²)。'},
 'impulse':{freq:3,diff:3,pitfall:'短時間衝擊看衝量 I＝∫Fdt，區分強迫階段與後續自由振動極值。'},
 'spectrum':{freq:5,diff:2,pitfall:'區分譜位移 Sd、偽速度 Sv＝ωSd 與偽加速度 Sa＝ω²Sd 之換算。'},
 'two-dof':{freq:8,diff:4,pitfall:'特徵方程式 det(K−ω²M)＝0 須檢核質量矩陣與勁度矩陣耦合項正負號。'},
 'rayleigh':{freq:3,diff:3,pitfall:'Rayleigh 阻尼 C=αM+βK，兩目標圓頻率代回 ζj=α/(2ωj)+βωj/2 應一致。'},
 'modal':{freq:8,diff:4,pitfall:'一致平移輸入時，完整振態的有效質量和等於總質量，Γn 本身不相加。'},
 'srss':{freq:5,diff:3,pitfall:'SRSS 適用於振態頻率分離良好系統；相近振態須改採 CQC。'},
 'newmark':{freq:3,diff:4,pitfall:'留意平均加速度法（γ=1/2, β=1/4）無條件穩定與步長 Δt/T 精度。'},
 'base-shear':{freq:4,diff:3,pitfall:'檢核設計水平總橫力 V 之上、下限與豎向分配集中力 Ft 條件。'},
 'drift':{freq:2,diff:3,pitfall:'層間角用相鄰層位移差除層高。§2.16.1 的檢核地震力與防碰間隔放大分開計。'},
 'capacity':{freq:6,diff:4,pitfall:'強柱弱梁與剪力容量檢核須採超強係數或可能彎矩，避免脆性破壞。'},
 'interaction':{freq:2,diff:4,pitfall:'本題以軸力比加彎矩比練習無因次線性互制，不等於鋼構 §8.2 雙線性檢核。'},
 'bridge':{freq:2,diff:3,pitfall:'柱頂自由轉動的理想懸臂 k=3EI/L³，相同柱並聯時先加總勁度再求週期。'},
 'isolation':{freq:4,diff:3,pitfall:'隔震系統須以有效勁度 Keff 與有效阻尼 βeff 疊代求設計位移。'},
 // 土壤力學及大地工程
 'phase':{freq:7,diff:1,pitfall:'熟練 Se＝wGs 基本恆等式，區分總單位重、乾單位重與飽和單位重。'},
 'effective':{freq:6,diff:2,pitfall:'有效應力 σ\'＝σ−u，水位面以下須扣除靜水壓或滲流孔隙水壓。'},
 'darcy':{freq:6,diff:2,pitfall:'滲流流速 v＝ki 為斷面平均流速，真實孔隙流速須再除以孔隙率 n。'},
 'seepage':{freq:6,diff:3,pitfall:'檢核臨界水力梯度 ic＝(Gs−1)/(1+e) 與抗砂湧安全係數。'},
 'compaction':{freq:7,diff:1,pitfall:'零空氣孔隙曲線為理論上限，實測飽和度不可能超過 100%。'},
 'stress-increment':{freq:5,diff:2,pitfall:'Boussinesq 或 2:1 應力分佈法須確認基礎淨壓力 qnet 與深度 z 起算點。'},
 'oc-consolidation':{freq:10,diff:4,pitfall:'先比對 σ\'0＋Δσ 與預壓密壓力 σ\'c，跨過 σ\'c 須拆成 Cs 與 Cc 兩段累加。'},
 'consolidation-time':{freq:10,diff:3,pitfall:'單向排水 Hdr＝H、雙向排水 Hdr＝H/2，排水路徑平方對時間影響達 4 倍。'},
 'mohr':{freq:5,diff:2,pitfall:'有效應力與總應力破壞包絡線參數（c\'、φ\' 與 c、φ）不可混用。'},
 'triaxial':{freq:5,diff:3,pitfall:'區分 UU、CU、CD 排水階段與超額孔隙水壓 Δu 量測條件。'},
 'consolidation':{freq:10,diff:3,pitfall:'壓密沉陷公式中分母為 1＋e0，須確認為常用對數 log10 而非自然對數 ln。'},
 'bearing':{freq:4,diff:3,pitfall:'Terzaghi／Meyerhof 承載力須考量地下水位修正與基礎形狀、深度係數。'},
 'footing-eccentric':{freq:4,diff:4,pitfall:'偏心基礎先檢核 e≤B/6（無拉應力區），承載力改用有效寬度 B\'＝B−2e。'},
 'pile':{freq:4,diff:3,pitfall:'單樁極限承載力為樁端承載與樁周摩擦總和，並須確認安全係數。'},
 'pile-group':{freq:4,diff:4,pitfall:'群樁須比較「樁數×單樁承載力×群樁效率」與「塊體破壞」兩者取較小值。'},
 'earth':{freq:9,diff:3,pitfall:'牆背離土體動員主動土壓，推向土體動員被動土壓，黏性土須留意張力裂縫深度 zc。'},
 'wall':{freq:9,diff:4,pitfall:'擋土牆須同時檢核抗滑動、抗傾倒與基底承載偏心（核內 e≤B/6）。'},
 'uplift':{freq:6,diff:3,pitfall:'開挖底面抗上舉檢核須計入承壓含水層水頭與覆土總重量比值。'},
 'slope':{freq:9,diff:3,pitfall:'無凝聚力砂坡滿水位平行滲流時，乾坡公式乘 γ′/γsat。'},
 'liquefaction':{freq:2,diff:3,pitfall:'簡化液化評估須比較抗液化強度 CRR 與地震剪應力比 CSR（本題 CRR 未調整，FS＝CRR·MSF/CSR）。'},
 'elastic-settlement':{freq:5,diff:2,pitfall:'彈性沉陷區分剛性與柔性基礎影響係數，並確認單位為 mm 或 cm。'}
};

export const SUBJECT_EXAM_SUMMARY={
 'structural-analysis':['虛功／單位力法與位移（9/10 年）','傾角變位／彎矩分配／勁度法（7/10 年）','桁架與剛架剪彎圖（7/10 年）','影響線與結構穩定（6/10 年）'],
 'reinforced-concrete':['柱 P-M 互制與長細柱放大（10/10 年）','預力混凝土與預力損失（10/10 年）','梁撓曲、雙筋與 T 形梁（8/10 年）','剪力箍筋與深梁（8/10 年）'],
 'steel-structures':['銲接與偏心接合（9/10 年）','塑性設計與極限載重（8/10 年）','梁側扭屈曲 LTB 與撓曲（6/10 年）','梁柱互制與二階效應（6/10 年）'],
 'structural-dynamics':['單自由度週期、阻尼與諧振（8/10 年）','多自由度特徵值與振態疊加（8/10 年）','容量設計與韌性行為（6/10 年）','反應譜與 SRSS／CQC（5/10 年）'],
 'soil-foundations':['壓密沉陷、OCR 與時間因數（10/10 年）','土壓力與擋土牆穩定（9/10 年）','邊坡穩定分析（9/10 年）','三相關係與夯實（7/10 年）']
};

const DIFF_LABELS={1:'Lv.1 基礎',2:'Lv.2 標準',3:'Lv.3 中階',4:'Lv.4 進階',5:'Lv.5 魔王'};

export function freqTier(freq){
 if(freq>=7)return {tier:'core',label:'必考核心'};
 if(freq>=4)return {tier:'high',label:'常考重點'};
 return {tier:'adv',label:'進階延伸'};
}

export function lessonInsight(lesson){
 const model=lesson?.cases?.[0]?.model;
 const base=MODEL_INSIGHTS[model]??{freq:5,diff:2,pitfall:'先畫受力與邊界簡圖，確認單位一致後再列方程式。'};
 const ft=freqTier(base.freq);
 return {model,freq:base.freq,tier:ft.tier,tierLabel:ft.label,diff:base.diff,diffLabel:DIFF_LABELS[base.diff]??'Lv.2 標準',pitfall:base.pitfall};
}

export function caseDifficulty(lesson,caseIndex=0){
 const base=lessonInsight(lesson).diff;
 const delta=[0,0,1,1,1][caseIndex]??0;
 const level=Math.min(5,base+delta);
 return {level,label:DIFF_LABELS[level]??'Lv.3 中階'};
}

export function sortLessons(lessons,mode='day'){
 const list=[...lessons];
 if(mode==='freq-desc')return list.sort((a,b)=>lessonInsight(b).freq-lessonInsight(a).freq||lessonInsight(b).diff-lessonInsight(a).diff||a.day-b.day);
 if(mode==='diff-desc')return list.sort((a,b)=>lessonInsight(b).diff-lessonInsight(a).diff||lessonInsight(b).freq-lessonInsight(a).freq||a.day-b.day);
 if(mode==='diff-asc')return list.sort((a,b)=>lessonInsight(a).diff-lessonInsight(b).diff||lessonInsight(b).freq-lessonInsight(a).freq||a.day-b.day);
 return list.sort((a,b)=>a.day-b.day);
}
